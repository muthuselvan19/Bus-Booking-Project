<template>
  <v-tooltip bottom>
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        icon
        small
        v-bind="attrs"
        v-on="on"
        class="theme-toggle-btn"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="toggleTheme"
      >
        <v-icon size="19" :color="isDark ? '#FDE68A' : '#334155'">
          {{ isDark ? "mdi-weather-sunny" : "mdi-weather-night" }}
        </v-icon>
      </v-btn>
    </template>
    <span>{{ isDark ? "Light mode" : "Dark mode" }}</span>
  </v-tooltip>
</template>

<script>
export default {
  name: "ThemeToggle",
  computed: {
    isDark() {
      return Boolean(this.$vuetify.theme.dark);
    },
  },
  methods: {
    toggleTheme() {
      const next = !this.$vuetify.theme.dark;
      this.$vuetify.theme.dark = next;
      document.documentElement.setAttribute(
        "data-theme",
        next ? "dark" : "light"
      );
      if (document.body) {
        document.body.classList.toggle("routeone-dark", next);
      }
      try {
        localStorage.setItem("routeone_theme", next ? "dark" : "light");
      } catch (e) {}
    },
  },
};
</script>

<style scoped>
.theme-toggle-btn {
  width: 36px !important;
  height: 36px !important;
  border: 1px solid #e2e8f0;
  background: #f8fafc !important;
  transition: all 0.18s ease;
}

.theme-toggle-btn:hover {
  background: #f1f5f9 !important;
  border-color: #cbd5e1;
}

.theme--dark .theme-toggle-btn {
  background: #162137 !important;
  border-color: #243249 !important;
}

.theme--dark .theme-toggle-btn:hover {
  background: #1f2e4a !important;
  border-color: #3b4f6e !important;
}
</style>
