<template>
  <div class="d-flex flex-column" style="min-height: 100vh;">
    <DashBoard />
    <div class="flex-grow-1">
      <User_Offers />
    </div>
    <Footer />
  </div>
</template>

<script>
import User_Offers from "./components/User_Offers.vue";
import DashBoard from "../Home/components/DashBoard.vue";
import Footer from "../Home/components/Footer.vue";

export default {
  name: "OffersPage",
  components: {
    DashBoard,
    User_Offers,
    Footer,
  },
};
</script>
