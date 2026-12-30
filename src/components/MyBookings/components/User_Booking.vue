<template>
  <v-container class="wb-page-container mt-5 pb-16">
    <!-- Page Header -->
    <div class="wb-card pa-5 mb-5 d-flex flex-wrap align-center justify-space-between" style="gap: 14px;">
      <div class="d-flex align-center">
        <div class="header-icon mr-3">
          <v-icon size="22" color="#E11D48">mdi-ticket-confirmation-outline</v-icon>
        </div>
        <div>
          <h1 class="text-h5 font-weight-bold mb-0" style="color: #0F172A;">
            My Booked Tickets
          </h1>
          <span class="text-caption" style="color: #64748B;">
            Confirmed QR boarding passes &amp; travel history
          </span>
        </div>
      </div>

      <div class="d-flex align-center flex-wrap" style="gap: 8px;">
        <v-btn
          rounded
          depressed
          class="wb-btn-gradient text-capitalize font-weight-bold px-5"
          @click="$router.push('/home')"
        >
          <v-icon left size="17">mdi-plus</v-icon>
          Book New Ticket
        </v-btn>
        <v-btn
          v-if="filteredTickets.length > 0"
          outlined
          rounded
          color="secondary"
          class="text-capitalize font-weight-bold"
          style="border-color: #CBD5E1;"
          @click="printTicket"
        >
          <v-icon left size="17">mdi-printer-outline</v-icon>
          Print
        </v-btn>
      </div>
    </div>

    <!-- Journey Time Reached Alert -->
    <v-alert
      v-if="!loading && startedTickets.length > 0"
      type="warning"
      text
      prominent
      icon="mdi-bus-clock"
      class="rounded-xl mb-5 journey-alert"
    >
      <div class="d-flex flex-wrap align-center justify-space-between" style="gap: 8px;">
        <div>
          <div class="font-weight-bold" style="color: #92400E;">
            {{
              startedTickets.length === 1
                ? "Your journey is about to start!"
                : "Your journeys are about to start!"
            }}
          </div>
          <div class="text-caption mt-1" style="color: #B45309;">
            <template v-if="startedTickets.length === 1">
              {{ startedTickets[0].from }} → {{ startedTickets[0].to }}
              • Seat {{ startedTickets[0].seat_no }}
              • {{ startedTickets[0].departure_time || startedTickets[0].depart }}
            </template>
            <template v-else>
              {{ startedTickets.length }} booked tickets for today have crossed their departure time.
            </template>
          </div>
        </div>
      </div>
    </v-alert>

    <!-- Summary Stats + Search Strip -->
    <v-row v-if="!loading && ticketList.length > 0" dense class="mb-5">
      <v-col cols="4" sm="2">
        <div class="stat-tile wb-card pa-4">
          <div class="stat-label">Total</div>
          <div class="stat-value tabular-nums">{{ ticketList.length }}</div>
        </div>
      </v-col>
      <v-col cols="4" sm="2">
        <div class="stat-tile wb-card pa-4">
          <div class="stat-label">Active</div>
          <div class="stat-value tabular-nums" style="color: #059669;">
            {{ activeCount }}
          </div>
        </div>
      </v-col>
      <v-col cols="4" sm="2">
        <div class="stat-tile wb-card pa-4">
          <div class="stat-label">Expired</div>
          <div class="stat-value tabular-nums" :style="{ color: expiredCount > 0 ? '#DC2626' : '#64748B' }">
            {{ expiredCount }}
          </div>
        </div>
      </v-col>
      <v-col cols="12" sm="6">
        <div class="wb-card pa-3 d-flex align-center" style="height: 100%;">
          <v-text-field
            v-model.trim="searchQuery"
            placeholder="Search by ticket ID, route, bus name, status, or passenger..."
            prepend-inner-icon="mdi-magnify"
            outlined
            dense
            hide-details
            clearable
            color="primary"
          ></v-text-field>
        </div>
      </v-col>
    </v-row>

    <!-- Shimmer Boarding Pass Skeletons -->
    <div v-if="loading" aria-busy="true" aria-label="Loading tickets">
      <v-row dense class="mb-5">
        <v-col v-for="s in 3" :key="'stskel-' + s" cols="4" sm="2">
          <div class="wb-card pa-4">
            <div class="shimmer mb-2" style="height: 10px; width: 46px;"></div>
            <div class="shimmer" style="height: 24px; width: 32px;"></div>
          </div>
        </v-col>
        <v-col cols="12" sm="6">
          <div class="wb-card pa-4 d-flex align-center" style="height: 100%;">
            <div class="shimmer" style="height: 36px; width: 100%; border-radius: 10px;"></div>
          </div>
        </v-col>
      </v-row>

      <div v-for="n in 2" :key="'bskel-' + n" class="boarding-pass-card mb-6">
        <v-row no-gutters>
          <v-col cols="12" md="8" class="ticket-main pa-6">
            <div class="d-flex justify-space-between mb-4">
              <div class="d-flex" style="gap: 8px;">
                <div class="shimmer shimmer-pill" style="height: 22px; width: 88px;"></div>
                <div class="shimmer" style="height: 22px; width: 68px;"></div>
              </div>
              <div class="shimmer shimmer-pill" style="height: 22px; width: 120px;"></div>
            </div>
            <div class="d-flex justify-space-between mb-4">
              <div>
                <div class="shimmer mb-2" style="height: 22px; width: 190px;"></div>
                <div class="shimmer" style="height: 12px; width: 130px;"></div>
              </div>
              <div class="shimmer shimmer-pill" style="height: 26px; width: 76px;"></div>
            </div>
            <div class="ticket-route pa-4 mb-4">
              <div class="d-flex justify-space-between align-center">
                <div>
                  <div class="shimmer mb-2" style="height: 10px; width: 36px;"></div>
                  <div class="shimmer mb-2" style="height: 18px; width: 86px;"></div>
                  <div class="shimmer" style="height: 12px; width: 62px;"></div>
                </div>
                <div class="flex-grow-1 px-6">
                  <div class="shimmer" style="height: 4px; width: 100%; border-radius: 99px;"></div>
                </div>
                <div class="d-flex flex-column align-end">
                  <div class="shimmer mb-2" style="height: 10px; width: 36px;"></div>
                  <div class="shimmer mb-2" style="height: 18px; width: 86px;"></div>
                  <div class="shimmer" style="height: 12px; width: 62px;"></div>
                </div>
              </div>
            </div>
            <div class="d-flex justify-space-between">
              <div>
                <div class="shimmer mb-2" style="height: 14px; width: 120px;"></div>
                <div class="shimmer" style="height: 11px; width: 90px;"></div>
              </div>
              <div class="shimmer" style="height: 24px; width: 74px;"></div>
            </div>
          </v-col>
          <v-col cols="12" md="4" class="ticket-stub pa-6 d-flex flex-column align-center justify-center">
            <div class="shimmer mb-3" style="height: 10px; width: 96px;"></div>
            <div class="shimmer mb-4" style="height: 58px; width: 112px; border-radius: 14px;"></div>
            <div class="shimmer mb-2" style="height: 126px; width: 126px; border-radius: 14px;"></div>
            <div class="shimmer" style="height: 10px; width: 100px;"></div>
          </v-col>
        </v-row>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="ticketList.length === 0" class="wb-card pa-12 text-center">
      <div class="empty-ticket-icon mx-auto mb-4">
        <v-icon size="40" color="#E11D48">mdi-ticket-outline</v-icon>
      </div>
      <h2 class="text-h5 font-weight-bold mb-2" style="color: #0F172A;">
        No booked tickets yet
      </h2>
      <p class="text-body-2 mb-6 mx-auto" style="color: #64748B; max-width: 440px;">
        Search intercity buses, pick your favorite sleeper or seater berth, and your QR boarding pass will appear right here.
      </p>
      <v-btn
        rounded
        large
        depressed
        class="wb-btn-gradient text-capitalize font-weight-bold px-8"
        @click="$router.push('/home')"
      >
        <v-icon left size="18">mdi-magnify</v-icon>
        Browse Buses
      </v-btn>
    </div>

    <!-- No Filter Match -->
    <div v-else-if="filteredTickets.length === 0" class="wb-card pa-8 text-center">
      <p class="text-body-2 mb-3" style="color: #64748B;">
        No tickets match "<strong>{{ searchQuery }}</strong>".
      </p>
      <v-btn small rounded outlined color="primary" @click="searchQuery = ''">
        Clear Search
      </v-btn>
    </div>

    <!-- Boarding Passes -->
    <div v-else class="tickets-print-zone">
      <article
        v-for="(ticket, index) in filteredTickets"
        :key="(ticket.ticket_id || 't') + '-' + (ticket.seat_no || index) + '-' + index"
        :class="['boarding-pass-card mb-6', { 'is-expired-card': isTicketInactive(ticket) }]"
      >
        <v-row no-gutters>
          <!-- Main Ticket Body -->
          <v-col cols="12" md="8" class="ticket-main pa-6">
            <div class="d-flex flex-wrap align-center justify-space-between mb-4" style="gap: 8px;">
              <div class="d-flex align-center flex-wrap" style="gap: 10px;">
                <span v-if="isTicketCancelled(ticket)" class="cancelled-pill">
                  <v-icon size="13" color="#64748B" class="mr-1">mdi-cancel</v-icon>
                  CANCELLED
                </span>
                <span v-else-if="isTicketExpired(ticket)" class="expired-pill">
                  <v-icon size="13" color="#DC2626" class="mr-1">mdi-close-circle</v-icon>
                  EXPIRED
                </span>
                <span v-else class="confirmed-pill">
                  <v-icon size="13" color="#059669" class="mr-1">mdi-check-circle</v-icon>
                  {{ (ticket.status || "CONFIRMED").toUpperCase() }}
                </span>
                <span v-if="isJourneyStarted(ticket)" class="starting-pill">
                  <v-icon size="13" color="#B45309" class="mr-1">mdi-bus-clock</v-icon>
                  JOURNEY STARTING
                </span>
                <span class="ticket-id-pill tabular-nums">
                  {{ ticket.ticket_id || "R1-000000" }}
                </span>
              </div>
              <div class="d-flex align-center flex-wrap" style="gap: 10px;">
                <span class="date-meta-pill tabular-nums">
                  <v-icon size="12" color="#E11D48" class="mr-1">mdi-calendar-blank-outline</v-icon>
                  Travel: {{ formatDate(ticket.travel_date || ticket.date) || "Not set" }}
                </span>
                <span v-if="ticket.booked_at" class="date-meta-pill booked-meta tabular-nums">
                  <v-icon size="12" color="#64748B" class="mr-1">mdi-clock-outline</v-icon>
                  Booked: {{ formatBookedAt(ticket.booked_at) }}
                </span>
              </div>
            </div>

            <div class="d-flex align-center justify-space-between flex-wrap mb-4" style="gap: 10px;">
              <div>
                <h2 class="ticket-operator mb-0">
                  {{ ticket.bus_name || ticket.busname || "Express Bus" }}
                </h2>
                <span class="text-caption font-weight-medium" style="color: #64748B;">
                  {{ ticket.bus_type || ticket.bustype || "AC Sleeper" }} • Bus #{{ ticket.bus_id || 1 }}
                </span>
              </div>
              <span class="berth-pill tabular-nums">
                {{ getSeatLabel(ticket.seat_no) }}
              </span>
            </div>

            <!-- Route Timeline -->
            <div class="ticket-route pa-4 mb-4">
              <div class="d-flex align-center justify-space-between">
                <div>
                  <div class="route-cap">From</div>
                  <div class="route-city">{{ ticket.from || ticket.busfrom || "Chennai" }}</div>
                  <div class="route-time depart tabular-nums">
                    {{ ticket.depart || ticket.departure_time || "10:30 PM" }}
                  </div>
                </div>

                <div class="ticket-track">
                  <span class="track-dot"></span>
                  <span class="track-line"></span>
                  <v-icon size="18" color="#E11D48">mdi-bus</v-icon>
                  <span class="track-line"></span>
                  <span class="track-dot end"></span>
                </div>

                <div class="text-right">
                  <div class="route-cap">To</div>
                  <div class="route-city">{{ ticket.to || ticket.busto || "Bangalore" }}</div>
                  <div class="route-time tabular-nums">
                    {{ ticket.arrival || ticket.arrival_time || "06:00 AM" }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Passenger & Fare Row -->
            <div class="d-flex flex-wrap align-center justify-space-between mb-3" style="gap: 12px;">
              <div>
                <div class="route-cap">Passenger</div>
                <div class="passenger-name">
                  {{ ticket.name || "Passenger" }}
                  <span class="gender-text text-capitalize">({{ ticket.gender || "male" }})</span>
                </div>
                <div class="text-caption tabular-nums" style="color: #64748B;">
                  {{ ticket.phone || "—" }}
                </div>
              </div>

              <div class="text-sm-right">
                <div class="route-cap">Fare Paid</div>
                <div class="fare-paid tabular-nums">₹{{ formatPrice(ticket.price || 850) }}</div>
                <div class="text-caption" style="color: #94A3B8; font-size: 0.7rem !important;">
                  Incl. taxes
                </div>
              </div>
            </div>

            <!-- Payment & Coupon Meta Footer -->
            <div class="ticket-meta pt-3 d-flex flex-wrap align-center justify-space-between" style="gap: 8px;">
              <span class="meta-chip meta-payment">
                <v-icon size="13" color="#4F46E5" class="mr-1">mdi-credit-card-check-outline</v-icon>
                {{ ticket.payment_method || "UPI" }}
              </span>

              <span
                v-if="ticket.coupon_code && ticket.coupon_code !== 'None'"
                class="meta-chip meta-coupon"
              >
                <v-icon size="13" color="#059669" class="mr-1">mdi-tag-check-outline</v-icon>
                {{ ticket.coupon_code }}
                <span v-if="ticket.discount_amount > 0" class="ml-1 tabular-nums">
                  (−₹{{ formatPrice(ticket.discount_amount) }})
                </span>
              </span>
              <span v-else class="meta-chip meta-none">
                <v-icon size="13" color="#64748B" class="mr-1">mdi-tag-off-outline</v-icon>
                No promo applied
              </span>

              <v-btn
                v-if="!isTicketInactive(ticket)"
                text
                x-small
                rounded
                color="error"
                class="text-capitalize font-weight-bold ml-auto"
                @click="openCancelDialog(ticket)"
              >
                <v-icon left size="13">mdi-close-circle-outline</v-icon>
                Cancel Ticket
              </v-btn>
            </div>
          </v-col>

          <!-- Perforated Tear Line & QR Stub -->
          <v-col cols="12" md="4" class="ticket-stub pa-6 d-flex flex-column align-center justify-center text-center">
            <div class="stub-notch notch-top d-none d-md-block"></div>
            <div class="stub-notch notch-bottom d-none d-md-block"></div>

            <div class="stub-overline mb-2">
              {{
                isTicketCancelled(ticket)
                  ? "TICKET CANCELLED"
                  : isTicketExpired(ticket)
                  ? "TICKET EXPIRED"
                  : "BOARDING PASS"
              }}
            </div>

            <div :class="['seat-stub-badge mb-4 tabular-nums', { 'seat-stub-expired': isTicketInactive(ticket) }]">
              <div class="seat-stub-lbl">SEAT</div>
              <div class="seat-stub-val">{{ ticket.seat_no }}</div>
            </div>

            <div :class="['qr-frame mb-2', { 'qr-expired': isTicketInactive(ticket) }]">
              <TicketQR
                :value="getTicketQRPayload(ticket)"
                :size="112"
                :class="{ 'qr-dimmed': isTicketInactive(ticket) }"
              />
              <div v-if="isTicketInactive(ticket)" class="qr-expired-overlay" aria-label="Ticket inactive">
                <svg class="qr-cross-svg" viewBox="0 0 100 100" aria-hidden="true">
                  <line x1="8" y1="8" x2="92" y2="92" :stroke="isTicketCancelled(ticket) ? '#64748B' : '#DC2626'" stroke-width="8" stroke-linecap="round" />
                  <line x1="92" y1="8" x2="8" y2="92" :stroke="isTicketCancelled(ticket) ? '#64748B' : '#DC2626'" stroke-width="8" stroke-linecap="round" />
                </svg>
                <span :class="['qr-expired-stamp', { 'qr-cancelled-stamp': isTicketCancelled(ticket) }]">
                  {{ isTicketCancelled(ticket) ? "CANCELLED" : "EXPIRED" }}
                </span>
              </div>
            </div>

            <span v-if="isTicketCancelled(ticket)" class="cancelled-caption">
              <v-icon size="13" color="#64748B" class="mr-1">mdi-cancel</v-icon>
              This ticket was cancelled
            </span>
            <span
              v-else-if="isTicketExpired(ticket)"
              class="expired-caption"
            >
              <v-icon size="13" color="#DC2626" class="mr-1">mdi-alert-circle-outline</v-icon>
              This ticket has expired
            </span>
            <span
              v-else
              class="text-caption tabular-nums"
              style="color: #64748B; font-size: 0.7rem !important;"
            >
              Scan • {{ ticket.ticket_id || "R1-000000" }} • {{ ticket.seat_no }}
            </span>
          </v-col>
        </v-row>
      </article>
    </div>

    <!-- Cancel Ticket Confirmation Dialog -->
    <v-dialog v-model="cancelDialog" max-width="420">
      <v-card class="pa-2" style="border-radius: 18px !important;">
        <v-card-title class="text-h6 font-weight-bold" style="color: #0F172A;">
          Cancel this ticket?
        </v-card-title>
        <v-card-text v-if="ticketToCancel" style="color: #475569;">
          This will cancel seat <strong>{{ ticketToCancel.seat_no }}</strong> on
          <strong>{{ ticketToCancel.bus_name }}</strong>
          ({{ ticketToCancel.from }} → {{ ticketToCancel.to }}) and release the seat for booking again.
        </v-card-text>
        <v-card-actions class="px-4 pb-4 pt-1">
          <v-spacer></v-spacer>
          <v-btn text rounded class="text-capitalize font-weight-semibold" @click="cancelDialog = false">
            Keep Ticket
          </v-btn>
          <v-btn
            depressed
            rounded
            color="error"
            :loading="cancelling"
            class="text-capitalize font-weight-bold px-5"
            @click="confirmCancelTicket"
          >
            Yes, Cancel
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" timeout="3000" rounded="pill" color="#0F172A">
      {{ snackbarMsg }}
    </v-snackbar>
  </v-container>
</template>

<script>
import EventServices from "../../../services/EventServices";
import constant from "../../../constant/constant";
import TicketQR from "../../common/TicketQR.vue";
import {
  getLocalDateString,
  formatDisplayDate,
  formatCurrency,
  hasTicketJourneyStarted,
} from "../../../utils/date";

export default {
  name: "UserBooking",
  components: {
    TicketQR,
  },
  data() {
    return {
      todayDate: getLocalDateString(),
      nowTick: new Date(),
      timeTimer: null,
      dbBookings: [],
      hasFetched: false,
      loading: false,
      searchQuery: "",
      cancelDialog: false,
      ticketToCancel: null,
      cancelling: false,
      snackbar: false,
      snackbarMsg: "",
    };
  },
  computed: {
    ticketList() {
      if (this.hasFetched) return this.dbBookings;
      return this.$store.state.All_Bus_Pass_Detail || [];
    },
    activeCount() {
      return this.ticketList.filter((t) => !this.isTicketInactive(t)).length;
    },
    expiredCount() {
      return this.ticketList.filter(
        (t) => !this.isTicketCancelled(t) && this.isTicketExpired(t)
      ).length;
    },
    startedTickets() {
      return this.ticketList.filter((t) => this.isJourneyStarted(t));
    },
    filteredTickets() {
      const q = (this.searchQuery || "").trim().toLowerCase();
      if (!q) return this.ticketList;
      return this.ticketList.filter((t) => {
        const statusLabel = this.isTicketCancelled(t)
          ? "cancelled"
          : this.isTicketExpired(t)
          ? "expired"
          : t.status || "confirmed";
        return [
          t.ticket_id,
          t.bus_name,
          t.from,
          t.to,
          t.name,
          t.seat_no,
          t.travel_date || t.date,
          statusLabel,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q));
      });
    },
  },
  methods: {
    isTicketCancelled(ticket) {
      return Boolean(
        ticket && String(ticket.status || "").toLowerCase() === "cancelled"
      );
    },
    isTicketExpired(ticket) {
      const raw = ticket && (ticket.travel_date || ticket.date);
      if (!raw) return false;
      const dateStr = String(raw).slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
      return dateStr < this.todayDate;
    },
    isTicketInactive(ticket) {
      return this.isTicketCancelled(ticket) || this.isTicketExpired(ticket);
    },
    isJourneyStarted(ticket) {
      return (
        !this.isTicketInactive(ticket) &&
        hasTicketJourneyStarted(ticket, this.nowTick)
      );
    },
    openCancelDialog(ticket) {
      this.ticketToCancel = ticket;
      this.cancelDialog = true;
    },
    confirmCancelTicket() {
      if (!this.ticketToCancel) return;
      this.cancelling = true;
      const target = this.ticketToCancel;
      EventServices.cancelBooking(target.ticket_id, target.seat_no)
        .then((res) => {
          this.cancelling = false;
          this.cancelDialog = false;
          if (res.data && res.data.status === constant.SUCCESS_STATUS) {
            this.dbBookings = this.dbBookings.map((t) =>
              t.ticket_id === target.ticket_id && t.seat_no === target.seat_no
                ? { ...t, status: "Cancelled" }
                : t
            );
            this.$store.commit("setBookings", this.dbBookings);
            this.snackbarMsg = `Ticket ${target.ticket_id} (${target.seat_no}) cancelled and seat released.`;
            this.snackbar = true;
          } else {
            this.snackbarMsg =
              (res.data && res.data.errMsg) || "Could not cancel ticket.";
            this.snackbar = true;
          }
          this.ticketToCancel = null;
        })
        .catch(() => {
          this.cancelling = false;
          this.cancelDialog = false;
          this.snackbarMsg = "Could not cancel ticket right now.";
          this.snackbar = true;
          this.ticketToCancel = null;
        });
    },
    formatDate(d) {
      return formatDisplayDate(d) || d;
    },
    getTicketQRPayload(ticket) {
      const id = ticket.ticket_id || "R1-000000";
      const seat = ticket.seat_no || "S1";
      const bus = ticket.bus_id || 1;
      const from = ticket.from || ticket.busfrom || "";
      const to = ticket.to || ticket.busto || "";
      const date = ticket.travel_date || ticket.date || "";
      const name = String(ticket.name || "Guest").slice(0, 18);
      return `R1|${id}|B${bus}|${seat}|${from}>${to}|${date}|${name}`;
    },
    formatBookedAt(ts) {
      if (!ts) return "";
      const parsed = new Date(String(ts).replace(" ", "T"));
      if (isNaN(parsed.getTime())) return ts;
      return parsed.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
    formatPrice(val) {
      return formatCurrency(val);
    },
    fetchBookingsFromDB() {
      this.loading = true;
      const phone = this.$store.getters.userPhone;

      EventServices.getUserBookings(phone)
        .then((res) => {
          this.loading = false;
          this.hasFetched = true;
          if (res.data && res.data.status !== constant.ERROR_STATUS) {
            const rows = Array.isArray(res.data.data) ? res.data.data : [];
            this.dbBookings = rows.map((item) => ({
              ticket_id: `R1-${item.ticket_id}`,
              seat_no: item.seat_no || item.seat_id,
              name: item.name,
              phone: item.phone,
              gender: item.gender,
              bus_id: item.bus_id,
              bus_name: item.bus_name || "Express Bus",
              bus_type: item.bus_type || "AC Sleeper",
              from: item.from,
              to: item.to,
              departure_time: item.departure_time,
              arrival_time: item.arrival_time,
              price: item.price || item.total_fare,
              status: item.status || "Confirmed",
              payment_method: item.payment_method || "UPI",
              coupon_code: item.coupon_code || "None",
              discount_amount: item.discount_amount || 0,
              travel_date: item.travel_date || "",
              booked_at: item.booked_at || "",
              date: item.travel_date || "",
            }));
            this.$store.commit("setBookings", this.dbBookings);
          }
        })
        .catch(() => {
          this.loading = false;
          this.hasFetched = false;
        });
    },
    getSeatLabel(seatNo) {
      if (!seatNo) return "Seat";
      const str = String(seatNo);
      if (str.startsWith("U")) return `Berth ${str}`;
      const num = parseInt(str.replace(/\D/g, ""), 10) || 0;
      return num % 4 === 1 ? `Berth ${str}` : `Seat ${str}`;
    },
    printTicket() {
      window.print();
    },
  },
  mounted() {
    this.$store.commit("clearNewBooking");
    this.fetchBookingsFromDB();
    this.timeTimer = setInterval(() => {
      this.nowTick = new Date();
      this.todayDate = getLocalDateString(this.nowTick);
    }, 30000);
  },
  beforeDestroy() {
    if (this.timeTimer) {
      clearInterval(this.timeTimer);
      this.timeTimer = null;
    }
  },
};
</script>

<style scoped>
.header-icon {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: #fff1f2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-tile {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}

.stat-value {
  font-family: "Outfit", sans-serif;
  font-size: 1.55rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
}

.empty-ticket-icon {
  width: 78px;
  height: 78px;
  border-radius: 24px;
  background: #fff1f2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.boarding-pass-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 10px 30px -14px rgba(15, 23, 42, 0.14);
}

.ticket-main {
  border-right: 2px dashed #cbd5e1;
  position: relative;
}

@media (max-width: 959px) {
  .ticket-main {
    border-right: none;
    border-bottom: 2px dashed #cbd5e1;
  }
}

.confirmed-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #059669;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.ticket-id-pill {
  font-family: "Outfit", sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  color: #334155;
  background: #f1f5f9;
  padding: 4px 10px;
  border-radius: 8px;
}

.date-meta-pill {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: #0f172a;
  background: #fff1f2;
  padding: 4px 10px;
  border-radius: 999px;
}

.date-meta-pill.booked-meta {
  color: #475569;
  background: #f1f5f9;
  font-weight: 600;
}

.ticket-operator {
  font-family: "Outfit", sans-serif;
  font-size: 1.35rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
}

.berth-pill {
  font-size: 0.76rem;
  font-weight: 700;
  color: #e11d48;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  padding: 4px 11px;
  border-radius: 999px;
}

.ticket-route {
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 14px;
}

.route-cap {
  font-size: 0.66rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.route-city {
  font-family: "Outfit", sans-serif;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.route-time {
  font-size: 0.8rem;
  font-weight: 700;
  color: #475569;
}

.route-time.depart {
  color: #e11d48;
}

.ticket-track {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 16px;
}

.track-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #94a3b8;
}

.track-dot.end {
  background: #e11d48;
}

.track-line {
  flex: 1;
  border-top: 1.5px dashed #cbd5e1;
  margin: 0 6px;
}

.passenger-name {
  font-size: 0.96rem;
  font-weight: 700;
  color: #0f172a;
}

.gender-text {
  font-size: 0.78rem;
  font-weight: 500;
  color: #64748b;
}

.fare-paid {
  font-family: "Outfit", sans-serif;
  font-size: 1.35rem;
  font-weight: 800;
  color: #059669;
  line-height: 1.1;
}

.ticket-meta {
  border-top: 1px dashed #e2e8f0;
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
}

.meta-payment {
  background: #eef2ff;
  color: #4338ca;
}

.meta-coupon {
  background: #ecfdf5;
  color: #047857;
}

.meta-none {
  background: #f1f5f9;
  color: #64748b;
}

.ticket-stub {
  position: relative;
  background: #f8fafc;
}

.stub-notch {
  position: absolute;
  left: -11px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.notch-top {
  top: -11px;
}

.notch-bottom {
  bottom: -11px;
}

.stub-overline {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  color: #64748b;
}

.seat-stub-badge {
  background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
  color: #ffffff;
  border-radius: 14px;
  padding: 8px 24px;
  box-shadow: 0 8px 18px -6px rgba(225, 29, 72, 0.45);
}

.seat-stub-lbl {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  opacity: 0.85;
}

.seat-stub-val {
  font-family: "Outfit", sans-serif;
  font-size: 1.65rem;
  font-weight: 800;
  line-height: 1.05;
}

.boarding-pass-card.is-expired-card {
  border-color: #fecaca;
  background: #fafafa;
}

.expired-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.seat-stub-badge.seat-stub-expired {
  background: #64748b;
  box-shadow: none;
}

.qr-frame {
  position: relative;
  padding: 8px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow: 0 4px 10px -4px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.qr-frame.qr-expired {
  border-color: #fca5a5;
  background: #fef2f2;
}

.qr-dimmed {
  opacity: 0.24;
  filter: grayscale(1);
}

.qr-expired-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.qr-cross-svg {
  position: absolute;
  inset: 6px;
  width: calc(100% - 12px);
  height: calc(100% - 12px);
  opacity: 0.9;
}

.qr-expired-stamp {
  position: relative;
  z-index: 1;
  background: #dc2626;
  color: #ffffff;
  font-family: "Outfit", sans-serif;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  padding: 3px 9px;
  border-radius: 6px;
  transform: rotate(-10deg);
  box-shadow: 0 3px 10px rgba(220, 38, 38, 0.35);
}

.expired-caption {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: #dc2626;
}

.cancelled-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.qr-cancelled-stamp {
  background: #475569;
  box-shadow: 0 3px 10px rgba(71, 85, 105, 0.3);
}

.cancelled-caption {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
}

.starting-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.journey-alert {
  border: 1px solid #fde68a;
}

@media print {
  .top-nav-bar,
  .wb-footer,
  .v-btn,
  .stat-tile {
    display: none !important;
  }
  .boarding-pass-card {
    box-shadow: none !important;
    break-inside: avoid;
    page-break-inside: avoid;
    border: 1px solid #cbd5e1 !important;
  }
}
</style>
