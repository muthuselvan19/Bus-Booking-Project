# RouteOne — FrontEnd

A modern intercity bus ticket booking frontend built with **Vue 2**, **Vuetify 2**, **Vuex**, and **Vue Router**.

Works **100% standalone** in the browser (ready to deploy on **Vercel** with no backend server or database required) using `localStorage`-persisted sample data, and can still connect to a real backend when enabled via environment variables.

## Features

- **RouteOne Brand & UI**: Custom logo & favicon, split-screen login/signup pages with a demo account, hero search bar, sorting & coach-type filter pills, and smooth shimmer UI skeletons.
- **Interactive Seat Selection**: 1+2 Lower & Upper deck layout with date-scoped availability persisted in `localStorage`, **female-only adjacent seat enforcement**, and **2 front reserved seats (`L3`, `L4`) for persons with disabilities**.
- **Payments & Coupons**: Built-in promo codes (`FT250`, `FIRST20`, `ROUTE10`, `SAVE150`, `WEEKEND100`), UPI/Card/Net Banking checkout, live card preview, refresh-safe checkout state, and past-date booking protection.
- **Unique QR Boarding Passes & Cancellation**: Offline ISO/IEC 18004 SVG QR codes per ticket & seat, travel/booked timestamps, print support, automatic **EXPIRED** crossed-out QR overlay for past tickets, and one-click ticket cancellation that releases the seat back to inventory.

## Demo Login

- **Phone**: `9876543210`
- **Password**: `password123`

You can also create new accounts from the Sign Up page — accounts, booked seats, and tickets persist in your browser's `localStorage`.

## Setup & Commands

```bash
npm install
npm run serve   # Dev server at http://localhost:8080 (standalone mode by default)
npm run build   # Production build to dist/
npm run lint    # ESLint check
```

## Deploying to Vercel

`vercel.json` is included with SPA history-mode rewrites and the `NODE_OPTIONS=--openssl-legacy-provider` build env var required by Vue CLI 4 on modern Node.js runtimes. Simply import the repository in Vercel and deploy (Framework Preset: **Vue.js**, Build Command: `npm run build`, Output Directory: `dist`).

## Optional Backend Mode

By default, `src/services/EventServices.js` uses `src/services/Api.js` and `src/services/sampleData.js` with no server or database needed. To connect to a live backend API instead, set:

```bash
VUE_APP_USE_BACKEND=true
VUE_APP_API_URL=https://your-api-origin.com
```
