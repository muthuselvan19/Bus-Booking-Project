import axios from "axios";
import Api from "./Api";

// Runs standalone in the browser with localStorage-backed sample data by default,
// so the frontend works live on Vercel without any database or backend server.
// Set VUE_APP_USE_BACKEND=true (and optionally VUE_APP_API_URL) to connect a live API.
const useBackend = process.env.VUE_APP_USE_BACKEND === "true";

const baseClientApi = axios.create({
  baseURL: process.env.VUE_APP_API_URL || "",
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

const remoteApi = {
  postUser(userData) {
    return baseClientApi.post("/api/postUser", userData);
  },

  getUsers() {
    return baseClientApi.get("/api/getUsers");
  },

  getUser(data) {
    return baseClientApi.put("/api/FindUser", data);
  },

  getSelectedUser(id) {
    return baseClientApi.get(`/api/getSoloUser?Id=${encodeURIComponent(id)}`);
  },

  getAllBus() {
    return baseClientApi.get("/api/GetBuses");
  },

  getRoutecity() {
    return baseClientApi.get("/api/GetRoutes");
  },

  getBookedSeats(busId, travelDate) {
    const params = [];
    if (busId) params.push(`busId=${encodeURIComponent(busId)}`);
    if (travelDate) params.push(`date=${encodeURIComponent(travelDate)}`);
    const query = params.length ? `?${params.join("&")}` : "";
    return baseClientApi.get(`/api/getBookedSeats${query}`);
  },

  postBooking(bookingData) {
    return baseClientApi.post("/api/Booking", bookingData);
  },

  cancelBooking(ticketId, seatNo) {
    return baseClientApi.put("/api/CancelBooking", {
      ticket_id: ticketId,
      seat_no: seatNo,
    });
  },

  getUserBookings(phone) {
    const query = phone ? `?phone=${encodeURIComponent(phone)}` : "";
    return baseClientApi.get(`/api/getUserBookings${query}`);
  },

  getCoupons() {
    return baseClientApi.get("/api/GetCoupons");
  },
};

export default useBackend ? remoteApi : Api;
