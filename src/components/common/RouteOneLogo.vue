<template>
  <div class="routeone-logo-wrap" :class="['size-' + size, { dark: dark }]">
    <div class="routeone-mark-frame" :style="frameStyle">
      <img
        :src="logoSrc"
        alt="RouteOne"
        class="routeone-mark-img"
      />
    </div>

    <div v-if="showText" class="routeone-wordmark">
      <span class="routeone-name">
        Route<span class="routeone-accent">One</span>
      </span>
      <span v-if="showTagline" class="routeone-tag">EXPRESS COACH</span>
    </div>
  </div>
</template>

<script>
import logoSrc from "../../assets/routeone-logo.png";

export default {
  name: "RouteOneLogo",
  props: {
    size: {
      type: String,
      default: "md", // sm | md | lg
    },
    dark: {
      type: Boolean,
      default: false,
    },
    showText: {
      type: Boolean,
      default: true,
    },
    showTagline: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      logoSrc,
    };
  },
  computed: {
    frameStyle() {
      const px = this.size === "sm" ? 28 : this.size === "lg" ? 48 : 40;
      const radius = this.size === "sm" ? 8 : this.size === "lg" ? 13 : 11;
      return {
        width: `${px}px`,
        height: `${px}px`,
        borderRadius: `${radius}px`,
      };
    },
  },
};
</script>

<style scoped>
.routeone-logo-wrap {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  user-select: none;
}

.size-sm {
  gap: 8px;
}

.size-lg {
  gap: 13px;
}

.routeone-mark-frame {
  overflow: hidden;
  flex-shrink: 0;
  background: #0f172a;
  box-shadow: 0 4px 12px -2px rgba(15, 23, 42, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.routeone-mark-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.routeone-wordmark {
  display: flex;
  flex-direction: column;
  line-height: 1;
}

.routeone-name {
  font-family: "Outfit", "Plus Jakarta Sans", sans-serif;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0f172a;
}

.routeone-accent {
  color: #e11d48;
}

.size-sm .routeone-name {
  font-size: 1rem;
}

.size-md .routeone-name {
  font-size: 1.3rem;
}

.size-lg .routeone-name {
  font-size: 1.6rem;
}

.routeone-tag {
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: #64748b;
  margin-top: 3px;
}

.size-sm .routeone-tag {
  font-size: 0.5rem;
}

.size-lg .routeone-tag {
  font-size: 0.62rem;
}

.routeone-logo-wrap.dark .routeone-name {
  color: #ffffff;
}

.routeone-logo-wrap.dark .routeone-accent {
  color: #fb7185;
}

.routeone-logo-wrap.dark .routeone-tag {
  color: rgba(255, 255, 255, 0.68);
}

.routeone-logo-wrap.dark .routeone-mark-frame {
  border-color: rgba(255, 255, 255, 0.24);
  box-shadow: 0 8px 20px -4px rgba(0, 0, 0, 0.45);
}
</style>
