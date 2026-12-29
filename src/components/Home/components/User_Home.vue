<template>
  <div class="d-flex flex-column" style="min-height: 100vh;">
    <DashBoard />
    <div class="flex-grow-1">
      <User_journey />
    </div>
    <Footer />
  </div>
</template>

<script>
import DashBoard from "./DashBoard.vue";
import Footer from "./Footer.vue";
import User_journey from "./User_journey.vue";

export default {
  components: {
    DashBoard,
    Footer,
    User_journey,
  },
  data() {
    return {};
  },
};
</script>
