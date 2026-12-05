// HealthBridge Public Pages & Authentication
(function (global) {
  const { esc, initials, formatFee, statusPill, campBandClass, logoHtml, showToast, openModal, closeModal, renderPublicNavbar, renderPublicFooter, bindPublicChromeEvents, renderThemeToggleBtn, bindThemeToggleEvents } = global.HBUI;

  // Shared UI filter state
  const pubFilterState = {
    docQuery: "",
    docLocation: "",
    docHospital: "All hospitals",
    docSpecs: [],
    docMaxFee: 2000,
    docThisWeekOnly: false,
    docSort: "recommended",
    campQuery: "",
    campLocation: "",
    campDate: "Any upcoming date",
    campCategory: "All camps"
  };

  function renderHomePage() {
    const state = global.HBStore.getState();
    const user = global.HBStore.getCurrentUser();
    const upcomingCamps = state.camps.filter((c) => c.status === "Published").slice(0, 3);
    const verifiedCount = state.doctors.filter((d) => d.verificationStatus === "Verified" && !d.hiddenFromPublicDirectory).length;

    return `
      ${renderPublicNavbar("/")}
      <main>
        <section class="hb-container" style="padding-top:2rem;">
          <div class="hb-hero-box">
            <div>
              <div class="hb-pill hb-pill-primary hb-hero-badge" style="background:var(--card);border:1px solid var(--border);margin-bottom:1.15rem;padding:0.35rem 0.85rem;">
                Doctor appointments + community health camps
              </div>
              <h1 style="font-size:clamp(2rem,4vw,3.15rem);font-weight:800;line-height:1.1;letter-spacing:-0.03em;margin:0 0 1rem;color:var(--foreground);">
                Healthcare, connected around you.
              </h1>
              <p style="font-size:1.0625rem;line-height:1.6;color:var(--muted-foreground);margin:0 0 1.65rem;max-width:520px;">
                Find trusted doctors and discover free community health camps in one place.
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.75rem;">
                <a href="#/doctors" class="hb-btn hb-btn-primary hb-btn-lg">Find a doctor</a>
                <a href="#/camps" class="hb-btn hb-btn-outline hb-btn-lg">Explore health camps</a>
              </div>

              <form id="hb-hero-search-form" class="hb-hero-search">
                <div style="position:relative;display:flex;align-items:center;">
                  <i data-lucide="search" style="position:absolute;left:0.75rem;width:16px;height:16px;color:var(--muted-foreground);"></i>
                  <input type="text" id="hero-q" placeholder="Doctor or specialization" value="${esc(pubFilterState.docQuery)}" />
                </div>
                <div style="position:relative;display:flex;align-items:center;border-left:1px solid var(--border);">
                  <i data-lucide="map-pin" style="position:absolute;left:0.75rem;width:16px;height:16px;color:var(--muted-foreground);"></i>
                  <input type="text" id="hero-loc" placeholder="Location, e.g. Mirpur" value="${esc(pubFilterState.docLocation)}" />
                </div>
                <button type="submit" class="hb-btn hb-btn-primary" style="padding:0.65rem 1.2rem;">
                  <i data-lucide="search" style="width:16px;height:16px;"></i>
                  <span>Search</span>
                </button>
              </form>
            </div>

            <div class="hb-hero-visual">
              <div class="hb-cross-ring-outer">
                <div class="hb-cross-ring-inner" style="padding:18px;overflow:hidden;">
                  <img src="assets/logo.png" alt="HealthBridge logo" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;" />
                </div>
              </div>
              <div class="hb-floating-chip" style="top:18px;left:12px;">
                <i data-lucide="stethoscope" style="width:16px;height:16px;color:var(--primary);"></i>
                <span>${verifiedCount} verified doctors</span>
              </div>
              <div class="hb-floating-chip" style="bottom:20px;right:12px;">
                <i data-lucide="heart-handshake" style="width:16px;height:16px;color:var(--success);"></i>
                <span>Free camps</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Find care that fits your needs -->
        <section class="hb-container" style="margin-top:3.5rem;">
          <h2 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em;margin:0 0 1.25rem;">Find care that fits your needs</h2>
          <div class="hb-grid-3">
            <div class="hb-card hb-card-hover" style="padding:1.5rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.1rem;">
              <div>
                <div style="width:42px;height:42px;border-radius:12px;background:var(--primary-soft);color:var(--primary);display:flex;align-items:center;justify-content:center;margin-bottom:1rem;">
                  <i data-lucide="calendar-check" style="width:20px;height:20px;"></i>
                </div>
                <h3 style="font-size:1.0625rem;font-weight:700;margin:0 0 0.4rem;">Book an appointment</h3>
                <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;line-height:1.55;">Search verified doctors and available time slots.</p>
              </div>
              <a href="#/doctors" style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.875rem;font-weight:700;color:var(--primary);">
                Get started <i data-lucide="arrow-right" style="width:15px;height:15px;"></i>
              </a>
            </div>

            <div class="hb-card hb-card-hover" style="padding:1.5rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.1rem;">
              <div>
                <div style="width:42px;height:42px;border-radius:12px;background:var(--success-soft);color:var(--success);display:flex;align-items:center;justify-content:center;margin-bottom:1rem;">
                  <i data-lucide="tent" style="width:20px;height:20px;"></i>
                </div>
                <h3 style="font-size:1.0625rem;font-weight:700;margin:0 0 0.4rem;">Join a health camp</h3>
                <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;line-height:1.55;">Register for free community healthcare services.</p>
              </div>
              <a href="#/camps" style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.875rem;font-weight:700;color:var(--primary);">
                Get started <i data-lucide="arrow-right" style="width:15px;height:15px;"></i>
              </a>
            </div>

            <div class="hb-card hb-card-hover" style="padding:1.5rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.1rem;">
              <div>
                <div style="width:42px;height:42px;border-radius:12px;background:var(--info-soft);color:var(--info);display:flex;align-items:center;justify-content:center;margin-bottom:1rem;">
                  <i data-lucide="clipboard-list" style="width:20px;height:20px;"></i>
                </div>
                <h3 style="font-size:1.0625rem;font-weight:700;margin:0 0 0.4rem;">Manage your care</h3>
                <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;line-height:1.55;">Keep appointments and camp registrations together.</p>
              </div>
              <a href="${user ? `#${global.HBStore.roleHomeRoute(user.role)}` : "#/login"}" style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.875rem;font-weight:700;color:var(--primary);">
                Get started <i data-lucide="arrow-right" style="width:15px;height:15px;"></i>
              </a>
            </div>
          </div>
        </section>

        <!-- Upcoming community camps -->
        <section class="hb-container" style="margin-top:3.5rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1.25rem;flex-wrap:wrap;">
            <h2 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em;margin:0;">Upcoming community camps</h2>
            <a href="#/camps" style="font-size:0.875rem;font-weight:700;color:var(--primary);display:inline-flex;align-items:center;gap:0.35rem;">
              View all camps <i data-lucide="arrow-right" style="width:15px;height:15px;"></i>
            </a>
          </div>
          <div class="hb-grid-3">
            ${upcomingCamps
              .map(
                (camp) => `
              <a href="#/camps/${esc(camp.id)}" class="hb-card hb-card-hover" style="padding:1.25rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
                    <span class="hb-pill hb-pill-success">FREE</span>
                    <span style="font-size:0.75rem;font-weight:600;color:var(--muted-foreground);">${esc(camp.category)}</span>
                  </div>
                  <h3 style="font-size:1.05rem;font-weight:700;margin:0 0 0.45rem;color:var(--foreground);">${esc(camp.title)}</h3>
                  <div style="font-size:0.8125rem;color:var(--muted-foreground);display:flex;align-items:center;gap:0.4rem;">
                    <i data-lucide="map-pin" style="width:14px;height:14px;"></i>
                    <span>${esc(camp.location)} &middot; ${esc(camp.date)}</span>
                  </div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;padding-top:0.75rem;border-top:1px solid var(--border);font-size:0.8125rem;font-weight:600;color:var(--primary);">
                  <span>${camp.registeredCount} / ${camp.capacity} registered</span>
                  <i data-lucide="arrow-right" style="width:15px;height:15px;"></i>
                </div>
              </a>
            `
              )
              .join("")}
          </div>
        </section>

        <!-- Dark Navy CTA Banner -->
        <section class="hb-container" style="margin-top:3.5rem;">
          <div style="background:var(--navy);color:var(--navy-foreground);border-radius:1.25rem;padding:2.25rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.5rem;">
            <div style="max-width:600px;">
              <h2 style="font-size:1.45rem;font-weight:800;margin:0 0 0.5rem;letter-spacing:-0.02em;">Are you a doctor, hospital or NGO?</h2>
              <p style="font-size:0.9375rem;color:var(--navy-muted);margin:0;line-height:1.6;">
                Manage consultation hours, coordinate departments and publish community health camps after administrator verification.
              </p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
              <a href="#/login" class="hb-btn hb-btn-primary hb-btn-lg">
                <i data-lucide="shield-check" style="width:17px;height:17px;"></i>
                Join HealthBridge
              </a>
              <a href="#/how-it-works" class="hb-btn hb-btn-outline hb-btn-lg" style="background:var(--card);color:var(--foreground);">
                How it works
              </a>
            </div>
          </div>
        </section>
      </main>
      ${renderPublicFooter()}
    `;
  }

  function bindHomeEvents() {
    bindPublicChromeEvents();
    const form = document.getElementById("hb-hero-search-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        pubFilterState.docQuery = document.getElementById("hero-q").value.trim();
        pubFilterState.docLocation = document.getElementById("hero-loc").value.trim();
        global.HBRouter.navigate("/doctors");
      });
    }
  }

  function renderHowItWorksPage() {
    const steps = [
      {
        title: "Patients",
        icon: "user",
        items: [
          "Search verified doctors by specialization, location and fee",
          "Pick a date and an open time slot",
          "Register for free community health camps"
        ]
      },
      {
        title: "Doctors",
        icon: "stethoscope",
        items: [
          "Set weekly consultation hours and slot length",
          "Accept or reject appointment requests",
          "Respond to camp invitations"
        ]
      },
      {
        title: "Hospitals & NGOs",
        icon: "building-2",
        items: [
          "Associate doctors with departments",
          "Create health camps and assign organizers",
          "Submit camps for administrator review"
        ]
      },
      {
        title: "Camp organizers",
        icon: "clipboard-check",
        items: [
          "Search participants by name or registration ID",
          "Check in attendees and register walk-ins",
          "Submit the camp completion report"
        ]
      },
      {
        title: "Administrators",
        icon: "shield-check",
        items: [
          "Verify doctor profiles and organizations",
          "Approve or reject health camps",
          "Keep an activity log of every decision"
        ]
      }
    ];

    return `
      ${renderPublicNavbar("/how-it-works")}
      <main class="hb-container" style="padding-top:2.5rem;">
        <div style="max-width:680px;margin-bottom:2rem;">
          <h1 style="font-size:2rem;font-weight:800;letter-spacing:-0.025em;margin:0 0 0.6rem;">How HealthBridge works</h1>
          <p style="font-size:1rem;color:var(--muted-foreground);margin:0;line-height:1.6;">
            One platform connecting patients with doctors and community health camps &mdash; with every provider verified first.
          </p>
        </div>

        <div class="hb-grid-3">
          ${steps
            .map(
              (card) => `
            <div class="hb-card" style="padding:1.5rem;">
              <div style="width:40px;height:40px;border-radius:10px;background:var(--primary-soft);color:var(--primary);display:flex;align-items:center;justify-content:center;margin-bottom:1rem;">
                <i data-lucide="${card.icon}" style="width:20px;height:20px;"></i>
              </div>
              <h2 style="font-size:1.1rem;font-weight:700;margin:0 0 1rem;">${esc(card.title)}</h2>
              <div style="display:flex;flex-direction:column;gap:0.75rem;">
                ${card.items
                  .map(
                    (it, idx) => `
                  <div style="display:flex;align-items:flex-start;gap:0.65rem;font-size:0.875rem;color:var(--muted-foreground);line-height:1.45;">
                    <span style="width:22px;height:22px;border-radius:9999px;background:var(--primary-soft);color:var(--primary);font-size:0.75rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${idx + 1}</span>
                    <span>${esc(it)}</span>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
            )
            .join("")}

          <div class="hb-card" style="padding:1.5rem;background:var(--gradient-hero);border-color:var(--border);display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem;">
            <div>
              <h2 style="font-size:1.15rem;font-weight:800;margin:0 0 0.5rem;">Ready to try it?</h2>
              <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;line-height:1.55;">
                Sign in with any demo account to explore each workspace.
              </p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
              <a href="#/login" class="hb-btn hb-btn-primary">Sign in</a>
              <a href="#/doctors" class="hb-btn hb-btn-outline">Find a doctor</a>
            </div>
          </div>
        </div>
      </main>
      ${renderPublicFooter()}
    `;
  }

  let authMode = "signin"; // signin | signup | reset
  function renderLoginPage() {
    const isSignup = authMode === "signup";
    const isReset = authMode === "reset";
    return `
      <div class="hb-auth-wrap">
        <div class="hb-auth-card">
          <div class="hb-auth-left">
            <div>
              ${logoHtml(true)}
              <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.025em;margin:2rem 0 0.75rem;line-height:1.2;">
                Healthcare made easier.
              </h1>
              <p style="font-size:0.9375rem;color:var(--navy-muted);margin:0;line-height:1.6;">
                One account for doctor appointments and free community health camps.
              </p>

              <div class="hb-node-diagram" aria-hidden="true">
                <div class="hb-node-circle" title="Patients">P</div>
                <div class="hb-node-line"></div>
                <div class="hb-node-circle" title="Doctors">D</div>
                <div class="hb-node-line"></div>
                <div class="hb-node-circle" title="Hospitals & NGOs">H</div>
                <div class="hb-node-line"></div>
                <div class="hb-node-circle" title="Camps">C</div>
              </div>
            </div>

            <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.12em;color:#7d95ad;text-transform:uppercase;">
              PATIENTS &bull; DOCTORS &bull; HOSPITALS &bull; NGOS
            </div>
          </div>

          <div style="padding:2.25rem 2.5rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:1.25rem;">
              <a href="#/" style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.8125rem;font-weight:600;color:var(--muted-foreground);">
                <i data-lucide="arrow-left" style="width:15px;height:15px;"></i> Back to home
              </a>
              ${renderThemeToggleBtn()}
            </div>

            ${
              isReset
                ? `
              <h2 style="font-size:1.45rem;font-weight:800;margin:0 0 0.35rem;">Reset your password</h2>
              <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0 0 1.4rem;">Enter your account username and we'll send reset instructions.</p>
              <form id="hb-reset-form" style="display:flex;flex-direction:column;gap:1rem;">
                <div>
                  <label class="hb-label">Username</label>
                  <input type="text" id="reset-email" class="hb-input" placeholder="Enter your username" autocomplete="username" required />
                </div>
                <div style="display:flex;gap:0.65rem;margin-top:0.25rem;">
                  <button type="button" id="hb-cancel-reset" class="hb-btn hb-btn-outline" style="flex:1;">Cancel</button>
                  <button type="submit" class="hb-btn hb-btn-primary" style="flex:1;">Send reset link</button>
                </div>
              </form>
            `
                : `
              <h2 style="font-size:1.45rem;font-weight:800;margin:0 0 0.35rem;">${isSignup ? "Create your account" : "Welcome back"}</h2>
              <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0 0 1.35rem;">${isSignup ? "Join HealthBridge in less than a minute" : "Sign in to continue to HealthBridge"}</p>

              <form id="hb-auth-form" style="display:flex;flex-direction:column;gap:0.95rem;">
                ${
                  isSignup
                    ? `
                  <div>
                    <label class="hb-label">Full name</label>
                    <input type="text" id="auth-name" class="hb-input" placeholder="e.g. Ayesha Jahan" required />
                  </div>
                `
                    : ""
                }
                <div>
                  <label class="hb-label">Username</label>
                  <input type="text" id="auth-email" class="hb-input" placeholder="Enter your username" autocomplete="username" required />
                </div>
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.375rem;">
                    <label class="hb-label" style="margin-bottom:0;">Password</label>
                    ${!isSignup ? `<button type="button" id="hb-forgot-btn" style="background:none;border:none;font-size:0.78rem;font-weight:600;color:var(--primary);cursor:pointer;padding:0;">Forgot password?</button>` : ""}
                  </div>
                  <div style="position:relative;">
                    <input type="password" id="auth-password" class="hb-input" placeholder="Enter your password" style="padding-right:2.5rem;" required />
                    <button type="button" id="hb-toggle-pw" aria-label="Show password" style="position:absolute;right:0.65rem;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--muted-foreground);cursor:pointer;">
                      <i data-lucide="eye" style="width:16px;height:16px;"></i>
                    </button>
                  </div>
                </div>
                <div>
                  <label class="hb-label">Account type</label>
                  <select id="auth-role" class="hb-select">
                    <option value="">Select account type</option>
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                    <option value="organization">Hospital / NGO</option>
                    <option value="organizer">Camp Organizer</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <button type="submit" class="hb-btn hb-btn-primary hb-btn-lg" style="width:100%;margin-top:0.25rem;">
                  ${isSignup ? "Create account" : "Sign in"}
                </button>
              </form>

              <div style="text-align:center;margin-top:1rem;font-size:0.84rem;color:var(--muted-foreground);">
                ${
                  isSignup
                    ? `Already have an account? <button type="button" id="hb-switch-auth" style="background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;">Sign in</button>`
                    : `New to HealthBridge? <button type="button" id="hb-switch-auth" style="background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;">Create an account</button>`
                }
              </div>

              <div style="font-size:0.75rem;color:var(--muted-foreground);text-align:center;margin-top:1rem;">
                By continuing, you agree to the <a href="#/terms" style="color:var(--primary);font-weight:600;">Terms</a> and <a href="#/privacy" style="color:var(--primary);font-weight:600;">Privacy Policy</a>.
              </div>
            `
            }
          </div>
        </div>
      </div>
    `;
  }

  function bindLoginEvents() {
    bindThemeToggleEvents();
    const switchBtn = document.getElementById("hb-switch-auth");
    if (switchBtn) {
      switchBtn.addEventListener("click", () => {
        authMode = authMode === "signup" ? "signin" : "signup";
        global.HBRouter.render();
      });
    }
    const forgotBtn = document.getElementById("hb-forgot-btn");
    if (forgotBtn) {
      forgotBtn.addEventListener("click", () => {
        authMode = "reset";
        global.HBRouter.render();
      });
    }
    const cancelReset = document.getElementById("hb-cancel-reset");
    if (cancelReset) {
      cancelReset.addEventListener("click", () => {
        authMode = "signin";
        global.HBRouter.render();
      });
    }
    const resetForm = document.getElementById("hb-reset-form");
    if (resetForm) {
      resetForm.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Password reset instructions sent to your email.");
        authMode = "signin";
        global.HBRouter.render();
      });
    }

    const pwBtn = document.getElementById("hb-toggle-pw");
    const pwInput = document.getElementById("auth-password");
    if (pwBtn && pwInput) {
      pwBtn.addEventListener("click", () => {
        const show = pwInput.type === "password";
        pwInput.type = show ? "text" : "password";
        pwBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
        pwBtn.innerHTML = `<i data-lucide="${show ? "eye-off" : "eye"}" style="width:16px;height:16px;"></i>`;
        global.HBUI.refreshIcons();
      });
    }

    const authForm = document.getElementById("hb-auth-form");
    if (authForm) {
      authForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("auth-email").value;
        const password = document.getElementById("auth-password").value;
        const role = document.getElementById("auth-role").value;

        if (authMode === "signup") {
          const name = document.getElementById("auth-name").value;
          const res = global.HBStore.registerAccount({ name, email, password, role: role || "patient" });
          if (!res.ok) return showToast(res.error, true);
          showToast(`Welcome, ${res.user.name}!`);
          global.HBRouter.navigate(global.HBStore.roleHomeRoute(res.user.role));
        } else {
          const res = global.HBStore.loginWithEmail(email, role, password);
          if (!res.ok) return showToast(res.error, true);
          showToast(`Signed in as ${res.user.name} (${global.HBStore.roleLabel(res.user.role)})`);
          global.HBRouter.navigate(global.HBStore.roleHomeRoute(res.user.role));
        }
      });
    }
  }

  // ===== Doctor Directory (Public & Patient Workspace) =====
  function getFilteredDoctors() {
    const state = global.HBStore.getState();
    let list = state.doctors.filter(
      (d) => d.verificationStatus === "Verified" && !d.hiddenFromPublicDirectory
    );

    if (pubFilterState.docQuery) {
      const q = pubFilterState.docQuery.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q)
      );
    }
    if (pubFilterState.docLocation) {
      const loc = pubFilterState.docLocation.toLowerCase();
      list = list.filter(
        (d) => d.area.toLowerCase().includes(loc) || d.address.toLowerCase().includes(loc)
      );
    }
    if (pubFilterState.docHospital && pubFilterState.docHospital !== "All hospitals") {
      list = list.filter((d) => d.hospital === pubFilterState.docHospital);
    }
    if (pubFilterState.docSpecs.length > 0) {
      list = list.filter((d) => pubFilterState.docSpecs.includes(d.specialization));
    }
    list = list.filter((d) => d.fee <= pubFilterState.docMaxFee);
    if (pubFilterState.docThisWeekOnly) {
      list = list.filter((d) => (d.weeklyDays || []).length > 0);
    }

    if (pubFilterState.docSort === "fee-asc") {
      list.sort((a, b) => a.fee - b.fee);
    } else if (pubFilterState.docSort === "fee-desc") {
      list.sort((a, b) => b.fee - a.fee);
    } else if (pubFilterState.docSort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }

  function renderDoctorsDirectoryInner(basePath) {
    const state = global.HBStore.getState();
    const hospitals = Array.from(
      new Set(
        state.doctors
          .filter((d) => d.verificationStatus === "Verified" && !d.hiddenFromPublicDirectory)
          .map((d) => d.hospital)
      )
    );
    const specs = ["Dermatology", "Cardiology", "Medicine", "Pediatrics", "Orthopedics"];
    const results = getFilteredDoctors();

    return `
      <div style="margin-bottom:1.5rem;">
        <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.02em;margin:0 0 0.35rem;">Find the right doctor for you</h1>
        <p style="font-size:0.9375rem;color:var(--muted-foreground);margin:0;">Search verified professionals and choose a convenient consultation time.</p>
      </div>

      <form id="hb-doc-search-bar" class="hb-card hb-search-bar-4" style="padding:0.75rem;margin-bottom:1.5rem;">
        <input type="text" id="doc-q" class="hb-input" placeholder="Doctor or specialization" value="${esc(pubFilterState.docQuery)}" />
        <input type="text" id="doc-loc" class="hb-input" placeholder="Location" value="${esc(pubFilterState.docLocation)}" />
        <select id="doc-hosp" class="hb-select">
          <option value="All hospitals">All hospitals</option>
          ${hospitals.map((h) => `<option value="${esc(h)}" ${pubFilterState.docHospital === h ? "selected" : ""}>${esc(h)}</option>`).join("")}
        </select>
        <button type="submit" class="hb-btn hb-btn-primary">Search doctors</button>
      </form>

      <div class="hb-dir-layout">
        <aside class="hb-card" style="padding:1.25rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.1rem;">
            <span style="font-weight:700;font-size:0.9375rem;">Filters</span>
            <button type="button" id="doc-clear-filters" style="background:none;border:none;color:var(--primary);font-size:0.8rem;font-weight:600;cursor:pointer;">Clear all</button>
          </div>

          <div style="margin-bottom:1.25rem;">
            <div style="font-size:0.8125rem;font-weight:700;margin-bottom:0.55rem;">Specialization</div>
            <div style="display:flex;flex-direction:column;gap:0.45rem;">
              ${specs
                .map(
                  (sp) => `
                <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.85rem;color:var(--foreground);cursor:pointer;">
                  <input type="checkbox" class="doc-spec-cb" value="${esc(sp)}" ${pubFilterState.docSpecs.includes(sp) ? "checked" : ""} />
                  <span>${esc(sp)}</span>
                </label>
              `
                )
                .join("")}
            </div>
          </div>

          <div style="margin-bottom:1.25rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.8125rem;font-weight:700;margin-bottom:0.45rem;">
              <span>Consultation fee</span>
              <span id="doc-fee-val" style="color:var(--primary);">Up to ${formatFee(pubFilterState.docMaxFee)}</span>
            </div>
            <input type="range" id="doc-fee-range" min="500" max="2000" step="100" value="${pubFilterState.docMaxFee}" style="width:100%;accent-color:var(--primary);" />
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--muted-foreground);">
              <span>৳ 500</span>
              <span>৳ 2,000</span>
            </div>
          </div>

          <div>
            <div style="font-size:0.8125rem;font-weight:700;margin-bottom:0.5rem;">Availability</div>
            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.85rem;cursor:pointer;">
              <input type="checkbox" id="doc-this-week" ${pubFilterState.docThisWeekOnly ? "checked" : ""} />
              <span>This week</span>
            </label>
          </div>
        </aside>

        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;flex-wrap:wrap;gap:0.75rem;">
            <div>
              <span style="font-weight:700;font-size:1.05rem;">Available doctors</span>
              <span style="font-size:0.85rem;color:var(--muted-foreground);margin-left:0.5rem;">${results.length} results</span>
            </div>
            <select id="doc-sort" class="hb-select" style="width:auto;min-width:170px;">
              <option value="recommended" ${pubFilterState.docSort === "recommended" ? "selected" : ""}>Recommended</option>
              <option value="fee-asc" ${pubFilterState.docSort === "fee-asc" ? "selected" : ""}>Fee: Low to high</option>
              <option value="fee-desc" ${pubFilterState.docSort === "fee-desc" ? "selected" : ""}>Fee: High to low</option>
              <option value="rating" ${pubFilterState.docSort === "rating" ? "selected" : ""}>Highest rated</option>
            </select>
          </div>

          ${
            results.length === 0
              ? `<div class="hb-card" style="padding:2.5rem;text-align:center;color:var(--muted-foreground);">No doctors match your current filters. Try clearing filters.</div>`
              : `<div class="hb-grid-2">
                  ${results
                    .map(
                      (d) => `
                    <div class="hb-card hb-card-hover" style="padding:1.25rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
                      <div>
                        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.75rem;margin-bottom:0.85rem;">
                          <div style="display:flex;align-items:center;gap:0.75rem;">
                            <div class="hb-avatar" style="width:46px;height:46px;font-size:0.95rem;">${esc(d.initials)}</div>
                            <div>
                              <h3 style="font-size:1rem;font-weight:700;margin:0 0 0.15rem;">${esc(d.name)}</h3>
                              <div style="font-size:0.8125rem;color:var(--primary);font-weight:600;">${esc(d.title)}</div>
                            </div>
                          </div>
                          <span class="hb-pill hb-pill-warning">&#9733; ${d.rating.toFixed(1)}</span>
                        </div>
                        <div style="font-size:0.8125rem;color:var(--muted-foreground);margin-bottom:0.75rem;">
                          ${esc(d.hospital)} &middot; ${esc(d.area)}
                        </div>
                        <div style="display:flex;align-items:center;justify-content:space-between;padding:0.65rem 0.75rem;background:var(--background);border-radius:0.625rem;">
                          <div>
                            <div style="font-size:0.72rem;color:var(--muted-foreground);">Consultation fee</div>
                            <div style="font-weight:800;font-size:0.95rem;">${formatFee(d.fee)}</div>
                          </div>
                          <div style="text-align:right;">
                            <div style="font-size:0.72rem;color:var(--muted-foreground);">Next available</div>
                            <div style="font-weight:600;font-size:0.8125rem;color:var(--primary);">${esc(d.nextSlotLabel)}</div>
                          </div>
                        </div>
                      </div>
                      <a href="#${basePath}/${esc(d.id)}" class="hb-btn hb-btn-outline" style="width:100%;">View profile</a>
                    </div>
                  `
                    )
                    .join("")}
                </div>`
          }
        </div>
      </div>
    `;
  }

  function renderDoctorsPage() {
    return `
      ${renderPublicNavbar("/doctors")}
      <main class="hb-container" style="padding-top:2rem;">
        ${renderDoctorsDirectoryInner("/doctors")}
      </main>
      ${renderPublicFooter()}
    `;
  }

  function bindDoctorsEvents() {
    bindPublicChromeEvents();
    const form = document.getElementById("hb-doc-search-bar");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        pubFilterState.docQuery = document.getElementById("doc-q").value.trim();
        pubFilterState.docLocation = document.getElementById("doc-loc").value.trim();
        pubFilterState.docHospital = document.getElementById("doc-hosp").value;
        global.HBRouter.render();
      });
    }
    const clearBtn = document.getElementById("doc-clear-filters");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        pubFilterState.docQuery = "";
        pubFilterState.docLocation = "";
        pubFilterState.docHospital = "All hospitals";
        pubFilterState.docSpecs = [];
        pubFilterState.docMaxFee = 2000;
        pubFilterState.docThisWeekOnly = false;
        pubFilterState.docSort = "recommended";
        global.HBRouter.render();
      });
    }
    document.querySelectorAll(".doc-spec-cb").forEach((cb) => {
      cb.addEventListener("change", () => {
        pubFilterState.docSpecs = Array.from(document.querySelectorAll(".doc-spec-cb:checked")).map((c) => c.value);
        global.HBRouter.render();
      });
    });
    const feeRange = document.getElementById("doc-fee-range");
    if (feeRange) {
      feeRange.addEventListener("input", () => {
        const feeVal = document.getElementById("doc-fee-val");
        if (feeVal) feeVal.textContent = "Up to " + formatFee(feeRange.value);
      });
      feeRange.addEventListener("change", () => {
        pubFilterState.docMaxFee = Number(feeRange.value);
        global.HBRouter.render();
      });
    }
    const thisWeek = document.getElementById("doc-this-week");
    if (thisWeek) {
      thisWeek.addEventListener("change", () => {
        pubFilterState.docThisWeekOnly = thisWeek.checked;
        global.HBRouter.render();
      });
    }
    const sortEl = document.getElementById("doc-sort");
    if (sortEl) {
      sortEl.addEventListener("change", () => {
        pubFilterState.docSort = sortEl.value;
        global.HBRouter.render();
      });
    }
  }

  // ===== Doctor Profile & Appointment Booking =====
  let lastDetailDoctorId = null;
  let selectedDateIso = "2026-11-15";
  let selectedSlotTime = "";
  let bookingReason = "";

  function renderDoctorDetailInner(doctorId, backPath) {
    const state = global.HBStore.getState();
    const doctor = state.doctors.find((d) => d.id === doctorId) || state.doctors[0];
    const user = global.HBStore.getCurrentUser();
    const dates = global.HBStore.BOOKING_DATES;

    if (lastDetailDoctorId !== doctor.id) {
      lastDetailDoctorId = doctor.id;
      selectedSlotTime = "";
      bookingReason = "";
      const firstOpen = dates.find((dt) => global.HBStore.getDateSlotsForDoctor(doctor, dt.isoDate, dt.weekday).some((s) => !s.booked));
      selectedDateIso = firstOpen ? firstOpen.isoDate : dates[0].isoDate;
    }

    let activeDate = dates.find((dt) => dt.isoDate === selectedDateIso) || dates[0];
    let slots = global.HBStore.getDateSlotsForDoctor(doctor, activeDate.isoDate, activeDate.weekday);
    if (slots.every((s) => s.booked)) {
      const firstOpen = dates.find((dt) => global.HBStore.getDateSlotsForDoctor(doctor, dt.isoDate, dt.weekday).some((s) => !s.booked));
      if (firstOpen) {
        activeDate = firstOpen;
        selectedDateIso = firstOpen.isoDate;
        slots = global.HBStore.getDateSlotsForDoctor(doctor, activeDate.isoDate, activeDate.weekday);
      }
    }
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return `
      <a href="#${backPath}" style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.875rem;font-weight:600;color:var(--muted-foreground);margin-bottom:1rem;">
        <i data-lucide="arrow-left" style="width:16px;height:16px;"></i> All doctors
      </a>
      <div style="margin-bottom:1.5rem;">
        <h1 style="font-size:1.65rem;font-weight:800;letter-spacing:-0.02em;margin:0 0 0.3rem;">Doctor profile &amp; appointment booking</h1>
        <p style="font-size:0.9rem;color:var(--muted-foreground);margin:0;">Review the doctor information and request an available time slot.</p>
      </div>

      <div class="hb-detail-layout">
        <div class="hb-card" style="padding:1.5rem;">
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1rem;">
            <div class="hb-avatar" style="width:62px;height:62px;font-size:1.25rem;">${esc(doctor.initials)}</div>
            <div>
              <h2 style="font-size:1.25rem;font-weight:800;margin:0 0 0.2rem;">${esc(doctor.name)}</h2>
              <div style="font-size:0.875rem;color:var(--muted-foreground);margin-bottom:0.45rem;">${esc(doctor.title)} &bull; ${doctor.experienceYears} years experience</div>
              <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
                ${statusPill(doctor.verificationStatus)}
                <span class="hb-pill hb-pill-warning">&#9733; ${doctor.rating.toFixed(1)} rating</span>
              </div>
            </div>
          </div>

          <div style="display:grid;gap:0.7rem;padding:1rem 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);font-size:0.875rem;">
            <div style="display:flex;justify-content:space-between;gap:1rem;">
              <span style="color:var(--muted-foreground);">Hospital</span>
              <span style="font-weight:600;text-align:right;">${esc(doctor.hospital)} &middot; ${esc(doctor.address)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;gap:1rem;">
              <span style="color:var(--muted-foreground);">Qualifications</span>
              <span style="font-weight:600;text-align:right;">${esc(doctor.qualifications)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;gap:1rem;">
              <span style="color:var(--muted-foreground);">Consultation fee</span>
              <span style="font-weight:800;color:var(--primary);">${formatFee(doctor.fee)}</span>
            </div>
          </div>

          <div style="margin-top:1rem;">
            <div style="font-size:0.8125rem;font-weight:700;margin-bottom:0.35rem;">About</div>
            <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;line-height:1.6;">${esc(doctor.about)}</p>
          </div>

          <div style="margin-top:1.15rem;">
            <div style="font-size:0.8125rem;font-weight:700;margin-bottom:0.5rem;">Weekly consultation days</div>
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
              ${weekDays
                .map((wd) => {
                  const active = (doctor.weeklyDays || []).includes(wd);
                  return `<span class="hb-pill ${active ? "hb-pill-primary" : "hb-pill-muted"}">${wd}</span>`;
                })
                .join("")}
            </div>
          </div>
        </div>

        <div class="hb-card" style="padding:1.5rem;">
          <h2 style="font-size:1.15rem;font-weight:800;margin:0 0 0.25rem;">Book an appointment</h2>
          <p style="font-size:0.85rem;color:var(--muted-foreground);margin:0 0 1.25rem;">Choose a date and an available consultation time.</p>

          <div style="margin-bottom:1.15rem;">
            <div class="hb-label">Select date</div>
            <div class="hb-date-grid">
              ${dates
                .map((dt) => {
                  const daySlots = global.HBStore.getDateSlotsForDoctor(doctor, dt.isoDate, dt.weekday);
                  const openCount = daySlots.filter((s) => !s.booked).length;
                  const isActive = dt.isoDate === activeDate.isoDate;
                  return `
                    <button type="button" class="hb-date-tile ${isActive ? "active" : ""}" data-iso="${dt.isoDate}" ${openCount === 0 ? "disabled" : ""}>
                      <div style="font-size:0.68rem;font-weight:700;">${dt.day}</div>
                      <div style="font-size:1rem;font-weight:800;margin:0.1rem 0;">${dt.num}</div>
                      <div style="font-size:0.68rem;">${openCount > 0 ? `${openCount} open` : "Off"}</div>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </div>

          <div style="margin-bottom:1.15rem;">
            <div class="hb-label">Available time slots (${esc(activeDate.label)})</div>
            ${
              slots.length === 0
                ? `<div style="padding:0.85rem;background:var(--muted);border-radius:0.625rem;font-size:0.85rem;color:var(--muted-foreground);">No slots available on this date. Please select another date.</div>`
                : `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0.5rem;">
                    ${slots
                      .map(
                        (s) => `
                      <button type="button" class="hb-slot-btn ${selectedSlotTime === s.time && !s.booked ? "active" : ""}" data-time="${esc(s.time)}" ${s.booked ? "disabled" : ""}>
                        ${esc(s.time)}
                      </button>
                    `
                      )
                      .join("")}
                  </div>`
            }
          </div>

          <form id="hb-book-form" data-doctor-id="${esc(doctor.id)}" data-date-iso="${esc(activeDate.isoDate)}" data-date-label="${esc(activeDate.label)}">
            <div style="margin-bottom:1rem;">
              <label class="hb-label">Reason for consultation (optional)</label>
              <textarea id="book-reason" class="hb-textarea" rows="3" placeholder="Briefly describe your concern">${esc(bookingReason)}</textarea>
            </div>
            ${
              user && user.role !== "patient"
                ? `<div class="hb-pill hb-pill-warning" style="margin-bottom:0.75rem;display:flex;white-space:normal;">Signed in as ${esc(global.HBStore.roleLabel(user.role))}. Sign in as a Patient to submit a booking.</div>`
                : ""
            }
            <button type="submit" class="hb-btn hb-btn-primary hb-btn-lg" style="width:100%;" ${!selectedSlotTime ? "disabled" : ""}>
              ${selectedSlotTime ? `Request appointment (${esc(selectedSlotTime)})` : "Select a time slot"}
            </button>
          </form>

          <p style="font-size:0.75rem;color:var(--muted-foreground);margin:0.85rem 0 0;line-height:1.5;">
            Appointments are confirmed after doctor review. For medical emergencies, please contact local emergency services immediately.
          </p>
        </div>
      </div>
    `;
  }

  function renderDoctorDetailPage(doctorId) {
    return `
      ${renderPublicNavbar("/doctors")}
      <main class="hb-container" style="padding-top:2rem;">
        ${renderDoctorDetailInner(doctorId, "/doctors")}
      </main>
      ${renderPublicFooter()}
    `;
  }

  function bindDoctorDetailEvents(afterBookRoute) {
    bindPublicChromeEvents();
    const reasonEl = document.getElementById("book-reason");
    if (reasonEl) {
      reasonEl.addEventListener("input", () => {
        bookingReason = reasonEl.value;
      });
    }
    document.querySelectorAll(".hb-date-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedDateIso = btn.dataset.iso;
        selectedSlotTime = "";
        global.HBRouter.render();
      });
    });
    document.querySelectorAll(".hb-slot-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSlotTime = btn.dataset.time;
        global.HBRouter.render();
      });
    });
    const form = document.getElementById("hb-book-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!selectedSlotTime) return showToast("Please select a time slot first.", true);
        const user = global.HBStore.getCurrentUser();
        if (!user) {
          showToast("Please sign in as a patient to complete your booking.");
          global.HBRouter.navigate("/login");
          return;
        }
        const res = global.HBStore.bookAppointment({
          doctorId: form.dataset.doctorId,
          isoDate: form.dataset.dateIso,
          dateLabel: form.dataset.dateLabel,
          time: selectedSlotTime,
          reason: document.getElementById("book-reason").value
        });
        if (!res.ok) {
          showToast(res.error, true);
          global.HBRouter.render();
          return;
        }
        selectedSlotTime = "";
        bookingReason = "";
        showToast(`Appointment request ${res.appointment.id} submitted!`);
        if (afterBookRoute) global.HBRouter.navigate(afterBookRoute);
        else global.HBRouter.render();
      });
    }
  }

  // ===== Health Camps Directory =====
  function getFilteredCamps() {
    const state = global.HBStore.getState();
    let list = state.camps.filter((c) => c.status === "Published");
    if (pubFilterState.campQuery) {
      const q = pubFilterState.campQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.shortDesc.toLowerCase().includes(q) ||
          c.services.some((s) => s.toLowerCase().includes(q))
      );
    }
    if (pubFilterState.campLocation) {
      const loc = pubFilterState.campLocation.toLowerCase();
      list = list.filter((c) => c.location.toLowerCase().includes(loc) || c.venue.toLowerCase().includes(loc));
    }
    if (pubFilterState.campDate === "November 2026") {
      list = list.filter((c) => c.date.includes("Nov 2026"));
    } else if (pubFilterState.campDate === "December 2026") {
      list = list.filter((c) => c.date.includes("Dec 2026"));
    }
    if (pubFilterState.campCategory && pubFilterState.campCategory !== "All camps") {
      list = list.filter((c) => c.category === pubFilterState.campCategory);
    }
    return list;
  }

  function renderCampsDirectoryInner(basePath) {
    const user = global.HBStore.getCurrentUser();
    const categories = ["All camps", "Screening", "Women's health", "Children", "General"];
    const camps = getFilteredCamps();

    return `
      <div style="margin-bottom:1.5rem;">
        <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.02em;margin:0 0 0.35rem;">Community health camps</h1>
        <p style="font-size:0.9375rem;color:var(--muted-foreground);margin:0;">Find free healthcare services and community screening events near you.</p>
      </div>

      <form id="hb-camp-search-bar" class="hb-card hb-search-bar-4" style="padding:0.75rem;margin-bottom:1.25rem;">
        <input type="text" id="camp-q" class="hb-input" placeholder="e.g. Diabetes screening" value="${esc(pubFilterState.campQuery)}" />
        <input type="text" id="camp-loc" class="hb-input" placeholder="e.g. Mirpur, Dhaka" value="${esc(pubFilterState.campLocation)}" />
        <select id="camp-date" class="hb-select">
          <option value="Any upcoming date" ${pubFilterState.campDate === "Any upcoming date" ? "selected" : ""}>Any upcoming date</option>
          <option value="November 2026" ${pubFilterState.campDate === "November 2026" ? "selected" : ""}>November 2026</option>
          <option value="December 2026" ${pubFilterState.campDate === "December 2026" ? "selected" : ""}>December 2026</option>
        </select>
        <button type="submit" class="hb-btn hb-btn-primary">Find health camps</button>
      </form>

      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1.5rem;">
        ${categories
          .map(
            (cat) => `
          <button type="button" class="hb-filter-chip ${pubFilterState.campCategory === cat ? "active" : ""}" data-cat="${esc(cat)}">${esc(cat)}</button>
        `
          )
          .join("")}
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
        <span style="font-weight:700;font-size:1.05rem;">Upcoming free camps</span>
        <span style="font-size:0.85rem;color:var(--muted-foreground);">${camps.length} camps found</span>
      </div>

      ${
        camps.length === 0
          ? `<div class="hb-card" style="padding:2.5rem;text-align:center;color:var(--muted-foreground);">No health camps match your search.</div>`
          : `<div class="hb-grid-3">
              ${camps
                .map((camp) => {
                  const pct = Math.min(100, Math.round((camp.registeredCount / Math.max(1, camp.capacity)) * 100));
                  const isRegistered = user ? !!global.HBStore.getUserCampRegistration(camp.id, user.id) : false;
                  return `
                    <div class="hb-card hb-card-hover" style="overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
                      <div>
                        <div class="${campBandClass(camp.category)}" style="padding:1rem 1.25rem;display:flex;align-items:center;justify-content:space-between;">
                          <div style="display:flex;align-items:center;gap:0.65rem;">
                            <span style="width:34px;height:34px;border-radius:9999px;background:var(--card);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:0.85rem;">${esc(camp.title[0])}</span>
                            <span style="font-size:0.78rem;font-weight:700;">${esc(camp.category)}</span>
                          </div>
                          <span class="hb-pill hb-pill-success" style="background:var(--card);">FREE</span>
                        </div>
                        <div style="padding:1.25rem 1.25rem 0;">
                          <h3 style="font-size:0.95rem;font-weight:800;letter-spacing:0.01em;text-transform:uppercase;margin:0 0 0.4rem;">${esc(camp.title)}</h3>
                          <p style="font-size:0.84rem;color:var(--muted-foreground);margin:0 0 0.85rem;line-height:1.45;">${esc(camp.shortDesc)}</p>
                          <div style="font-size:0.8rem;color:var(--muted-foreground);display:flex;flex-direction:column;gap:0.35rem;">
                            <div><i data-lucide="map-pin" style="width:13px;height:13px;display:inline;vertical-align:-2px;margin-right:4px;"></i>${esc(camp.location)} &middot; ${esc(camp.date)}</div>
                            <div><i data-lucide="building" style="width:13px;height:13px;display:inline;vertical-align:-2px;margin-right:4px;"></i>${esc(camp.organizerName)}</div>
                          </div>
                        </div>
                      </div>
                      <div style="padding:1rem 1.25rem 1.25rem;">
                        <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--muted-foreground);margin-bottom:0.35rem;">
                          <span>${camp.registeredCount} / ${camp.capacity} registered</span>
                          ${isRegistered ? `<span style="color:var(--success);font-weight:700;">You're registered</span>` : `<span>${camp.capacity - camp.registeredCount} left</span>`}
                        </div>
                        <div class="hb-progress-track" style="margin-bottom:0.9rem;">
                          <div class="hb-progress-fill" style="width:${pct}%;"></div>
                        </div>
                        <a href="#${basePath}/${esc(camp.id)}" class="hb-btn hb-btn-outline" style="width:100%;">View camp</a>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>`
      }
    `;
  }

  function renderCampsPage() {
    return `
      ${renderPublicNavbar("/camps")}
      <main class="hb-container" style="padding-top:2rem;">
        ${renderCampsDirectoryInner("/camps")}
      </main>
      ${renderPublicFooter()}
    `;
  }

  function bindCampsEvents() {
    bindPublicChromeEvents();
    const form = document.getElementById("hb-camp-search-bar");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        pubFilterState.campQuery = document.getElementById("camp-q").value.trim();
        pubFilterState.campLocation = document.getElementById("camp-loc").value.trim();
        pubFilterState.campDate = document.getElementById("camp-date").value;
        global.HBRouter.render();
      });
    }
    document.querySelectorAll(".hb-filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        pubFilterState.campCategory = chip.dataset.cat;
        global.HBRouter.render();
      });
    });
  }

  // ===== Camp Details & Registration =====
  function renderCampDetailInner(campId, backPath) {
    const state = global.HBStore.getState();
    const camp = state.camps.find((c) => c.id === campId) || state.camps[0];
    const user = global.HBStore.getCurrentUser();
    const existingReg = user ? global.HBStore.getUserCampRegistration(camp.id, user.id) : null;
    const remaining = Math.max(0, camp.capacity - camp.registeredCount);
    const pct = Math.min(100, Math.round((camp.registeredCount / Math.max(1, camp.capacity)) * 100));
    const doctors = (camp.doctorIds || []).map((id) => state.doctors.find((d) => d.id === id)).filter(Boolean);

    return `
      <a href="#${backPath}" style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.875rem;font-weight:600;color:var(--muted-foreground);margin-bottom:1rem;">
        <i data-lucide="arrow-left" style="width:16px;height:16px;"></i> All health camps
      </a>

      <div class="hb-card ${campBandClass(camp.category)}" style="padding:1.75rem;margin-bottom:1.5rem;border:1px solid var(--border);">
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.75rem;">
          <span class="hb-pill hb-pill-success" style="background:var(--card);">FREE</span>
          <span class="hb-pill" style="background:var(--card);opacity:0.9;">${esc(camp.category)}</span>
        </div>
        <h1 style="font-size:1.75rem;font-weight:800;margin:0 0 0.35rem;color:var(--foreground);">${esc(camp.fullTitle || camp.title)}</h1>
        <div style="font-size:0.9rem;color:var(--muted-foreground);">Organized by <strong>${esc(camp.organizerName)}</strong> &bull; ${esc(camp.location)}</div>
      </div>

      <div class="hb-detail-layout">
        <div class="hb-card" style="padding:1.5rem;">
          <h2 style="font-size:1.1rem;font-weight:800;margin:0 0 0.6rem;">About this camp</h2>
          <p style="font-size:0.875rem;color:var(--muted-foreground);line-height:1.65;margin:0 0 1.25rem;">${esc(camp.description)}</p>

          <div style="font-size:0.8125rem;font-weight:700;margin-bottom:0.55rem;">Services available</div>
          <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:1.25rem;">
            ${(camp.services || []).map((sv) => `<span class="hb-pill hb-pill-primary">${esc(sv)}</span>`).join("")}
          </div>

          <div style="font-size:0.8125rem;font-weight:700;margin-bottom:0.65rem;">Event information</div>
          <div style="display:grid;gap:0.65rem;padding:0.85rem 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);font-size:0.875rem;">
            <div style="display:flex;justify-content:space-between;gap:1rem;">
              <span style="color:var(--muted-foreground);">Date &amp; time</span>
              <span style="font-weight:600;">${esc(camp.date)} &middot; ${esc(camp.time)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;gap:1rem;">
              <span style="color:var(--muted-foreground);">Venue</span>
              <span style="font-weight:600;text-align:right;">${esc(camp.venue)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;gap:1rem;">
              <span style="color:var(--muted-foreground);">Registration deadline</span>
              <span style="font-weight:600;">${esc(camp.deadline)}</span>
            </div>
          </div>

          <div style="margin-top:1.15rem;">
            <div style="font-size:0.8125rem;font-weight:700;margin-bottom:0.6rem;">Participating doctors</div>
            <div style="display:flex;flex-direction:column;gap:0.55rem;">
              ${
                doctors.length === 0
                  ? `<span style="font-size:0.85rem;color:var(--muted-foreground);">Assigned organization medical team</span>`
                  : doctors
                      .map(
                        (doc) => `
                  <div style="display:flex;align-items:center;gap:0.65rem;font-size:0.875rem;">
                    <span style="width:30px;height:30px;border-radius:9999px;background:var(--primary-soft);color:var(--primary);display:inline-flex;align-items:center;justify-content:center;">
                      <i data-lucide="stethoscope" style="width:15px;height:15px;"></i>
                    </span>
                    <div>
                      <div style="font-weight:700;">${esc(doc.name)}</div>
                      <div style="font-size:0.75rem;color:var(--muted-foreground);">${esc(doc.title)} &middot; ${esc(doc.hospital)}</div>
                    </div>
                  </div>
                `
                      )
                      .join("")
              }
            </div>
          </div>
        </div>

        <div class="hb-card" style="padding:1.5rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.85rem;">
            <h2 style="font-size:1.15rem;font-weight:800;margin:0;">Register for this camp</h2>
            ${statusPill(camp.status === "Published" ? (remaining > 0 ? "Registration open" : "Full") : camp.status)}
          </div>

          <div style="margin-bottom:1.15rem;">
            <div style="display:flex;justify-content:space-between;font-size:0.8125rem;margin-bottom:0.4rem;">
              <span style="color:var(--muted-foreground);">Available seats</span>
              <span style="font-weight:700;">${remaining} of ${camp.capacity} remaining</span>
            </div>
            <div class="hb-progress-track">
              <div class="hb-progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>

          ${
            existingReg
              ? `
            <div style="padding:1rem;background:var(--success-soft);border:1px solid var(--success);border-radius:0.875rem;margin-bottom:1rem;">
              <div style="font-weight:800;color:var(--success);margin-bottom:0.25rem;">You're registered!</div>
              <div style="font-size:0.85rem;color:var(--foreground);">Registration ID: <strong>${esc(existingReg.registrationCode)}</strong></div>
              <div style="font-size:0.78rem;color:var(--muted-foreground);margin-top:0.2rem;">Present this code at the camp check-in desk.</div>
            </div>
            <div style="display:flex;gap:0.6rem;">
              <a href="#/patient/registrations" class="hb-btn hb-btn-primary" style="flex:1;">View my registrations</a>
              <button type="button" id="hb-cancel-camp-reg" data-reg-id="${esc(existingReg.id)}" class="hb-btn hb-btn-danger-soft">Cancel</button>
            </div>
          `
              : `
            <form id="hb-camp-reg-form" data-camp-id="${esc(camp.id)}" style="display:flex;flex-direction:column;gap:0.9rem;">
              <div>
                <label class="hb-label">Full name</label>
                <input type="text" id="camp-reg-name" class="hb-input" value="${esc(user ? user.name : "")}" placeholder="Your full name" required />
              </div>
              <div>
                <label class="hb-label">Phone number</label>
                <input type="tel" id="camp-reg-phone" class="hb-input" value="${esc(user ? user.phone : "")}" placeholder="017XXXXXXXX" required />
              </div>
              ${
                !user
                  ? `<a href="#/login" class="hb-btn hb-btn-primary hb-btn-lg" style="width:100%;">Sign in as patient to register</a>`
                  : user.role !== "patient"
                  ? `<button type="button" class="hb-btn hb-btn-outline hb-btn-lg" disabled style="width:100%;">Sign in as a Patient to register</button>`
                  : `<button type="submit" class="hb-btn hb-btn-primary hb-btn-lg" style="width:100%;" ${remaining === 0 || camp.status !== "Published" ? "disabled" : ""}>
                      ${remaining === 0 ? "Camp is full" : "Confirm free registration"}
                    </button>`
              }
            </form>
          `
          }
        </div>
      </div>
    `;
  }

  function renderCampDetailPage(campId) {
    return `
      ${renderPublicNavbar("/camps")}
      <main class="hb-container" style="padding-top:2rem;">
        ${renderCampDetailInner(campId, "/camps")}
      </main>
      ${renderPublicFooter()}
    `;
  }

  function bindCampDetailEvents() {
    bindPublicChromeEvents();
    const form = document.getElementById("hb-camp-reg-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const res = global.HBStore.registerForCamp({
          campId: form.dataset.campId,
          fullName: document.getElementById("camp-reg-name").value,
          phone: document.getElementById("camp-reg-phone").value
        });
        if (!res.ok) return showToast(res.error, true);
        showToast(`Registered! Code: ${res.registration.registrationCode}`);
        global.HBRouter.render();
      });
    }
    const cancelBtn = document.getElementById("hb-cancel-camp-reg");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        openModal(`
          <h3 style="font-size:1.1rem;font-weight:800;margin:0 0 0.5rem;">Cancel camp registration?</h3>
          <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0 0 1.25rem;">Your reserved seat will be released back to the camp capacity.</p>
          <div style="display:flex;justify-content:flex-end;gap:0.65rem;">
            <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Keep registration</button>
            <button type="button" id="confirm-cancel-reg" class="hb-btn hb-btn-danger-soft">Cancel registration</button>
          </div>
        `);
        document.getElementById("confirm-cancel-reg").addEventListener("click", () => {
          global.HBStore.cancelCampRegistration(cancelBtn.dataset.regId);
          closeModal();
          showToast("Camp registration cancelled.");
          global.HBRouter.render();
        });
      });
    }
  }

  // ===== Legal & Help Pages =====
  function renderFaqPage() {
    const faqs = [
      { q: "How do I book a doctor appointment?", a: "Browse the Doctor Directory, pick a verified specialist, select an open date and time slot, and submit your booking request. Your doctor will review and confirm it." },
      { q: "Are community health camps really free?", a: "Yes. Every community health camp listed on HealthBridge is free for registered patients and reviewed by platform administrators before going live." },
      { q: "How do doctors and hospitals get verified?", a: "Doctors submit their BMDC registration and degree certificates, while hospitals and NGOs submit trade or NGO Bureau licences for administrator verification." },
      { q: "Can I cancel an appointment or camp registration?", a: "Yes. You can cancel pending or confirmed appointments from My Appointments, and cancel active camp registrations from My Registrations to release the slot or seat." }
    ];
    return `
      ${renderPublicNavbar("/faq")}
      <main class="hb-container" style="padding-top:2.5rem;max-width:820px;">
        <h1 style="font-size:1.85rem;font-weight:800;margin:0 0 0.5rem;">Help &amp; Frequently Asked Questions</h1>
        <p style="color:var(--muted-foreground);margin:0 0 1.75rem;">Quick guidance on booking appointments, joining free camps, and managing workspaces.</p>
        <div style="display:flex;flex-direction:column;gap:0.9rem;">
          ${faqs
            .map(
              (f) => `
            <div class="hb-card" style="padding:1.25rem;">
              <h3 style="font-size:1rem;font-weight:700;margin:0 0 0.45rem;">${esc(f.q)}</h3>
              <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;line-height:1.6;">${esc(f.a)}</p>
            </div>
          `
            )
            .join("")}
        </div>
      </main>
      ${renderPublicFooter()}
    `;
  }

  function renderPolicyPage(type) {
    const isPrivacy = type === "privacy";
    return `
      ${renderPublicNavbar("/" + type)}
      <main class="hb-container" style="padding-top:2.5rem;max-width:820px;">
        <div class="hb-card" style="padding:2rem;">
          <h1 style="font-size:1.75rem;font-weight:800;margin:0 0 0.5rem;">${isPrivacy ? "Privacy Policy" : "Terms of Service"}</h1>
          <p style="font-size:0.85rem;color:var(--muted-foreground);margin:0 0 1.5rem;">Last updated: November 2026</p>
          ${
            isPrivacy
              ? `
            <p style="font-size:0.9rem;line-height:1.7;color:var(--muted-foreground);">
              HealthBridge collects only the contact and scheduling details required to coordinate doctor appointments and community health camp registrations. Consultation reasons are visible strictly to the patient and their assigned doctor.
            </p>
            <p style="font-size:0.9rem;line-height:1.7;color:var(--muted-foreground);">
              Verification records submitted by doctors, hospitals, and NGOs are reviewed solely by authorized platform administrators.
            </p>
          `
              : `
            <p style="font-size:0.9rem;line-height:1.7;color:var(--muted-foreground);">
              HealthBridge is an appointment booking and community health camp coordination platform. It does not diagnose medical conditions or replace professional clinical advice.
            </p>
            <p style="font-size:0.9rem;line-height:1.7;color:var(--muted-foreground);">
              In case of a medical emergency, contact local emergency services or visit the nearest emergency facility immediately rather than waiting for an online booking.
            </p>
          `
          }
        </div>
      </main>
      ${renderPublicFooter()}
    `;
  }

  global.HBPublicPages = {
    renderHomePage,
    bindHomeEvents,
    renderHowItWorksPage,
    renderLoginPage,
    bindLoginEvents,
    renderDoctorsDirectoryInner,
    renderDoctorsPage,
    bindDoctorsEvents,
    renderDoctorDetailInner,
    renderDoctorDetailPage,
    bindDoctorDetailEvents,
    renderCampsDirectoryInner,
    renderCampsPage,
    bindCampsEvents,
    renderCampDetailInner,
    renderCampDetailPage,
    bindCampDetailEvents,
    renderFaqPage,
    renderPolicyPage
  };
})(window);
