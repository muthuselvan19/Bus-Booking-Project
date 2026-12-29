<template>
  <div class="booking-stepper">
    <div class="stepper-inner">
      <div
        v-for="(step, idx) in steps"
        :key="step.key"
        class="step-item"
        :class="{
          'is-done': idx + 1 < currentStep,
          'is-active': idx + 1 === currentStep,
          'is-clickable': idx + 1 < currentStep && step.route,
        }"
        @click="navigate(idx + 1, step.route)"
      >
        <div class="step-circle">
          <v-icon v-if="idx + 1 < currentStep" size="14" color="white">mdi-check</v-icon>
          <span v-else>{{ idx + 1 }}</span>
        </div>
        <span class="step-label d-none d-sm-inline">{{ step.label }}</span>
        <div v-if="idx < steps.length - 1" class="step-line" :class="{ filled: idx + 1 < currentStep }"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "BookingStepper",
  props: {
    currentStep: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
      steps: [
        { key: "bus", label: "Choose Bus", route: "/home" },
        { key: "seats", label: "Select Seats", route: "/seat" },
        { key: "pay", label: "Payment", route: "/pay" },
        { key: "ticket", label: "E-Ticket", route: null },
      ],
    };
  },
  methods: {
    navigate(stepNumber, route) {
      if (stepNumber < this.currentStep && route && this.$route.path !== route) {
        this.$router.push(route);
      }
    },
  },
};
</script>

<style scoped>
.booking-stepper {
  margin-bottom: 20px;
}

.stepper-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 680px;
  margin: 0 auto;
  padding: 10px 16px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 9999px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.step-item {
  display: flex;
  align-items: center;
  flex: 1;
}

.step-item:last-child {
  flex: 0 0 auto;
}

.step-item.is-clickable {
  cursor: pointer;
}

.step-circle {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  font-size: 0.72rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.step-item.is-active .step-circle {
  background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
  color: #ffffff;
  box-shadow: 0 0 0 4px rgba(225, 29, 72, 0.14);
}

.step-item.is-done .step-circle {
  background: #059669;
  color: #ffffff;
}

.step-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #64748b;
  margin-left: 8px;
  white-space: nowrap;
}

.step-item.is-active .step-label {
  color: #0f172a;
  font-weight: 700;
}

.step-item.is-done .step-label {
  color: #059669;
}

.step-line {
  flex: 1;
  height: 2px;
  background: #e2e8f0;
  margin: 0 12px;
  border-radius: 2px;
  min-width: 18px;
  transition: background 0.25s ease;
}

.step-line.filled {
  background: #059669;
}
</style>
