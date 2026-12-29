<template>
  <div>
    <!-- Results Toolbar -->
    <div class="results-toolbar wb-card pa-4 mb-4">
      <div class="d-flex flex-wrap align-center justify-space-between" style="gap: 12px;">
        <div class="d-flex align-center flex-wrap">
          <div class="route-heading">
            <template v-if="source || destination">
              <span>{{ source || "Any City" }}</span>
              <v-icon size="16" color="#E11D48" class="mx-2">mdi-arrow-right</v-icon>
              <span>{{ destination || "Any City" }}</span>
            </template>
            <template v-else>
              <span>All Available Routes</span>
            </template>
          </div>
          <span class="date-pill ml-sm-3" v-if="date_of_choice">
            {{ formattedDate }}
          </span>
          <span class="count-pill ml-2">
            {{ displayedBusList.length }} bus{{ displayedBusList.length === 1 ? "" : "es" }}
          </span>
        </div>

        <div class="d-flex align-center flex-wrap" style="gap: 8px;">
          <v-select
            v-model="sortBy"
            :items="sortOptions"
            item-text="label"
            item-value="value"
            dense
            outlined
            hide-details
            prepend-inner-icon="mdi-sort"
            class="sort-select"
          ></v-select>

          <v-btn
            small
            rounded
            outlined
            color="secondary"
            class="text-capitalize font-weight-semibold"
            style="border-color: #CBD5E1; height: 36px;"
            :loading="loading"
            @click="$emit('refresh')"
          >
            <v-icon left size="15">mdi-refresh</v-icon>
            Refresh
          </v-btn>
        </div>
      </div>

      <!-- Filter Chips -->
      <div class="d-flex flex-wrap align-center mt-3 pt-3 filter-row" v-if="Buses_Available.length > 0">
        <span class="filter-label mr-2">Coach type:</span>
        <button
          v-for="opt in filterOptions"
          :key="opt.value"
          type="button"
          :class="['filter-chip', { active: selectedTypeFilter === opt.value }]"
          @click="selectedTypeFilter = opt.value"
        >
          <v-icon v-if="opt.icon" size="13" class="mr-1" :color="selectedTypeFilter === opt.value ? '#FFFFFF' : '#64748B'">
            {{ opt.icon }}
          </v-icon>
          {{ opt.label }}
        </button>
      </div>
    </div>

    <!-- Shimmer Bus Card Skeletons -->
    <div v-if="loading" aria-busy="true" aria-label="Loading buses">
      <div v-for="n in 4" :key="'skel-' + n" class="bus-card wb-card pa-5 mb-4">
        <v-row no-gutters align="center">
          <v-col cols="12" md="4" class="pr-md-4 mb-4 mb-md-0">
            <div class="d-flex align-start">
              <div class="shimmer mr-3" style="width: 44px; height: 44px; border-radius: 13px; flex-shrink: 0;"></div>
              <div class="flex-grow-1">
                <div class="d-flex align-center mb-2" style="gap: 8px;">
                  <div class="shimmer" style="height: 18px; width: 58%;"></div>
                  <div class="shimmer" style="height: 18px; width: 42px; border-radius: 6px;"></div>
                </div>
                <div class="shimmer mb-2" style="height: 16px; width: 44%;"></div>
                <div class="d-flex" style="gap: 8px;">
                  <div class="shimmer shimmer-pill" style="height: 12px; width: 38px;"></div>
                  <div class="shimmer shimmer-pill" style="height: 12px; width: 52px;"></div>
                  <div class="shimmer shimmer-pill" style="height: 12px; width: 58px;"></div>
                </div>
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="5" class="px-md-3 mb-4 mb-md-0">
            <div class="timeline-box">
              <div>
                <div class="shimmer mb-2" style="height: 18px; width: 72px;"></div>
                <div class="shimmer" style="height: 12px; width: 54px;"></div>
              </div>
              <div class="flex-grow-1 px-4">
                <div class="shimmer mx-auto mb-2" style="height: 10px; width: 44px;"></div>
                <div class="shimmer" style="height: 4px; width: 100%; border-radius: 99px;"></div>
              </div>
              <div class="d-flex flex-column align-end">
                <div class="shimmer mb-2" style="height: 18px; width: 72px;"></div>
                <div class="shimmer" style="height: 12px; width: 54px;"></div>
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="3" class="pl-md-4 price-col">
            <div class="mb-3 d-flex flex-column align-md-end">
              <div class="shimmer mb-1" style="height: 10px; width: 56px;"></div>
              <div class="shimmer" style="height: 26px; width: 88px;"></div>
            </div>
            <div class="shimmer shimmer-pill" style="height: 40px; width: 142px;"></div>
          </v-col>
        </v-row>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="displayedBusList.length === 0" class="wb-card pa-10 text-center">
      <div class="empty-icon mx-auto mb-4">
        <v-icon size="34" color="#E11D48">mdi-bus-alert</v-icon>
      </div>
      <h3 class="text-h6 font-weight-bold mb-1" style="color: #0F172A;">
        No buses match this search
      </h3>
      <p class="text-body-2 mb-5 mx-auto" style="color: #64748B; max-width: 440px;">
        Try a popular route like <strong>Chennai → Bangalore</strong> or view all available buses across routes.
      </p>
      <div class="d-flex flex-wrap justify-center" style="gap: 10px;">
        <v-btn
          rounded
          depressed
          class="wb-btn-gradient text-capitalize font-weight-bold px-6"
          @click="selectPopularRoute('Chennai', 'Bangalore')"
        >
          Chennai → Bangalore
        </v-btn>
        <v-btn
          rounded
          outlined
          color="secondary"
          class="text-capitalize font-weight-bold px-6"
          style="border-color: #CBD5E1;"
          @click="showAllBuses"
        >
          View All Buses
        </v-btn>
      </div>
    </div>

    <!-- Bus Cards -->
    <div v-else>
      <article
        v-for="bus in displayedBusList"
        :key="bus.busid"
        class="bus-card wb-card wb-card-interactive mb-4"
      >
        <v-row no-gutters align="center" class="pa-5">
          <!-- Operator Details -->
          <v-col cols="12" md="4" class="pr-md-4 mb-4 mb-md-0">
            <div class="d-flex align-start">
              <div class="operator-monogram mr-3" :style="{ background: getAvatarColor(bus.busid) }">
                {{ getInitials(bus.busname) }}
              </div>
              <div style="min-width: 0;">
                <div class="d-flex align-center flex-wrap mb-1" style="gap: 6px;">
                  <h3 class="operator-name text-truncate">{{ bus.busname }}</h3>
                  <span class="rating-pill tabular-nums" :class="getRatingClass(bus.busrating)">
                    <v-icon size="11" color="white" class="mr-1">mdi-star</v-icon>
                    {{ Number(bus.busrating || 4).toFixed(1) }}
                  </span>
                </div>
                <div class="d-flex align-center flex-wrap" style="gap: 6px;">
                  <span class="type-pill">{{ bus.bustype }}</span>
                  <span class="bus-id-text tabular-nums">Bus #{{ bus.busid }}</span>
                </div>
                <div class="amenity-row mt-2">
                  <span v-if="isAC(bus.bustype)" class="amenity-tag">
                    <v-icon size="12" color="#0284C7" class="mr-1">mdi-snowflake</v-icon> AC
                  </span>
                  <span v-if="isSleeper(bus.bustype)" class="amenity-tag">
                    <v-icon size="12" color="#7C3AED" class="mr-1">mdi-bed</v-icon> Sleeper
                  </span>
                  <span class="amenity-tag">
                    <v-icon size="12" color="#059669" class="mr-1">mdi-power-plug-outline</v-icon> Charging
                  </span>
                </div>
              </div>
            </div>
          </v-col>

          <!-- Timeline -->
          <v-col cols="12" md="5" class="px-md-3 mb-4 mb-md-0">
            <div class="timeline-box">
              <div class="time-point">
                <div class="time-val tabular-nums">{{ bus.busdepartTime }}</div>
                <div class="city-val">{{ bus.busfrom }}</div>
              </div>

              <div class="timeline-middle">
                <span class="duration-label tabular-nums">
                  {{ getDuration(bus.busdepartTime, bus.busarraiveTime) }}
                </span>
                <div class="timeline-track">
                  <span class="track-dot"></span>
                  <span class="track-line"></span>
                  <v-icon size="15" color="#E11D48">mdi-bus</v-icon>
                  <span class="track-line"></span>
                  <span class="track-dot end"></span>
                </div>
                <span class="direct-label">Direct</span>
              </div>

              <div class="time-point text-right">
                <div class="time-val tabular-nums">{{ bus.busarraiveTime }}</div>
                <div class="city-val">{{ bus.busto }}</div>
              </div>
            </div>
          </v-col>

          <!-- Price & CTA -->
          <v-col cols="12" md="3" class="pl-md-4 price-col">
            <div class="price-block mb-3">
              <span class="price-caption">Starts from</span>
              <span class="price-amount tabular-nums">₹{{ formatPrice(bus.busSeatPrice) }}</span>
              <span class="price-unit">/ seat</span>
            </div>
            <v-btn
              rounded
              depressed
              class="wb-btn-gradient text-capitalize font-weight-bold px-6 select-seat-btn"
              @click="selectBus(bus)"
            >
              Select Seats
              <v-icon right size="16">mdi-arrow-right</v-icon>
            </v-btn>
          </v-col>
        </v-row>
      </article>
    </div>
  </div>
</template>

<script>
import {
  formatDisplayDate,
  computeDurationLabel,
  parseTimeToMinutes,
  formatCurrency,
} from "../../../utils/date";

const AVATAR_PALETTES = [
  "linear-gradient(135deg, #E11D48 0%, #BE123C 100%)",
  "linear-gradient(135deg, #0F172A 0%, #334155 100%)",
  "linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)",
  "linear-gradient(135deg, #059669 0%, #047857 100%)",
  "linear-gradient(135deg, #D97706 0%, #B45309 100%)",
];

export default {
  name: "UserChild",
  props: {
    source: String,
    destination: String,
    date_of_choice: String,
    loading: Boolean,
  },
  data() {
    return {
      Buses_Available: [],
      selectedTypeFilter: "ALL",
      sortBy: "price_asc",
      filterOptions: [
        { label: "All Buses", value: "ALL", icon: "" },
        { label: "AC Sleeper", value: "AC Sleeper", icon: "mdi-bed" },
        { label: "All AC", value: "AC", icon: "mdi-snowflake" },
        { label: "Non-AC", value: "Non-AC", icon: "mdi-fan" },
      ],
      sortOptions: [
        { label: "Cheapest First", value: "price_asc" },
        { label: "Highest Rated", value: "rating_desc" },
        { label: "Earliest Departure", value: "time_asc" },
      ],
    };
  },
  computed: {
    formattedDate() {
      return formatDisplayDate(this.date_of_choice);
    },
    displayedBusList() {
      let list = [...this.Buses_Available];

      if (this.selectedTypeFilter === "AC Sleeper") {
        list = list.filter((b) =>
          (b.bustype || "").toLowerCase().includes("sleeper")
        );
      } else if (this.selectedTypeFilter === "AC") {
        list = list.filter(
          (b) =>
            (b.bustype || "").toLowerCase().includes("ac") &&
            !(b.bustype || "").toLowerCase().includes("non-ac")
        );
      } else if (this.selectedTypeFilter === "Non-AC") {
        list = list.filter((b) =>
          (b.bustype || "").toLowerCase().includes("non-ac")
        );
      }

      if (this.sortBy === "price_asc") {
        list.sort((a, b) => (a.busSeatPrice || 0) - (b.busSeatPrice || 0));
      } else if (this.sortBy === "rating_desc") {
        list.sort((a, b) => (b.busrating || 0) - (a.busrating || 0));
      } else if (this.sortBy === "time_asc") {
        list.sort(
          (a, b) =>
            parseTimeToMinutes(a.busdepartTime) -
            parseTimeToMinutes(b.busdepartTime)
        );
      }

      return list;
    },
  },
  watch: {
    source() {
      this.search();
    },
    destination() {
      this.search();
    },
    "$store.state.AllBusData": {
      handler() {
        this.search();
      },
      immediate: true,
    },
  },
  methods: {
    search() {
      const src = (this.source || "").trim().toLowerCase();
      const dest = (this.destination || "").trim().toLowerCase();
      const busList = this.$store.state.AllBusData || [];

      if (!src && !dest) {
        this.Buses_Available = busList;
        return;
      }

      this.Buses_Available = busList.filter((bus) => {
        const fromMatch = !src || (bus.busfrom || "").toLowerCase() === src;
        const toMatch = !dest || (bus.busto || "").toLowerCase() === dest;
        return fromMatch && toMatch;
      });
    },
    selectBus(picked) {
      if (!picked) return;
      this.$store.commit("busSelected", picked);
      this.$store.commit("picked_Bus", [picked]);
      if (this.date_of_choice) {
        this.$store.commit("setFixedDate", this.date_of_choice);
      }
      this.$router.push("/seat");
    },
    selectPopularRoute(from, to) {
      this.selectedTypeFilter = "ALL";
      this.$emit("update:source", from);
      this.$emit("update:destination", to);
    },
    showAllBuses() {
      this.selectedTypeFilter = "ALL";
      this.$emit("update:source", "");
      this.$emit("update:destination", "");
    },
    getInitials(name) {
      if (!name) return "R1";
      const parts = String(name).trim().split(/\s+/);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return parts[0].substring(0, 2).toUpperCase();
    },
    getAvatarColor(id) {
      return AVATAR_PALETTES[(Number(id) || 0) % AVATAR_PALETTES.length];
    },
    getRatingClass(rating) {
      const r = Number(rating || 0);
      if (r >= 4.4) return "rating-high";
      if (r >= 3.8) return "rating-mid";
      return "rating-low";
    },
    isAC(type) {
      const t = (type || "").toLowerCase();
      return t.includes("ac") && !t.includes("non-ac");
    },
    isSleeper(type) {
      return (type || "").toLowerCase().includes("sleeper");
    },
    getDuration(depart, arrive) {
      return computeDurationLabel(depart, arrive);
    },
    formatPrice(amount) {
      return formatCurrency(amount);
    },
  },
  mounted() {
    this.search();
  },
};
</script>

<style scoped>
.results-toolbar {
  border-radius: 16px !important;
}

.route-heading {
  font-family: "Outfit", sans-serif;
  font-size: 1.08rem;
  font-weight: 800;
  color: #0f172a;
  display: inline-flex;
  align-items: center;
}

.date-pill {
  font-size: 0.76rem;
  font-weight: 600;
  color: #475569;
  background: #f1f5f9;
  padding: 4px 10px;
  border-radius: 999px;
}

.count-pill {
  font-size: 0.74rem;
  font-weight: 700;
  color: #e11d48;
  background: #fff1f2;
  padding: 4px 10px;
  border-radius: 999px;
}

.sort-select {
  max-width: 195px;
  font-size: 0.8rem;
}

.filter-row {
  border-top: 1px dashed #e2e8f0;
  gap: 8px;
}

.filter-label {
  font-size: 0.74rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.filter-chip:hover {
  border-color: #cbd5e1;
  background: #f1f5f9;
}

.filter-chip.active {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}

.empty-icon {
  width: 68px;
  height: 68px;
  border-radius: 20px;
  background: #fff1f2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bus-card {
  border-radius: 18px !important;
}

.operator-monogram {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  color: #ffffff;
  font-family: "Outfit", sans-serif;
  font-weight: 800;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 10px -2px rgba(15, 23, 42, 0.18);
}

.operator-name {
  font-family: "Outfit", sans-serif;
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
  line-height: 1.2;
}

.rating-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 6px;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 700;
}

.rating-high {
  background: #059669;
}

.rating-mid {
  background: #0d9488;
}

.rating-low {
  background: #d97706;
}

.type-pill {
  font-size: 0.73rem;
  font-weight: 600;
  color: #475569;
  background: #f1f5f9;
  padding: 2px 9px;
  border-radius: 6px;
}

.bus-id-text {
  font-size: 0.72rem;
  color: #94a3b8;
  font-weight: 500;
}

.amenity-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.amenity-tag {
  display: inline-flex;
  align-items: center;
  font-size: 0.71rem;
  font-weight: 600;
  color: #64748b;
}

.timeline-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 14px;
  padding: 12px 16px;
}

.time-val {
  font-family: "Outfit", sans-serif;
  font-size: 1.08rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
}

.city-val {
  font-size: 0.76rem;
  color: #64748b;
  font-weight: 600;
  margin-top: 2px;
}

.timeline-middle {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 12px;
}

.duration-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 3px;
}

.timeline-track {
  width: 100%;
  display: flex;
  align-items: center;
}

.track-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #94a3b8;
}

.track-dot.end {
  background: #e11d48;
}

.track-line {
  flex: 1;
  border-top: 1.5px dashed #cbd5e1;
  margin: 0 5px;
}

.direct-label {
  font-size: 0.66rem;
  color: #94a3b8;
  font-weight: 600;
  margin-top: 2px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.price-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
}

@media (max-width: 959px) {
  .price-col {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    border-top: 1px dashed #e2e8f0;
    padding-top: 14px;
  }
  .price-block {
    margin-bottom: 0 !important;
  }
}

.price-block {
  text-align: right;
}

@media (max-width: 959px) {
  .price-block {
    text-align: left;
  }
}

.price-caption {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  color: #94a3b8;
  line-height: 1;
  margin-bottom: 2px;
}

.price-amount {
  font-family: "Outfit", sans-serif;
  font-size: 1.55rem;
  font-weight: 800;
  color: #059669;
  line-height: 1.05;
}

.price-unit {
  font-size: 0.72rem;
  color: #64748b;
  font-weight: 600;
  margin-left: 2px;
}

.select-seat-btn {
  height: 40px !important;
}
</style>
