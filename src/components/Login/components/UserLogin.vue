<template>
  <div class="auth-shell">
    <!-- Left Visual Showcase Panel (Desktop) -->
    <div class="auth-showcase d-none d-md-flex">
      <div class="showcase-overlay"></div>
      <div class="showcase-content">
        <div class="mb-10">
          <RouteOneLogo size="lg" dark />
        </div>

        <h1 class="showcase-headline">
          Travel smarter across <span class="accent-text">10+ cities</span> with comfort.
        </h1>
        <p class="showcase-desc">
          Compare verified AC sleeper &amp; seater buses, pick your exact berth live, and receive instant QR boarding passes.
        </p>

        <div class="route-preview-card">
          <div class="d-flex align-center justify-space-between mb-3">
            <span class="preview-chip">Popular Tonight</span>
            <span class="preview-price tabular-nums">from ₹699</span>
          </div>
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="preview-time tabular-nums">10:30 PM</div>
              <div class="preview-city">Chennai</div>
            </div>
            <div class="preview-line-wrap">
              <span class="preview-dot"></span>
              <span class="preview-dash"></span>
              <v-icon size="16" color="#FDA4AF">mdi-bus</v-icon>
              <span class="preview-dash"></span>
              <span class="preview-dot"></span>
            </div>
            <div class="text-right">
              <div class="preview-time tabular-nums">06:00 AM</div>
              <div class="preview-city">Bangalore</div>
            </div>
          </div>
        </div>

        <div class="showcase-stats">
          <div class="stat-box">
            <div class="stat-val tabular-nums">4.8★</div>
            <div class="stat-lbl">Avg Rating</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-box">
            <div class="stat-val tabular-nums">Instant</div>
            <div class="stat-lbl">E-Tickets</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-box">
            <div class="stat-val tabular-nums">24/7</div>
            <div class="stat-lbl">Support</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Form Panel -->
    <div class="auth-form-panel" style="position: relative;">
      <div style="position: absolute; top: 20px; right: 20px; z-index: 2;">
        <ThemeToggle />
      </div>
      <div class="auth-card">
        <!-- Mobile Brand Header -->
        <div class="d-flex d-md-none align-center justify-center mb-6">
          <RouteOneLogo size="md" />
        </div>

        <div class="mb-6">
          <h2 class="auth-title">Welcome back</h2>
          <p class="auth-subtitle mb-0">
            Sign in with your registered phone number to book tickets or view passes.
          </p>
        </div>

        <v-alert
          v-if="errorMsg"
          type="error"
          dense
          text
          dismissible
          class="mb-4 rounded-lg"
          @input="errorMsg = ''"
        >
          {{ errorMsg }}
        </v-alert>

        <v-form ref="form" v-model="formValid" @submit.prevent="login">
          <label class="field-label">Phone Number</label>
          <v-text-field
            v-model.trim="loginData.user_ph"
            placeholder="e.g. 9876543210"
            prepend-inner-icon="mdi-phone-outline"
            outlined
            dense
            color="primary"
            class="mb-2"
            maxlength="15"
            :rules="phoneRules"
            autocomplete="tel"
          ></v-text-field>

          <label class="field-label">Password</label>
          <v-text-field
            v-model="loginData.user_ps"
            placeholder="Enter your password"
            prepend-inner-icon="mdi-lock-outline"
            :append-icon="show ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
            :type="show ? 'text' : 'password'"
            outlined
            dense
            color="primary"
            class="mb-5"
            :rules="passwordRules"
            autocomplete="current-password"
            @click:append="show = !show"
          ></v-text-field>

          <v-btn
            type="submit"
            block
            large
            rounded
            depressed
            :loading="loading"
            class="wb-btn-gradient text-capitalize font-weight-bold mb-5"
            style="height: 46px;"
          >
            Sign In to RouteOne
            <v-icon right size="18">mdi-arrow-right</v-icon>
          </v-btn>
        </v-form>

        <div class="auth-divider mb-5">
          <span>New to RouteOne?</span>
        </div>

        <v-btn
          block
          outlined
          large
          rounded
          color="secondary"
          class="text-capitalize font-weight-bold"
          style="height: 44px; border-color: #CBD5E1;"
          @click="$router.push('/signup')"
        >
          Create Free Account
        </v-btn>
        <div class="demo-hint mt-5">
          <div class="d-flex align-center justify-space-between flex-wrap" style="gap: 8px;">
            <div>
              <div class="demo-hint-title">Demo Account</div>
              <div class="demo-hint-creds tabular-nums">
                {{ demoPhone }} • {{ demoPassword }}
              </div>
            </div>
            <v-btn
              x-small
              rounded
              depressed
              color="#FFF1F2"
              class="text-capitalize font-weight-bold px-3"
              style="color: #E11D48; height: 28px;"
              @click="fillDemoCredentials"
            >
              Auto-fill
            </v-btn>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import EventServices from "../../../services/EventServices";
import constant from "../../../constant/constant";
import { DEMO_USER } from "../../../services/sampleData";
import RouteOneLogo from "../../common/RouteOneLogo.vue";
import ThemeToggle from "../../common/ThemeToggle.vue";

export default {
  name: "UserLogin",
  components: {
    RouteOneLogo,
    ThemeToggle,
  },
  data() {
    return {
      formValid: false,
      show: false,
      loading: false,
      errorMsg: "",
      demoPhone: DEMO_USER.ph_nu,
      demoPassword: DEMO_USER.pass,
      loginData: {
        user_ph: "",
        user_ps: "",
      },
      phoneRules: [
        (v) => !!v || "Phone number is required",
        (v) => (v && v.length >= 6) || "Enter a valid phone number",
      ],
      passwordRules: [(v) => !!v || "Password is required"],
    };
  },
  methods: {
    fillDemoCredentials() {
      this.loginData.user_ph = this.demoPhone;
      this.loginData.user_ps = this.demoPassword;
      this.errorMsg = "";
    },
    login() {
      if (this.$refs.form && !this.$refs.form.validate()) return;
      this.loading = true;
      this.errorMsg = "";

      EventServices.getUser(this.loginData)
        .then((res) => {
          this.loading = false;
          if (res.data && res.data.status === constant.SUCCESS_STATUS && res.data.data) {
            this.$store.commit("userinfoFound", res.data.data);
            this.$router.push("/home");
          } else {
            this.errorMsg =
              "Invalid phone number or password. Please check your credentials.";
          }
        })
        .catch(() => {
          this.loading = false;
          this.errorMsg =
            "Unable to sign in right now. Please try again.";
        });
    },
  },
};
</script>

<style scoped>
.auth-shell {
  min-height: 100vh;
  display: flex;
  background: #f8fafc;
}

.auth-showcase {
  position: relative;
  flex: 1.1;
  background: linear-gradient(145deg, #0f172a 0%, #1e1b4b 52%, #881337 100%);
  color: #ffffff;
  overflow: hidden;
  padding: 56px;
  align-items: center;
  justify-content: center;
}

.showcase-overlay {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 28px 28px;
  pointer-events: none;
}

.showcase-content {
  position: relative;
  max-width: 460px;
  z-index: 1;
}

.showcase-logo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.showcase-brand {
  font-family: "Outfit", sans-serif;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.05;
}

.showcase-sub {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: #fda4af;
}

.showcase-headline {
  font-family: "Outfit", sans-serif;
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1.12;
  margin-bottom: 16px;
}

.accent-text {
  color: #fda4af;
}

.showcase-desc {
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.96rem;
  line-height: 1.6;
  margin-bottom: 32px;
}

.route-preview-card {
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(12px);
  border-radius: 18px;
  padding: 20px 22px;
  margin-bottom: 32px;
}

.preview-chip {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(225, 29, 72, 0.35);
  color: #ffe4e6;
}

.preview-price {
  font-family: "Outfit", sans-serif;
  font-weight: 700;
  color: #6ee7b7;
  font-size: 0.95rem;
}

.preview-time {
  font-family: "Outfit", sans-serif;
  font-size: 1.15rem;
  font-weight: 700;
}

.preview-city {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.72);
}

.preview-line-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 14px;
}

.preview-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fda4af;
}

.preview-dash {
  flex: 1;
  border-top: 1.5px dashed rgba(255, 255, 255, 0.35);
  margin: 0 6px;
}

.showcase-stats {
  display: flex;
  align-items: center;
  gap: 24px;
}

.stat-val {
  font-family: "Outfit", sans-serif;
  font-size: 1.25rem;
  font-weight: 800;
}

.stat-lbl {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.68);
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: rgba(255, 255, 255, 0.18);
}

.auth-form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 22px;
  padding: 38px 34px;
  box-shadow: 0 12px 32px -12px rgba(15, 23, 42, 0.08);
}

.mobile-logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.mobile-brand {
  font-family: "Outfit", sans-serif;
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.05;
}

.mobile-sub {
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #e11d48;
}

.auth-title {
  font-family: "Outfit", sans-serif;
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 6px;
}

.auth-subtitle {
  font-size: 0.88rem;
  color: #64748b;
  line-height: 1.5;
}

.field-label {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 6px;
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #94a3b8;
  font-size: 0.78rem;
  font-weight: 500;
}

.auth-divider::before,
.auth-divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}

.demo-hint {
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  padding: 11px 14px;
}

.demo-hint-title {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}

.demo-hint-creds {
  font-size: 0.8rem;
  font-weight: 600;
  color: #0f172a;
}
</style>
