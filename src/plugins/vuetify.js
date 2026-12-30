import Vue from "vue";
import Vuetify from "vuetify/lib/framework";

Vue.use(Vuetify);

function getSavedDarkMode() {
  try {
    return localStorage.getItem("routeone_theme") === "dark";
  } catch (e) {
    return false;
  }
}

const initialDark = getSavedDarkMode();
if (typeof document !== "undefined") {
  document.documentElement.setAttribute(
    "data-theme",
    initialDark ? "dark" : "light"
  );
  if (document.body) {
    document.body.classList.toggle("routeone-dark", initialDark);
  }
}

export default new Vuetify({
  theme: {
    dark: initialDark,
    themes: {
      light: {
        primary: "#E11D48",
        secondary: "#0F172A",
        accent: "#D97706",
        success: "#059669",
        info: "#4F46E5",
        warning: "#EA580C",
        error: "#DC2626",
      },
      dark: {
        primary: "#FB7185",
        secondary: "#E2E8F0",
        accent: "#F59E0B",
        success: "#10B981",
        info: "#818CF8",
        warning: "#FB923C",
        error: "#F87171",
      },
    },
  },
});
