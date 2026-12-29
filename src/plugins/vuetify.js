import Vue from "vue";
import Vuetify from "vuetify/lib/framework";

Vue.use(Vuetify);

export default new Vuetify({
  theme: {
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
    },
  },
});
