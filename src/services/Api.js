import { SUCCESS_STATUS, ERROR_STATUS } from "../constant/constant";
import {
  DEMO_USER,
  ROUTES,
  BUSES,
  COUPONS,
  DEFAULT_BOOKED_SEATS,
  buildDefaultBookings,
} from "./sampleData";

const KEYS = {
  USERS: "routeone_users",
  BOOKINGS: "routeone_bookings",
  BOOKED_SEATS: "routeone_booked_seats",
  LAST_TICKET_ID: "routeone_last_ticket_id",
};

const LATENCY_MS = 180;

function respond(payload, delay = LATENCY_MS) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: payload });
    }, delay);
  });
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function stripPassword(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    ph_nu: user.ph_nu,
  };
}

function getUsersStore() {
  const existing = readStorage(KEYS.USERS, null);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  const seeded = [DEMO_USER];
  writeStorage(KEYS.USERS, seeded);
  return seeded;
}

function getBookedSeatsStore() {
  const existing = readStorage(KEYS.BOOKED_SEATS, null);
  if (Array.isArray(existing)) {
    return existing;
  }
  const seeded = [...DEFAULT_BOOKED_SEATS];
  writeStorage(KEYS.BOOKED_SEATS, seeded);
  return seeded;
}

function getBookingsStore() {
  const existing = readStorage(KEYS.BOOKINGS, null);
  if (Array.isArray(existing)) {
    return existing;
  }
  const seeded = buildDefaultBookings();
  writeStorage(KEYS.BOOKINGS, seeded);
  return seeded;
}

function getLoggedInPhone() {
  try {
    const user = JSON.parse(localStorage.getItem("wb_user") || "{}");
    return String(
      user.ph_nu || user.User_ph || user.user_ph || user.phone || ""
    ).trim();
  } catch (e) {
    return "";
  }
}

function generateTicketId() {
  const prev = Number(readStorage(KEYS.LAST_TICKET_ID, 500000)) || 500000;
  const next = prev + Math.floor(1 + Math.random() * 17);
  writeStorage(KEYS.LAST_TICKET_ID, next);
  return next;
}

function formatSeatLabel(seatId) {
  const num = Number(seatId) || 1;
  return num <= 20 ? `L${num}` : `U${num}`;
}

function seatMatchesDate(seat, travelDate) {
  if (!travelDate || !seat.travel_date) return true;
  return String(seat.travel_date).slice(0, 10) === String(travelDate).slice(0, 10);
}

function normalizeTicketId(ticketId) {
  return String(ticketId || "")
    .replace(/^R1-/i, "")
    .trim();
}

export default {
  postUser(userData = {}) {
    const users = getUsersStore();
    const name = String(userData.name || "").trim();
    const email = String(userData.email || "").trim().toLowerCase();
    const ph_nu = String(userData.ph_nu || "").trim();
    const pass = String(userData.pass || "");

    if (!name || !email || !ph_nu || !pass) {
      return respond({
        status: ERROR_STATUS,
        errMsg: "All fields are required to create an account.",
      });
    }

    const duplicate = users.find(
      (u) =>
        String(u.ph_nu || "").trim() === ph_nu ||
        String(u.email || "").trim().toLowerCase() === email
    );
    if (duplicate) {
      return respond({
        status: ERROR_STATUS,
        errMsg: "An account with this phone number or email already exists.",
      });
    }

    const nextId =
      users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
    const newUser = { id: nextId, name, email, ph_nu, pass };
    users.push(newUser);
    writeStorage(KEYS.USERS, users);

    return respond({
      status: SUCCESS_STATUS,
      data: stripPassword(newUser),
    });
  },

  getUsers() {
    const users = getUsersStore().map(stripPassword);
    return respond({
      status: SUCCESS_STATUS,
      data: users,
    });
  },

  getUser(data = {}) {
    const users = getUsersStore();
    const phone = String(data.user_ph || "").trim();
    const password = String(data.user_ps || "");

    const match = users.find(
      (u) => String(u.ph_nu || "").trim() === phone && u.pass === password
    );

    if (!match) {
      return respond({
        status: ERROR_STATUS,
        errMsg: "Invalid phone number or password.",
      });
    }

    return respond({
      status: SUCCESS_STATUS,
      data: stripPassword(match),
    });
  },

  getSelectedUser(id) {
    const users = getUsersStore();
    const match = users.find((u) => String(u.id) === String(id));
    if (!match) {
      return respond({
        status: ERROR_STATUS,
        errMsg: "User not found.",
      });
    }
    return respond({
      status: SUCCESS_STATUS,
      data: stripPassword(match),
    });
  },

  getAllBus() {
    return respond({
      status: SUCCESS_STATUS,
      data: BUSES,
    });
  },

  getRoutecity() {
    return respond({
      status: SUCCESS_STATUS,
      data: ROUTES,
    });
  },

  getBookedSeats(busId, travelDate = "") {
    const allSeats = getBookedSeatsStore();
    const numericBusId = Number(busId);
    const filtered = allSeats.filter((s) => {
      const busMatch = !busId || Number(s.bus_id) === numericBusId;
      return busMatch && seatMatchesDate(s, travelDate);
    });

    return respond({
      status: SUCCESS_STATUS,
      data: filtered.map((s) => ({
        bus_id: Number(s.bus_id),
        seat_id: Number(s.seat_id),
        gender: String(s.gender || "male").toLowerCase(),
        is_disabled: Boolean(s.is_disabled),
        travel_date: s.travel_date || "",
      })),
    });
  },

  postBooking(bookingData = {}) {
    const passengers = Array.isArray(bookingData.passengers)
      ? bookingData.passengers
      : [];
    if (passengers.length === 0) {
      return respond({
        status: ERROR_STATUS,
        errMsg: "Please select at least one seat before booking.",
      });
    }

    const bookedSeats = getBookedSeatsStore();
    const bookings = getBookingsStore();
    const travelDate = String(bookingData.travel_date || "").slice(0, 10);

    // Prevent double-booking an already taken seat on the same bus & date
    for (const p of passengers) {
      const busId = Number(p.bus_id || 1);
      const seatId = Number(p.seat_id);
      const taken = bookedSeats.some(
        (s) =>
          Number(s.bus_id) === busId &&
          Number(s.seat_id) === seatId &&
          seatMatchesDate(s, travelDate)
      );
      if (taken) {
        return respond({
          status: ERROR_STATUS,
          errMsg: `Seat ${formatSeatLabel(seatId)} is already booked. Please choose another seat.`,
        });
      }
    }

    const ticketId = generateTicketId();
    const bookedAt = new Date().toISOString().replace("T", " ").slice(0, 19);
    const loggedInPhone = getLoggedInPhone();

    const newBookingRows = passengers.map((p) => {
      const busId = Number(p.bus_id || 1);
      const seatId = Number(p.seat_id || 1);
      const bus = BUSES.find((b) => Number(b.busid) === busId) || {};
      const gender = String(p.gender || "male").toLowerCase();

      bookedSeats.push({
        bus_id: busId,
        seat_id: seatId,
        gender,
        is_disabled: Boolean(p.is_disabled),
        travel_date: travelDate,
      });

      return {
        ticket_id: ticketId,
        seat_id: seatId,
        seat_no: formatSeatLabel(seatId),
        name: p.name || "Passenger",
        phone: String(p.phone || loggedInPhone || "").trim(),
        user_ph: loggedInPhone || String(p.phone || "").trim(),
        gender,
        is_disabled: Boolean(p.is_disabled),
        bus_id: busId,
        bus_name: bus.busname || "Express Bus",
        bus_type: bus.bustype || "AC Sleeper",
        from: bus.busfrom || "",
        to: bus.busto || "",
        departure_time: bus.busdepartTime || "",
        arrival_time: bus.busarraiveTime || "",
        price: Number(bookingData.total_fare || bus.busSeatPrice || 0),
        total_fare: Number(bookingData.total_fare || bus.busSeatPrice || 0),
        status: bookingData.status || "Confirmed",
        payment_method: bookingData.payment_method || "UPI",
        coupon_code: bookingData.coupon_code || "None",
        discount_amount: Number(bookingData.discount || 0),
        travel_date: travelDate,
        date: travelDate,
        booked_at: bookedAt,
      };
    });

    writeStorage(KEYS.BOOKED_SEATS, bookedSeats);
    writeStorage(KEYS.BOOKINGS, [...newBookingRows, ...bookings]);

    return respond({
      status: SUCCESS_STATUS,
      ticket_id: ticketId,
      data: newBookingRows,
    });
  },

  cancelBooking(ticketId, seatNo) {
    const targetId = normalizeTicketId(ticketId);
    const targetSeatId = parseInt(String(seatNo || "").replace(/\D/g, ""), 10);
    if (!targetId) {
      return respond({
        status: ERROR_STATUS,
        errMsg: "Invalid ticket ID.",
      });
    }

    const bookings = getBookingsStore();
    let cancelledTarget = null;

    const updatedBookings = bookings.map((b) => {
      const sameTicket = normalizeTicketId(b.ticket_id) === targetId;
      const sameSeat =
        !targetSeatId ||
        Number(b.seat_id) === targetSeatId ||
        String(b.seat_no) === String(seatNo);
      if (sameTicket && sameSeat && String(b.status).toLowerCase() !== "cancelled") {
        cancelledTarget = {
          bus_id: Number(b.bus_id),
          seat_id: Number(b.seat_id),
          travel_date: String(b.travel_date || b.date || "").slice(0, 10),
        };
        return {
          ...b,
          status: "Cancelled",
          cancelled_at: new Date().toISOString().replace("T", " ").slice(0, 19),
        };
      }
      return b;
    });

    if (!cancelledTarget) {
      return respond({
        status: ERROR_STATUS,
        errMsg: "Ticket not found or already cancelled.",
      });
    }

    writeStorage(KEYS.BOOKINGS, updatedBookings);

    // Release the seat so it becomes bookable again on the seat map
    const bookedSeats = getBookedSeatsStore();
    let removed = false;
    const updatedSeats = bookedSeats.filter((s) => {
      if (removed) return true;
      const sameBus = Number(s.bus_id) === cancelledTarget.bus_id;
      const sameSeat = Number(s.seat_id) === cancelledTarget.seat_id;
      const sDate = String(s.travel_date || "").slice(0, 10);
      const sameDate = !sDate || sDate === cancelledTarget.travel_date;
      if (sameBus && sameSeat && sameDate) {
        removed = true;
        return false;
      }
      return true;
    });
    writeStorage(KEYS.BOOKED_SEATS, updatedSeats);

    return respond({
      status: SUCCESS_STATUS,
      data: { ticket_id: targetId, seat_id: cancelledTarget.seat_id, status: "Cancelled" },
    });
  },

  getUserBookings(phone) {
    const allBookings = getBookingsStore();
    const target = String(phone || "").trim();
    const filtered = target
      ? allBookings.filter(
          (b) =>
            String(b.phone || "").trim() === target ||
            String(b.user_ph || "").trim() === target
        )
      : allBookings;

    filtered.sort((a, b) =>
      String(b.booked_at || "").localeCompare(String(a.booked_at || ""))
    );

    return respond({
      status: SUCCESS_STATUS,
      data: filtered,
    });
  },

  getCoupons() {
    return respond({
      status: SUCCESS_STATUS,
      data: COUPONS,
    });
  },
};
