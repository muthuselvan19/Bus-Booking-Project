import Vue from "vue";
import VueRouter from "vue-router";

Vue.use(VueRouter);

// Route-level code splitting for faster initial bundle load
const routes = [
  {
    name: "Login",
    path: "/login",
    component: () => import("../views/Log_In.vue"),
  },
  {
    name: "SignUp",
    path: "/signup",
    component: () => import("../views/Sign_Up.vue"),
  },
  {
    name: "home",
    path: "/home",
    component: () => import("../views/Home.vue"),
  },
  {
    name: "seat",
    path: "/seat",
    component: () => import("../views/Seat.vue"),
  },
  {
    name: "pay",
    path: "/pay",
    component: () => import("../views/Payment.vue"),
  },
  {
    name: "booked_page",
    path: "/booked",
    component: () => import("../views/Bookings.vue"),
  },
  {
    name: "offers",
    path: "/offers",
    component: () => import("../views/Offers.vue"),
  },
  {
    path: "*",
    redirect: "/login",
  },
];

const router = new VueRouter({
  routes,
  mode: "history",
  scrollBehavior() {
    return { x: 0, y: 0 };
  },
});

const PUBLIC_ROUTES = new Set(["/login", "/signup"]);

function isUserAuthenticated() {
  try {
    const raw = localStorage.getItem("wb_user");
    if (!raw) return false;
    const user = JSON.parse(raw);
    return Boolean(
      user &&
      (user.ph_nu ||
        user.user_ph ||
        user.User_ph ||
        user.name ||
        user.Name ||
        user.email ||
        user.Email ||
        user.id ||
        user.Id)
    );
  } catch (e) {
    return false;
  }
}

router.beforeEach((to, from, next) => {
  const loggedIn = isUserAuthenticated();
  const isPublic = PUBLIC_ROUTES.has(to.path);

  if (!loggedIn && !isPublic) {
    return next("/login");
  }

  if (loggedIn && (isPublic || to.path === "/")) {
    return next("/home");
  }

  next();
});

export default router;
