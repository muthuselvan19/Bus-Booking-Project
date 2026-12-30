<template>
  <header class="top-nav-bar">
    <div class="nav-content">
      <!-- Brand -->
      <div class="brand-link" @click="home" role="button" tabindex="0">
        <RouteOneLogo size="md" />
      </div>

      <v-spacer></v-spacer>

      <!-- Center Navigation Pills -->
      <nav class="nav-links-wrap d-none d-sm-flex">
        <button
          type="button"
          :class="['nav-pill', { active: isHomeActive }]"
          @click="home"
        >
          <v-icon size="17" class="mr-1" :color="isHomeActive ? '#E11D48' : '#64748B'">
            mdi-bus
          </v-icon>
          Bus Tickets
        </button>

        <button
          type="button"
          :class="['nav-pill', { active: isOffersActive }]"
          @click="offers"
        >
          <v-icon size="17" class="mr-1" :color="isOffersActive ? '#E11D48' : '#64748B'">
            mdi-ticket-percent-outline
          </v-icon>
          Offers
        </button>

        <button
          type="button"
          :class="['nav-pill', { active: isBookingsActive }]"
          @click="booking"
        >
          <v-badge
            dot
            :value="showBookingDot"
            color="#E11D48"
            overlap
            offset-x="6"
            offset-y="4"
          >
            <v-icon size="17" class="mr-1" :color="isBookingsActive ? '#E11D48' : '#64748B'">
              mdi-ticket-confirmation-outline
            </v-icon>
          </v-badge>
          My Bookings
        </button>
      </nav>

      <v-spacer class="d-none d-sm-block"></v-spacer>

      <!-- Right User Menu Popover -->
      <div class="d-flex align-center" style="gap: 8px;">
        <ThemeToggle />

        <!-- Mobile quick offers & booking buttons -->
        <v-btn
          icon
          small
          class="d-sm-none"
          :color="isOffersActive ? 'primary' : 'grey darken-1'"
          @click="offers"
        >
          <v-icon>mdi-ticket-percent-outline</v-icon>
        </v-btn>
        <v-btn
          icon
          small
          class="d-sm-none mr-1"
          :color="isBookingsActive ? 'primary' : 'grey darken-1'"
          @click="booking"
        >
          <v-badge dot :value="showBookingDot" color="#E11D48" overlap>
            <v-icon>mdi-ticket-confirmation-outline</v-icon>
          </v-badge>
        </v-btn>

        <v-menu
          v-model="menuOpen"
          offset-y
          left
          nudge-bottom="8"
          :close-on-content-click="false"
          transition="slide-y-transition"
        >
          <template v-slot:activator="{ on, attrs }">
            <button type="button" class="user-profile-trigger" v-bind="attrs" v-on="on">
              <div class="user-avatar-circle">{{ userInitial }}</div>
              <div class="d-none d-md-flex flex-column align-start mr-1">
                <span class="user-name-text text-truncate">{{ firstName }}</span>
              </div>
              <v-icon size="16" color="#64748B">
                {{ menuOpen ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
              </v-icon>
            </button>
          </template>

          <v-card width="280" class="wb-card pa-4" style="border-radius: 16px !important;">
            <div class="d-flex align-center mb-3">
              <div class="user-avatar-circle-lg mr-3">{{ userInitial }}</div>
              <div style="min-width: 0;">
                <div class="text-subtitle-2 font-weight-bold text-truncate" style="color: #0F172A;">
                  {{ fullName }}
                </div>
                <div class="text-caption text-truncate" style="color: #64748B;">
                  RouteOne Member
                </div>
              </div>
            </div>

            <v-divider class="mb-3"></v-divider>

            <div class="info-row mb-2" v-if="userPhone">
              <v-icon size="15" color="#64748B" class="mr-2">mdi-phone-outline</v-icon>
              <span>{{ userPhone }}</span>
            </div>
            <div class="info-row mb-3" v-if="userEmail">
              <v-icon size="15" color="#64748B" class="mr-2">mdi-email-outline</v-icon>
              <span class="text-truncate">{{ userEmail }}</span>
            </div>

            <v-btn
              block
              depressed
              small
              color="#F8FAFC"
              class="justify-start text-capitalize font-weight-medium mb-2 rounded-lg"
              style="color: #0F172A; border: 1px solid #E2E8F0;"
              @click="goOffersFromMenu"
            >
              <v-icon left size="16" color="#E11D48">mdi-ticket-percent-outline</v-icon>
              Offers &amp; Coupons
            </v-btn>

            <v-btn
              block
              depressed
              small
              color="#F8FAFC"
              class="justify-start text-capitalize font-weight-medium mb-2 rounded-lg"
              style="color: #0F172A; border: 1px solid #E2E8F0;"
              @click="goBookingsFromMenu"
            >
              <v-icon left size="16" color="#E11D48">mdi-ticket-confirmation-outline</v-icon>
              My Booked Tickets
            </v-btn>

            <v-btn
              block
              outlined
              small
              color="error"
              class="justify-start text-capitalize font-weight-bold rounded-lg"
              @click="logout"
            >
              <v-icon left size="16">mdi-logout</v-icon>
              Sign Out
            </v-btn>
          </v-card>
        </v-menu>
      </div>
    </div>

    <v-snackbar
      v-model="journeyAlertOpen"
      top
      right
      timeout="9000"
      color="#92400E"
      rounded="lg"
      elevation="8"
    >
      <div class="d-flex align-center">
        <v-icon size="20" color="#FDE68A" class="mr-3">mdi-bus-clock</v-icon>
        <div>
          <div class="font-weight-bold text-body-2">
            Your journey is about to start!
          </div>
          <div v-if="journeyAlertDetail" class="text-caption" style="opacity: 0.9;">
            {{ journeyAlertDetail }}
          </div>
        </div>
      </div>
      <template v-slot:action="{ attrs }">
        <v-btn
          v-if="!isBookingsActive"
          text
          small
          color="#FDE68A"
          class="text-capitalize font-weight-bold"
          v-bind="attrs"
          @click="openAlertedBooking"
        >
          View
        </v-btn>
        <v-btn
          icon
          small
          color="white"
          v-bind="attrs"
          @click="journeyAlertOpen = false"
        >
          <v-icon size="16">mdi-close</v-icon>
        </v-btn>
      </template>
    </v-snackbar>
  </header>
</template>

<script>
import RouteOneLogo from "../../common/RouteOneLogo.vue";
import ThemeToggle from "../../common/ThemeToggle.vue";
import EventServices from "../../../services/EventServices";
import constant from "../../../constant/constant";
import { hasTicketJourneyStarted } from "../../../utils/date";

const ALERTED_KEY = "routeone_started_alerts";

export default {
  name: "DashBoard",
  components: {
    RouteOneLogo,
    ThemeToggle,
  },
  data() {
    return {
      menuOpen: false,
      journeyAlertOpen: false,
      journeyAlertDetail: "",
      journeyCheckTimer: null,
    };
  },
  computed: {
    showBookingDot() {
      return Boolean(this.$store.state.hasNewBooking) && !this.isBookingsActive;
    },
    fullName() {
      return this.$store.getters.userDisplayName;
    },
    firstName() {
      return this.fullName.split(" ")[0] || "Account";
    },
    userPhone() {
      return this.$store.getters.userPhone;
    },
    userEmail() {
      return this.$store.getters.userEmail;
    },
    userInitial() {
      return (this.firstName || "P").charAt(0).toUpperCase();
    },
    isHomeActive() {
      return ["/home", "/seat", "/pay"].includes(this.$route.path);
    },
    isOffersActive() {
      return this.$route.path === "/offers";
    },
    isBookingsActive() {
      return this.$route.path === "/booked";
    },
  },
  watch: {
    "$route.path"(newPath) {
      this.menuOpen = false;
      if (newPath === "/booked") {
        this.$store.commit("clearNewBooking");
      }
    },
  },
  mounted() {
    if (this.$route.path === "/booked") {
      this.$store.commit("clearNewBooking");
    }
    this.checkJourneyStartAlerts();
    this.journeyCheckTimer = setInterval(() => {
      this.checkJourneyStartAlerts();
    }, 30000);
  },
  beforeDestroy() {
    if (this.journeyCheckTimer) {
      clearInterval(this.journeyCheckTimer);
      this.journeyCheckTimer = null;
    }
  },
  methods: {
    getAlertedKeys() {
      try {
        const raw = sessionStorage.getItem(ALERTED_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    },
    saveAlertedKeys(keys) {
      try {
        sessionStorage.setItem(ALERTED_KEY, JSON.stringify(keys));
      } catch (e) {}
    },
    evaluateTicketsForAlert(tickets) {
      if (!Array.isArray(tickets) || tickets.length === 0) return;
      const now = new Date();
      const alerted = this.getAlertedKeys();
      const newlyStarted = tickets.filter((t) => {
        if (!hasTicketJourneyStarted(t, now)) return false;
        const id = String(t.ticket_id || "").replace(/^R1-/i, "");
        const key = `${id}-${t.seat_no || t.seat_id}-${String(
          t.travel_date || t.date || ""
        ).slice(0, 10)}`;
        return !alerted.includes(key);
      });

      if (newlyStarted.length === 0) return;

      const updated = [
        ...alerted,
        ...newlyStarted.map((t) => {
          const id = String(t.ticket_id || "").replace(/^R1-/i, "");
          return `${id}-${t.seat_no || t.seat_id}-${String(
            t.travel_date || t.date || ""
          ).slice(0, 10)}`;
        }),
      ];
      this.saveAlertedKeys(updated);

      const first = newlyStarted[0];
      const route =
        first.from && first.to ? `${first.from} → ${first.to}` : "";
      const seat = first.seat_no || first.seat_id ? `Seat ${first.seat_no || first.seat_id}` : "";
      this.journeyAlertDetail =
        newlyStarted.length === 1
          ? [route, seat].filter(Boolean).join(" • ")
          : `${newlyStarted.length} tickets for today have reached departure time.`;
      this.journeyAlertOpen = true;
    },
    checkJourneyStartAlerts() {
      const phone = this.userPhone;
      if (!phone) return;
      const stored = this.$store.state.All_Bus_Pass_Detail || [];
      if (stored.length > 0) {
        this.evaluateTicketsForAlert(stored);
      }
      EventServices.getUserBookings(phone)
        .then((res) => {
          if (
            res.data &&
            res.data.status !== constant.ERROR_STATUS &&
            Array.isArray(res.data.data)
          ) {
            this.evaluateTicketsForAlert(res.data.data);
          }
        })
        .catch(() => {});
    },
    openAlertedBooking() {
      this.journeyAlertOpen = false;
      this.booking();
    },
    home() {
      if (this.$route.path !== "/home") {
        this.$router.push("/home");
      }
    },
    offers() {
      if (this.$route.path !== "/offers") {
        this.$router.push("/offers");
      }
    },
    goOffersFromMenu() {
      this.menuOpen = false;
      this.offers();
    },
    booking() {
      this.$store.commit("clearNewBooking");
      if (this.$route.path !== "/booked") {
        this.$router.push("/booked");
      }
    },
    goBookingsFromMenu() {
      this.menuOpen = false;
      this.booking();
    },
    logout() {
      this.menuOpen = false;
      this.$store.commit("userinfoFound", {});
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.top-nav-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  height: 66px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
}

.nav-content {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
}

.brand-link {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  transition: opacity 0.15s ease;
}

.brand-link:hover {
  opacity: 0.86;
}

.brand-logo-wrap {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
  margin-right: 11px;
  flex-shrink: 0;
}

.brand-img {
  width: 100%;
  height: 100%;
}

.brand-text-wrap {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.brand-main-title {
  font-family: "Outfit", sans-serif;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.02em;
}

.brand-subtitle {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #e11d48;
  margin-top: 2px;
}

.nav-links-wrap {
  display: flex;
  align-items: center;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 9999px;
  gap: 2px;
}

.nav-pill {
  display: inline-flex;
  align-items: center;
  padding: 7px 16px;
  border-radius: 9999px;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.nav-pill:hover {
  color: #0f172a;
}

.nav-pill.active {
  background: #ffffff;
  color: #e11d48;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.09);
}

.user-profile-trigger {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px 4px 4px;
  border: 1px solid #e2e8f0;
  border-radius: 9999px;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.16s ease;
}

.user-profile-trigger:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}

.user-avatar-circle {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e11d48 0%, #f97316 100%);
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
}

.user-avatar-circle-lg {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e11d48 0%, #f97316 100%);
  color: #ffffff;
  font-size: 1.05rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-name-text {
  font-size: 0.83rem;
  font-weight: 600;
  color: #0f172a;
  max-width: 110px;
  line-height: 1.1;
}

.info-row {
  display: flex;
  align-items: center;
  font-size: 0.8rem;
  color: #334155;
}
</style>
