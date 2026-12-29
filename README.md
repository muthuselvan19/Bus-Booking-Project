# RouteOne — FrontEnd

A modern intercity bus ticket booking frontend built with **Vue 2**, **Vuetify 2**, **Vuex**, and **Vue Router**.

## Features

- **RouteOne Brand & UI**: Custom logo & favicon, split-screen login/signup pages, hero search bar, sorting & coach-type filter pills, and smooth shimmer UI skeletons.
- **Interactive Seat Selection**: 1+2 Lower & Upper deck layout with live availability, **female-only adjacent seat enforcement**, and **2 front reserved seats (`L3`, `L4`) for persons with disabilities**.
- **Payments & Coupons**: Promo code validation, UPI/Card/Net Banking checkout, live card preview, and past-date booking protection.
- **Unique QR Boarding Passes**: Offline ISO/IEC 18004 SVG QR codes per ticket & seat, travel/booked timestamps, print support, and automatic **EXPIRED** crossed-out QR overlay for past tickets.

## Setup & Commands

```bash
npm install
npm run serve   # Dev server at http://localhost:8080 (proxies /api -> http://localhost:29020)
npm run build   # Production build to dist/
npm run lint    # ESLint check
```

## Configuration

API requests default to relative `/api/*` paths proxied to `http://localhost:29020` in `vue.config.js`. Set `VUE_APP_API_URL` if deploying against a remote backend origin.
