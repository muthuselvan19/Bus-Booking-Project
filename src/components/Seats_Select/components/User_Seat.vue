<template>
  <v-container class="wb-page-container mt-5 pb-16">
    <!-- Booking Progress Stepper -->
    <BookingStepper :current-step="2" />

    <!-- Bus Summary Header -->
    <div class="wb-card pa-5 mb-5">
      <div class="d-flex flex-wrap align-center justify-space-between" style="gap: 14px;">
        <div class="d-flex align-center">
          <v-btn
            icon
            class="mr-3 back-circle-btn"
            @click="$router.push('/home')"
          >
            <v-icon size="20" color="#0F172A">mdi-arrow-left</v-icon>
          </v-btn>
          <div>
            <div class="d-flex align-center flex-wrap" style="gap: 8px;">
              <h1 class="text-h5 font-weight-bold mb-0" style="color: #0F172A;">
                {{ Current_Bus.busname || "Express Bus" }}
              </h1>
              <span class="bus-type-pill">
                {{ Current_Bus.bustype || "AC Sleeper" }}
              </span>
            </div>
            <div class="d-flex align-center flex-wrap mt-1" style="gap: 10px; font-size: 0.8rem; color: #64748B;">
              <span>Bus #{{ Current_Bus.busid || 1 }}</span>
              <span>•</span>
              <span class="font-weight-semibold" style="color: #0F172A;">
                {{ formattedDate }}
              </span>
              <span>•</span>
              <span class="font-weight-semibold" style="color: #059669;">
                {{ totalAvailableCount }} seats left
              </span>
            </div>
          </div>
        </div>

        <div class="d-flex align-center flex-wrap" style="gap: 16px;">
          <div class="route-mini-pill">
            <span class="font-weight-bold" style="color: #0F172A;">
              {{ Current_Bus.busfrom }}
            </span>
            <span class="mx-2" style="color: #94A3B8;">{{ Current_Bus.busdepartTime }}</span>
            <v-icon size="15" color="#E11D48" class="mx-1">mdi-arrow-right</v-icon>
            <span class="font-weight-bold" style="color: #0F172A;">
              {{ Current_Bus.busto }}
            </span>
            <span class="ml-2" style="color: #94A3B8;">{{ Current_Bus.busarraiveTime }}</span>
          </div>
          <div class="price-pill tabular-nums">
            ₹{{ formatPrice(Current_Bus.busSeatPrice || 850) }} <span>/ seat</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Legend Strip -->
    <div class="wb-card pa-3 mb-6 d-flex justify-center align-center flex-wrap legend-strip">
      <div class="legend-item">
        <v-icon size="15" color="#475569" class="mr-1">mdi-bed</v-icon>
        Sleeper
      </div>
      <div class="legend-item">
        <v-icon size="15" color="#475569" class="mr-1">mdi-seat</v-icon>
        Seater
      </div>
      <span class="legend-sep d-none d-sm-inline-block"></span>
      <div class="legend-item">
        <span class="legend-box available"></span>
        Available
      </div>
      <div class="legend-item">
        <span class="legend-box selected"></span>
        Selected
      </div>
      <div class="legend-item">
        <span class="legend-box booked-male"></span>
        Booked (M)
      </div>
      <div class="legend-item">
        <span class="legend-box booked-female"></span>
        Booked (F)
      </div>
      <div class="legend-item">
        <span class="legend-box female-only"></span>
        Female Only
      </div>
      <div class="legend-item">
        <span class="legend-box reserved-pwd"></span>
        Disabled Reserved (2)
      </div>
    </div>

    <!-- Shimmer Seat Deck Skeletons -->
    <v-row v-if="loadingSeats" justify="center" align="stretch" aria-busy="true" aria-label="Loading seats">
      <v-col v-for="deck in 2" :key="'dskel-' + deck" cols="12" md="6" lg="5" class="d-flex">
        <div class="wb-card bus-deck-card pa-5 flex-grow-1">
          <div class="d-flex align-center justify-space-between pb-3 mb-4 deck-header">
            <div class="d-flex align-center">
              <div class="shimmer mr-3" style="width: 36px; height: 36px; border-radius: 10px;"></div>
              <div>
                <div class="shimmer mb-2" style="height: 16px; width: 96px;"></div>
                <div class="shimmer" style="height: 11px; width: 150px;"></div>
              </div>
            </div>
            <div class="shimmer shimmer-pill" style="height: 24px; width: 64px;"></div>
          </div>

          <div class="shimmer mx-auto mb-4 shimmer-pill" style="height: 5px; width: 62%;"></div>

          <v-row dense class="pa-1">
            <v-col v-for="n in 20" :key="'sskel-' + deck + '-' + n" cols="3" class="pa-1">
              <div v-if="n % 4 === 2" style="height: 68px;"></div>
              <div v-else class="shimmer" style="height: 68px; border-radius: 10px;"></div>
            </v-col>
          </v-row>
        </div>
      </v-col>
    </v-row>

    <!-- Decks Grid -->
    <v-row v-else justify="center" align="stretch">
      <!-- Lower Deck -->
      <v-col cols="12" md="6" lg="5" class="d-flex">
        <div class="wb-card bus-deck-card pa-5 flex-grow-1 d-flex flex-column">
          <div class="deck-header d-flex align-center justify-space-between pb-3 mb-4">
            <div class="d-flex align-center">
              <div class="deck-icon mr-3">
                <v-icon size="18" color="#E11D48">mdi-bus</v-icon>
              </div>
              <div>
                <h2 class="deck-title">Lower Deck</h2>
                <span class="deck-sub">Window Sleeper • Aisle Seater • {{ lowerAvailableCount }} free</span>
              </div>
            </div>
            <div class="driver-badge" title="Front of bus">
              <v-icon size="16" color="#475569">mdi-steering</v-icon>
              <span class="ml-1">Front</span>
            </div>
          </div>

          <div class="deck-windshield mb-4"></div>

          <v-row class="pa-1 flex-grow-1 align-content-start" dense justify="center">
            <v-col
              v-for="seat in no_of_seats"
              :key="'lower-' + seat"
              cols="3"
              class="pa-1"
            >
              <div v-if="seat % 4 === 2" class="aisle-space">
                <div class="aisle-dash"></div>
              </div>

              <div
                v-else-if="seat % 4 === 1"
                class="seat-berth sleeper-berth"
                :class="getSeatClass(seat)"
                @click="toggleSeat(seat, 'lower')"
              >
                <v-tooltip top>
                  <template v-slot:activator="{ on, attrs }">
                    <div v-bind="attrs" v-on="on" class="seat-inner">
                      <div class="sleeper-pillow"></div>
                      <v-icon size="15" :color="getSeatIconColor(seat)">
                        {{ getSeatIcon(seat, 'lower') }}
                      </v-icon>
                      <span class="seat-label tabular-nums">L{{ seat }}</span>
                    </div>
                  </template>
                  <span>{{ getSeatTooltip(seat, 'lower') }}</span>
                </v-tooltip>
              </div>

              <div
                v-else
                class="seat-berth seater-seat"
                :class="getSeatClass(seat)"
                @click="toggleSeat(seat, 'lower')"
              >
                <v-tooltip top>
                  <template v-slot:activator="{ on, attrs }">
                    <div v-bind="attrs" v-on="on" class="seat-inner">
                      <div class="seater-headrest"></div>
                      <v-icon size="15" :color="getSeatIconColor(seat)">
                        {{ getSeatIcon(seat, 'lower') }}
                      </v-icon>
                      <span class="seat-label tabular-nums">L{{ seat }}</span>
                    </div>
                  </template>
                  <span>{{ getSeatTooltip(seat, 'lower') }}</span>
                </v-tooltip>
              </div>
            </v-col>
          </v-row>
        </div>
      </v-col>

      <!-- Upper Deck -->
      <v-col cols="12" md="6" lg="5" class="d-flex">
        <div class="wb-card bus-deck-card pa-5 flex-grow-1 d-flex flex-column">
          <div class="deck-header d-flex align-center justify-space-between pb-3 mb-4">
            <div class="d-flex align-center">
              <div class="deck-icon deck-icon-purple mr-3">
                <v-icon size="18" color="#7C3AED">mdi-bed</v-icon>
              </div>
              <div>
                <h2 class="deck-title">Upper Deck</h2>
                <span class="deck-sub">All Sleeper Berths (1+2) • {{ upperAvailableCount }} free</span>
              </div>
            </div>
            <span class="upper-pill">
              <v-icon size="12" color="#7C3AED" class="mr-1">mdi-bed</v-icon>
              Sleeper
            </span>
          </div>

          <div class="deck-windshield mb-4"></div>

          <v-row class="pa-1 flex-grow-1 align-content-start" dense justify="center">
            <v-col
              v-for="seat in no_of_seats_upper"
              :key="'upper-' + seat"
              cols="3"
              class="pa-1"
            >
              <div v-if="seat % 4 === 2" class="aisle-space">
                <div class="aisle-dash"></div>
              </div>

              <div
                v-else
                class="seat-berth sleeper-berth"
                :class="getSeatClass(seat)"
                @click="toggleSeat(seat, 'upper')"
              >
                <v-tooltip top>
                  <template v-slot:activator="{ on, attrs }">
                    <div v-bind="attrs" v-on="on" class="seat-inner">
                      <div class="sleeper-pillow"></div>
                      <v-icon size="15" :color="getSeatIconColor(seat)">
                        {{ getSeatIcon(seat, 'upper') }}
                      </v-icon>
                      <span class="seat-label tabular-nums">U{{ seat }}</span>
                    </div>
                  </template>
                  <span>{{ getSeatTooltip(seat, 'upper') }}</span>
                </v-tooltip>
              </div>
            </v-col>
          </v-row>
        </div>
      </v-col>
    </v-row>

    <!-- Bottom Floating Action Bar -->
    <v-slide-y-reverse-transition>
      <div
        v-if="allSelectedSeats.length > 0"
        class="floating-action-bar"
      >
        <div class="d-flex align-center flex-wrap" style="gap: 10px;">
          <div class="selected-count-badge tabular-nums">
            {{ allSelectedSeats.length }}
          </div>
          <div>
            <div class="d-flex align-center flex-wrap" style="gap: 5px;">
              <span
                v-for="s in allSelectedSeats"
                :key="s"
                class="seat-tag tabular-nums"
              >
                {{ s }}
              </span>
            </div>
            <div class="text-caption mt-1" style="color: #64748B;">
              {{ allSelectedSeats.length }} seat{{ allSelectedSeats.length > 1 ? "s" : "" }} selected
            </div>
          </div>
        </div>

        <div class="d-flex align-center" style="gap: 16px;">
          <div class="text-right">
            <div class="text-caption" style="color: #64748B; line-height: 1;">Estimated Fare</div>
            <div class="floating-total tabular-nums">₹{{ formatPrice(totalPrice) }}</div>
          </div>
          <v-btn
            rounded
            large
            depressed
            class="wb-btn-gradient text-capitalize font-weight-bold px-6"
            @click="openPassengerDialog"
          >
            Continue
            <v-icon right size="18">mdi-arrow-right</v-icon>
          </v-btn>
        </div>
      </div>
    </v-slide-y-reverse-transition>

    <!-- Passenger Details Dialog -->
    <v-dialog v-model="dialog" max-width="600" persistent transition="dialog-bottom-transition">
      <v-card class="rounded-xl pa-2" style="border-radius: 20px !important;">
        <v-card-title class="d-flex align-center pb-2">
          <div class="deck-icon mr-3">
            <v-icon size="20" color="#E11D48">mdi-account-group-outline</v-icon>
          </div>
          <div>
            <div class="text-h6 font-weight-bold" style="color: #0F172A; line-height: 1.2;">
              Passenger Details
            </div>
            <div class="text-caption" style="color: #64748B;">
              Enter traveler info for each selected seat
            </div>
          </div>
          <v-spacer></v-spacer>
          <v-btn icon small @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider class="my-2"></v-divider>

        <v-form ref="passengerForm" v-model="passengersValid">
          <v-card-text class="pt-3" style="max-height: 460px; overflow-y: auto;">
            <div
              v-for="(p, index) in passengerForms"
              :key="p.seat_no"
              class="passenger-box mb-3 pa-4"
            >
                  <div class="d-flex align-center justify-space-between mb-3 flex-wrap" style="gap: 6px;">
                    <span class="text-subtitle-2 font-weight-bold" style="color: #0F172A;">
                      Passenger {{ index + 1 }}
                    </span>
                    <div class="d-flex align-center flex-wrap" style="gap: 6px;">
                      <span v-if="p.femaleOnly" class="rule-pill rule-female">
                        <v-icon size="11" color="#DB2777" class="mr-1">mdi-gender-female</v-icon>
                        Female Only
                      </span>
                      <span v-if="p.isDisabledSeat" class="rule-pill rule-pwd">
                        <v-icon size="11" color="#0F766E" class="mr-1">mdi-wheelchair-accessibility</v-icon>
                        PwD Reserved
                      </span>
                      <span class="seat-tag tabular-nums">
                        <v-icon size="12" color="#E11D48" class="mr-1">{{ getSeatTypeIcon(p.seat_no) }}</v-icon>
                        {{ getSeatTypeLabel(p.seat_no) }}
                      </span>
                    </div>
                  </div>

              <v-text-field
                v-model.trim="p.name"
                label="Full Name"
                outlined
                dense
                color="primary"
                class="mb-2"
                placeholder="Enter full name"
                :rules="[(v) => !!v || 'Name is required']"
              ></v-text-field>

              <v-row dense align="start">
                <v-col cols="12" sm="7">
                  <v-text-field
                    v-model.trim="p.phone"
                    label="Contact Phone"
                    outlined
                    dense
                    color="primary"
                    placeholder="10-digit phone"
                    maxlength="15"
                    :rules="[
                      (v) => !!v || 'Phone is required',
                      (v) => /^\d{8,15}$/.test(v || '') || 'Enter valid phone',
                    ]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="5">
                  <div class="gender-toggle">
                    <button
                      type="button"
                      :disabled="p.femaleOnly"
                      :title="p.femaleOnly ? 'Adjacent to a female passenger — female only' : 'Male'"
                      :class="[
                        'gender-btn',
                        {
                          active: p.gender === 'male',
                          male: p.gender === 'male',
                          'is-disabled': p.femaleOnly,
                        },
                      ]"
                      @click="!p.femaleOnly && (p.gender = 'male')"
                    >
                      <v-icon
                        size="15"
                        class="mr-1"
                        :color="p.femaleOnly ? '#94A3B8' : p.gender === 'male' ? '#FFFFFF' : '#64748B'"
                      >
                        mdi-human-male
                      </v-icon>
                      Male
                    </button>
                    <button
                      type="button"
                      :class="['gender-btn', { active: p.gender === 'female', female: p.gender === 'female' }]"
                      @click="p.gender = 'female'"
                    >
                      <v-icon size="15" class="mr-1" :color="p.gender === 'female' ? '#FFFFFF' : '#64748B'">
                        mdi-human-female
                      </v-icon>
                      Female
                    </button>
                  </div>
                </v-col>
              </v-row>

              <div v-if="p.femaleOnly" class="rule-note rule-note-female mt-2">
                <v-icon size="14" color="#DB2777" class="mr-1">mdi-information-outline</v-icon>
                Adjacent to a booked female passenger — only female passengers can book this seat.
              </div>

              <div v-if="p.isDisabledSeat" class="mt-2">
                <v-checkbox
                  v-model="p.is_disabled"
                  dense
                  hide-details="auto"
                  color="#0F766E"
                  :rules="[(v) => !!v || 'Confirmation required for reserved disabled seat']"
                  label="Confirm booking for a person with disability (priority seat)"
                  class="mt-0 pt-0 pwd-checkbox"
                ></v-checkbox>
              </div>
            </div>
          </v-card-text>

          <v-card-actions class="pa-4 pt-2">
            <v-btn text rounded @click="dialog = false" class="text-capitalize font-weight-semibold">
              Cancel
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn
              rounded
              large
              depressed
              class="wb-btn-gradient text-capitalize font-weight-bold px-6 tabular-nums"
              @click="proceedToPayment"
            >
              Proceed to Payment • ₹{{ formatPrice(totalPrice) }}
              <v-icon right size="18">mdi-arrow-right</v-icon>
            </v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import EventServices from "../../../services/EventServices.js";
import constant from "../../../constant/constant";
import BookingStepper from "../../common/BookingStepper.vue";
import {
  getLocalDateString,
  formatDisplayDate,
  formatCurrency,
} from "../../../utils/date";

export default {
  name: "UserSeat",
  components: {
    BookingStepper,
  },
  data() {
    return {
      dialog: false,
      passengersValid: false,
      loadingSeats: false,
      selected_seat: [],
      selected_seat_upper: [],
      booked_seats: {},
      reserved_disabled_seats: [3, 4],
      no_of_seats: Array.from({ length: 20 }, (_, i) => i + 1),
      no_of_seats_upper: Array.from({ length: 20 }, (_, i) => i + 21),
      passengerForms: [],
    };
  },
  computed: {
    Current_Bus() {
      const storedBus = this.$store.state.Selecetd_Bus;
      if (storedBus && storedBus.busid) return storedBus;
      const allBuses = this.$store.state.AllBusData || [];
      return (
        allBuses[0] || {
          busid: 1,
          busname: "Royal Express",
          bustype: "AC Sleeper",
          busfrom: "Chennai",
          busto: "Bangalore",
          busdepartTime: "10:30 PM",
          busarraiveTime: "06:00 AM",
          busSeatPrice: 850,
        }
      );
    },
    journeyDate() {
      return this.$store.state.FixedDate || getLocalDateString();
    },
    formattedDate() {
      return formatDisplayDate(this.journeyDate) || this.journeyDate;
    },
    lowerBookableSeats() {
      return this.no_of_seats.filter((s) => s % 4 !== 2);
    },
    upperBookableSeats() {
      return this.no_of_seats_upper.filter((s) => s % 4 !== 2);
    },
    lowerAvailableCount() {
      return this.lowerBookableSeats.filter((s) => !this.booked_seats[s]).length;
    },
    upperAvailableCount() {
      return this.upperBookableSeats.filter((s) => !this.booked_seats[s]).length;
    },
    totalAvailableCount() {
      return this.lowerAvailableCount + this.upperAvailableCount;
    },
    allSelectedSeats() {
      return [
        ...this.selected_seat.map((s) => "L" + s),
        ...this.selected_seat_upper.map((s) => "U" + s),
      ];
    },
    totalPrice() {
      const price = this.Current_Bus.busSeatPrice || 850;
      return this.allSelectedSeats.length * price;
    },
  },
  methods: {
    formatPrice(val) {
      return formatCurrency(val);
    },
    toggleSeat(seatNumber, deck) {
      if (this.booked_seats[seatNumber]) return;
      const arr = deck === "lower" ? this.selected_seat : this.selected_seat_upper;
      const idx = arr.indexOf(seatNumber);
      if (idx > -1) arr.splice(idx, 1);
      else arr.push(seatNumber);
    },
    getAdjacentSeat(seatNumber) {
      if (seatNumber % 4 === 3) return seatNumber + 1;
      if (seatNumber % 4 === 0) return seatNumber - 1;
      return null;
    },
    isDisabledReserved(seatNumber) {
      return this.reserved_disabled_seats.includes(Number(seatNumber));
    },
    isFemaleOnlySeat(seatNumber) {
      if (this.booked_seats[seatNumber]) return false;
      const adj = this.getAdjacentSeat(Number(seatNumber));
      return Boolean(adj && String(this.booked_seats[adj]).toLowerCase() === "female");
    },
    getSeatClass(seatNumber) {
      if (this.booked_seats[seatNumber] === "female") return "is-female";
      if (this.booked_seats[seatNumber] === "male") return "is-male";
      if (
        this.selected_seat.includes(seatNumber) ||
        this.selected_seat_upper.includes(seatNumber)
      ) {
        return "is-selected";
      }
      if (this.isFemaleOnlySeat(seatNumber)) return "is-female-only";
      if (this.isDisabledReserved(seatNumber)) return "is-pwd-reserved";
      return "is-available";
    },
    isSleeper(seatNumber, deck = "lower") {
      if (typeof seatNumber === "string") {
        if (seatNumber.startsWith("U")) return true;
        const num = parseInt(seatNumber.replace(/\D/g, ""), 10) || 0;
        return num % 4 === 1;
      }
      return deck === "upper" || seatNumber % 4 === 1;
    },
    getSeatTypeIcon(seatLabel) {
      return this.isSleeper(seatLabel) ? "mdi-bed" : "mdi-seat";
    },
    getSeatTypeLabel(seatLabel) {
      return this.isSleeper(seatLabel)
        ? `Berth ${seatLabel} (Sleeper)`
        : `Seat ${seatLabel} (Seater)`;
    },
    getSeatIcon(seatNumber, deck = "lower") {
      if (this.booked_seats[seatNumber] === "female") return "mdi-human-female";
      if (this.booked_seats[seatNumber] === "male") return "mdi-human-male";
      if (
        this.selected_seat.includes(seatNumber) ||
        this.selected_seat_upper.includes(seatNumber)
      ) {
        return "mdi-check-bold";
      }
      if (this.isDisabledReserved(seatNumber)) return "mdi-wheelchair-accessibility";
      if (this.isFemaleOnlySeat(seatNumber)) return "mdi-gender-female";
      return this.isSleeper(seatNumber, deck) ? "mdi-bed" : "mdi-seat";
    },
    getSeatTooltip(seatNumber, deck = "lower") {
      const price = this.Current_Bus.busSeatPrice || 850;
      const status = this.booked_seats[seatNumber]
        ? `Booked (${this.booked_seats[seatNumber]})`
        : `₹${price}`;
      const tags = [];
      if (this.isDisabledReserved(seatNumber)) {
        tags.push("Reserved for Disabled Persons");
      }
      if (this.isFemaleOnlySeat(seatNumber)) {
        tags.push("Female Only (Next to Female)");
      }
      const tagSuffix = tags.length > 0 ? ` • ${tags.join(" • ")}` : "";
      if (deck === "upper") {
        const berthType =
          seatNumber % 4 === 1
            ? "Single Sleeper (Window)"
            : seatNumber % 4 === 3
            ? "Double Sleeper (Aisle)"
            : "Double Sleeper (Window)";
        return `U${seatNumber} • ${berthType} • ${status}${tagSuffix}`;
      }
      if (seatNumber % 4 === 1) {
        return `L${seatNumber} • Single Sleeper (Window) • ${status}${tagSuffix}`;
      }
      const seatType = seatNumber % 4 === 3 ? "Aisle Seater" : "Window Seater";
      return `L${seatNumber} • ${seatType} • ${status}${tagSuffix}`;
    },
    getSeatIconColor(seatNumber) {
      if (
        this.selected_seat.includes(seatNumber) ||
        this.selected_seat_upper.includes(seatNumber) ||
        this.booked_seats[seatNumber]
      ) {
        return "#FFFFFF";
      }
      if (this.isFemaleOnlySeat(seatNumber)) return "#DB2777";
      if (this.isDisabledReserved(seatNumber)) return "#0F766E";
      return "#64748B";
    },
    openPassengerDialog() {
      const defaultName = this.$store.getters.userDisplayName;
      const defaultPhone = this.$store.getters.userPhone;

      this.passengerForms = this.allSelectedSeats.map((seatLabel, index) => {
        const seatNum = parseInt(String(seatLabel).replace(/\D/g, ""), 10) || 0;
        const femaleOnly = this.isFemaleOnlySeat(seatNum);
        const isDisabledSeat = this.isDisabledReserved(seatNum);
        return {
          seat_no: seatLabel,
          name: index === 0 && defaultName !== "Passenger" ? defaultName : "",
          phone: index === 0 ? defaultPhone : defaultPhone || "",
          gender: femaleOnly ? "female" : "male",
          femaleOnly,
          isDisabledSeat,
          is_disabled: false,
        };
      });

      this.dialog = true;
      this.$nextTick(() => {
        if (this.$refs.passengerForm) {
          this.$refs.passengerForm.resetValidation();
        }
      });
    },
    proceedToPayment() {
      if (this.$refs.passengerForm && !this.$refs.passengerForm.validate()) {
        return;
      }

      const bus = this.Current_Bus;
      const busId = bus.busid || 1;
      const date = this.journeyDate;
      const pricePerSeat = bus.busSeatPrice || 850;

      const passengers = this.passengerForms.map((p) => ({
        bus_id: busId,
        bus_name: bus.busname,
        bus_type: bus.bustype,
        from: bus.busfrom,
        to: bus.busto,
        departure_time: bus.busdepartTime,
        arrival_time: bus.busarraiveTime,
        price: pricePerSeat,
        date,
        name: p.name,
        phone: p.phone,
        gender: p.femaleOnly ? "female" : p.gender || "male",
        is_disabled: Boolean(p.isDisabledSeat && p.is_disabled),
        seat_no: p.seat_no,
      }));

      this.$store.commit("pass_detail", passengers);
      this.$store.commit("picked_Bus", [
        {
          bus_id: busId,
          bus_name: bus.busname,
          bus_type: bus.bustype,
          from: bus.busfrom,
          to: bus.busto,
          departure_time: bus.busdepartTime,
          arrival_time: bus.busarraiveTime,
          price: pricePerSeat,
          date,
        },
      ]);
      this.$store.commit("seating_lower", this.selected_seat);
      this.$store.commit("seating_upper", this.selected_seat_upper);

      this.dialog = false;
      this.$router.push("/pay");
    },
    fetchBookedSeats() {
      this.booked_seats = {};
      const currentBusId = this.Current_Bus.busid;
      if (!currentBusId) return;

      this.loadingSeats = true;
      EventServices.getBookedSeats(currentBusId, this.journeyDate)
        .then((res) => {
          this.loadingSeats = false;
          if (res.data && res.data.status !== constant.ERROR_STATUS && res.data.data) {
            res.data.data.forEach((item) => {
              if (Number(item.bus_id) === Number(currentBusId) && item.seat_id) {
                const num = parseInt(item.seat_id, 10) || item.seat_id;
                this.$set(
                  this.booked_seats,
                  num,
                  String(item.gender || "male").toLowerCase()
                );
              }
            });
          }
        })
        .catch(() => {
          this.loadingSeats = false;
          const existing = this.$store.state.Total_seat || [];
          existing.forEach((item) => {
            if (Number(item.bus_id) === Number(currentBusId) && item.seat_no) {
              const num = parseInt(String(item.seat_no).replace(/\D/g, ""), 10) || item.seat_no;
              this.$set(
                this.booked_seats,
                num,
                String(item.gender || "male").toLowerCase()
              );
            }
          });
        });
    },
  },
  watch: {
    "Current_Bus.busid"() {
      this.selected_seat = [];
      this.selected_seat_upper = [];
      this.fetchBookedSeats();
    },
    journeyDate() {
      this.selected_seat = [];
      this.selected_seat_upper = [];
      this.fetchBookedSeats();
    },
  },
  mounted() {
    this.fetchBookedSeats();
  },
};
</script>

<style scoped>
.back-circle-btn {
  background: #f1f5f9 !important;
  width: 38px !important;
  height: 38px !important;
}

.bus-type-pill {
  font-size: 0.72rem;
  font-weight: 700;
  color: #e11d48;
  background: #fff1f2;
  padding: 3px 10px;
  border-radius: 999px;
}

.route-mini-pill {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 14px;
  font-size: 0.82rem;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
}

.price-pill {
  font-family: "Outfit", sans-serif;
  font-size: 1.25rem;
  font-weight: 800;
  color: #059669;
  background: #ecfdf5;
  padding: 6px 14px;
  border-radius: 12px;
}

.price-pill span {
  font-size: 0.72rem;
  font-weight: 600;
  color: #047857;
}

.legend-strip {
  gap: 16px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  font-size: 0.76rem;
  font-weight: 600;
  color: #475569;
}

.legend-sep {
  width: 1px;
  height: 18px;
  background: #e2e8f0;
}

.legend-box {
  width: 15px;
  height: 15px;
  border-radius: 4px;
  margin-right: 6px;
  display: inline-block;
}

.legend-box.available {
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
}

.legend-box.selected {
  background: #059669;
}

.legend-box.booked-male {
  background: #60a5fa;
}

.legend-box.booked-female {
  background: #f472b6;
}

.legend-box.female-only {
  background: #fdf2f8;
  border: 1.5px dashed #db2777;
}

.legend-box.reserved-pwd {
  background: #f0fdfa;
  border: 1.5px solid #0f766e;
}

.bus-deck-card {
  border-radius: 20px !important;
}

.deck-header {
  border-bottom: 1px dashed #e2e8f0;
}

.deck-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #fff1f2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.deck-icon-purple {
  background: #f5f3ff;
}

.deck-title {
  font-family: "Outfit", sans-serif;
  font-size: 1rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
}

.deck-sub {
  font-size: 0.73rem;
  color: #64748b;
  font-weight: 500;
}

.driver-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  font-size: 0.72rem;
  font-weight: 700;
  color: #475569;
}

.upper-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f5f3ff;
  font-size: 0.72rem;
  font-weight: 700;
  color: #7c3aed;
}

.deck-windshield {
  height: 5px;
  width: 65%;
  margin: 0 auto;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, #cbd5e1, transparent);
}

.seat-berth {
  height: 68px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  user-select: none;
  padding: 6px 4px;
}

.seater-seat {
  border-radius: 12px;
}

.sleeper-pillow {
  width: 64%;
  height: 5px;
  background: #cbd5e1;
  border-radius: 3px;
  margin-bottom: 5px;
}

.seater-headrest {
  width: 42%;
  height: 4px;
  background: #cbd5e1;
  border-radius: 3px;
  margin-bottom: 5px;
}

.aisle-space {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.aisle-dash {
  height: 30px;
  border-left: 2px dashed #e2e8f0;
}

.seat-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.seat-label {
  font-size: 0.72rem;
  font-weight: 700;
  margin-top: 3px;
  line-height: 1;
}

.is-available {
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  color: #334155;
}

.is-available:hover {
  background: #fff1f2;
  border-color: #fda4af;
  transform: translateY(-2px);
}

.is-selected {
  background: #059669 !important;
  border: 1.5px solid #047857 !important;
  color: #ffffff !important;
  transform: scale(1.04);
  box-shadow: 0 6px 14px -4px rgba(5, 150, 105, 0.45);
}

.is-selected .sleeper-pillow,
.is-selected .seater-headrest,
.is-male .sleeper-pillow,
.is-male .seater-headrest,
.is-female .sleeper-pillow,
.is-female .seater-headrest {
  background: rgba(255, 255, 255, 0.85) !important;
}

.is-male {
  background: #60a5fa !important;
  border: 1.5px solid #3b82f6 !important;
  color: #ffffff !important;
  cursor: not-allowed !important;
}

.is-female {
  background: #f472b6 !important;
  border: 1.5px solid #ec4899 !important;
  color: #ffffff !important;
  cursor: not-allowed !important;
}

.is-female-only {
  background: #fdf2f8 !important;
  border: 1.5px dashed #db2777 !important;
  color: #be185d !important;
}

.is-female-only:hover {
  background: #fce7f3 !important;
  transform: translateY(-2px);
}

.is-pwd-reserved {
  background: #f0fdfa !important;
  border: 1.5px solid #0f766e !important;
  color: #0f766e !important;
}

.is-pwd-reserved:hover {
  background: #ccfbf1 !important;
  transform: translateY(-2px);
}

.is-pwd-reserved .seater-headrest {
  background: #5eead4;
}

.is-female-only .sleeper-pillow,
.is-female-only .seater-headrest {
  background: #f9a8d4;
}

.rule-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
}

.rule-female {
  background: #fdf2f8;
  color: #db2777;
  border: 1px solid #fbcfe8;
}

.rule-pwd {
  background: #f0fdfa;
  color: #0f766e;
  border: 1px solid #99f6e4;
}

.rule-note {
  display: flex;
  align-items: center;
  font-size: 0.74rem;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: 8px;
}

.rule-note-female {
  background: #fdf2f8;
  color: #be185d;
  border: 1px solid #fbcfe8;
}

.gender-btn.is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.floating-action-bar {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: 820px;
  padding: 14px 20px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid #cbd5e1;
  border-radius: 20px;
  box-shadow: 0 20px 44px -12px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  z-index: 120;
}

.selected-count-badge {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  font-family: "Outfit", sans-serif;
  font-size: 1.05rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.seat-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  background: #fff1f2;
  color: #e11d48;
  font-size: 0.72rem;
  font-weight: 700;
}

.floating-total {
  font-family: "Outfit", sans-serif;
  font-size: 1.35rem;
  font-weight: 800;
  color: #059669;
  line-height: 1.1;
}

.passenger-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
}

.gender-toggle {
  display: flex;
  background: #e2e8f0;
  padding: 3px;
  border-radius: 10px;
  height: 40px;
  gap: 3px;
}

.gender-btn {
  flex: 1;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 0.78rem;
  font-weight: 700;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.16s ease;
}

.gender-btn.active.male {
  background: #2563eb;
  color: #ffffff;
}

.gender-btn.active.female {
  background: #db2777;
  color: #ffffff;
}
</style>
