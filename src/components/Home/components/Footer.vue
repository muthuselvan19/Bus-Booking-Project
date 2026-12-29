<template>
  <footer class="wb-footer">
    <div class="wb-footer-inner">
      <div class="d-flex align-center">
        <RouteOneLogo size="sm" :show-tagline="false" />
        <span class="footer-tagline d-none d-sm-inline ml-2">
          • Smart Intercity Bus Travel
        </span>
      </div>

      <div class="d-none d-md-flex align-center footer-badges">
        <span class="footer-badge">
          <v-icon size="15" color="#059669" class="mr-1">mdi-shield-check-outline</v-icon>
          SSL Secured Payments
        </span>
        <span class="footer-badge">
          <v-icon size="15" color="#E11D48" class="mr-1">mdi-check-decagram-outline</v-icon>
          Verified Operators
        </span>
        <span class="footer-badge">
          <v-icon size="15" color="#D97706" class="mr-1">mdi-headset</v-icon>
          24/7 Support
        </span>
      </div>

      <div class="footer-copy">
        © {{ currentYear }} RouteOne
      </div>
    </div>
  </footer>
</template>

<script>
import RouteOneLogo from "../../common/RouteOneLogo.vue";

export default {
  name: "Footer",
  components: {
    RouteOneLogo,
  },
  computed: {
    currentYear() {
      return new Date().getFullYear();
    },
  },
};
</script>

<style scoped>
.wb-footer {
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 18px 0;
  margin-top: 40px;
  width: 100%;
}

.wb-footer-inner {
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-logo {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.footer-brand {
  font-family: "Outfit", sans-serif;
  font-size: 0.88rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.01em;
}

.footer-tagline {
  font-size: 0.78rem;
  color: #64748b;
}

.footer-badges {
  gap: 18px;
}

.footer-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.76rem;
  font-weight: 600;
  color: #475569;
}

.footer-copy {
  font-size: 0.76rem;
  color: #94a3b8;
  font-weight: 500;
}
</style>
