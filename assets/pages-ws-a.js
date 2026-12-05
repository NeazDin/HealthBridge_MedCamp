// HealthBridge Workspace Shell + Patient & Doctor Workspaces
(function (global) {
  const { esc, initials, formatFee, statusPill, logoHtml, showToast, openModal, closeModal, renderThemeToggleBtn, bindThemeToggleEvents, isSidebarCollapsed, setSidebarCollapsed, refreshIcons } = global.HBUI;

  const WORKSPACE_MENUS = {
    patient: {
      label: "PATIENT WORKSPACE",
      items: [
        { route: "/patient", label: "Overview", icon: "layout-grid" },
        { route: "/patient/doctors", label: "Find doctors", icon: "stethoscope" },
        { route: "/patient/appointments", label: "My appointments", icon: "calendar" },
        { route: "/patient/camps", label: "Health camps", icon: "tent" },
        { route: "/patient/registrations", label: "My registrations", icon: "ticket" },
        { route: "/patient/profile", label: "My profile", icon: "user" }
      ]
    },
    doctor: {
      label: "DOCTOR WORKSPACE",
      items: [
        { route: "/doctor", label: "Overview", icon: "layout-grid" },
        { route: "/doctor/requests", label: "Appointment requests", icon: "inbox" },
        { route: "/doctor/schedule", label: "My schedule", icon: "calendar" },
        { route: "/doctor/availability", label: "Availability", icon: "clock" },
        { route: "/doctor/invitations", label: "Camp invitations", icon: "tent" },
        { route: "/doctor/profile", label: "My profile", icon: "user" }
      ]
    },
    organization: {
      label: "ORGANIZATION WORKSPACE",
      items: [
        { route: "/organization", label: "Overview", icon: "layout-grid" },
        { route: "/organization/doctors", label: "Departments & doctors", icon: "stethoscope" },
        { route: "/organization/appointments", label: "Appointments", icon: "calendar" },
        { route: "/organization/camps", label: "Health camps", icon: "tent" },
        { route: "/organization/organizers", label: "Organizers", icon: "users" },
        { route: "/organization/reports", label: "Reports", icon: "file-bar-chart" },
        { route: "/organization/profile", label: "Organization profile", icon: "building-2" }
      ]
    },
    organizer: {
      label: "ORGANIZER WORKSPACE",
      items: [
        { route: "/organizer", label: "Overview", icon: "layout-grid" },
        { route: "/organizer/camps", label: "Assigned camps", icon: "tent" },
        { route: "/organizer/participants", label: "Participants", icon: "users" },
        { route: "/organizer/attendance", label: "Attendance", icon: "check-square" },
        { route: "/organizer/report", label: "Camp report", icon: "file-text" }
      ]
    },
    admin: {
      label: "ADMINISTRATOR WORKSPACE",
      items: [
        { route: "/admin", label: "Overview", icon: "layout-grid" },
        { route: "/admin/users", label: "Users & organizations", icon: "users" },
        { route: "/admin/verifications", label: "Verifications", icon: "shield-check" },
        { route: "/admin/camps", label: "Camp approvals", icon: "tent" },
        { route: "/admin/appointments", label: "Appointments", icon: "calendar" },
        { route: "/admin/reports", label: "Reports & settings", icon: "settings" }
      ]
    }
  };

  function renderWorkspaceShell({ role, activeRoute, pageTitle, contentHtml }) {
    const user = global.HBStore.getCurrentUser();
    const state = global.HBStore.getState();
    const cfg = WORKSPACE_MENUS[role];
    const notifs = state.notifications.filter((n) => n.userId === user.id);
    const unreadCount = notifs.filter((n) => !n.read).length;
    const firstName = (user.name || "User").replace(/^Dr\.\s*/i, "").split(" ")[0];
    const collapsed = isSidebarCollapsed();

    return `
      <div class="hb-shell ${collapsed ? "hb-sidebar-collapsed" : ""}" id="hb-shell">
        <div class="hb-sidebar-overlay" id="hb-sidebar-overlay"></div>
        <aside class="hb-sidebar ${collapsed ? "collapsed" : ""}" id="hb-sidebar">
          <div class="hb-sidebar-brand">
            ${logoHtml(true)}
            <button type="button" id="hb-sidebar-collapse-btn" class="hb-sidebar-collapse-btn" aria-label="${collapsed ? "Expand sidebar" : "Minimize sidebar"}" title="${collapsed ? "Expand sidebar" : "Minimize sidebar"}" aria-expanded="${!collapsed}">
              <i data-lucide="${collapsed ? "panel-left-open" : "panel-left-close"}" style="width:17px;height:17px;"></i>
            </button>
          </div>
          <div class="hb-sidebar-label">${esc(cfg.label)}</div>
          <nav class="hb-sidebar-nav" aria-label="Workspace navigation">
            ${cfg.items
              .map((item) => {
                const isActive =
                  activeRoute === item.route ||
                  (item.route !== "/" + role && activeRoute.startsWith(item.route + "/"));
                return `
                  <a href="#${item.route}" class="hb-sidebar-link ${isActive ? "active" : ""}" title="${esc(item.label)}">
                    <i data-lucide="${item.icon}" style="width:17px;height:17px;flex-shrink:0;"></i>
                    <span>${esc(item.label)}</span>
                  </a>
                `;
              })
              .join("")}
          </nav>
          <div class="hb-sidebar-footer">
            <div style="display:flex;align-items:center;gap:0.65rem;min-width:0;">
              <div class="hb-avatar" style="width:34px;height:34px;font-size:0.78rem;background:var(--navy-active);color:#fff;" title="${esc(user.name)}">${esc(initials(user.name))}</div>
              <div class="hb-sidebar-user-meta" style="min-width:0;">
                <div style="font-size:0.8125rem;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(user.name)}</div>
                <div style="font-size:0.72rem;color:var(--navy-muted);">Signed in</div>
              </div>
            </div>
            <button type="button" id="hb-sidebar-logout" class="hb-btn hb-btn-ghost hb-btn-sm" title="Sign out" style="color:var(--navy-muted);padding:0.4rem;">
              <i data-lucide="log-out" style="width:16px;height:16px;"></i>
            </button>
          </div>
        </aside>

        <div class="hb-workspace-main">
          <header class="hb-topbar">
            <div style="display:flex;align-items:center;gap:0.75rem;min-width:0;">
              <button type="button" id="hb-ws-menu-btn" class="hb-mobile-toggle" aria-label="Open menu">
                <i data-lucide="menu" style="width:19px;height:19px;"></i>
              </button>
              <div>
                <h1 style="font-size:1.125rem;font-weight:800;margin:0;line-height:1.2;">${esc(pageTitle)}</h1>
                <div style="font-size:0.75rem;color:var(--muted-foreground);">Home / ${esc(pageTitle)}</div>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:0.75rem;">
              ${renderThemeToggleBtn()}
              <div class="hb-dropdown">
                <button type="button" id="hb-notif-btn" class="hb-btn hb-btn-outline hb-btn-sm" style="position:relative;padding:0.45rem 0.6rem;" aria-label="Notifications">
                  <i data-lucide="bell" style="width:16px;height:16px;"></i>
                  ${unreadCount > 0 ? `<span style="position:absolute;top:-4px;right:-4px;background:var(--destructive);color:#fff;font-size:0.65rem;font-weight:800;min-width:16px;height:16px;border-radius:9999px;display:flex;align-items:center;justify-content:center;padding:0 4px;">${unreadCount}</span>` : ""}
                </button>
                <div id="hb-notif-menu" class="hb-dropdown-menu" style="display:none;width:300px;padding:0.75rem;">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.5rem;">
                    <span style="font-size:0.8125rem;font-weight:700;">Notifications</span>
                    <button type="button" id="hb-mark-read" style="background:none;border:none;color:var(--primary);font-size:0.75rem;font-weight:600;cursor:pointer;">Mark read</button>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:0.45rem;max-height:240px;overflow-y:auto;">
                    ${
                      notifs.length === 0
                        ? `<div style="font-size:0.8rem;color:var(--muted-foreground);padding:0.5rem 0;">No notifications yet.</div>`
                        : notifs
                            .slice(0, 6)
                            .map(
                              (n) => `
                          <div style="padding:0.55rem;border-radius:0.5rem;background:${n.read ? "var(--background)" : "var(--primary-soft)"};font-size:0.78rem;line-height:1.4;">
                            <div>${esc(n.message)}</div>
                            <div style="font-size:0.7rem;color:var(--muted-foreground);margin-top:0.2rem;">${esc(n.createdAt)}</div>
                          </div>
                        `
                            )
                            .join("")
                    }
                  </div>
                </div>
              </div>

              <span class="hb-pill hb-pill-success">${esc(global.HBStore.roleLabel(role))}</span>

              <div class="hb-dropdown">
                <button type="button" id="hb-user-menu-btn" class="hb-btn hb-btn-outline hb-btn-sm" style="border-radius:9999px;padding:0.3rem 0.65rem 0.3rem 0.35rem;">
                  <span class="hb-avatar" style="width:24px;height:24px;font-size:0.68rem;">${esc(initials(user.name))}</span>
                  <span>${esc(firstName)}</span>
                  <i data-lucide="chevron-down" style="width:14px;height:14px;"></i>
                </button>
                <div id="hb-user-menu" class="hb-dropdown-menu" style="display:none;min-width:190px;">
                  <a href="#/" class="hb-sidebar-link" style="color:var(--foreground);padding:0.5rem 0.75rem;">Public home</a>
                  <a href="#/login" class="hb-sidebar-link" style="color:var(--foreground);padding:0.5rem 0.75rem;">Switch account</a>
                  <button type="button" id="hb-menu-logout" class="hb-sidebar-link" style="color:var(--destructive);padding:0.5rem 0.75rem;">Sign out</button>
                </div>
              </div>
            </div>
          </header>

          <main class="hb-content">
            ${contentHtml}
          </main>
        </div>
      </div>
    `;
  }

  function bindWorkspaceShellEvents() {
    bindThemeToggleEvents();
    const shell = document.getElementById("hb-shell");
    const sidebar = document.getElementById("hb-sidebar");
    const overlay = document.getElementById("hb-sidebar-overlay");
    const menuBtn = document.getElementById("hb-ws-menu-btn");
    const collapseBtn = document.getElementById("hb-sidebar-collapse-btn");
    if (collapseBtn && sidebar) {
      collapseBtn.addEventListener("click", () => {
        const nextCollapsed = !sidebar.classList.contains("collapsed");
        sidebar.classList.toggle("collapsed", nextCollapsed);
        if (shell) shell.classList.toggle("hb-sidebar-collapsed", nextCollapsed);
        setSidebarCollapsed(nextCollapsed);
        collapseBtn.setAttribute("aria-label", nextCollapsed ? "Expand sidebar" : "Minimize sidebar");
        collapseBtn.setAttribute("title", nextCollapsed ? "Expand sidebar" : "Minimize sidebar");
        collapseBtn.setAttribute("aria-expanded", String(!nextCollapsed));
        collapseBtn.innerHTML = `<i data-lucide="${nextCollapsed ? "panel-left-open" : "panel-left-close"}" style="width:17px;height:17px;"></i>`;
        refreshIcons();
      });
    }
    if (menuBtn && sidebar && overlay) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        overlay.classList.toggle("open");
      });
      overlay.addEventListener("click", () => {
        sidebar.classList.remove("open");
        overlay.classList.remove("open");
      });
      sidebar.querySelectorAll("a.hb-sidebar-link").forEach((link) => {
        link.addEventListener("click", () => {
          sidebar.classList.remove("open");
          overlay.classList.remove("open");
        });
      });
    }

    const doLogout = () => {
      global.HBStore.logout();
      showToast("Signed out.");
      global.HBRouter.navigate("/");
    };
    const l1 = document.getElementById("hb-sidebar-logout");
    const l2 = document.getElementById("hb-menu-logout");
    if (l1) l1.addEventListener("click", doLogout);
    if (l2) l2.addEventListener("click", doLogout);

    const notifBtn = document.getElementById("hb-notif-btn");
    const notifMenu = document.getElementById("hb-notif-menu");
    const userBtn = document.getElementById("hb-user-menu-btn");
    const userMenu = document.getElementById("hb-user-menu");

    if (notifBtn && notifMenu) {
      notifBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        notifMenu.style.display = notifMenu.style.display === "none" ? "block" : "none";
        if (userMenu) userMenu.style.display = "none";
      });
    }
    if (userBtn && userMenu) {
      userBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        userMenu.style.display = userMenu.style.display === "none" ? "block" : "none";
        if (notifMenu) notifMenu.style.display = "none";
      });
    }
    const markRead = document.getElementById("hb-mark-read");
    if (markRead) {
      markRead.addEventListener("click", () => {
        const u = global.HBStore.getCurrentUser();
        if (u) global.HBStore.markNotificationsRead(u.id);
        global.HBRouter.render();
      });
    }
    if (!document._hbWsDropdownBound) {
      document._hbWsDropdownBound = true;
      document.addEventListener("click", () => {
        const nm = document.getElementById("hb-notif-menu");
        const um = document.getElementById("hb-user-menu");
        if (nm) nm.style.display = "none";
        if (um) um.style.display = "none";
      });
    }
  }

  // ==================== PATIENT WORKSPACE ====================
  let patApptTab = "All";

  function renderPatientPage(subRoute, param) {
    const user = global.HBStore.getCurrentUser();
    const state = global.HBStore.getState();

    if (subRoute === "/patient/doctors") {
      return {
        html: renderWorkspaceShell({
          role: "patient",
          activeRoute: "/patient/doctors",
          pageTitle: "Find doctors",
          contentHtml: global.HBPublicPages.renderDoctorsDirectoryInner("/patient/doctors")
        }),
        bind: () => {
          bindWorkspaceShellEvents();
          global.HBPublicPages.bindDoctorsEvents();
        }
      };
    }

    if (subRoute.startsWith("/patient/doctors/")) {
      return {
        html: renderWorkspaceShell({
          role: "patient",
          activeRoute: "/patient/doctors",
          pageTitle: "Book appointment",
          contentHtml: global.HBPublicPages.renderDoctorDetailInner(param, "/patient/doctors")
        }),
        bind: () => {
          bindWorkspaceShellEvents();
          global.HBPublicPages.bindDoctorDetailEvents("/patient/appointments");
        }
      };
    }

    if (subRoute === "/patient/camps") {
      return {
        html: renderWorkspaceShell({
          role: "patient",
          activeRoute: "/patient/camps",
          pageTitle: "Health camps",
          contentHtml: global.HBPublicPages.renderCampsDirectoryInner("/patient/camps")
        }),
        bind: () => {
          bindWorkspaceShellEvents();
          global.HBPublicPages.bindCampsEvents();
        }
      };
    }

    if (subRoute.startsWith("/patient/camps/")) {
      return {
        html: renderWorkspaceShell({
          role: "patient",
          activeRoute: "/patient/camps",
          pageTitle: "Health camp details",
          contentHtml: global.HBPublicPages.renderCampDetailInner(param, "/patient/camps")
        }),
        bind: () => {
          bindWorkspaceShellEvents();
          global.HBPublicPages.bindCampDetailEvents();
        }
      };
    }

    if (subRoute === "/patient/appointments") {
      const myAppts = state.appointments.filter((a) => a.patientId === user.id);
      const upcoming = myAppts.filter((a) => a.status === "Pending" || a.status === "Confirmed");
      const completed = myAppts.filter((a) => a.status === "Completed");
      const cancelled = myAppts.filter((a) => a.status === "Cancelled" || a.status === "Rejected");
      const filtered =
        patApptTab === "Upcoming" ? upcoming : patApptTab === "Completed" ? completed : patApptTab === "Cancelled" ? cancelled : myAppts;

      const content = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
          <div>
            <h2 style="font-size:1.35rem;font-weight:800;margin:0 0 0.25rem;">Manage your bookings</h2>
            <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;">Review upcoming appointments and your consultation history.</p>
          </div>
          <a href="#/patient/doctors" class="hb-btn hb-btn-primary">Book new appointment</a>
        </div>

        <div class="hb-tabs" style="margin-bottom:1.25rem;">
          ${[
            ["All", myAppts.length],
            ["Upcoming", upcoming.length],
            ["Completed", completed.length],
            ["Cancelled", cancelled.length]
          ]
            .map(
              ([label, count]) => `
            <button type="button" class="hb-tab pat-appt-tab ${patApptTab === label ? "active" : ""}" data-tab="${label}">
              ${label} <span style="opacity:0.7;">${count}</span>
            </button>
          `
            )
            .join("")}
        </div>

        <div class="hb-card hb-table-wrap">
          <table class="hb-table">
            <thead>
              <tr>
                <th>Doctor / Hospital</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
                <th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length === 0
                  ? `<tr><td colspan="4" style="text-align:center;color:var(--muted-foreground);padding:2rem;">No appointments in this tab.</td></tr>`
                  : filtered
                      .map(
                        (a) => `
                  <tr>
                    <td>
                      <div style="font-weight:700;">${esc(a.doctorName)}</div>
                      <div style="font-size:0.78rem;color:var(--muted-foreground);">${esc(a.specialization)} &middot; ${esc(a.hospital)}</div>
                    </td>
                    <td>
                      <div style="font-weight:600;">${esc(a.date)}</div>
                      <div style="font-size:0.78rem;color:var(--muted-foreground);">${esc(a.time)}</div>
                    </td>
                    <td>${statusPill(a.status)}</td>
                    <td style="text-align:right;">
                      <div style="display:inline-flex;gap:0.45rem;">
                        ${
                          a.status === "Completed" && !a.feedbackSubmitted && state.settings.enablePatientFeedback
                            ? `<button type="button" class="hb-btn hb-btn-outline hb-btn-sm pat-fb-btn" data-id="${esc(a.id)}">Feedback</button>`
                            : ""
                        }
                        <button type="button" class="hb-btn hb-btn-outline hb-btn-sm pat-view-btn" data-id="${esc(a.id)}">View</button>
                      </div>
                    </td>
                  </tr>
                `
                      )
                      .join("")
              }
            </tbody>
          </table>
        </div>
      `;

      return {
        html: renderWorkspaceShell({ role: "patient", activeRoute: "/patient/appointments", pageTitle: "My appointments", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".pat-appt-tab").forEach((btn) => {
            btn.addEventListener("click", () => {
              patApptTab = btn.dataset.tab;
              global.HBRouter.render();
            });
          });
          document.querySelectorAll(".pat-view-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const appt = state.appointments.find((x) => x.id === btn.dataset.id);
              if (!appt) return;
              const canCancel = appt.status === "Pending" || appt.status === "Confirmed";
              openModal(`
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
                  <div>
                    <h3 style="font-size:1.15rem;font-weight:800;margin:0;">Appointment details</h3>
                    <div style="font-size:0.78rem;color:var(--muted-foreground);">Reference ${esc(appt.id)}</div>
                  </div>
                  ${statusPill(appt.status)}
                </div>
                <div style="padding:0.9rem;background:var(--background);border-radius:0.75rem;margin-bottom:1rem;">
                  <div style="font-weight:700;">${esc(appt.doctorName)}</div>
                  <div style="font-size:0.8125rem;color:var(--muted-foreground);">${esc(appt.specialization)} &middot; ${esc(appt.hospital)}</div>
                </div>
                <div style="display:grid;gap:0.6rem;font-size:0.875rem;margin-bottom:1.25rem;">
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Date</span><strong>${esc(appt.date)}</strong></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Time</span><strong>${esc(appt.time)}</strong></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Location</span><strong>${esc(appt.location)}</strong></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Fee</span><strong>${formatFee(appt.fee)}</strong></div>
                  <div style="display:flex;justify-content:space-between;gap:1rem;"><span style="color:var(--muted-foreground);">Reason</span><span style="text-align:right;">${esc(appt.reason)}</span></div>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
                  ${canCancel ? `<button type="button" id="modal-cancel-appt" class="hb-btn hb-btn-danger-soft">Cancel appointment</button>` : ""}
                  <button type="button" class="hb-btn hb-btn-primary" onclick="HBUI.closeModal()">Close</button>
                </div>
              `);
              const cancelBtn = document.getElementById("modal-cancel-appt");
              if (cancelBtn) {
                cancelBtn.addEventListener("click", () => {
                  openModal(`
                    <h3 style="font-size:1.1rem;font-weight:800;margin:0 0 0.5rem;">Cancel appointment ${esc(appt.id)}?</h3>
                    <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0 0 1.25rem;">This will release the ${esc(appt.time)} slot on ${esc(appt.date)} for ${esc(appt.doctorName)}.</p>
                    <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
                      <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Keep appointment</button>
                      <button type="button" id="confirm-pat-cancel" class="hb-btn hb-btn-danger-soft">Confirm cancellation</button>
                    </div>
                  `);
                  document.getElementById("confirm-pat-cancel").addEventListener("click", () => {
                    global.HBStore.updateAppointmentStatus(appt.id, "Cancelled");
                    closeModal();
                    showToast("Appointment cancelled and slot released.");
                    global.HBRouter.render();
                  });
                });
              }
            });
          });
          document.querySelectorAll(".pat-fb-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const appt = state.appointments.find((x) => x.id === btn.dataset.id);
              if (!appt) return;
              openModal(`
                <h3 style="font-size:1.15rem;font-weight:800;margin:0 0 0.35rem;">Share feedback</h3>
                <p style="font-size:0.85rem;color:var(--muted-foreground);margin:0 0 1rem;">How was your visit with ${esc(appt.doctorName)} on ${esc(appt.date)}?</p>
                <form id="pat-fb-form" style="display:flex;flex-direction:column;gap:0.9rem;">
                  <div>
                    <label class="hb-label">Rating</label>
                    <select id="fb-rating" class="hb-select">
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Good</option>
                      <option value="3">3 - Fair</option>
                      <option value="2">2 - Poor</option>
                      <option value="1">1 - Very poor</option>
                    </select>
                  </div>
                  <div>
                    <label class="hb-label">Comment (optional)</label>
                    <textarea id="fb-comment" class="hb-textarea" rows="3" placeholder="Share your experience"></textarea>
                  </div>
                  <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
                    <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Cancel</button>
                    <button type="submit" class="hb-btn hb-btn-primary">Submit feedback</button>
                  </div>
                </form>
              `);
              document.getElementById("pat-fb-form").addEventListener("submit", (e) => {
                e.preventDefault();
                global.HBStore.submitFeedback({
                  relatedType: "appointment",
                  relatedId: appt.id,
                  rating: document.getElementById("fb-rating").value,
                  comment: document.getElementById("fb-comment").value
                });
                closeModal();
                showToast("Thank you for your feedback!");
                global.HBRouter.render();
              });
            });
          });
        }
      };
    }

    if (subRoute === "/patient/registrations") {
      const myRegs = state.campRegistrations.filter((r) => r.patientId === user.id && r.status !== "Cancelled");
      const content = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
          <div>
            <h2 style="font-size:1.35rem;font-weight:800;margin:0 0 0.25rem;">My camp registrations</h2>
            <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;">Keep your registration codes ready for check-in on camp day.</p>
          </div>
          <a href="#/patient/camps" class="hb-btn hb-btn-primary">Explore health camps</a>
        </div>
        <div class="hb-grid-2">
          ${
            myRegs.length === 0
              ? `<div class="hb-card" style="padding:2rem;color:var(--muted-foreground);">You have no active camp registrations yet.</div>`
              : myRegs
                  .map((r) => {
                    const camp = state.camps.find((c) => c.id === r.campId);
                    if (!camp) return "";
                    return `
                      <div class="hb-card" style="padding:1.35rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
                        <div>
                          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.65rem;">
                            ${statusPill(r.attendanceStatus === "Attended" ? "Attended" : r.status)}
                            <span style="font-size:0.78rem;font-weight:700;color:var(--primary);">FREE</span>
                          </div>
                          <h3 style="font-size:1.05rem;font-weight:800;margin:0 0 0.35rem;">${esc(camp.title)}</h3>
                          <div style="font-size:0.84rem;color:var(--muted-foreground);margin-bottom:0.75rem;">
                            ${esc(camp.date)} &middot; ${esc(camp.time)}<br />
                            ${esc(camp.venue)}
                          </div>
                          <div style="padding:0.65rem 0.85rem;background:var(--background);border-radius:0.625rem;font-size:0.84rem;">
                            Registration ID: <strong>${esc(r.registrationCode)}</strong>
                          </div>
                        </div>
                        <div style="display:flex;gap:0.6rem;">
                          <a href="#/patient/camps/${esc(camp.id)}" class="hb-btn hb-btn-outline" style="flex:1;">View camp</a>
                          ${
                            r.attendanceStatus !== "Attended"
                              ? `<button type="button" class="hb-btn hb-btn-danger-soft pat-cancel-reg" data-id="${esc(r.id)}">Cancel registration</button>`
                              : ""
                          }
                        </div>
                      </div>
                    `;
                  })
                  .join("")
          }
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "patient", activeRoute: "/patient/registrations", pageTitle: "My registrations", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".pat-cancel-reg").forEach((btn) => {
            btn.addEventListener("click", () => {
              openModal(`
                <h3 style="font-size:1.1rem;font-weight:800;margin:0 0 0.5rem;">Cancel registration?</h3>
                <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0 0 1.25rem;">Are you sure you want to cancel this camp registration?</p>
                <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
                  <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Keep</button>
                  <button type="button" id="confirm-reg-cancel" class="hb-btn hb-btn-danger-soft">Cancel registration</button>
                </div>
              `);
              document.getElementById("confirm-reg-cancel").addEventListener("click", () => {
                global.HBStore.cancelCampRegistration(btn.dataset.id);
                closeModal();
                showToast("Camp registration cancelled.");
                global.HBRouter.render();
              });
            });
          });
        }
      };
    }

    if (subRoute === "/patient/profile") {
      const content = `
        <div class="hb-card" style="padding:1.75rem;max-width:720px;">
          <h2 style="font-size:1.15rem;font-weight:800;margin:0 0 0.25rem;">Profile details</h2>
          <p style="font-size:0.84rem;color:var(--muted-foreground);margin:0 0 1.25rem;">Keep your contact information accurate for appointments and camp check-ins.</p>
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.25rem;">
            <div class="hb-avatar" style="width:54px;height:54px;font-size:1.1rem;">${esc(initials(user.name))}</div>
            <div>
              <div style="font-weight:800;font-size:1rem;">${esc(user.name)}</div>
              <div style="font-size:0.84rem;color:var(--muted-foreground);">${esc(user.email)}</div>
            </div>
          </div>
          <form id="pat-profile-form" style="display:grid;gap:1rem;">
            <div class="hb-grid-2">
              <div>
                <label class="hb-label">Full name</label>
                <input type="text" id="pp-name" class="hb-input" value="${esc(user.name)}" required />
              </div>
              <div>
                <label class="hb-label">Email address</label>
                <input type="email" class="hb-input" value="${esc(user.email)}" disabled />
              </div>
              <div>
                <label class="hb-label">Phone number</label>
                <input type="text" id="pp-phone" class="hb-input" value="${esc(user.phone)}" />
              </div>
              <div>
                <label class="hb-label">Location</label>
                <input type="text" id="pp-loc" class="hb-input" value="${esc(user.location || "")}" />
              </div>
              <div>
                <label class="hb-label">Blood group</label>
                <input type="text" id="pp-blood" class="hb-input" value="${esc(user.bloodGroup || "B+")}" />
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:0.65rem;margin-top:0.5rem;">
              <button type="button" class="hb-btn hb-btn-outline" onclick="HBRouter.render()">Discard changes</button>
              <button type="submit" class="hb-btn hb-btn-primary">Save profile</button>
            </div>
          </form>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "patient", activeRoute: "/patient/profile", pageTitle: "My profile", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("pat-profile-form").addEventListener("submit", (e) => {
            e.preventDefault();
            user.name = document.getElementById("pp-name").value.trim();
            user.phone = document.getElementById("pp-phone").value.trim();
            user.location = document.getElementById("pp-loc").value.trim();
            user.bloodGroup = document.getElementById("pp-blood").value.trim();
            global.HBStore.save();
            showToast("Profile updated.");
            global.HBRouter.render();
          });
        }
      };
    }

    // Default: /patient Overview
    const myAppts = state.appointments.filter((a) => a.patientId === user.id);
    const upcoming = myAppts.filter((a) => a.status === "Confirmed" || a.status === "Pending");
    const completed = myAppts.filter((a) => a.status === "Completed");
    const myRegs = state.campRegistrations.filter((r) => r.patientId === user.id && r.status !== "Cancelled");
    const nextAppt = upcoming[0];
    const recCamps = state.camps.filter((c) => c.status === "Published" && ["c1", "c3", "c4"].includes(c.id));
    const firstName = user.name.split(" ")[0];

    const overviewContent = `
      <div style="margin-bottom:1.5rem;">
        <h2 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em;margin:0 0 0.25rem;">Good afternoon, ${esc(firstName)}</h2>
        <p style="font-size:0.9rem;color:var(--muted-foreground);margin:0;">Here is your healthcare activity at a glance.</p>
      </div>

      <div class="hb-grid-3" style="margin-bottom:1.5rem;">
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Upcoming appointments</div>
          <div style="font-size:1.85rem;font-weight:800;margin:0.35rem 0;">${upcoming.length}</div>
          <div style="font-size:0.8rem;color:var(--primary);font-weight:600;">${nextAppt ? `Next: ${esc(nextAppt.date)}` : "No upcoming visits"}</div>
        </div>
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Camp registrations</div>
          <div style="font-size:1.85rem;font-weight:800;margin:0.35rem 0;">${myRegs.length}</div>
          <div style="font-size:0.8rem;color:var(--muted-foreground);">${myRegs.length} active</div>
        </div>
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Completed visits</div>
          <div style="font-size:1.85rem;font-weight:800;margin:0.35rem 0;">${completed.length}</div>
          <div style="font-size:0.8rem;color:var(--muted-foreground);">Your recent activity</div>
        </div>
      </div>

      <div class="hb-grid-2" style="margin-bottom:1.75rem;">
        <div class="hb-card" style="padding:1.35rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.85rem;">
              <h3 style="font-size:1rem;font-weight:800;margin:0;">Your next appointment</h3>
              ${nextAppt ? statusPill(nextAppt.status) : ""}
            </div>
            ${
              nextAppt
                ? `
              <div style="font-weight:700;font-size:1.05rem;">${esc(nextAppt.doctorName)}</div>
              <div style="font-size:0.84rem;color:var(--muted-foreground);margin-bottom:0.85rem;">${esc(nextAppt.specialization)} &middot; ${esc(nextAppt.hospital)}</div>
              <div style="padding:0.75rem;background:var(--background);border-radius:0.625rem;font-size:0.875rem;">
                <strong>${esc(nextAppt.date)}</strong> &middot; ${esc(nextAppt.time)}
              </div>
            `
                : `<p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;">No upcoming appointments scheduled.</p>`
            }
          </div>
          <a href="#/patient/appointments" class="hb-btn hb-btn-outline" style="width:100%;">View details</a>
        </div>

        <div class="hb-card" style="padding:1.35rem;">
          <h3 style="font-size:1rem;font-weight:800;margin:0 0 1rem;">Quick actions</h3>
          <div style="display:flex;flex-direction:column;gap:0.65rem;">
            <a href="#/patient/doctors" class="hb-btn hb-btn-primary" style="width:100%;">Find a doctor</a>
            <a href="#/patient/camps" class="hb-btn hb-btn-outline" style="width:100%;">Explore health camps</a>
            <a href="#/patient/registrations" class="hb-btn hb-btn-outline" style="width:100%;">My registrations</a>
          </div>
        </div>
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
          <h3 style="font-size:1.05rem;font-weight:800;margin:0;">Recommended health camps</h3>
          <a href="#/patient/camps" style="font-size:0.84rem;font-weight:700;color:var(--primary);">Browse all</a>
        </div>
        <div class="hb-grid-3">
          ${recCamps
            .map(
              (c) => `
            <div class="hb-card" style="padding:1.15rem;display:flex;flex-direction:column;justify-content:space-between;gap:0.85rem;">
              <div>
                <div style="display:flex;justify-content:space-between;margin-bottom:0.5rem;">
                  <span class="hb-pill hb-pill-success">FREE</span>
                  <span style="font-size:0.75rem;color:var(--muted-foreground);">${esc(c.date)}</span>
                </div>
                <div style="font-weight:700;font-size:0.95rem;margin-bottom:0.25rem;">${esc(c.title)}</div>
                <div style="font-size:0.8rem;color:var(--muted-foreground);">${esc(c.location)}</div>
              </div>
              <a href="#/patient/camps/${esc(c.id)}" class="hb-btn hb-btn-outline hb-btn-sm" style="width:100%;">View camp</a>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    return {
      html: renderWorkspaceShell({ role: "patient", activeRoute: "/patient", pageTitle: "Overview", contentHtml: overviewContent }),
      bind: bindWorkspaceShellEvents
    };
  }

  // ==================== DOCTOR WORKSPACE ====================
  let docReqTab = "Pending";
  let docMiniDate = "2026-11-15";

  function renderDoctorPage(subRoute) {
    const user = global.HBStore.getCurrentUser();
    const state = global.HBStore.getState();
    const doctor = state.doctors.find((d) => d.id === user.doctorId) || state.doctors[0];
    const myAppts = state.appointments.filter((a) => a.doctorId === doctor.id);

    if (subRoute === "/doctor/requests") {
      const pending = myAppts.filter((a) => a.status === "Pending");
      const accepted = myAppts.filter((a) => a.status === "Confirmed" || a.status === "Completed");
      const rejected = myAppts.filter((a) => a.status === "Rejected");
      const closed = myAppts.filter((a) => a.status === "No-show" || a.status === "Cancelled");
      const list =
        docReqTab === "Accepted"
          ? accepted
          : docReqTab === "Rejected"
          ? rejected
          : docReqTab === "Closed"
          ? closed
          : pending;

      const content = `
        <div class="hb-tabs" style="margin-bottom:1.25rem;">
          ${[
            ["Pending", pending.length],
            ["Accepted", accepted.length],
            ["Rejected", rejected.length],
            ["Closed", closed.length]
          ]
            .map(
              ([t, count]) => `
            <button type="button" class="hb-tab doc-req-tab ${docReqTab === t ? "active" : ""}" data-tab="${t}">${t} <span>${count}</span></button>
          `
            )
            .join("")}
        </div>

        <div class="hb-card" style="padding:1rem;">
          ${
            list.length === 0
              ? `<div style="padding:2rem;text-align:center;color:var(--muted-foreground);">No ${docReqTab.toLowerCase()} appointment requests.</div>`
              : `<div style="display:flex;flex-direction:column;gap:0.75rem;">
                  ${list
                    .map(
                      (a) => `
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;padding:0.9rem;border:1px solid var(--border);border-radius:0.75rem;">
                      <div>
                        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.2rem;">
                          <span style="font-weight:700;">${esc(a.patientName)}</span>
                          ${statusPill(a.status)}
                        </div>
                        <div style="font-size:0.8125rem;color:var(--muted-foreground);">
                          ${esc(a.date)} &middot; ${esc(a.time)} &middot; ${esc(a.reason)}
                        </div>
                      </div>
                      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                        ${
                          a.status === "Pending"
                            ? `
                          <button type="button" class="hb-btn hb-btn-primary hb-btn-sm doc-accept-btn" data-id="${esc(a.id)}">Accept</button>
                          <button type="button" class="hb-btn hb-btn-outline hb-btn-sm doc-reject-btn" data-id="${esc(a.id)}">Reject</button>
                        `
                            : a.status === "Confirmed"
                            ? `
                          <button type="button" class="hb-btn hb-btn-primary hb-btn-sm doc-complete-btn" data-id="${esc(a.id)}">Mark Completed</button>
                          <button type="button" class="hb-btn hb-btn-outline hb-btn-sm doc-noshow-btn" data-id="${esc(a.id)}">No-show</button>
                        `
                            : ""
                        }
                      </div>
                    </div>
                  `
                    )
                    .join("")}
                </div>`
          }
        </div>
      `;

      return {
        html: renderWorkspaceShell({ role: "doctor", activeRoute: "/doctor/requests", pageTitle: "Appointment requests", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".doc-req-tab").forEach((b) => {
            b.addEventListener("click", () => {
              docReqTab = b.dataset.tab;
              global.HBRouter.render();
            });
          });
          bindDoctorActionButtons();
        }
      };
    }

    if (subRoute === "/doctor/schedule") {
      const content = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
          <div>
            <h2 style="font-size:1.25rem;font-weight:800;margin:0 0 0.25rem;">7-day appointment schedule</h2>
            <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;">Booked and open slots based on your weekly availability.</p>
          </div>
          <a href="#/doctor/availability" class="hb-btn hb-btn-primary">Edit availability</a>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.85rem;">
          ${global.HBStore.BOOKING_DATES.map((dt) => {
            const slots = global.HBStore.getDateSlotsForDoctor(doctor, dt.isoDate, dt.weekday);
            const dayAppts = myAppts.filter((a) => a.isoDate === dt.isoDate && (a.status === "Confirmed" || a.status === "Pending"));
            const openCount = slots.filter((s) => !s.booked).length;
            return `
              <div class="hb-card" style="padding:1.15rem;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
                  <div style="font-weight:800;font-size:0.95rem;">${esc(dt.weekday)} &middot; ${esc(dt.label)}</div>
                  <span class="hb-pill ${slots.length === 0 ? "hb-pill-muted" : "hb-pill-primary"}">
                    ${slots.length === 0 ? "Unavailable" : `${dayAppts.length} booked &middot; ${openCount} open`}
                  </span>
                </div>
                ${
                  slots.length === 0
                    ? `<div style="font-size:0.8125rem;color:var(--muted-foreground);">No consultation hours set for this day.</div>`
                    : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0.5rem;">
                        ${slots
                          .map((s) => {
                            const match = dayAppts.find((a) => a.time === s.time);
                            return `
                              <div style="padding:0.55rem 0.75rem;border-radius:0.55rem;border:1px solid var(--border);background:${match ? "var(--primary-soft)" : "var(--background)"};display:flex;align-items:center;justify-content:space-between;gap:0.5rem;font-size:0.8rem;">
                                <span style="font-weight:700;">${esc(s.time)}</span>
                                ${match ? `<span>${esc(match.patientName)} ${statusPill(match.status)}</span>` : `<span style="color:var(--muted-foreground);">Open slot</span>`}
                              </div>
                            `;
                          })
                          .join("")}
                      </div>`
                }
              </div>
            `;
          }).join("")}
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "doctor", activeRoute: "/doctor/schedule", pageTitle: "My schedule", contentHtml: content }),
        bind: bindWorkspaceShellEvents
      };
    }

    if (subRoute === "/doctor/availability") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const sched = doctor.weeklySchedule || {};
      const activeCount = global.HBStore.BOOKING_DATES.reduce(
        (sum, dt) => sum + global.HBStore.getDateSlotsForDoctor(doctor, dt.isoDate, dt.weekday).length,
        0
      );

      const content = `
        <div class="hb-card" style="padding:1.5rem;margin-bottom:1.25rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
            <div>
              <h2 style="font-size:1.15rem;font-weight:800;margin:0 0 0.2rem;">Weekly schedule</h2>
              <div style="font-size:0.84rem;color:var(--muted-foreground);">${activeCount} bookable slots per week</div>
            </div>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" class="hb-btn hb-btn-outline hb-btn-sm" onclick="HBRouter.render()">Discard</button>
              <button type="button" id="doc-save-avail" class="hb-btn hb-btn-primary hb-btn-sm">Save changes</button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:0.6rem;">
            ${days
              .map((d) => {
                const row = sched[d] || { enabled: (doctor.weeklyDays || []).includes(d), start: "10:00", end: "13:00" };
                return `
                  <div class="hb-avail-row">
                    <span style="font-weight:700;font-size:0.875rem;">${d}</span>
                    <input type="time" class="hb-input doc-avail-start" data-day="${d}" value="${esc(row.start)}" ${!row.enabled ? "disabled" : ""} />
                    <input type="time" class="hb-input doc-avail-end" data-day="${d}" value="${esc(row.end)}" ${!row.enabled ? "disabled" : ""} />
                    <label style="display:flex;align-items:center;justify-content:flex-end;gap:0.5rem;font-size:0.8rem;font-weight:600;cursor:pointer;">
                      <span>${row.enabled ? "Available" : "Unavailable"}</span>
                      <span class="hb-switch">
                        <input type="checkbox" class="doc-avail-toggle" data-day="${d}" ${row.enabled ? "checked" : ""} />
                        <span class="hb-switch-slider"></span>
                      </span>
                    </label>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="hb-grid-2">
          <div class="hb-card" style="padding:1.35rem;">
            <h3 style="font-size:1.05rem;font-weight:800;margin:0 0 1rem;">Appointment settings</h3>
            <div style="display:grid;gap:0.85rem;">
              <div>
                <label class="hb-label">Slot duration (minutes)</label>
                <select id="doc-slot-dur" class="hb-select">
                  <option value="20" ${doctor.slotDuration === 20 ? "selected" : ""}>20 minutes</option>
                  <option value="30" ${doctor.slotDuration === 30 ? "selected" : ""}>30 minutes</option>
                  <option value="45" ${doctor.slotDuration === 45 ? "selected" : ""}>45 minutes</option>
                </select>
              </div>
              <div>
                <label class="hb-label">Daily appointment limit</label>
                <input type="number" id="doc-daily-limit" class="hb-input" value="${doctor.dailyLimit || 12}" min="1" max="40" />
              </div>
            </div>
          </div>

          <div class="hb-card" style="padding:1.35rem;">
            <h3 style="font-size:1.05rem;font-weight:800;margin:0 0 1rem;">Block a date</h3>
            <form id="doc-block-form" style="display:grid;gap:0.75rem;margin-bottom:1rem;">
              <div>
                <label class="hb-label">Unavailable date</label>
                <input type="date" id="blk-date" class="hb-input" required />
              </div>
              <div>
                <label class="hb-label">Reason (optional)</label>
                <input type="text" id="blk-reason" class="hb-input" placeholder="e.g. Medical conference" />
              </div>
              <button type="submit" class="hb-btn hb-btn-outline">Add blocked date</button>
            </form>
            <div style="display:flex;flex-direction:column;gap:0.45rem;">
              ${(doctor.blockedDates || [])
                .map(
                  (b) => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:0.55rem 0.75rem;background:var(--warning-soft);border-radius:0.55rem;font-size:0.8rem;">
                  <span><strong>${esc(b.label || b.date)}</strong> &mdash; ${esc(b.reason || "Unavailable")}</span>
                  <button type="button" class="hb-btn hb-btn-ghost hb-btn-sm doc-unblock-btn" data-id="${esc(b.id)}">Remove</button>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "doctor", activeRoute: "/doctor/availability", pageTitle: "Availability", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".doc-avail-toggle").forEach((cb) => {
            cb.addEventListener("change", () => {
              const day = cb.dataset.day;
              doctor.weeklySchedule = doctor.weeklySchedule || {};
              const startEl = document.querySelector(`.doc-avail-start[data-day="${day}"]`);
              const endEl = document.querySelector(`.doc-avail-end[data-day="${day}"]`);
              doctor.weeklySchedule[day] = { enabled: cb.checked, start: startEl.value, end: endEl.value };
              doctor.weeklyDays = Object.keys(doctor.weeklySchedule).filter((k) => doctor.weeklySchedule[k].enabled);
              const durEl = document.getElementById("doc-slot-dur");
              const limEl = document.getElementById("doc-daily-limit");
              if (durEl) doctor.slotDuration = Number(durEl.value) || doctor.slotDuration;
              if (limEl) doctor.dailyLimit = Number(limEl.value) || doctor.dailyLimit;
              global.HBStore.save();
              global.HBRouter.render();
            });
          });
          document.getElementById("doc-save-avail").addEventListener("click", () => {
            const daysList = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            doctor.weeklySchedule = doctor.weeklySchedule || {};
            for (const day of daysList) {
              const toggle = document.querySelector(`.doc-avail-toggle[data-day="${day}"]`);
              const s = document.querySelector(`.doc-avail-start[data-day="${day}"]`).value;
              const e = document.querySelector(`.doc-avail-end[data-day="${day}"]`).value;
              if (toggle.checked && e <= s) {
                return showToast(`End time must be after start time for ${day}.`, true);
              }
              doctor.weeklySchedule[day] = { enabled: toggle.checked, start: s, end: e };
            }
            doctor.weeklyDays = daysList.filter((d) => doctor.weeklySchedule[d].enabled);
            doctor.slotDuration = Number(document.getElementById("doc-slot-dur").value);
            doctor.dailyLimit = Number(document.getElementById("doc-daily-limit").value);
            global.HBStore.save();
            showToast("Weekly availability saved.");
          });
          document.getElementById("doc-block-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const dt = document.getElementById("blk-date").value;
            const conflict = myAppts.find((a) => a.isoDate === dt && (a.status === "Confirmed" || a.status === "Pending"));
            if (conflict) {
              return showToast(`Conflict: ${conflict.patientName} has an active appointment on ${dt}.`, true);
            }
            doctor.blockedDates = doctor.blockedDates || [];
            doctor.blockedDates.push({
              id: "blk_" + Date.now(),
              date: dt,
              label: dt,
              reason: document.getElementById("blk-reason").value.trim() || "Unavailable"
            });
            global.HBStore.save();
            showToast("Blocked date added.");
            global.HBRouter.render();
          });
          document.querySelectorAll(".doc-unblock-btn").forEach((b) => {
            b.addEventListener("click", () => {
              doctor.blockedDates = (doctor.blockedDates || []).filter((x) => x.id !== b.dataset.id);
              global.HBStore.save();
              global.HBRouter.render();
            });
          });
        }
      };
    }

    if (subRoute === "/doctor/invitations") {
      const invs = state.campInvitations.filter((i) => i.doctorId === doctor.id);
      const content = `
        <div style="display:flex;flex-direction:column;gap:0.9rem;">
          ${
            invs.length === 0
              ? `<div class="hb-card" style="padding:2rem;text-align:center;color:var(--muted-foreground);">No camp invitations at the moment.</div>`
              : invs
                  .map(
                    (inv) => `
            <div class="hb-card" style="padding:1.25rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
              <div>
                <div style="font-size:0.78rem;color:var(--muted-foreground);margin-bottom:0.2rem;">From ${esc(inv.organizationName)}</div>
                <div style="display:flex;align-items:center;gap:0.55rem;margin-bottom:0.25rem;">
                  <h3 style="font-size:1.05rem;font-weight:800;margin:0;">${esc(inv.campTitle)}</h3>
                  ${statusPill(inv.status)}
                </div>
                <div style="font-size:0.84rem;color:var(--muted-foreground);">${esc(inv.date)} &middot; ${esc(inv.location)}</div>
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                ${
                  inv.status === "Pending"
                    ? `
                  <button type="button" class="hb-btn hb-btn-primary hb-btn-sm inv-act" data-id="${esc(inv.id)}" data-status="Accepted">Accept</button>
                  <button type="button" class="hb-btn hb-btn-outline hb-btn-sm inv-act" data-id="${esc(inv.id)}" data-status="Declined">Decline</button>
                `
                    : inv.status === "Accepted"
                    ? `<button type="button" class="hb-btn hb-btn-danger-soft hb-btn-sm inv-act" data-id="${esc(inv.id)}" data-status="Declined">Withdraw</button>`
                    : ""
                }
            <a href="#/camps/${esc(inv.campId)}" class="hb-btn hb-btn-outline hb-btn-sm">View camp</a>
              </div>
            </div>
          `
                  )
                  .join("")
          }
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "doctor", activeRoute: "/doctor/invitations", pageTitle: "Camp invitations", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".inv-act").forEach((b) => {
            b.addEventListener("click", () => {
              const inv = state.campInvitations.find((x) => x.id === b.dataset.id);
              if (inv) {
                inv.status = b.dataset.status;
                global.HBStore.save();
                showToast(`Invitation ${inv.status.toLowerCase()}.`);
                global.HBRouter.render();
              }
            });
          });
        }
      };
    }

    if (subRoute === "/doctor/profile") {
      const content = `
        <div class="hb-card" style="padding:1.75rem;max-width:740px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
            <div style="display:flex;align-items:center;gap:0.9rem;">
              <div class="hb-avatar" style="width:52px;height:52px;font-size:1.1rem;">${esc(doctor.initials)}</div>
              <div>
                <div style="font-weight:800;font-size:1.05rem;">${esc(doctor.name)} ${statusPill(doctor.verificationStatus)}</div>
                <div style="font-size:0.84rem;color:var(--muted-foreground);">BMDC: ${esc(doctor.bmdc)}</div>
              </div>
            </div>
            <a href="#/doctors/${esc(doctor.id)}" class="hb-btn hb-btn-outline hb-btn-sm">View public profile</a>
          </div>
          <form id="doc-profile-form" style="display:grid;gap:1rem;">
            <div class="hb-grid-2">
              <div><label class="hb-label">Full name</label><input type="text" id="dp-name" class="hb-input" value="${esc(doctor.name)}" required /></div>
              <div><label class="hb-label">Email address</label><input type="email" class="hb-input" value="${esc(doctor.email)}" disabled /></div>
              <div><label class="hb-label">Phone number</label><input type="text" id="dp-phone" class="hb-input" value="${esc(doctor.phone)}" /></div>
              <div><label class="hb-label">Consultation fee (৳)</label><input type="number" id="dp-fee" class="hb-input" value="${doctor.fee}" /></div>
              <div><label class="hb-label">Location / Clinic</label><input type="text" id="dp-addr" class="hb-input" value="${esc(doctor.hospital + ", " + doctor.area)}" /></div>
              <div><label class="hb-label">BMDC registration</label><input type="text" class="hb-input" value="${esc(doctor.bmdc)}" disabled /></div>
            </div>
            <div><label class="hb-label">About</label><textarea id="dp-about" class="hb-textarea" rows="3">${esc(doctor.about)}</textarea></div>
            <div style="display:flex;justify-content:flex-end;gap:0.65rem;">
              <button type="button" class="hb-btn hb-btn-outline" onclick="HBRouter.render()">Discard changes</button>
              <button type="submit" class="hb-btn hb-btn-primary">Save profile</button>
            </div>
          </form>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "doctor", activeRoute: "/doctor/profile", pageTitle: "My profile", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("doc-profile-form").addEventListener("submit", (e) => {
            e.preventDefault();
            doctor.name = document.getElementById("dp-name").value.trim() || doctor.name;
            doctor.initials = initials(doctor.name);
            doctor.phone = document.getElementById("dp-phone").value.trim();
            doctor.fee = Number(document.getElementById("dp-fee").value) || doctor.fee;
            const addrVal = document.getElementById("dp-addr").value.trim();
            if (addrVal) {
              doctor.address = addrVal;
              doctor.area = addrVal.split(",")[0].trim() || doctor.area;
            }
            doctor.about = document.getElementById("dp-about").value.trim();
            user.name = doctor.name;
            global.HBStore.save();
            showToast("Doctor profile saved.");
            global.HBRouter.render();
          });
        }
      };
    }

    // Default /doctor Overview
    const pendingReqs = myAppts.filter((a) => a.status === "Pending");
    const confirmedAppts = myAppts.filter((a) => a.status === "Confirmed");
    const miniDates = global.HBStore.BOOKING_DATES.slice(0, 6);
    const dayAppts = myAppts.filter((a) => a.isoDate === docMiniDate && (a.status === "Pending" || a.status === "Confirmed"));

    const docGreetName = doctor.name.startsWith("Dr. ")
      ? "Dr. " + doctor.name.slice(4).split(" ")[0]
      : doctor.name.split(" ")[0];
    const completedCount = myAppts.filter((a) => a.status === "Completed").length;

    const overview = `
      <div style="margin-bottom:1.5rem;">
        <h2 style="font-size:1.5rem;font-weight:800;margin:0 0 0.25rem;">Good afternoon, ${esc(docGreetName)}</h2>
        <p style="font-size:0.9rem;color:var(--muted-foreground);margin:0;">Here is your appointment activity for the coming days.</p>
      </div>

      <div class="hb-grid-3" style="margin-bottom:1.5rem;">
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Next 7 days</div>
          <div style="font-size:1.85rem;font-weight:800;margin:0.35rem 0;">${pendingReqs.length + confirmedAppts.length}</div>
          <div style="font-size:0.8rem;color:var(--primary);font-weight:600;">${confirmedAppts.length} confirmed</div>
        </div>
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Pending requests</div>
          <div style="font-size:1.85rem;font-weight:800;margin:0.35rem 0;">${pendingReqs.length}</div>
          <div style="font-size:0.8rem;color:var(--warning);font-weight:600;">Needs your review</div>
        </div>
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Total appointments</div>
          <div style="font-size:1.85rem;font-weight:800;margin:0.35rem 0;">${myAppts.length}</div>
          <div style="font-size:0.8rem;color:var(--muted-foreground);">${completedCount} completed</div>
        </div>
      </div>

      <div class="hb-grid-2">
        <div class="hb-card" style="padding:1.35rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
            <h3 style="font-size:1rem;font-weight:800;margin:0;">New appointment requests</h3>
            <a href="#/doctor/requests" style="font-size:0.8125rem;font-weight:700;color:var(--primary);">All requests</a>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            ${
              pendingReqs.length === 0
                ? `<div style="font-size:0.875rem;color:var(--muted-foreground);">All caught up! No pending requests.</div>`
                : pendingReqs
                    .slice(0, 4)
                    .map(
                      (a) => `
                <div style="padding:0.85rem;border:1px solid var(--border);border-radius:0.75rem;display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;font-size:0.9rem;">${esc(a.patientName)}</div>
                    <div style="font-size:0.78rem;color:var(--muted-foreground);">${esc(a.date)} &middot; ${esc(a.time)} &middot; ${esc(a.reason)}</div>
                  </div>
                  <div style="display:flex;gap:0.4rem;">
                    <button type="button" class="hb-btn hb-btn-primary hb-btn-sm doc-accept-btn" data-id="${esc(a.id)}">Accept</button>
                    <button type="button" class="hb-btn hb-btn-outline hb-btn-sm doc-reject-btn" data-id="${esc(a.id)}">Reject</button>
                  </div>
                </div>
              `
                    )
                    .join("")
            }
          </div>
        </div>

        <div class="hb-card" style="padding:1.35rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
            <h3 style="font-size:1rem;font-weight:800;margin:0;">Schedule</h3>
            <a href="#/doctor/schedule" style="font-size:0.8125rem;font-weight:700;color:var(--primary);">View all</a>
          </div>
          <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0.35rem;margin-bottom:1rem;">
            ${miniDates
              .map(
                (dt) => `
              <button type="button" class="hb-date-tile doc-mini-date ${docMiniDate === dt.isoDate ? "active" : ""}" data-iso="${dt.isoDate}" style="padding:0.45rem 0.25rem;">
                <div style="font-size:0.65rem;font-weight:700;">${dt.day}</div>
                <div style="font-size:0.9rem;font-weight:800;">${dt.num}</div>
              </button>
            `
              )
              .join("")}
          </div>
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            ${
              dayAppts.length === 0
                ? `<div style="font-size:0.84rem;color:var(--muted-foreground);padding:0.75rem 0;">No appointments scheduled on this date.</div>`
                : dayAppts
                    .map(
                      (a) => `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:0.65rem 0.85rem;background:var(--background);border-radius:0.625rem;font-size:0.84rem;">
                    <span><strong>${esc(a.time)}</strong> &nbsp; ${esc(a.patientName)}</span>
                    ${statusPill(a.status)}
                  </div>
                `
                    )
                    .join("")
            }
          </div>
        </div>
      </div>
    `;

    return {
      html: renderWorkspaceShell({ role: "doctor", activeRoute: "/doctor", pageTitle: "Overview", contentHtml: overview }),
      bind: () => {
        bindWorkspaceShellEvents();
        bindDoctorActionButtons();
        document.querySelectorAll(".doc-mini-date").forEach((b) => {
          b.addEventListener("click", () => {
            docMiniDate = b.dataset.iso;
            global.HBRouter.render();
          });
        });
      }
    };
  }

  function bindDoctorActionButtons() {
    document.querySelectorAll(".doc-accept-btn").forEach((b) => {
      b.addEventListener("click", () => {
        global.HBStore.updateAppointmentStatus(b.dataset.id, "Confirmed");
        showToast("Appointment confirmed.");
        global.HBRouter.render();
      });
    });
    document.querySelectorAll(".doc-reject-btn").forEach((b) => {
      b.addEventListener("click", () => {
        openModal(`
          <h3 style="font-size:1.1rem;font-weight:800;margin:0 0 0.35rem;">Reject appointment request?</h3>
          <p style="font-size:0.85rem;color:var(--muted-foreground);margin:0 0 1rem;">Please provide a brief reason for the patient. The slot will be released.</p>
          <form id="doc-reject-form" style="display:grid;gap:0.85rem;">
            <textarea id="rej-reason" class="hb-textarea" rows="2" placeholder="e.g. Unavailable at that hour" required></textarea>
            <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
              <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Cancel</button>
              <button type="submit" class="hb-btn hb-btn-danger-soft">Confirm rejection</button>
            </div>
          </form>
        `);
        document.getElementById("doc-reject-form").addEventListener("submit", (e) => {
          e.preventDefault();
          global.HBStore.updateAppointmentStatus(b.dataset.id, "Rejected", document.getElementById("rej-reason").value);
          closeModal();
          showToast("Appointment rejected and slot released.");
          global.HBRouter.render();
        });
      });
    });
    document.querySelectorAll(".doc-complete-btn").forEach((b) => {
      b.addEventListener("click", () => {
        global.HBStore.updateAppointmentStatus(b.dataset.id, "Completed");
        showToast("Appointment marked Completed.");
        global.HBRouter.render();
      });
    });
    document.querySelectorAll(".doc-noshow-btn").forEach((b) => {
      b.addEventListener("click", () => {
        global.HBStore.updateAppointmentStatus(b.dataset.id, "No-show");
        showToast("Appointment marked No-show.");
        global.HBRouter.render();
      });
    });
  }

  global.HBWorkspacesA = {
    renderWorkspaceShell,
    bindWorkspaceShellEvents,
    renderPatientPage,
    renderDoctorPage
  };
})(window);
