import axios from "axios";

// Uses relative baseURL by default so vue.config.js devServer proxies /api to http://localhost:29020.
// Override with VUE_APP_API_URL in production deployments if API lives on another origin.
const baseClientApi = axios.create({
  baseURL: process.env.VUE_APP_API_URL || "",
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default {
  postUser(userData) {
    return baseClientApi.post("/api/postUser", userData);
  },

  getUsers() {
    return baseClientApi.get("/api/getUsers");
  },

  getUser(data) {
    return baseClientApi.put("/api/FindUser", data);
  },

  getSelectedUser(id) {
    return baseClientApi.get(`/api/getSoloUser?Id=${encodeURIComponent(id)}`);
  },

  getAllBus() {
    return baseClientApi.get("/api/GetBuses");
  },

  getRoutecity() {
    return baseClientApi.get("/api/GetRoutes");
  },

  getBookedSeats(busId) {
    const query = busId ? `?busId=${encodeURIComponent(busId)}` : "";
    return baseClientApi.get(`/api/getBookedSeats${query}`);
  },

  postBooking(bookingData) {
    return baseClientApi.post("/api/Booking", bookingData);
  },

  getUserBookings(phone) {
    const query = phone ? `?phone=${encodeURIComponent(phone)}` : "";
    return baseClientApi.get(`/api/getUserBookings${query}`);
  },

  getCoupons() {
    return baseClientApi.get("/api/GetCoupons");
  },
};
