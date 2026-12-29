<template>
  <div
    class="ticket-qr"
    :style="{ width: size + 'px', height: size + 'px' }"
    v-html="svgMarkup"
    :aria-label="'QR code for ' + value"
  ></div>
</template>

<script>
import { generateQRSvg } from "../../utils/qr";

export default {
  name: "TicketQR",
  props: {
    value: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      default: 108,
    },
  },
  computed: {
    svgMarkup() {
      return generateQRSvg(this.value, this.size, "#0F172A", "#FFFFFF");
    },
  },
};
</script>

<style scoped>
.ticket-qr {
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.ticket-qr >>> svg {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
