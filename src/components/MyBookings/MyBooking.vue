<template>
  <div class="d-flex flex-column" style="min-height: 100vh;">
    <DashBoard />
    <div class="flex-grow-1">
      <User_Booking />
    </div>
    <Footer />
  </div>
</template>

<script>
import User_Booking from "./components/User_Booking.vue";
import DashBoard from "../Home/components/DashBoard.vue";
import Footer from "../Home/components/Footer.vue";

export default {
  components: {
    DashBoard,
    User_Booking,
    Footer,
  },
};
</script>
