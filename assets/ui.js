// HealthBridge Shared UI Helpers & Icons
(function (global) {
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    if (!name) return "HB";
    return name
      .replace(/^Dr\.\s*/i, "")
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function formatFee(val) {
    return "৳ " + Number(val || 0).toLocaleString("en-US");
  }

  function statusPill(status) {
    const s = (status || "").toLowerCase();
    let cls = "hb-pill-muted";
    if (["confirmed", "verified", "published", "attended", "accepted", "free", "active", "registration open"].includes(s)) {
      cls = "hb-pill-success";
    } else if (["pending", "under review", "pending approval"].includes(s)) {
      cls = "hb-pill-warning";
    } else if (["completed"].includes(s)) {
      cls = "hb-pill-info";
    } else if (["cancelled", "rejected", "declined", "no-show", "full"].includes(s)) {
      cls = "hb-pill-danger";
    }
    return `<span class="hb-pill ${cls}">${esc(status)}</span>`;
  }

  function campBandClass(category) {
    if (category === "Women's health") return "camp-band-women";
    if (category === "Children") return "camp-band-children";
    if (category === "General") return "camp-band-general";
    return "camp-band-screening";
  }

  const THEME_KEY = "healthbridge_theme_v1";
  const SIDEBAR_KEY = "healthbridge_sidebar_collapsed_v1";

  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch (e) {
      return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }
  }

  function applyThemeAttr(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }

  function setTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    applyThemeAttr(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {}
    syncThemeToggleButtons();
    return next;
  }

  function toggleTheme() {
    return setTheme(getTheme() === "dark" ? "light" : "dark");
  }

  function syncThemeToggleButtons() {
    const isDark = getTheme() === "dark";
    document.querySelectorAll("[data-hb-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-pressed", String(isDark));
      btn.innerHTML = `<i data-lucide="${isDark ? "sun" : "moon"}" style="width:17px;height:17px;"></i>`;
    });
    refreshIcons();
  }

  function renderThemeToggleBtn() {
    const isDark = getTheme() === "dark";
    return `
      <button type="button" data-hb-theme-toggle class="hb-btn hb-btn-outline hb-btn-sm hb-theme-btn" aria-label="${isDark ? "Switch to light mode" : "Switch to dark mode"}" title="${isDark ? "Switch to light mode" : "Switch to dark mode"}" aria-pressed="${isDark}">
        <i data-lucide="${isDark ? "sun" : "moon"}" style="width:17px;height:17px;"></i>
      </button>
    `;
  }

  function bindThemeToggleEvents() {
    document.querySelectorAll("[data-hb-theme-toggle]").forEach((btn) => {
      if (btn._hbThemeBound) return;
      btn._hbThemeBound = true;
      btn.addEventListener("click", () => {
        toggleTheme();
      });
    });
  }

  function isSidebarCollapsed() {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setSidebarCollapsed(collapsed) {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
    } catch (e) {}
  }

  // Initialize theme immediately on load
  applyThemeAttr(getTheme());

  function logoHtml(darkText) {
    return `
      <a href="#/" class="hb-logo" style="color:${darkText ? "#ffffff" : "var(--foreground)"};">
        <span class="hb-logo-mark">
          <img src="assets/logo.png" alt="HealthBridge logo" class="hb-logo-img" />
        </span>
        <span class="hb-logo-text">HealthBridge</span>
      </a>
    `;
  }

  function showToast(message, isError) {
    const wrap = document.getElementById("hb-toast-wrap");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = "hb-toast" + (isError ? " error" : "");
    el.innerHTML = `
      <i data-lucide="${isError ? "alert-circle" : "check-circle-2"}" style="width:18px;height:18px;color:${isError ? "var(--destructive)" : "var(--primary)"};flex-shrink:0;"></i>
      <span>${esc(message)}</span>
    `;
    wrap.appendChild(el);
    refreshIcons();
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  let modalCloseTimer = null;

  function openModal(html) {
    const root = document.getElementById("hb-modal-root");
    if (!root) return;
    if (modalCloseTimer) {
      clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    root.innerHTML = `
      <div class="hb-modal-backdrop" id="hb-modal-backdrop">
        <div class="hb-modal" role="dialog" aria-modal="true">
          ${html}
        </div>
      </div>
    `;
    const backdrop = document.getElementById("hb-modal-backdrop");
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    refreshIcons();
  }

  function closeModal(immediate) {
    const root = document.getElementById("hb-modal-root");
    if (!root) return;
    if (modalCloseTimer) {
      clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    const backdrop = document.getElementById("hb-modal-backdrop");
    if (!backdrop || immediate) {
      root.innerHTML = "";
      return;
    }
    backdrop.classList.add("closing");
    modalCloseTimer = setTimeout(() => {
      root.innerHTML = "";
      modalCloseTimer = null;
    }, 155);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const backdrop = document.getElementById("hb-modal-backdrop");
      if (backdrop) closeModal();
    }
  });

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === "function") {
      global.lucide.createIcons();
    }
  }

  function downloadCsv(filename, headers, rows) {
    const escapeCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderPublicNavbar(activeRoute) {
    const user = global.HBStore.getCurrentUser();
    const rightHtml = user
      ? `
        <div style="display:flex;align-items:center;gap:0.65rem;">
          <a href="#${global.HBStore.roleHomeRoute(user.role)}" class="hb-btn hb-btn-primary hb-btn-sm" style="border-radius:9999px;padding-left:0.55rem;padding-right:0.95rem;">
            <span class="hb-avatar" style="width:24px;height:24px;font-size:0.7rem;background:rgba(255,255,255,0.22);color:#fff;">${esc(initials(user.name))}</span>
            <span>My dashboard</span>
          </a>
        </div>
      `
      : `<a href="#/login" class="hb-btn hb-btn-outline hb-btn-sm">Sign in</a>`;

    return `
      <header class="hb-public-nav">
        <div class="hb-container hb-public-nav-inner">
          ${logoHtml(false)}
          <nav class="hb-nav-links" aria-label="Main navigation">
            <a href="#/doctors" class="hb-nav-link ${activeRoute.startsWith("/doctors") ? "active" : ""}">Find doctors</a>
            <a href="#/camps" class="hb-nav-link ${activeRoute.startsWith("/camps") ? "active" : ""}">Health camps</a>
            <a href="#/how-it-works" class="hb-nav-link ${activeRoute === "/how-it-works" ? "active" : ""}">How it works</a>
          </nav>
          <div style="display:flex;align-items:center;gap:0.6rem;">
            ${renderThemeToggleBtn()}
            ${rightHtml}
            <button id="hb-pub-menu-btn" class="hb-mobile-toggle" aria-label="Toggle navigation">
              <i data-lucide="menu" style="width:20px;height:20px;"></i>
            </button>
          </div>
        </div>
        <div id="hb-pub-mobile-menu" class="hb-pub-mobile-menu">
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            <a href="#/doctors" class="hb-nav-link ${activeRoute.startsWith("/doctors") ? "active" : ""}">Find doctors</a>
            <a href="#/camps" class="hb-nav-link ${activeRoute.startsWith("/camps") ? "active" : ""}">Health camps</a>
            <a href="#/how-it-works" class="hb-nav-link ${activeRoute === "/how-it-works" ? "active" : ""}">How it works</a>
          </div>
        </div>
      </header>
    `;
  }

  function renderPublicFooter() {
    return `
      <footer class="hb-public-footer" style="border-top:1px solid var(--border);background:var(--card);margin-top:4rem;">
        <div class="hb-container" style="padding-top:1.75rem;padding-bottom:1.75rem;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.25rem;">
            ${logoHtml(false)}
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:1.5rem;font-size:0.875rem;color:var(--muted-foreground);">
              <a href="#/doctors" class="hb-nav-link">Find doctors</a>
              <a href="#/camps" class="hb-nav-link">Health camps</a>
              <a href="#/how-it-works" class="hb-nav-link">How it works</a>
              <a href="#/login" class="hb-nav-link">Sign in</a>
              <a href="#/faq" class="hb-nav-link">Help & FAQ</a>
              <a href="#/privacy" class="hb-nav-link">Privacy</a>
              <a href="#/terms" class="hb-nav-link">Terms</a>
            </div>
            <div style="font-size:0.8125rem;color:var(--muted-foreground);">
              HealthBridge &copy; 2026 &middot; Doctor appointments &amp; free community health camps
            </div>
          </div>
          <div style="margin-top:1rem;padding-top:0.85rem;border-top:1px solid var(--border);font-size:0.75rem;color:var(--muted-foreground);display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;">
            <span>For appointment and camp coordination only &mdash; does not provide medical diagnoses or replace clinical advice.</span>
            <span>In a medical emergency, contact local emergency services immediately.</span>
          </div>
        </div>
      </footer>
    `;
  }

  function bindPublicChromeEvents() {
    bindThemeToggleEvents();
    const btn = document.getElementById("hb-pub-menu-btn");
    const menu = document.getElementById("hb-pub-mobile-menu");
    if (btn && menu) {
      btn.addEventListener("click", () => {
        const isOpen = menu.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
      menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          menu.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  global.HBUI = {
    esc,
    initials,
    formatFee,
    statusPill,
    campBandClass,
    logoHtml,
    showToast,
    openModal,
    closeModal,
    refreshIcons,
    downloadCsv,
    renderPublicNavbar,
    renderPublicFooter,
    bindPublicChromeEvents,
    getTheme,
    setTheme,
    toggleTheme,
    renderThemeToggleBtn,
    bindThemeToggleEvents,
    isSidebarCollapsed,
    setSidebarCollapsed
  };
})(window);
