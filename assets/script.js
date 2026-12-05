// HealthBridge Router & Bootstrap
(function (global) {
  let lastRoute = null;
  let lastScene = null;
  let transitionToken = 0;
  let exitTimer = null;
  let loaderTimer = null;
  let enterTimer = null;

  function getRoute() {
    const hash = window.location.hash || "#/";
    const clean = hash.replace(/^#/, "");
    return clean.startsWith("/") ? clean : "/" + clean;
  }

  function getSceneType(route) {
    if (route === "/login") return "auth";
    if (route.startsWith("/patient")) return "ws-patient";
    if (route.startsWith("/doctor")) return "ws-doctor";
    if (route.startsWith("/organization")) return "ws-organization";
    if (route.startsWith("/organizer")) return "ws-organizer";
    if (route.startsWith("/admin")) return "ws-admin";
    return "public";
  }

  function scrollToTopSmooth() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigate(path) {
    const target = path.startsWith("/") ? path : "/" + path;
    if (getRoute() === target) {
      scrollToTopSmooth();
      renderNow(false);
      return;
    }
    window.location.hash = "#" + target;
  }

  function resolveView(route) {
    const user = global.HBStore.getCurrentUser();
    const pub = global.HBPublicPages;
    const wsA = global.HBWorkspacesA;
    const wsB = global.HBWorkspacesB;

    if (route === "/" || route === "") {
      return {
        title: "Healthcare, connected around you | HealthBridge",
        html: pub.renderHomePage(),
        bind: pub.bindHomeEvents
      };
    }
    if (route === "/how-it-works") {
      return {
        title: "How it works | HealthBridge",
        html: pub.renderHowItWorksPage(),
        bind: global.HBUI.bindPublicChromeEvents
      };
    }
    if (route === "/login") {
      return {
        title: "Sign in | HealthBridge",
        html: pub.renderLoginPage(),
        bind: pub.bindLoginEvents
      };
    }
    if (route === "/doctors") {
      return {
        title: "Find a doctor | HealthBridge",
        html: pub.renderDoctorsPage(),
        bind: pub.bindDoctorsEvents
      };
    }
    if (route.startsWith("/doctors/")) {
      const id = route.split("/")[2];
      return {
        title: "Doctor profile & appointment booking | HealthBridge",
        html: pub.renderDoctorDetailPage(id),
        bind: () => pub.bindDoctorDetailEvents("/patient/appointments")
      };
    }
    if (route === "/camps") {
      return {
        title: "Community health camps | HealthBridge",
        html: pub.renderCampsPage(),
        bind: pub.bindCampsEvents
      };
    }
    if (route.startsWith("/camps/")) {
      const id = route.split("/")[2];
      return {
        title: "Health camp details | HealthBridge",
        html: pub.renderCampDetailPage(id),
        bind: pub.bindCampDetailEvents
      };
    }
    if (route === "/faq") {
      return {
        title: "Help & FAQ | HealthBridge",
        html: pub.renderFaqPage(),
        bind: global.HBUI.bindPublicChromeEvents
      };
    }
    if (route === "/privacy") {
      return {
        title: "Privacy Policy | HealthBridge",
        html: pub.renderPolicyPage("privacy"),
        bind: global.HBUI.bindPublicChromeEvents
      };
    }
    if (route === "/terms") {
      return {
        title: "Terms of Service | HealthBridge",
        html: pub.renderPolicyPage("terms"),
        bind: global.HBUI.bindPublicChromeEvents
      };
    }
    if (route.startsWith("/patient")) {
      if (!user || user.role !== "patient") return { redirect: "/login" };
      const parts = route.split("/");
      const view = wsA.renderPatientPage(route, parts[3]);
      return { title: "Patient Workspace | HealthBridge", html: view.html, bind: view.bind };
    }
    if (route.startsWith("/doctor")) {
      if (!user || user.role !== "doctor") return { redirect: "/login" };
      const view = wsA.renderDoctorPage(route);
      return { title: "Doctor Workspace | HealthBridge", html: view.html, bind: view.bind };
    }
    if (route.startsWith("/organization")) {
      if (!user || user.role !== "organization") return { redirect: "/login" };
      const view = wsB.renderOrganizationPage(route);
      return { title: "Organization Workspace | HealthBridge", html: view.html, bind: view.bind };
    }
    if (route.startsWith("/organizer")) {
      if (!user || user.role !== "organizer") return { redirect: "/login" };
      const view = wsB.renderOrganizerPage(route);
      return { title: "Camp Organizer Workspace | HealthBridge", html: view.html, bind: view.bind };
    }
    if (route.startsWith("/admin")) {
      if (!user || user.role !== "admin") return { redirect: "/login" };
      const view = wsB.renderAdminPage(route);
      return { title: "Administrator Workspace | HealthBridge", html: view.html, bind: view.bind };
    }

    return {
      title: "Healthcare, connected around you | HealthBridge",
      html: pub.renderHomePage(),
      bind: pub.bindHomeEvents
    };
  }

  function applyEnterAnimation(app, fullSceneChange) {
    if (enterTimer) {
      clearTimeout(enterTimer);
      enterTimer = null;
    }
    app.classList.remove("hb-scene-leaving", "hb-scene-leaving-full", "hb-scene-enter", "hb-scene-enter-full");
    void app.offsetWidth; // restart animation cleanly
    const enterClass = fullSceneChange ? "hb-scene-enter-full" : "hb-scene-enter";
    app.classList.add(enterClass);
    enterTimer = setTimeout(() => {
      app.classList.remove("hb-scene-enter", "hb-scene-enter-full");
      enterTimer = null;
    }, 320);
  }

  function renderNow(animateEnter, fullSceneChange) {
    const app = document.getElementById("hb-app");
    if (!app) return;

    const route = getRoute();
    const resolved = resolveView(route);
    if (resolved.redirect) {
      navigate(resolved.redirect);
      return;
    }

    lastRoute = route;
    lastScene = getSceneType(route);
    document.title = resolved.title;
    app.innerHTML = resolved.html;
    if (typeof resolved.bind === "function") resolved.bind();
    global.HBUI.refreshIcons();

    if (animateEnter) {
      applyEnterAnimation(app, fullSceneChange);
    } else {
      app.classList.remove("hb-scene-leaving", "hb-scene-leaving-full");
    }
  }

  function hidePageLoader() {
    const loader = document.getElementById("hb-page-loader");
    if (!loader) return;
    loader.classList.remove("active");
    loader.setAttribute("aria-hidden", "true");
  }

  function showPageLoader() {
    const loader = document.getElementById("hb-page-loader");
    if (!loader) return false;
    loader.classList.add("active");
    loader.setAttribute("aria-hidden", "false");
    return true;
  }

  function handleRouteChange() {
    const app = document.getElementById("hb-app");
    if (!app) return;

    const nextRoute = getRoute();
    const nextScene = getSceneType(nextRoute);

    // Pre-check auth redirects before running transition/loader
    const probe = resolveView(nextRoute);
    if (probe.redirect) {
      navigate(probe.redirect);
      return;
    }

    global.HBUI.closeModal(true);

    // First load or same route: render immediately without page-switch loader
    if (lastRoute === null || lastRoute === nextRoute) {
      hidePageLoader();
      renderNow(true, true);
      return;
    }

    const fullSceneChange = lastScene !== nextScene;
    const token = ++transitionToken;

    if (exitTimer) {
      clearTimeout(exitTimer);
      exitTimer = null;
    }
    if (loaderTimer) {
      clearTimeout(loaderTimer);
      loaderTimer = null;
    }

    const hasLoader = showPageLoader();
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const swapDelay = hasLoader ? (reduceMotion ? 40 : 190) : 130;
    const finishDelay = hasLoader ? (reduceMotion ? 90 : 540) : 130;

    if (!hasLoader) {
      app.classList.remove("hb-scene-enter", "hb-scene-enter-full");
      app.classList.add(fullSceneChange ? "hb-scene-leaving-full" : "hb-scene-leaving");
      scrollToTopSmooth();
    }

    exitTimer = setTimeout(() => {
      if (token !== transitionToken) return;
      exitTimer = null;
      if (hasLoader) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      renderNow(!hasLoader, fullSceneChange);
    }, swapDelay);

    if (hasLoader) {
      loaderTimer = setTimeout(() => {
        if (token !== transitionToken) return;
        loaderTimer = null;
        hidePageLoader();
        applyEnterAnimation(app, fullSceneChange);
      }, finishDelay);
    }
  }

  function render() {
    renderNow(false, false);
  }

  function initScrollTopButton() {
    const btn = document.getElementById("hb-scroll-top");
    if (!btn) return;
    const syncVisibility = () => {
      if (window.scrollY > 240) {
        btn.classList.add("visible");
      } else {
        btn.classList.remove("visible");
      }
    };
    window.addEventListener("scroll", syncVisibility, { passive: true });
    btn.addEventListener("click", scrollToTopSmooth);
    syncVisibility();
  }

  global.HBRouter = {
    getRoute,
    navigate,
    render,
    scrollToTopSmooth
  };

  window.addEventListener("hashchange", handleRouteChange);
  window.addEventListener("DOMContentLoaded", () => {
    initScrollTopButton();
    handleRouteChange();
  });
})(window);
