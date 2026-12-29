<template>
  <div>
    <!-- Full-Bleed Atmospheric Hero Section -->
    <section class="hero-section">
      <div class="hero-pattern"></div>
      <div class="hero-inner wb-page-container">
        <div class="hero-badges mb-3">
          <span class="hero-badge">
            <v-icon size="13" color="#6EE7B7" class="mr-1">mdi-shield-check</v-icon>
            Verified Safe Fleet
          </span>
          <span class="hero-badge">
            <v-icon size="13" color="#FDE68A" class="mr-1">mdi-lightning-bolt</v-icon>
            Instant QR E-Tickets
          </span>
        </div>

        <h1 class="hero-title">
          Where are you traveling next?
        </h1>
        <p class="hero-subtitle">
          Compare top sleeper &amp; AC buses, pick your exact seat live, and save with exclusive promo codes.
        </p>
      </div>
    </section>

    <!-- Main Content Container -->
    <v-container class="wb-page-container search-overlap pb-12">
      <!-- Floating Search Bar Card -->
      <div class="search-card wb-card pa-4 pa-md-5 mb-4">
        <v-row align="center" dense>
          <!-- Origin -->
          <v-col cols="12" sm="5" md="3">
            <label class="search-label">From</label>
            <v-autocomplete
              v-model="source_val"
              :items="allRoute"
              outlined
              dense
              hide-details
              clearable
              prepend-inner-icon="mdi-map-marker-outline"
              color="primary"
              placeholder="Departure city"
              :loading="loadingRoutes"
            ></v-autocomplete>
          </v-col>

          <!-- Swap Button -->
          <v-col cols="12" sm="2" md="1" class="d-flex justify-center align-end pt-sm-5">
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  icon
                  v-bind="attrs"
                  v-on="on"
                  class="swap-btn"
                  @click="swapCities"
                >
                  <v-icon size="19" color="#E11D48">mdi-swap-horizontal</v-icon>
                </v-btn>
              </template>
              <span>Swap cities</span>
            </v-tooltip>
          </v-col>

          <!-- Destination -->
          <v-col cols="12" sm="5" md="3">
            <label class="search-label">To</label>
            <v-autocomplete
              v-model="desti_val"
              :items="allRoute"
              outlined
              dense
              hide-details
              clearable
              prepend-inner-icon="mdi-flag-variant-outline"
              color="primary"
              placeholder="Arrival city"
              :loading="loadingRoutes"
            ></v-autocomplete>
          </v-col>

          <!-- Date Picker -->
          <v-col cols="12" sm="7" md="3">
            <label class="search-label">Journey Date</label>
            <v-menu
              ref="menu"
              v-model="menu"
              :close-on-content-click="false"
              :return-value.sync="date"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  :value="formattedDateInput"
                  prepend-inner-icon="mdi-calendar-blank-outline"
                  readonly
                  outlined
                  dense
                  hide-details
                  color="primary"
                  v-bind="attrs"
                  v-on="on"
                ></v-text-field>
              </template>
              <v-date-picker
                v-model="date"
                no-title
                scrollable
                color="primary"
                :min="minimumAllowed"
                @change="onDateChange"
              >
                <v-spacer></v-spacer>
                <v-btn text color="grey darken-1" @click="menu = false">Cancel</v-btn>
                <v-btn
                  text
                  color="primary"
                  @click="
                    $refs.menu.save(date);
                    onDateChange(date);
                  "
                >
                  Apply
                </v-btn>
              </v-date-picker>
            </v-menu>
          </v-col>

          <!-- Quick Date Toggle -->
          <v-col cols="12" sm="5" md="2" class="pt-sm-5">
            <div class="day-toggle">
              <button
                type="button"
                :class="['day-btn', { active: isToday }]"
                @click="setToday"
              >
                Today
              </button>
              <button
                type="button"
                :class="['day-btn', { active: isTomorrow }]"
                @click="setTomorrow"
              >
                Tmrw
              </button>
            </div>
          </v-col>
        </v-row>
      </div>

      <!-- Popular Routes Strip -->
      <div class="d-flex flex-wrap align-center mb-6 popular-strip">
        <span class="popular-label mr-2">
          <v-icon size="14" color="#E11D48" class="mr-1">mdi-fire</v-icon>
          Popular:
        </span>
        <button
          v-for="route in popularRoutes"
          :key="route.from + '-' + route.to"
          type="button"
          :class="[
            'route-chip',
            {
              active:
                source_val === route.from && desti_val === route.to,
            },
          ]"
          @click="applyRoute(route.from, route.to)"
        >
          {{ route.from }} → {{ route.to }}
        </button>
        <button
          v-if="source_val || desti_val"
          type="button"
          class="route-chip route-chip-clear"
          @click="clearRoute"
        >
          Show All
        </button>
      </div>

      <!-- API Error Banner -->
      <v-alert
        v-if="fetchError"
        type="error"
        text
        prominent
        class="rounded-xl mb-5"
      >
        <div class="d-flex flex-wrap align-center justify-space-between">
          <span class="mr-3">
            Unable to load buses from the server. Make sure the Go backend is running on port 29020.
          </span>
          <v-btn small rounded depressed color="error" @click="fetchInitialData">
            <v-icon left small>mdi-refresh</v-icon> Retry
          </v-btn>
        </div>
      </v-alert>

      <!-- Results Component -->
      <User_Child
        :source.sync="source_val"
        :destination.sync="desti_val"
        :date_of_choice="date"
        :loading="loadingBuses"
        @refresh="fetchInitialData"
      />

      <!-- Why RouteOne Feature Strip -->
      <v-row class="mt-10" dense>
        <v-col cols="12" sm="4" v-for="feat in features" :key="feat.title">
          <div class="feature-card">
            <div class="feature-icon" :style="{ background: feat.bg }">
              <v-icon size="20" :color="feat.color">{{ feat.icon }}</v-icon>
            </div>
            <div>
              <div class="feature-title">{{ feat.title }}</div>
              <div class="feature-desc">{{ feat.desc }}</div>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import EventServices from "../../../services/EventServices.js";
import constant from "../../../constant/constant";
import User_Child from "./User_Child.vue";
import {
  getLocalDateString,
  getTomorrowDateString,
  formatDisplayDate,
} from "../../../utils/date";

export default {
  name: "UserJourney",
  components: {
    User_Child,
  },
  data() {
    const todayStr = getLocalDateString();
    const savedDate = this.$store.state.FixedDate;
    const initialDate =
      savedDate && savedDate >= todayStr ? savedDate : todayStr;
    return {
      date: initialDate,
      menu: false,
      minimumAllowed: todayStr,
      allRoute: [],
      source_val: "Chennai",
      desti_val: "Bangalore",
      loadingBuses: false,
      loadingRoutes: false,
      fetchError: false,
      popularRoutes: [
        { from: "Chennai", to: "Bangalore" },
        { from: "Chennai", to: "Coimbatore" },
        { from: "Bangalore", to: "Hyderabad" },
        { from: "Chennai", to: "Madurai" },
      ],
      features: [
        {
          icon: "mdi-shield-check-outline",
          color: "#059669",
          bg: "#ECFDF5",
          title: "Verified Operators",
          desc: "Clean, GPS-tracked buses reviewed by real passengers.",
        },
        {
          icon: "mdi-ticket-percent-outline",
          color: "#E11D48",
          bg: "#FFF1F2",
          title: "Best Fare Coupons",
          desc: "Live promo codes fetched straight from our offers database.",
        },
        {
          icon: "mdi-qrcode",
          color: "#4F46E5",
          bg: "#EEF2FF",
          title: "Instant QR Passes",
          desc: "Paperless boarding passes ready right after checkout.",
        },
      ],
    };
  },
  computed: {
    isToday() {
      return this.date === getLocalDateString();
    },
    isTomorrow() {
      return this.date === getTomorrowDateString();
    },
    formattedDateInput() {
      return formatDisplayDate(this.date) || this.date;
    },
  },
  methods: {
    setToday() {
      this.onDateChange(getLocalDateString());
    },
    setTomorrow() {
      this.onDateChange(getTomorrowDateString());
    },
    onDateChange(val) {
      const todayStr = getLocalDateString();
      const safeVal = val && val >= todayStr ? val : todayStr;
      this.date = safeVal;
      this.$store.commit("setFixedDate", safeVal);
    },
    swapCities() {
      const temp = this.source_val;
      this.source_val = this.desti_val;
      this.desti_val = temp;
    },
    applyRoute(from, to) {
      this.source_val = from;
      this.desti_val = to;
    },
    clearRoute() {
      this.source_val = "";
      this.desti_val = "";
    },
    fetchInitialData() {
      this.fetchError = false;
      this.loadingBuses = true;
      this.loadingRoutes = true;
      this.onDateChange(this.date);

      Promise.allSettled([
        EventServices.getAllBus(),
        EventServices.getRoutecity(),
      ]).then(([busRes, routeRes]) => {
        this.loadingBuses = false;
        this.loadingRoutes = false;

        if (
          busRes.status === "fulfilled" &&
          busRes.value.data &&
          busRes.value.data.status !== constant.ERROR_STATUS
        ) {
          this.$store.commit("busGetter", busRes.value.data.data || []);
        } else {
          this.fetchError = true;
        }

        if (
          routeRes.status === "fulfilled" &&
          routeRes.value.data &&
          routeRes.value.data.status !== constant.ERROR_STATUS
        ) {
          const cities = (routeRes.value.data.data || []).map(
            (item) => item.cityname
          );
          this.allRoute = cities;
          this.$store.commit("routeGetter", cities);
        }
      });
    },
  },
  mounted() {
    this.fetchInitialData();
  },
};
</script>

<style scoped>
.hero-section {
  position: relative;
  background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 48%, #9f1239 100%);
  color: #ffffff;
  padding: 40px 0 74px;
  overflow: hidden;
}

.hero-pattern {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 26px 26px;
  pointer-events: none;
}

.hero-inner {
  position: relative;
  z-index: 1;
}

.hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #f8fafc;
}

.hero-title {
  font-family: "Outfit", sans-serif;
  font-size: clamp(1.9rem, 3.6vw, 2.7rem);
  font-weight: 800;
  line-height: 1.12;
  margin-bottom: 10px;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.98rem;
  max-width: 600px;
  margin-bottom: 0;
}

.search-overlap {
  margin-top: -46px;
  position: relative;
  z-index: 2;
}

.search-card {
  box-shadow: 0 18px 40px -16px rgba(15, 23, 42, 0.18) !important;
  border-radius: 20px !important;
}

.search-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  margin-bottom: 5px;
}

.swap-btn {
  border: 1px solid #e2e8f0;
  background: #fff1f2 !important;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  width: 38px !important;
  height: 38px !important;
}

.swap-btn:hover {
  transform: rotate(180deg);
}

.day-toggle {
  display: flex;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 12px;
  height: 40px;
}

.day-btn {
  flex: 1;
  border: none;
  background: transparent;
  border-radius: 9px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #475569;
  cursor: pointer;
  transition: all 0.16s ease;
}

.day-btn.active {
  background: #0f172a;
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
}

.popular-strip {
  gap: 8px;
}

.popular-label {
  display: inline-flex;
  align-items: center;
  font-size: 0.78rem;
  font-weight: 700;
  color: #475569;
}

.route-chip {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.route-chip:hover {
  border-color: #fda4af;
  background: #fff1f2;
  color: #be123c;
}

.route-chip.active {
  background: #fff1f2;
  border-color: #e11d48;
  color: #e11d48;
}

.route-chip-clear {
  background: #f8fafc;
  color: #64748b;
}

.feature-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  height: 100%;
}

.feature-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.feature-title {
  font-family: "Outfit", sans-serif;
  font-weight: 700;
  font-size: 0.94rem;
  color: #0f172a;
  margin-bottom: 2px;
}

.feature-desc {
  font-size: 0.8rem;
  color: #64748b;
  line-height: 1.45;
}
</style>
