<template>
  <div class="d-flex flex-column" style="min-height: 100vh;">
    <DashBoard />
    <div class="flex-grow-1">
      <User_Seat />
    </div>
  </div>
</template>

<script>
import User_Seat from "./components/User_Seat.vue";
import DashBoard from "../Home/components/DashBoard.vue";

export default {
  components: {
    DashBoard,
    User_Seat,
  },
};
</script>
