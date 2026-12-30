<template>
  <v-app class="app-root">
    <v-main>
      <transition name="page-fade" mode="out-in">
        <router-view />
      </transition>
    </v-main>
  </v-app>
</template>

<script>
export default {
  name: "App",
  mounted() {
    const isDark = Boolean(this.$vuetify.theme.dark);
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );
    if (document.body) {
      document.body.classList.toggle("routeone-dark", isDark);
    }
  },
};
</script>

<style>
:root {
  --wb-primary: #e11d48;
  --wb-primary-dark: #be123c;
  --wb-primary-soft: #fff1f2;
  --wb-navy: #0f172a;
  --wb-slate: #334155;
  --wb-muted: #64748b;
  --wb-border: #e2e8f0;
  --wb-surface: #ffffff;
  --wb-canvas: #f8fafc;
  --wb-success: #059669;
  --wb-success-soft: #ecfdf5;
  --wb-radius-lg: 16px;
  --wb-radius-xl: 20px;
  --wb-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.03);
  --wb-shadow-md: 0 4px 16px -4px rgba(15, 23, 42, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.04);
  --wb-shadow-lg: 0 18px 40px -12px rgba(15, 23, 42, 0.14), 0 6px 14px -6px rgba(15, 23, 42, 0.06);
}

.v-application,
.v-application * {
  font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.v-application h1,
.v-application h2,
.v-application h3,
.v-application h4,
.v-application .text-h3,
.v-application .text-h4,
.v-application .text-h5,
.v-application .text-h6,
.wb-display {
  font-family: "Outfit", "Plus Jakarta Sans", sans-serif !important;
  letter-spacing: -0.02em;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

.app-root {
  background: var(--wb-canvas) !important;
  min-height: 100vh;
  color: var(--wb-navy);
}

/* Elevated clean card surface */
.wb-card {
  background: var(--wb-surface) !important;
  border: 1px solid var(--wb-border) !important;
  box-shadow: var(--wb-shadow-sm) !important;
  border-radius: var(--wb-radius-lg) !important;
}

.wb-card-interactive {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.22s ease !important;
}

.wb-card-interactive:hover {
  transform: translateY(-2px);
  border-color: #cbd5e1 !important;
  box-shadow: var(--wb-shadow-md) !important;
}

/* Smooth page transitions */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.page-fade-enter {
  opacity: 0;
  transform: translateY(6px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Primary gradient button */
.wb-btn-gradient {
  background: linear-gradient(135deg, #e11d48 0%, #be123c 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 6px 16px -4px rgba(225, 29, 72, 0.4) !important;
  transition: transform 0.16s ease, box-shadow 0.16s ease !important;
}

.wb-btn-gradient:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px -6px rgba(225, 29, 72, 0.48) !important;
}

.wb-btn-gradient:disabled,
.wb-btn-gradient.v-btn--disabled {
  background: #e2e8f0 !important;
  color: #94a3b8 !important;
  box-shadow: none !important;
}

/* Subtle content max-width helper */
.wb-page-container {
  max-width: 1180px !important;
  margin: 0 auto;
  padding-left: 20px !important;
  padding-right: 20px !important;
}

/* Input refinement */
.v-text-field--outlined fieldset {
  border-color: #cbd5e1 !important;
  border-radius: 12px !important;
}

.v-text-field--outlined.v-input--is-focused fieldset {
  border-color: var(--wb-primary) !important;
  border-width: 1.5px !important;
}

/* Refined scrollbars */
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}
::-webkit-scrollbar-track {
  background: #f1f5f9;
}
::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Subtle modern Shimmer UI skeleton animation */
.shimmer {
  position: relative;
  overflow: hidden;
  background: #edf2f7;
  border-radius: 8px;
}

.shimmer::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.72) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  animation: wb-shimmer-sweep 1.35s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.shimmer-pill {
  border-radius: 999px !important;
}

@keyframes wb-shimmer-sweep {
  100% {
    transform: translateX(100%);
  }
}

@media print {
  .top-nav-bar,
  .wb-footer,
  .no-print {
    display: none !important;
  }
  .app-root {
    background: #ffffff !important;
  }
}
</style>
