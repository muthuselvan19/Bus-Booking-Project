<template>
  <v-container class="wb-page-container mt-5 pb-16">
    <!-- Stepper -->
    <BookingStepper :current-step="3" />

    <!-- Top Header -->
    <div class="wb-card pa-4 px-5 mb-5 d-flex flex-wrap align-center justify-space-between" style="gap: 10px;">
      <div class="d-flex align-center">
        <v-btn icon class="mr-3 back-circle-btn" @click="$router.push('/seat')">
          <v-icon size="20" color="#0F172A">mdi-arrow-left</v-icon>
        </v-btn>
        <div>
          <h1 class="text-h6 font-weight-bold mb-0" style="color: #0F172A;">
            Review &amp; Payment
          </h1>
          <span class="text-caption" style="color: #64748B;">
            Apply a promo code and complete your booking securely
          </span>
        </div>
      </div>

      <span class="ssl-pill">
        <v-icon size="14" color="#059669" class="mr-1">mdi-lock-outline</v-icon>
        256-bit SSL Encrypted
      </span>
    </div>

    <v-row>
      <!-- Left: Coupons & Payment Method -->
      <v-col cols="12" md="7">
        <!-- Promo Coupons -->
        <div class="wb-card pa-5 mb-5">
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="d-flex align-center">
              <div class="section-icon mr-3">
                <v-icon size="18" color="#E11D48">mdi-ticket-percent-outline</v-icon>
              </div>
              <div>
                <h2 class="section-title">Offers &amp; Promo Codes</h2>
                <span class="section-sub">Click a coupon below to apply instant savings</span>
              </div>
            </div>
          </div>

          <div v-if="loadingCoupons" class="coupon-grid mb-4" aria-busy="true" aria-label="Loading coupons">
            <div v-for="n in 3" :key="'cskel-' + n" class="coupon-shimmer-card">
              <div class="d-flex justify-space-between align-center mb-2">
                <div class="shimmer" style="height: 14px; width: 64px;"></div>
                <div class="shimmer shimmer-pill" style="height: 16px; width: 16px;"></div>
              </div>
              <div class="shimmer mb-2" style="height: 14px; width: 52%;"></div>
              <div class="shimmer" style="height: 10px; width: 70%;"></div>
            </div>
          </div>

          <div v-else-if="dbCoupons.length > 0" class="coupon-grid mb-4">
            <button
              v-for="c in dbCoupons"
              :key="c.code"
              type="button"
              :class="['coupon-ticket', { applied: appliedCouponCode === c.code }]"
              @click="applyQuickCoupon(c.code)"
            >
              <div class="d-flex align-center justify-space-between mb-1">
                <span class="coupon-code tabular-nums">{{ c.code }}</span>
                <v-icon size="16" :color="appliedCouponCode === c.code ? '#059669' : '#94A3B8'">
                  {{ appliedCouponCode === c.code ? 'mdi-check-circle' : 'mdi-plus-circle-outline' }}
                </v-icon>
              </div>
              <div class="coupon-value tabular-nums">
                {{
                  c.discount_type === "PERCENT"
                    ? `${c.discount_value}% OFF`
                    : `₹${c.discount_value} OFF`
                }}
              </div>
              <div class="coupon-meta tabular-nums" v-if="c.min_fare > 0">
                Min fare ₹{{ c.min_fare }}
              </div>
            </button>
          </div>

          <div v-else class="text-caption mb-4" style="color: #64748B;">
            No active promo codes available right now.
          </div>

          <!-- Manual Coupon Input -->
          <div class="d-flex align-center" style="gap: 10px;">
            <v-text-field
              v-model.trim="Copoun_val"
              label="Enter coupon code"
              outlined
              dense
              hide-details
              color="primary"
              placeholder="e.g. FT250"
              :readonly="Discount > 0 && couponSuccess"
              @keyup.enter="coupon_checker"
            ></v-text-field>

            <template v-if="Discount > 0 && couponSuccess">
              <v-btn
                depressed
                rounded
                color="#059669"
                dark
                class="text-capitalize font-weight-bold px-5"
                style="height: 40px; pointer-events: none;"
              >
                <v-icon left size="16">mdi-check</v-icon>
                Applied
              </v-btn>
              <v-btn
                text
                rounded
                color="error"
                class="text-capitalize font-weight-bold"
                @click="cancel_coupon"
              >
                Remove
              </v-btn>
            </template>
            <template v-else>
              <v-btn
                depressed
                rounded
                color="secondary"
                class="text-capitalize font-weight-bold px-6"
                style="height: 40px;"
                :disabled="!Copoun_val"
                @click="coupon_checker"
              >
                Apply
              </v-btn>
            </template>
          </div>

          <v-alert
            v-if="couponMessage"
            :type="couponSuccess ? 'success' : 'error'"
            dense
            text
            class="mt-3 mb-0 rounded-lg"
          >
            {{ couponMessage }}
          </v-alert>
        </div>

        <!-- Payment Methods -->
        <div class="wb-card pa-5">
          <div class="d-flex align-center mb-4">
            <div class="section-icon section-icon-navy mr-3">
              <v-icon size="18" color="#0F172A">mdi-credit-card-check-outline</v-icon>
            </div>
            <div>
              <h2 class="section-title">Payment Method</h2>
              <span class="section-sub">Choose how you would like to pay</span>
            </div>
          </div>

          <div class="method-tabs mb-4">
            <button
              type="button"
              :class="['method-tab', { active: activeTab === 0 }]"
              @click="activeTab = 0"
            >
              <v-icon size="16" class="mr-1" :color="activeTab === 0 ? '#E11D48' : '#64748B'">
                mdi-cellphone
              </v-icon>
              UPI Apps
            </button>
            <button
              type="button"
              :class="['method-tab', { active: activeTab === 1 }]"
              @click="activeTab = 1"
            >
              <v-icon size="16" class="mr-1" :color="activeTab === 1 ? '#E11D48' : '#64748B'">
                mdi-credit-card-outline
              </v-icon>
              Card
            </button>
            <button
              type="button"
              :class="['method-tab', { active: activeTab === 2 }]"
              @click="activeTab = 2"
            >
              <v-icon size="16" class="mr-1" :color="activeTab === 2 ? '#E11D48' : '#64748B'">
                mdi-bank-outline
              </v-icon>
              Net Banking
            </button>
          </div>

          <!-- UPI Options -->
          <div v-if="activeTab === 0" class="upi-list">
            <button
              v-for="upi in upiOptions"
              :key="upi.id"
              type="button"
              :class="['upi-card', { selected: selectedUPI === upi.id }]"
              @click="selectedUPI = upi.id"
            >
              <div class="d-flex align-center">
                <div class="radio-dot mr-3" :class="{ checked: selectedUPI === upi.id }"></div>
                <v-avatar size="36" class="mr-3 upi-avatar">
                  <v-img :src="upi.logo" contain></v-img>
                </v-avatar>
                <div class="text-left">
                  <div class="upi-title">{{ upi.title }}</div>
                  <div class="upi-desc">{{ upi.desc }}</div>
                </div>
              </div>
              <span v-if="upi.badge" class="fastest-badge">{{ upi.badge }}</span>
            </button>
          </div>

          <!-- Card Form + Live Preview -->
          <div v-if="activeTab === 1">
            <div class="card-preview mb-4">
              <div class="d-flex align-center justify-space-between mb-6">
                <v-icon size="24" color="rgba(255,255,255,0.85)">mdi-integrated-circuit-chip</v-icon>
                <span class="card-preview-brand">ROUTEONE PAY</span>
              </div>
              <div class="card-preview-number tabular-nums mb-4">
                {{ formattedCardPreview }}
              </div>
              <div class="d-flex align-center justify-space-between">
                <div>
                  <div class="card-preview-lbl">Cardholder</div>
                  <div class="card-preview-val text-uppercase">
                    {{ card.name || "YOUR NAME" }}
                  </div>
                </div>
                <div class="text-right">
                  <div class="card-preview-lbl">Expires</div>
                  <div class="card-preview-val tabular-nums">
                    {{ card.expiry || "MM/YY" }}
                  </div>
                </div>
              </div>
            </div>

            <v-text-field
              v-model="card.number"
              label="Card Number"
              outlined
              dense
              color="primary"
              prepend-inner-icon="mdi-credit-card-outline"
              placeholder="1234 5678 9012 3456"
              maxlength="19"
              class="mb-2"
            ></v-text-field>

            <v-row dense>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="card.name"
                  label="Name on Card"
                  outlined
                  dense
                  color="primary"
                  placeholder="Cardholder Name"
                ></v-text-field>
              </v-col>
              <v-col cols="6" sm="3">
                <v-text-field
                  v-model="card.expiry"
                  label="MM/YY"
                  outlined
                  dense
                  color="primary"
                  placeholder="12/28"
                  maxlength="5"
                ></v-text-field>
              </v-col>
              <v-col cols="6" sm="3">
                <v-text-field
                  v-model="card.cvv"
                  label="CVV"
                  type="password"
                  outlined
                  dense
                  color="primary"
                  placeholder="123"
                  maxlength="4"
                ></v-text-field>
              </v-col>
            </v-row>
          </div>

          <!-- Net Banking -->
          <div v-if="activeTab === 2">
            <v-select
              v-model="selectedBank"
              :items="banks"
              label="Choose Your Bank"
              outlined
              dense
              color="primary"
              prepend-inner-icon="mdi-bank-outline"
            ></v-select>
          </div>
        </div>
      </v-col>

      <!-- Right: Sticky Order Summary -->
      <v-col cols="12" md="5">
        <div class="wb-card pa-5 summary-sticky">
          <div class="d-flex align-center mb-3">
            <div class="section-icon mr-3">
              <v-icon size="18" color="#E11D48">mdi-bus</v-icon>
            </div>
            <div>
              <h2 class="section-title">Journey Summary</h2>
              <span class="section-sub">{{ formattedDate }}</span>
            </div>
          </div>

          <!-- Route Box -->
          <div class="summary-route-box pa-4 mb-4">
            <div class="d-flex align-center justify-space-between mb-2">
              <span class="font-weight-bold" style="color: #0F172A; font-size: 0.94rem;">
                {{ busName }}
              </span>
              <span class="mini-type-pill">{{ busType }}</span>
            </div>
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="summary-time tabular-nums">{{ departTime }}</div>
                <div class="summary-city">{{ fromCity }}</div>
              </div>
              <div class="summary-track">
                <span class="track-dash"></span>
                <v-icon size="14" color="#E11D48">mdi-arrow-right</v-icon>
                <span class="track-dash"></span>
              </div>
              <div class="text-right">
                <div class="summary-time tabular-nums">{{ arriveTime }}</div>
                <div class="summary-city">{{ toCity }}</div>
              </div>
            </div>
          </div>

          <!-- Passengers -->
          <div class="mb-4">
            <div class="summary-section-lbl mb-2">
              Passengers ({{ pass_detail.length }})
            </div>
            <div
              v-for="(p, idx) in pass_detail"
              :key="idx"
              class="d-flex align-center justify-space-between py-2 passenger-row"
            >
              <div>
                <span class="text-body-2 font-weight-semibold" style="color: #0F172A;">
                  {{ p.name || "Passenger" }}
                </span>
                <span class="text-caption ml-1 text-capitalize" style="color: #64748B;">
                  • {{ p.gender || "male" }}
                </span>
              </div>
              <span class="seat-tag tabular-nums">{{ getSeatLabel(p.seat_no) }}</span>
            </div>
          </div>

          <v-divider class="my-3"></v-divider>

          <!-- Fare Breakdown -->
          <div class="summary-section-lbl mb-2">Fare Breakdown</div>

          <div class="fare-row">
            <span>Base Fare ({{ pass_detail.length }} seat{{ pass_detail.length > 1 ? "s" : "" }})</span>
            <span class="font-weight-semibold tabular-nums" style="color: #0F172A;">
              ₹{{ formatPrice(Base_price) }}
            </span>
          </div>
          <div class="fare-row">
            <span>GST &amp; Service Taxes (5%)</span>
            <span class="tabular-nums">₹{{ GST.toFixed(2) }}</span>
          </div>
          <div v-if="Discount > 0" class="fare-row discount">
            <span>Promo Discount ({{ appliedCouponCode }})</span>
            <span class="font-weight-bold tabular-nums">− ₹{{ formatPrice(Discount) }}</span>
          </div>

          <v-divider class="my-3"></v-divider>

          <div class="d-flex justify-space-between align-center mb-5">
            <span class="font-weight-bold" style="color: #0F172A;">Total Payable</span>
            <span class="total-amount tabular-nums">₹{{ formatPrice(finalTotal) }}</span>
          </div>

          <v-alert v-if="bookingError" type="warning" dense text class="mb-3 rounded-lg">
            {{ bookingError }}
          </v-alert>

          <v-btn
            block
            x-large
            rounded
            depressed
            :loading="paying"
            class="wb-btn-gradient text-capitalize font-weight-bold tabular-nums"
            style="height: 50px;"
            @click="completePayment"
          >
            <v-icon left size="19">mdi-shield-check</v-icon>
            Pay ₹{{ formatPrice(finalTotal) }} &amp; Confirm
          </v-btn>

          <div class="text-center mt-3" style="font-size: 0.72rem; color: #94A3B8;">
            No real payment charged • Instant e-ticket saved in your browser
          </div>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import EventServices from "../../../services/EventServices";
import constant from "../../../constant/constant";
import BookingStepper from "../../common/BookingStepper.vue";
import {
  getLocalDateString,
  formatDisplayDate,
  formatCurrency,
} from "../../../utils/date";

export default {
  name: "UserPay",
  components: {
    BookingStepper,
  },
  data() {
    return {
      activeTab: 0,
      selectedUPI: "Gpay",
      selectedBank: "HDFC Bank",
      banks: [
        "HDFC Bank",
        "State Bank of India",
        "ICICI Bank",
        "Axis Bank",
        "Kotak Mahindra Bank",
      ],
      upiOptions: [
        {
          id: "Gpay",
          title: "Google Pay",
          desc: "Instant UPI app checkout",
          badge: "Fastest",
          logo: require("../../../assets/Gpay.jpg"),
        },
        {
          id: "PhonePe",
          title: "PhonePe",
          desc: "Pay via UPI ID or QR",
          badge: "",
          logo: require("../../../assets/Phonepay.jpeg"),
        },
        {
          id: "Paytm",
          title: "Paytm UPI / Wallet",
          desc: "Linked Paytm account",
          badge: "",
          logo: require("../../../assets/paytm.png"),
        },
      ],
      card: {
        number: "",
        name: "",
        expiry: "",
        cvv: "",
      },
      Copoun_val: "",
      Discount: 0,
      appliedCouponCode: "",
      couponMessage: "",
      couponSuccess: false,
      dbCoupons: [],
      loadingCoupons: false,
      paying: false,
      bookingError: "",
      local_bus_var: {},
    };
  },
  computed: {
    pass_detail() {
      const stored = this.$store.state.Current_Bus_Passenger_Details || [];
      if (stored.length > 0) return stored;
      return [
        {
          name: this.$store.getters.userDisplayName,
          phone: this.$store.getters.userPhone || "9876543210",
          gender: "male",
          seat_no: "L1",
        },
      ];
    },
    busName() {
      return this.local_bus_var.bus_name || this.local_bus_var.busname || "Express Bus";
    },
    busType() {
      return this.local_bus_var.bus_type || this.local_bus_var.bustype || "AC Sleeper";
    },
    fromCity() {
      return this.local_bus_var.from || this.local_bus_var.busfrom || "Chennai";
    },
    toCity() {
      return this.local_bus_var.to || this.local_bus_var.busto || "Bangalore";
    },
    departTime() {
      return this.local_bus_var.departure_time || this.local_bus_var.busdepartTime || "10:30 PM";
    },
    arriveTime() {
      return this.local_bus_var.arrival_time || this.local_bus_var.busarraiveTime || "06:00 AM";
    },
    journeyDate() {
      return this.$store.state.FixedDate || getLocalDateString();
    },
    formattedDate() {
      return formatDisplayDate(this.journeyDate) || this.journeyDate;
    },
    Base_price() {
      const rate = this.local_bus_var.price || this.local_bus_var.busSeatPrice || 850;
      return rate * this.pass_detail.length;
    },
    GST() {
      return Number((this.Base_price * 0.05).toFixed(2));
    },
    finalTotal() {
      return Math.max(0, Math.round(this.Base_price + this.GST - this.Discount));
    },
    formattedCardPreview() {
      const digits = (this.card.number || "").replace(/\D/g, "").slice(0, 16);
      const padded = digits.padEnd(16, "•");
      return padded.replace(/(.{4})/g, "$1 ").trim();
    },
  },
  methods: {
    formatPrice(val) {
      return formatCurrency(val);
    },
    getSeatLabel(seatNo) {
      if (!seatNo) return "Seat";
      const str = String(seatNo);
      if (str.startsWith("U")) return `Berth ${str}`;
      const num = parseInt(str.replace(/\D/g, ""), 10) || 0;
      return num % 4 === 1 ? `Berth ${str}` : `Seat ${str}`;
    },
    fetchCouponsFromDB() {
      this.loadingCoupons = true;
      EventServices.getCoupons()
        .then((res) => {
          this.loadingCoupons = false;
          if (res.data && res.data.status !== constant.ERROR_STATUS && res.data.data) {
            this.dbCoupons = res.data.data;
            this.applyPendingCoupon();
          }
        })
        .catch(() => {
          this.loadingCoupons = false;
        });
    },
    applyPendingCoupon() {
      let pending = "";
      try {
        pending = localStorage.getItem("wb_pending_coupon") || "";
      } catch (e) {}
      if (!pending) return;
      try {
        localStorage.removeItem("wb_pending_coupon");
      } catch (e) {}
      this.Copoun_val = pending;
      this.coupon_checker();
    },
    applyQuickCoupon(code) {
      if (this.appliedCouponCode === code && this.Discount > 0) {
        this.cancel_coupon();
        return;
      }
      this.Copoun_val = code;
      this.coupon_checker();
    },
    coupon_checker() {
      const code = (this.Copoun_val || "").trim().toUpperCase();
      if (!code) {
        this.cancel_coupon();
        return;
      }

      const match = this.dbCoupons.find(
        (c) => (c.code || "").toUpperCase() === code
      );

      if (!match) {
        this.Discount = 0;
        this.appliedCouponCode = "";
        this.couponSuccess = false;
        this.couponMessage = `Invalid coupon code "${code}". Select an active offer above.`;
        return;
      }

      if (this.Base_price < match.min_fare) {
        this.Discount = 0;
        this.appliedCouponCode = "";
        this.couponSuccess = false;
        this.couponMessage = `Requires a minimum base fare of ₹${match.min_fare} (current: ₹${this.Base_price}).`;
        return;
      }

      let calculated = match.discount_value;
      if (match.discount_type === "PERCENT") {
        calculated = (this.Base_price * match.discount_value) / 100;
        if (match.max_discount && calculated > match.max_discount) {
          calculated = match.max_discount;
        }
      }

      this.Discount = Math.round(calculated);
      this.appliedCouponCode = match.code;
      this.couponSuccess = true;
      this.couponMessage = `Coupon "${match.code}" applied! You saved ₹${this.Discount}.`;
    },
    cancel_coupon() {
      this.Discount = 0;
      this.Copoun_val = "";
      this.appliedCouponCode = "";
      this.couponMessage = "";
      this.couponSuccess = false;
    },
    completePayment() {
      this.paying = true;
      this.bookingError = "";

      const busInfo = this.local_bus_var || {};
      const busId = Number(busInfo.bus_id || busInfo.busid || 1);
      const totalPaid = this.finalTotal;
      const user = this.$store.state.currentUserInfo || {};

      let paymentMethod = `${this.selectedUPI} (UPI)`;
      if (this.activeTab === 1) paymentMethod = "Credit/Debit Card";
      else if (this.activeTab === 2) paymentMethod = `Net Banking (${this.selectedBank})`;

      const isCouponUsed = this.Discount > 0 && Boolean(this.appliedCouponCode);
      const couponCode = isCouponUsed ? this.appliedCouponCode : "";

      const passengersPayload = this.pass_detail.map((p, idx) => {
        const rawSeat = String(p.seat_no || "1").replace(/\D/g, "");
        const seatNum = parseInt(rawSeat, 10) || idx + 1;
        return {
          name: p.name || user.name || user.Name || `Passenger ${idx + 1}`,
          phone: p.phone || user.ph_nu || user.User_ph || "9876543210",
          gender: p.gender || "male",
          seat_id: seatNum,
          bus_id: busId,
          is_disabled: Boolean(p.is_disabled),
        };
      });

      const bookingPayload = {
        total_fare: Number(totalPaid),
        status: "Confirmed",
        payment_method: paymentMethod,
        coupon_code: couponCode,
        discount: Number(this.Discount || 0),
        travel_date: this.journeyDate,
        passengers: passengersPayload,
      };

      const buildLocalTicket = (ticketId) =>
        this.pass_detail.map((p) => ({
          ...p,
          ticket_id: ticketId,
          bus_id: busId,
          bus_name: p.bus_name || this.busName,
          bus_type: p.bus_type || this.busType,
          from: p.from || this.fromCity,
          to: p.to || this.toCity,
          departure_time: p.departure_time || this.departTime,
          arrival_time: p.arrival_time || this.arriveTime,
          date: p.date || this.journeyDate,
          travel_date: p.date || this.journeyDate,
          price: totalPaid,
          status: "Confirmed",
          payment_method: paymentMethod,
          coupon_code: isCouponUsed ? couponCode : "None",
          is_coupon_applied: isCouponUsed,
          discount_amount: this.Discount,
          booked_at: new Date().toISOString().replace("T", " ").slice(0, 19),
        }));

      EventServices.postBooking(bookingPayload)
        .then((res) => {
          if (res.data && res.data.status === constant.ERROR_STATUS) {
            this.paying = false;
            this.bookingError =
              res.data.errMsg || "Booking could not be completed. Please review your selected seats.";
            return;
          }
          const generatedId =
            res.data && res.data.ticket_id
              ? `R1-${res.data.ticket_id}`
              : `R1-${Math.floor(100000 + Math.random() * 900000)}`;
          const bookedData = buildLocalTicket(generatedId);
          this.$store.commit("all_data", bookedData);
          this.$store.commit("booked_seats_update", bookedData);
          this.$store.commit("clearPendingPassengers");
          this.paying = false;
          this.$router.push("/booked");
        })
        .catch(() => {
          this.paying = false;
          const fallbackId = `R1-${Math.floor(100000 + Math.random() * 900000)}`;
          const bookedData = buildLocalTicket(fallbackId);
          this.$store.commit("all_data", bookedData);
          this.$store.commit("booked_seats_update", bookedData);
          this.$store.commit("clearPendingPassengers");
          this.$router.push("/booked");
        });
    },
  },
  mounted() {
    const rawBus =
      (this.$store.state.Current_Selected_Bus_Info || [])[0] ||
      this.$store.state.Selecetd_Bus ||
      {};
    this.local_bus_var = { ...rawBus };
    this.fetchCouponsFromDB();
  },
};
</script>

<style scoped>
.back-circle-btn {
  background: #f1f5f9 !important;
  width: 38px !important;
  height: 38px !important;
}

.ssl-pill {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  font-size: 0.74rem;
  font-weight: 700;
}

.section-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #fff1f2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.section-icon-navy {
  background: #f1f5f9;
}

.section-title {
  font-family: "Outfit", sans-serif;
  font-size: 1.02rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
}

.section-sub {
  font-size: 0.75rem;
  color: #64748b;
}

.coupon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}

.coupon-ticket {
  text-align: left;
  padding: 11px 13px;
  border-radius: 12px;
  border: 1.5px dashed #cbd5e1;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.16s ease;
}

.coupon-shimmer-card {
  padding: 11px 13px;
  border-radius: 12px;
  border: 1.5px dashed #e2e8f0;
  background: #f8fafc;
}

.coupon-ticket:hover {
  border-color: #e11d48;
  background: #fff1f2;
}

.coupon-ticket.applied {
  border-style: solid;
  border-color: #059669;
  background: #ecfdf5;
}

.coupon-code {
  font-family: "Outfit", sans-serif;
  font-weight: 800;
  font-size: 0.85rem;
  color: #0f172a;
  letter-spacing: 0.02em;
}

.coupon-value {
  font-size: 0.8rem;
  font-weight: 700;
  color: #e11d48;
}

.coupon-ticket.applied .coupon-value {
  color: #059669;
}

.coupon-meta {
  font-size: 0.7rem;
  color: #64748b;
  margin-top: 2px;
}

.method-tabs {
  display: flex;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 12px;
  gap: 4px;
}

.method-tab {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 10px;
  border-radius: 9px;
  border: none;
  background: transparent;
  font-size: 0.82rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  transition: all 0.16s ease;
}

.method-tab.active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

.upi-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.upi-card {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 16px;
  border-radius: 14px;
  border: 1.5px solid #e2e8f0;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.16s ease;
}

.upi-card:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}

.upi-card.selected {
  border-color: #e11d48;
  background: #fff1f2;
}

.radio-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #cbd5e1;
  position: relative;
  flex-shrink: 0;
}

.radio-dot.checked {
  border-color: #e11d48;
}

.radio-dot.checked::after {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: #e11d48;
}

.upi-avatar {
  border: 1px solid #e2e8f0;
  background: #ffffff;
}

.upi-title {
  font-weight: 700;
  font-size: 0.9rem;
  color: #0f172a;
}

.upi-desc {
  font-size: 0.74rem;
  color: #64748b;
}

.fastest-badge {
  font-size: 0.7rem;
  font-weight: 700;
  color: #059669;
  background: #ecfdf5;
  padding: 3px 9px;
  border-radius: 999px;
}

.card-preview {
  background: linear-gradient(135deg, #0f172a 0%, #312e81 60%, #9f1239 100%);
  color: #ffffff;
  border-radius: 16px;
  padding: 20px 22px;
  box-shadow: 0 12px 24px -10px rgba(15, 23, 42, 0.35);
}

.card-preview-brand {
  font-family: "Outfit", sans-serif;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: rgba(255, 255, 255, 0.78);
}

.card-preview-number {
  font-family: "Outfit", sans-serif;
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.card-preview-lbl {
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.62);
}

.card-preview-val {
  font-size: 0.85rem;
  font-weight: 700;
}

.summary-sticky {
  position: sticky;
  top: 86px;
}

.summary-route-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
}

.mini-type-pill {
  font-size: 0.7rem;
  font-weight: 700;
  color: #e11d48;
  background: #fff1f2;
  padding: 2px 8px;
  border-radius: 999px;
}

.summary-time {
  font-family: "Outfit", sans-serif;
  font-size: 1rem;
  font-weight: 800;
  color: #0f172a;
}

.summary-city {
  font-size: 0.74rem;
  color: #64748b;
  font-weight: 600;
}

.summary-track {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 12px;
}

.track-dash {
  flex: 1;
  border-top: 1.5px dashed #cbd5e1;
  margin: 0 4px;
}

.summary-section-lbl {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
}

.passenger-row {
  border-bottom: 1px dashed #e2e8f0;
}

.passenger-row:last-child {
  border-bottom: none;
}

.seat-tag {
  font-size: 0.72rem;
  font-weight: 700;
  color: #e11d48;
  background: #fff1f2;
  padding: 3px 9px;
  border-radius: 6px;
}

.fare-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.86rem;
  color: #475569;
  padding: 5px 0;
}

.fare-row.discount {
  color: #059669;
}

.total-amount {
  font-family: "Outfit", sans-serif;
  font-size: 1.65rem;
  font-weight: 800;
  color: #059669;
  line-height: 1;
}
</style>
