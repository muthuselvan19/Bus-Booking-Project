<template>
  <div class="d-flex flex-column" style="min-height: 100vh;">
    <DashBoard />
    <div class="flex-grow-1">
      <User_Pay />
    </div>
    <Footer />
  </div>
</template>

<script>
import User_Pay from "./components/User_Pay.vue";
import DashBoard from "../Home/components/DashBoard.vue";
import Footer from "../Home/components/Footer.vue";

export default {
  components: {
    DashBoard,
    User_Pay,
    Footer,
  },
};
</script>
