<template>
  <v-container class="wb-page-container mt-5 pb-16">
    <!-- Hero Header -->
    <div class="offers-hero mb-6">
      <div class="offers-hero-pattern"></div>
      <div class="offers-hero-inner d-flex flex-wrap align-center justify-space-between" style="gap: 16px;">
        <div>
          <span class="offers-hero-badge mb-3">
            <v-icon size="13" color="#FDE68A" class="mr-1">mdi-lightning-bolt</v-icon>
            Active Promo Codes
          </span>
          <h1 class="offers-hero-title mb-2">
            Exclusive Bus Travel Offers
          </h1>
          <p class="offers-hero-sub mb-0">
            Copy any promo code or tap <strong>Use Offer</strong> to apply it automatically at checkout.
          </p>
        </div>

        <v-btn
          rounded
          depressed
          color="white"
          class="text-capitalize font-weight-bold px-6"
          style="color: #0F172A; height: 42px;"
          @click="$router.push('/home')"
        >
          <v-icon left size="17" color="#E11D48">mdi-bus</v-icon>
          Browse Buses
        </v-btn>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="wb-card pa-3 px-4 mb-6 d-flex flex-wrap align-center justify-space-between" style="gap: 10px;">
      <div class="d-flex flex-wrap align-center" style="gap: 8px;">
        <span class="offer-filter-label mr-1">Filter:</span>
        <button
          v-for="tab in filterTabs"
          :key="tab.value"
          type="button"
          :class="['offer-filter-chip', { active: activeFilter === tab.value }]"
          @click="activeFilter = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>
      <span class="offer-count-pill tabular-nums">
        {{ filteredCoupons.length }} offer{{ filteredCoupons.length === 1 ? "" : "s" }}
      </span>
    </div>

    <!-- Loading Shimmer -->
    <v-row v-if="loading" dense>
      <v-col v-for="n in 3" :key="'oskel-' + n" cols="12" md="6">
        <div class="wb-card pa-5 mb-2">
          <div class="d-flex justify-space-between mb-3">
            <div class="shimmer shimmer-pill" style="height: 26px; width: 110px;"></div>
            <div class="shimmer shimmer-pill" style="height: 20px; width: 80px;"></div>
          </div>
          <div class="shimmer mb-2" style="height: 20px; width: 60%;"></div>
          <div class="shimmer mb-4" style="height: 13px; width: 90%;"></div>
          <div class="shimmer" style="height: 44px; width: 100%; border-radius: 12px;"></div>
        </div>
      </v-col>
    </v-row>

    <!-- Empty State -->
    <div v-else-if="filteredCoupons.length === 0" class="wb-card pa-10 text-center">
      <div class="empty-offer-icon mx-auto mb-3">
        <v-icon size="32" color="#E11D48">mdi-ticket-percent-outline</v-icon>
      </div>
      <h2 class="text-h6 font-weight-bold mb-1" style="color: #0F172A;">
        No offers in this category
      </h2>
      <p class="text-body-2 mb-4" style="color: #64748B;">
        Switch back to view all available promo codes.
      </p>
      <v-btn small rounded outlined color="primary" @click="activeFilter = 'ALL'">
        Show All Offers
      </v-btn>
    </div>

    <!-- Coupons Grid -->
    <v-row v-else>
      <v-col
        v-for="coupon in filteredCoupons"
        :key="coupon.code"
        cols="12"
        md="6"
        class="d-flex"
      >
        <article class="offer-ticket wb-card flex-grow-1 d-flex flex-column">
          <div class="offer-top pa-5 flex-grow-1">
            <div class="d-flex align-center justify-space-between flex-wrap mb-3" style="gap: 8px;">
              <span
                class="offer-value-badge tabular-nums"
                :class="coupon.discount_type === 'PERCENT' ? 'badge-indigo' : 'badge-rose'"
              >
                {{ formatDiscount(coupon) }}
              </span>
              <span v-if="coupon.valid_till" class="offer-valid-pill tabular-nums">
                <v-icon size="12" color="#64748B" class="mr-1">mdi-calendar-outline</v-icon>
                Valid till {{ coupon.valid_till }}
              </span>
            </div>

            <h2 class="offer-title mb-1">
              {{ coupon.title || coupon.code }}
            </h2>
            <p class="offer-desc mb-4">
              {{ coupon.description || "Apply this code at checkout for instant savings." }}
            </p>

            <div class="d-flex flex-wrap align-center" style="gap: 8px;">
              <span v-if="coupon.min_fare > 0" class="offer-meta-chip tabular-nums">
                Min fare ₹{{ coupon.min_fare }}
              </span>
              <span
                v-if="coupon.discount_type === 'PERCENT' && coupon.max_discount > 0"
                class="offer-meta-chip tabular-nums"
              >
                Up to ₹{{ coupon.max_discount }} off
              </span>
              <span class="offer-meta-chip offer-meta-green">
                <v-icon size="12" color="#059669" class="mr-1">mdi-check-circle-outline</v-icon>
                Instant discount
              </span>
            </div>
          </div>

          <div class="offer-divider">
            <span class="offer-notch notch-left"></span>
            <span class="offer-notch notch-right"></span>
          </div>

          <div class="offer-bottom pa-4 px-5 d-flex flex-wrap align-center justify-space-between" style="gap: 10px;">
            <div class="code-box d-flex align-center">
              <span class="code-text tabular-nums">{{ coupon.code }}</span>
              <v-btn
                x-small
                text
                rounded
                class="ml-2 text-capitalize font-weight-bold copy-btn"
                :color="copiedCode === coupon.code ? '#059669' : '#E11D48'"
                @click="copyCode(coupon.code)"
              >
                <v-icon left size="13">
                  {{ copiedCode === coupon.code ? "mdi-check" : "mdi-content-copy" }}
                </v-icon>
                {{ copiedCode === coupon.code ? "Copied" : "Copy" }}
              </v-btn>
            </div>

            <v-btn
              rounded
              depressed
              small
              class="wb-btn-gradient text-capitalize font-weight-bold px-5"
              style="height: 36px;"
              @click="useOffer(coupon)"
            >
              Use Offer
              <v-icon right size="15">mdi-arrow-right</v-icon>
            </v-btn>
          </div>
        </article>
      </v-col>
    </v-row>

    <!-- How To Redeem Strip -->
    <div class="wb-card pa-5 mt-8">
      <div class="offer-steps-heading mb-4">How to redeem an offer</div>
      <v-row dense>
        <v-col cols="12" sm="4" v-for="(step, idx) in howToSteps" :key="step.title">
          <div class="d-flex align-start" style="gap: 12px;">
            <div class="redeem-step-num tabular-nums">{{ idx + 1 }}</div>
            <div>
              <div class="redeem-step-title">{{ step.title }}</div>
              <div class="redeem-step-desc">{{ step.desc }}</div>
            </div>
          </div>
        </v-col>
      </v-row>
    </div>

    <v-snackbar v-model="snackbar" timeout="2600" rounded="pill" color="#0F172A">
      {{ snackbarMsg }}
    </v-snackbar>
  </v-container>
</template>

<script>
import EventServices from "../../../services/EventServices";
import constant from "../../../constant/constant";

export default {
  name: "UserOffers",
  data() {
    return {
      loading: false,
      coupons: [],
      activeFilter: "ALL",
      copiedCode: "",
      copyTimer: null,
      snackbar: false,
      snackbarMsg: "",
      filterTabs: [
        { label: "All Offers", value: "ALL" },
        { label: "Flat Off", value: "FLAT" },
        { label: "% Discount", value: "PERCENT" },
        { label: "First Ride", value: "FIRST" },
      ],
      howToSteps: [
        {
          title: "Pick an offer",
          desc: "Copy a code or tap Use Offer to save it for checkout.",
        },
        {
          title: "Choose your bus & seat",
          desc: "Meet the minimum base fare requirement on any route.",
        },
        {
          title: "Save instantly",
          desc: "Your discount applies right before you confirm payment.",
        },
      ],
    };
  },
  computed: {
    filteredCoupons() {
      if (this.activeFilter === "ALL") return this.coupons;
      if (this.activeFilter === "FIRST") {
        return this.coupons.filter(
          (c) =>
            String(c.category || "").toUpperCase() === "FIRST" ||
            String(c.code || "").toUpperCase().includes("FIRST")
        );
      }
      return this.coupons.filter(
        (c) => String(c.discount_type || "").toUpperCase() === this.activeFilter
      );
    },
  },
  methods: {
    formatDiscount(coupon) {
      if (!coupon) return "";
      return coupon.discount_type === "PERCENT"
        ? `${coupon.discount_value}% OFF`
        : `₹${coupon.discount_value} OFF`;
    },
    fetchCoupons() {
      this.loading = true;
      EventServices.getCoupons()
        .then((res) => {
          this.loading = false;
          if (res.data && res.data.status !== constant.ERROR_STATUS) {
            this.coupons = Array.isArray(res.data.data) ? res.data.data : [];
          }
        })
        .catch(() => {
          this.loading = false;
        });
    },
    copyCode(code) {
      const done = () => {
        this.copiedCode = code;
        this.snackbarMsg = `Coupon "${code}" copied to clipboard!`;
        this.snackbar = true;
        if (this.copyTimer) clearTimeout(this.copyTimer);
        this.copyTimer = setTimeout(() => {
          this.copiedCode = "";
        }, 2200);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(code)
          .then(done)
          .catch(() => {
            this.fallbackCopy(code);
            done();
          });
      } else {
        this.fallbackCopy(code);
        done();
      }
    },
    fallbackCopy(text) {
      try {
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "");
        el.style.position = "absolute";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      } catch (e) {}
    },
    useOffer(coupon) {
      try {
        localStorage.setItem("wb_pending_coupon", coupon.code);
      } catch (e) {}
      this.snackbarMsg = `Code "${coupon.code}" saved — pick a bus to apply it at checkout.`;
      this.snackbar = true;
      this.$router.push("/home");
    },
  },
  mounted() {
    this.fetchCoupons();
  },
  beforeDestroy() {
    if (this.copyTimer) {
      clearTimeout(this.copyTimer);
      this.copyTimer = null;
    }
  },
};
</script>

<style scoped>
.offers-hero {
  position: relative;
  border-radius: 22px;
  overflow: hidden;
  padding: 34px 32px;
  color: #ffffff;
  background: linear-gradient(135deg, #0f172a 0%, #312e81 52%, #9f1239 100%);
  box-shadow: 0 18px 38px -18px rgba(15, 23, 42, 0.45);
}

.offers-hero-pattern {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
  background-size: 24px 24px;
  pointer-events: none;
}

.offers-hero-inner {
  position: relative;
  z-index: 1;
}

.offers-hero-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #f8fafc;
}

.offers-hero-title {
  font-family: "Outfit", sans-serif;
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  line-height: 1.12;
}

.offers-hero-sub {
  font-size: 0.94rem;
  color: rgba(255, 255, 255, 0.82);
  max-width: 560px;
}

.offer-filter-label {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
}

.offer-filter-chip {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.offer-filter-chip:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.offer-filter-chip.active {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}

.offer-count-pill {
  font-size: 0.74rem;
  font-weight: 700;
  color: #e11d48;
  background: #fff1f2;
  padding: 4px 10px;
  border-radius: 999px;
}

.empty-offer-icon {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background: #fff1f2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.offer-ticket {
  border-radius: 20px !important;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.offer-ticket:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 30px -14px rgba(15, 23, 42, 0.2) !important;
}

.offer-value-badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  font-family: "Outfit", sans-serif;
  font-size: 0.86rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.badge-rose {
  background: #fff1f2;
  color: #e11d48;
  border: 1px solid #fecdd3;
}

.badge-indigo {
  background: #eef2ff;
  color: #4f46e5;
  border: 1px solid #c7d2fe;
}

.offer-valid-pill {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
}

.offer-title {
  font-family: "Outfit", sans-serif;
  font-size: 1.18rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.offer-desc {
  font-size: 0.86rem;
  color: #64748b;
  line-height: 1.5;
}

.offer-meta-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
  font-size: 0.72rem;
  font-weight: 600;
}

.offer-meta-green {
  background: #ecfdf5;
  color: #047857;
}

.offer-divider {
  position: relative;
  border-top: 2px dashed #e2e8f0;
  height: 0;
}

.offer-notch {
  position: absolute;
  top: -10px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.notch-left {
  left: -10px;
}

.notch-right {
  right: -10px;
}

.offer-bottom {
  background: #f8fafc;
}

.code-box {
  padding: 4px 6px 4px 12px;
  border: 1.5px dashed #cbd5e1;
  border-radius: 10px;
  background: #ffffff;
}

.code-text {
  font-family: "Outfit", sans-serif;
  font-size: 0.9rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #0f172a;
}

.offer-steps-heading {
  font-family: "Outfit", sans-serif;
  font-size: 1rem;
  font-weight: 800;
  color: #0f172a;
}

.redeem-step-num {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: #fff1f2;
  color: #e11d48;
  font-family: "Outfit", sans-serif;
  font-weight: 800;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.redeem-step-title {
  font-weight: 700;
  font-size: 0.88rem;
  color: #0f172a;
}

.redeem-step-desc {
  font-size: 0.78rem;
  color: #64748b;
}
</style>
