import Vue from "vue";
import Vuex from "vuex";
import { getLocalDateString } from "../utils/date";

Vue.use(Vuex);

function getSaved(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) {
    return fallback;
  }
}

function setSaved(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function removeSaved(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {}
}

const savedUser = getSaved("wb_user", {});
const savedBookings = getSaved("wb_bookings", []);
const savedBus = getSaved("wb_selected_bus", {});
const savedPassengers = getSaved("wb_passengers", []);
const savedDate = localStorage.getItem("wb_date") || getLocalDateString();

export default new Vuex.Store({
  state: {
    currentUserId: savedUser.id || savedUser.Id || "",
    currentUserInfo: savedUser,

    AllBusData: [],
    AllRoutes: [],
    Selecetd_Bus: savedBus,

    FixedDate: savedDate,

    User_Name: savedUser.name || savedUser.Name || savedUser.UserName || "",
    User_Email: savedUser.email || savedUser.Email || savedUser.UserEmail || "",
    User_Ph:
      savedUser.ph_nu ||
      savedUser.User_ph ||
      savedUser.phone ||
      savedUser.user_ph ||
      "",

    Selected_Bus_Info: savedBus.busid ? [savedBus] : [],
    Current_Selected_Bus_Info: savedBus.busid ? [savedBus] : [],

    Upper_seat: [],
    Lower_seat: [],
    Total_seat: [],

    Selected_Bus_Essential_Val: [],

    Passenger_Details: [],
    Current_Bus_Passenger_Details: Array.isArray(savedPassengers)
      ? savedPassengers
      : [],
    All_Bus_Pass_Detail: savedBookings,
    hasNewBooking: false,
  },

  getters: {
    userDisplayName(state) {
      const user = state.currentUserInfo || {};
      return user.name || user.Name || user.UserName || "Passenger";
    },
    userPhone(state) {
      const user = state.currentUserInfo || {};
      return (
        user.ph_nu ||
        user.User_ph ||
        user.user_ph ||
        user.phone ||
        ""
      );
    },
    userEmail(state) {
      const user = state.currentUserInfo || {};
      return user.email || user.Email || "";
    },
    activeBus(state) {
      if (state.Selecetd_Bus && state.Selecetd_Bus.busid) {
        return state.Selecetd_Bus;
      }
      return (state.AllBusData || [])[0] || {};
    },
  },

  mutations: {
    useridFound(state, params) {
      state.currentUserId = params;
    },

    userinfoFound(state, params) {
      state.currentUserInfo = params || {};
      const hasIdentity = Boolean(
        params &&
          (params.name ||
            params.Name ||
            params.ph_nu ||
            params.User_ph ||
            params.user_ph ||
            params.phone ||
            params.email ||
            params.Email ||
            params.Id ||
            params.id)
      );

      if (hasIdentity) {
        state.User_Name = params.name || params.Name || params.UserName || "";
        state.User_Email = params.email || params.Email || params.UserEmail || "";
        state.User_Ph =
          params.ph_nu || params.User_ph || params.user_ph || params.phone || "";
        state.currentUserId = params.id || params.Id || "";
        setSaved("wb_user", params);
      } else {
        state.User_Name = "";
        state.User_Email = "";
        state.User_Ph = "";
        state.currentUserId = "";
        state.All_Bus_Pass_Detail = [];
        state.Current_Bus_Passenger_Details = [];
        state.Lower_seat = [];
        state.Upper_seat = [];
        state.hasNewBooking = false;
        removeSaved("wb_user");
        removeSaved("wb_bookings");
        removeSaved("wb_selected_bus");
        removeSaved("wb_passengers");
      }
    },

    busGetter(state, params) {
      state.AllBusData = Array.isArray(params) ? params : [];
    },

    routeGetter(state, params) {
      state.AllRoutes = Array.isArray(params) ? params : [];
    },

    busSelected(state, params) {
      state.Selecetd_Bus = params || {};
      state.Current_Selected_Bus_Info = params ? [params] : [];
      setSaved("wb_selected_bus", params || {});
    },

    setFixedDate(state, params) {
      state.FixedDate = params;
      try {
        localStorage.setItem("wb_date", params);
      } catch (e) {}
    },

    date_signal(state, params) {
      state.FixedDate = params;
      try {
        localStorage.setItem("wb_date", params);
      } catch (e) {}
    },

    picked_Bus(state, params) {
      if (Array.isArray(params)) {
        state.Selected_Bus_Info.push(...params);
        state.Current_Selected_Bus_Info = params;
      }
    },

    pass_detail(state, params) {
      if (Array.isArray(params)) {
        state.Passenger_Details.push(...params);
        state.Current_Bus_Passenger_Details = params;
        setSaved("wb_passengers", params);
      }
    },

    clearPendingPassengers(state) {
      state.Current_Bus_Passenger_Details = [];
      state.Lower_seat = [];
      state.Upper_seat = [];
      removeSaved("wb_passengers");
    },

    essential(state, params) {
      state.Selected_Bus_Essential_Val.push(params);
    },

    all_data(state, params) {
      if (Array.isArray(params)) {
        state.All_Bus_Pass_Detail = [...params, ...state.All_Bus_Pass_Detail];
        state.hasNewBooking = true;
        setSaved("wb_bookings", state.All_Bus_Pass_Detail);
      }
    },

    setBookings(state, params) {
      state.All_Bus_Pass_Detail = Array.isArray(params) ? params : [];
      setSaved("wb_bookings", state.All_Bus_Pass_Detail);
    },

    setNewBooking(state, val) {
      state.hasNewBooking = typeof val === "boolean" ? val : true;
    },

    clearNewBooking(state) {
      state.hasNewBooking = false;
    },

    seating_lower(state, params) {
      state.Lower_seat = params;
    },

    seating_upper(state, params) {
      state.Upper_seat = params;
    },

    booked_seats_update(state, params) {
      if (Array.isArray(params)) {
        state.Total_seat = [...state.Total_seat, ...params];
      }
    },
  },
});
