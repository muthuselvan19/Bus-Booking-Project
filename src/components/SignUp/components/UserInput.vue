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
          Start your next journey in <span class="accent-text">60 seconds.</span>
        </h1>
        <p class="showcase-desc">
          Create a free account to unlock member promo codes, faster checkout, and synced boarding passes across trips.
        </p>

        <div class="benefit-list">
          <div class="benefit-item">
            <div class="benefit-icon">
              <v-icon size="18" color="#FDA4AF">mdi-ticket-percent-outline</v-icon>
            </div>
            <div>
              <div class="benefit-title">Exclusive Promo Coupons</div>
              <div class="benefit-desc">Save instantly on sleeper &amp; AC routes</div>
            </div>
          </div>
          <div class="benefit-item">
            <div class="benefit-icon">
              <v-icon size="18" color="#6EE7B7">mdi-seat-recline-extra</v-icon>
            </div>
            <div>
              <div class="benefit-title">Live Seat Selection</div>
              <div class="benefit-desc">Choose window sleepers or aisle seaters</div>
            </div>
          </div>
          <div class="benefit-item">
            <div class="benefit-icon">
              <v-icon size="18" color="#93C5FD">mdi-qrcode</v-icon>
            </div>
            <div>
              <div class="benefit-title">Instant QR Boarding Pass</div>
              <div class="benefit-desc">Print or show directly from My Bookings</div>
            </div>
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
        <!-- Mobile Brand -->
        <div class="d-flex d-md-none align-center justify-center mb-5">
          <RouteOneLogo size="md" />
        </div>

        <div class="mb-5">
          <h2 class="auth-title">Create account</h2>
          <p class="auth-subtitle mb-0">
            Join RouteOne for quick bookings and instant e-tickets.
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

        <v-alert
          v-if="successMsg"
          type="success"
          dense
          text
          class="mb-4 rounded-lg"
        >
          {{ successMsg }}
        </v-alert>

        <v-form ref="form" v-model="formValid" @submit.prevent="register">
          <label class="field-label">Full Name</label>
          <v-text-field
            v-model.trim="NewUser.name"
            placeholder="Enter your full name"
            prepend-inner-icon="mdi-account-outline"
            outlined
            dense
            color="primary"
            class="mb-1"
            :rules="[(v) => !!v || 'Full name is required']"
          ></v-text-field>

          <v-row dense>
            <v-col cols="12" sm="6">
              <label class="field-label">Phone Number</label>
              <v-text-field
                v-model.trim="NewUser.ph_nu"
                placeholder="10-digit mobile"
                prepend-inner-icon="mdi-phone-outline"
                outlined
                dense
                color="primary"
                class="mb-1"
                maxlength="15"
                :rules="[
                  (v) => !!v || 'Phone required',
                  (v) => /^\d{8,15}$/.test(v || '') || 'Digits only (8-15)',
                ]"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <label class="field-label">Email Address</label>
              <v-text-field
                v-model.trim="NewUser.email"
                placeholder="you@example.com"
                prepend-inner-icon="mdi-email-outline"
                outlined
                dense
                color="primary"
                class="mb-1"
                :rules="[
                  (v) => !!v || 'Email required',
                  (v) => /.+@.+\..+/.test(v || '') || 'Invalid email',
                ]"
              ></v-text-field>
            </v-col>
          </v-row>

          <label class="field-label">Create Password</label>
          <v-text-field
            v-model="NewUser.pass"
            placeholder="At least 6 characters"
            prepend-inner-icon="mdi-lock-outline"
            :append-icon="show1 ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
            :type="show1 ? 'text' : 'password'"
            outlined
            dense
            color="primary"
            class="mb-1"
            :rules="[
              (v) => !!v || 'Password is required',
              (v) => (v && v.length >= 4) || 'Minimum 4 characters',
            ]"
            @click:append="show1 = !show1"
          ></v-text-field>

          <label class="field-label">Confirm Password</label>
          <v-text-field
            v-model="confirmPass"
            placeholder="Re-enter your password"
            prepend-inner-icon="mdi-lock-check-outline"
            :append-icon="show2 ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
            :type="show2 ? 'text' : 'password'"
            outlined
            dense
            color="primary"
            class="mb-4"
            :rules="[
              (v) => !!v || 'Please confirm password',
              (v) => v === NewUser.pass || 'Passwords do not match',
            ]"
            @click:append="show2 = !show2"
          ></v-text-field>

          <v-btn
            type="submit"
            block
            large
            rounded
            depressed
            :loading="loading"
            class="wb-btn-gradient text-capitalize font-weight-bold mb-4"
            style="height: 46px;"
          >
            Create Free Account
            <v-icon right size="18">mdi-arrow-right</v-icon>
          </v-btn>
        </v-form>

        <div class="text-center">
          <span class="text-body-2" style="color: #64748b;">Already have an account?</span>
          <router-link
            to="/login"
            class="text-decoration-none font-weight-bold ml-1"
            style="color: #E11D48;"
          >
            Sign In
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import EventServices from "../../../services/EventServices";
import constant from "../../../constant/constant";
import RouteOneLogo from "../../common/RouteOneLogo.vue";
import ThemeToggle from "../../common/ThemeToggle.vue";

export default {
  name: "UserInput",
  components: {
    RouteOneLogo,
    ThemeToggle,
  },
  data() {
    return {
      formValid: false,
      NewUser: {
        name: "",
        email: "",
        ph_nu: "",
        pass: "",
      },
      confirmPass: "",
      errorMsg: "",
      successMsg: "",
      show1: false,
      show2: false,
      loading: false,
    };
  },
  methods: {
    register() {
      if (this.$refs.form && !this.$refs.form.validate()) return;

      this.errorMsg = "";
      this.successMsg = "";
      this.loading = true;

      EventServices.postUser(this.NewUser)
        .then((res) => {
          this.loading = false;
          if (res.data && res.data.status === constant.SUCCESS_STATUS) {
            this.successMsg = "Account created! Redirecting to sign in...";
            this.reset();
            setTimeout(() => {
              this.$router.push("/login");
            }, 900);
          } else {
            this.errorMsg =
              (res.data && res.data.errMsg) ||
              "Registration failed. Phone number or email may already exist.";
          }
        })
        .catch(() => {
          this.loading = false;
          this.errorMsg =
            "Could not create your account right now. Please try again.";
        });
    },
    reset() {
      this.NewUser = {
        name: "",
        ph_nu: "",
        email: "",
        pass: "",
      };
      this.confirmPass = "";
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
  flex: 1.05;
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
  max-width: 450px;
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
  font-size: 2.35rem;
  font-weight: 800;
  line-height: 1.12;
  margin-bottom: 14px;
}

.accent-text {
  color: #fda4af;
}

.showcase-desc {
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.94rem;
  line-height: 1.6;
  margin-bottom: 30px;
}

.benefit-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  padding: 14px 16px;
}

.benefit-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.benefit-title {
  font-weight: 700;
  font-size: 0.9rem;
}

.benefit-desc {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.72);
}

.auth-form-panel {
  flex: 1.1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 20px;
}

.auth-card {
  width: 100%;
  max-width: 470px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 22px;
  padding: 34px 32px;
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
  font-size: 1.7rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 4px;
}

.auth-subtitle {
  font-size: 0.87rem;
  color: #64748b;
}

.field-label {
  display: block;
  font-size: 0.76rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 5px;
}
</style>
