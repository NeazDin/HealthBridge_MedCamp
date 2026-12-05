// HealthBridge Organization, Camp Organizer & Administrator Workspaces
(function (global) {
  const { esc, initials, formatFee, statusPill, showToast, openModal, closeModal, downloadCsv } = global.HBUI;
  const { renderWorkspaceShell, bindWorkspaceShellEvents } = global.HBWorkspacesA;

  // ==================== ORGANIZATION WORKSPACE ====================
  let orgDocSearch = "";
  let orgDocDept = "All departments";
  let orgApptDoc = "All doctors";
  let orgApptStatus = "All statuses";
  let orgApptLimit = 12;
  let editingCampId = null;

  function renderOrganizationPage(subRoute) {
    const user = global.HBStore.getCurrentUser();
    const state = global.HBStore.getState();
    const org = state.organizations.find((o) => o.id === user.organizationId) || state.organizations[0];
    const orgDocs = state.doctors.filter((d) => d.organizationId === org.id && d.verificationStatus === "Verified");
    const orgAppts = state.appointments.filter((a) => a.organizationId === org.id);
    const orgCamps = state.camps.filter((c) => c.organizationId === org.id);

    if (subRoute === "/organization/doctors") {
      const depts = org.departments || [];
      let filteredDocs = orgDocs;
      if (orgDocSearch) {
        const q = orgDocSearch.toLowerCase();
        filteredDocs = filteredDocs.filter((d) => d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q));
      }
      if (orgDocDept !== "All departments") {
        filteredDocs = filteredDocs.filter((d) => d.department === orgDocDept);
      }

      const content = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
          <div>
            <h2 style="font-size:1.35rem;font-weight:800;margin:0 0 0.25rem;">Departments &amp; doctors</h2>
            <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;">Manage doctors associated with ${esc(org.name)} and organize departments.</p>
          </div>
          <button type="button" id="org-invite-doc-btn" class="hb-btn hb-btn-primary">+ Invite a doctor</button>
        </div>

        <form id="org-doc-filter-form" class="hb-card hb-search-bar-3" style="padding:0.75rem;margin-bottom:1.25rem;">
          <input type="text" id="org-doc-q" class="hb-input" placeholder="Search doctor" value="${esc(orgDocSearch)}" />
          <select id="org-doc-dept-sel" class="hb-select">
            <option value="All departments">All departments</option>
            ${depts.map((dp) => `<option value="${esc(dp.name)}" ${orgDocDept === dp.name ? "selected" : ""}>${esc(dp.name)}</option>`).join("")}
          </select>
          <button type="submit" class="hb-btn hb-btn-outline">Apply filters</button>
        </form>

        <div class="hb-card" style="margin-bottom:1.25rem;">
          <div style="padding:1rem 1.25rem;border-bottom:1px solid var(--border);font-weight:800;">
            Associated doctors (${filteredDocs.length} doctors)
          </div>
          <div class="hb-table-wrap">
            <table class="hb-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th style="text-align:right;">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filteredDocs.length === 0
                    ? `<tr><td colspan="5" style="text-align:center;color:var(--muted-foreground);padding:2rem;">No associated doctors match your filters.</td></tr>`
                    : filteredDocs
                        .map(
                          (d) => `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:0.65rem;">
                        <span class="hb-avatar" style="width:32px;height:32px;font-size:0.75rem;">${esc(d.initials)}</span>
                        <div>
                          <div style="font-weight:700;">${esc(d.name)}</div>
                          <div style="font-size:0.75rem;color:var(--muted-foreground);">${esc(d.qualifications)}</div>
                        </div>
                      </div>
                    </td>
                    <td>${esc(d.specialization)}</td>
                    <td>${esc(d.department || d.specialization)}</td>
                    <td>${statusPill(d.verificationStatus)}</td>
                    <td style="text-align:right;">
                      <button type="button" class="hb-btn hb-btn-outline hb-btn-sm org-view-doc-btn" data-id="${esc(d.id)}">View</button>
                    </td>
                  </tr>
                `
                        )
                        .join("")
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="hb-card" style="padding:1.15rem;display:flex;align-items:center;flex-wrap:wrap;gap:0.6rem;">
          <span style="font-weight:700;font-size:0.875rem;margin-right:0.35rem;">Department list:</span>
          ${depts
            .map((dp) => {
              const cnt = orgDocs.filter((d) => d.department === dp.name).length;
              return `<span class="hb-pill hb-pill-muted" style="padding:0.35rem 0.75rem;">${esc(dp.name)} &middot; ${cnt}</span>`;
            })
            .join("")}
          <button type="button" id="org-add-dept-btn" class="hb-btn hb-btn-outline hb-btn-sm">+ Add</button>
        </div>
      `;

      return {
        html: renderWorkspaceShell({ role: "organization", activeRoute: "/organization/doctors", pageTitle: "Departments & doctors", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("org-doc-filter-form").addEventListener("submit", (e) => {
            e.preventDefault();
            orgDocSearch = document.getElementById("org-doc-q").value.trim();
            orgDocDept = document.getElementById("org-doc-dept-sel").value;
            global.HBRouter.render();
          });
          document.getElementById("org-invite-doc-btn").addEventListener("click", () => {
            openModal(`
              <h3 style="font-size:1.15rem;font-weight:800;margin:0 0 0.35rem;">Invite a doctor</h3>
              <p style="font-size:0.85rem;color:var(--muted-foreground);margin:0 0 1rem;">Associate a doctor with ${esc(org.name)}.</p>
              <form id="org-invite-form" style="display:grid;gap:0.85rem;">
                <div><label class="hb-label">Doctor name</label><input type="text" id="inv-d-name" class="hb-input" placeholder="Dr. Full Name" required /></div>
                <div><label class="hb-label">Email</label><input type="email" id="inv-d-email" class="hb-input" placeholder="doctor@example.com" required /></div>
                <div class="hb-grid-2">
                  <div><label class="hb-label">Specialization</label><input type="text" id="inv-d-spec" class="hb-input" value="Medicine" required /></div>
                  <div><label class="hb-label">Department</label>
                    <select id="inv-d-dept" class="hb-select">
                      ${
                        depts.length > 0
                          ? depts.map((dp) => `<option value="${esc(dp.name)}">${esc(dp.name)}</option>`).join("")
                          : `<option value="General">General</option>`
                      }
                    </select>
                  </div>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
                  <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Cancel</button>
                  <button type="submit" class="hb-btn hb-btn-primary">Send invitation</button>
                </div>
              </form>
            `);
            document.getElementById("org-invite-form").addEventListener("submit", (e) => {
              e.preventDefault();
              const dName = document.getElementById("inv-d-name").value.trim();
              const dSpec = document.getElementById("inv-d-spec").value.trim();
              const dDept = document.getElementById("inv-d-dept").value;
              state.doctors.push({
                id: "d_org_" + Date.now(),
                name: dName,
                initials: initials(dName),
                specialization: dSpec,
                title: dSpec + " Specialist",
                qualifications: "MBBS",
                experienceYears: 5,
                fee: 1000,
                rating: 4.6,
                organizationId: org.id,
                hospital: org.name,
                department: dDept,
                area: org.location.split(",")[0],
                address: org.location,
                bmdc: "A-Pending",
                phone: "01700000000",
                email: document.getElementById("inv-d-email").value.trim(),
                about: "Associated specialist at " + org.name,
                verificationStatus: "Verified",
                hiddenFromPublicDirectory: true,
                weeklyDays: ["Sun", "Tue", "Thu"],
                slotDuration: 30,
                dailyLimit: 10
              });
              global.HBStore.save();
              closeModal();
              showToast(`Invitation sent to ${dName}.`);
              global.HBRouter.render();
            });
          });

          document.getElementById("org-add-dept-btn").addEventListener("click", () => {
            openModal(`
              <h3 style="font-size:1.1rem;font-weight:800;margin:0 0 0.85rem;">Add department</h3>
              <form id="org-dept-form" style="display:grid;gap:0.85rem;">
                <div><label class="hb-label">Department name</label><input type="text" id="new-dept-name" class="hb-input" placeholder="e.g. Neurology" required /></div>
                <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
                  <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Cancel</button>
                  <button type="submit" class="hb-btn hb-btn-primary">Add department</button>
                </div>
              </form>
            `);
            document.getElementById("org-dept-form").addEventListener("submit", (e) => {
              e.preventDefault();
              const name = document.getElementById("new-dept-name").value.trim();
              org.departments = org.departments || [];
              org.departments.push({ id: "dep_" + Date.now(), name });
              global.HBStore.save();
              closeModal();
              showToast(`Department "${name}" added.`);
              global.HBRouter.render();
            });
          });

          document.querySelectorAll(".org-view-doc-btn").forEach((b) => {
            b.addEventListener("click", () => {
              const doc = state.doctors.find((x) => x.id === b.dataset.id);
              if (!doc) return;
              openModal(`
                <div style="display:flex;align-items:center;gap:0.85rem;margin-bottom:1rem;">
                  <div class="hb-avatar" style="width:48px;height:48px;">${esc(doc.initials)}</div>
                  <div>
                    <h3 style="font-size:1.1rem;font-weight:800;margin:0;">${esc(doc.name)}</h3>
                    <div style="font-size:0.82rem;color:var(--muted-foreground);">${esc(doc.qualifications)}</div>
                  </div>
                </div>
                <div style="display:grid;gap:0.55rem;font-size:0.875rem;padding:0.85rem 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);margin-bottom:1rem;">
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Status</span>${statusPill(doc.verificationStatus)}</div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Consultation fee</span><strong>${formatFee(doc.fee)}</strong></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Experience</span><strong>${doc.experienceYears} years</strong></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Rating</span><strong>&#9733; ${doc.rating.toFixed(1)}</strong></div>
                  <div style="display:flex;justify-content:space-between;"><span style="color:var(--muted-foreground);">Department</span><strong>${esc(doc.department)}</strong></div>
                </div>
                <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
                  <button type="button" id="org-remove-doc" class="hb-btn hb-btn-danger-soft hb-btn-sm">Remove from organization</button>
                  <div style="display:flex;gap:0.5rem;">
                    <a href="#/doctors/${esc(doc.id)}" onclick="HBUI.closeModal()" class="hb-btn hb-btn-outline hb-btn-sm">Public profile</a>
                    <button type="button" class="hb-btn hb-btn-primary hb-btn-sm" onclick="HBUI.closeModal()">Done</button>
                  </div>
                </div>
              `);
              document.getElementById("org-remove-doc").addEventListener("click", () => {
                doc.organizationId = "";
                global.HBStore.save();
                closeModal();
                showToast(`${doc.name} removed from ${org.name}.`);
                global.HBRouter.render();
              });
            });
          });
        }
      };
    }

    if (subRoute === "/organization/appointments") {
      let filtered = orgAppts;
      if (orgApptDoc !== "All doctors") filtered = filtered.filter((a) => a.doctorName === orgApptDoc);
      if (orgApptStatus !== "All statuses") filtered = filtered.filter((a) => a.status === orgApptStatus);
      const visible = filtered.slice(0, orgApptLimit);

      const content = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
            <select id="oa-doc" class="hb-select" style="width:auto;">
              <option value="All doctors">All doctors</option>
              ${orgDocs.map((d) => `<option value="${esc(d.name)}" ${orgApptDoc === d.name ? "selected" : ""}>${esc(d.name)}</option>`).join("")}
            </select>
            <select id="oa-status" class="hb-select" style="width:auto;">
              <option value="All statuses">All statuses</option>
              ${["Pending", "Confirmed", "Completed", "Cancelled", "Rejected"].map((s) => `<option value="${s}" ${orgApptStatus === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <button type="button" id="oa-export" class="hb-btn hb-btn-outline hb-btn-sm">Export CSV</button>
        </div>

        <div class="hb-card hb-table-wrap">
          <table class="hb-table">
            <thead>
              <tr><th>Ref</th><th>Patient</th><th>Doctor</th><th>Date &amp; Time</th><th>Fee</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${
                visible.length === 0
                  ? `<tr><td colspan="6" style="text-align:center;color:var(--muted-foreground);padding:2rem;">No appointments match the selected filters.</td></tr>`
                  : visible
                      .map(
                        (a) => `
                <tr>
                  <td><strong>${esc(a.id)}</strong></td>
                  <td>${esc(a.patientName)}</td>
                  <td>${esc(a.doctorName)}</td>
                  <td>${esc(a.date)} &middot; ${esc(a.time)}</td>
                  <td>${formatFee(a.fee)}</td>
                  <td>${statusPill(a.status)}</td>
                </tr>
              `
                      )
                      .join("")
              }
            </tbody>
          </table>
        </div>
        ${
          filtered.length > visible.length
            ? `<div style="text-align:center;margin-top:1rem;"><button type="button" id="oa-more" class="hb-btn hb-btn-outline hb-btn-sm">Show more (${filtered.length - visible.length} remaining)</button></div>`
            : ""
        }
      `;
      return {
        html: renderWorkspaceShell({ role: "organization", activeRoute: "/organization/appointments", pageTitle: "Appointments", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("oa-doc").addEventListener("change", (e) => {
            orgApptDoc = e.target.value;
            global.HBRouter.render();
          });
          document.getElementById("oa-status").addEventListener("change", (e) => {
            orgApptStatus = e.target.value;
            global.HBRouter.render();
          });
          document.getElementById("oa-export").addEventListener("click", () => {
            downloadCsv(
              "organization-appointments.csv",
              ["Ref", "Patient", "Doctor", "Date", "Time", "Fee", "Status"],
              filtered.map((a) => [a.id, a.patientName, a.doctorName, a.date, a.time, a.fee, a.status])
            );
          });
          const more = document.getElementById("oa-more");
          if (more) {
            more.addEventListener("click", () => {
              orgApptLimit += 12;
              global.HBRouter.render();
            });
          }
        }
      };
    }

    if (subRoute === "/organization/camps") {
      const editCamp = editingCampId ? state.camps.find((c) => c.id === editingCampId) : null;
      const content = `
        <form id="org-camp-form" class="hb-detail-layout" style="margin-bottom:1.5rem;">
          <div class="hb-card" style="padding:1.5rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
              <h2 style="font-size:1.1rem;font-weight:800;margin:0;">${editCamp ? "Edit camp details" : "Camp details"}</h2>
              ${editCamp ? `<button type="button" id="cancel-edit-camp" class="hb-btn hb-btn-ghost hb-btn-sm">New camp</button>` : ""}
            </div>
            <div style="display:grid;gap:0.85rem;">
              <div><label class="hb-label">Camp title *</label><input type="text" id="oc-title" class="hb-input" value="${esc(editCamp ? editCamp.title : "")}" placeholder="e.g. Free Cardiac Screening Camp" required /></div>
              <div class="hb-grid-2">
                <div>
                  <label class="hb-label">Camp category</label>
                  <select id="oc-cat" class="hb-select">
                    ${["Screening", "Women's health", "Children", "General"].map((c) => `<option value="${c}" ${editCamp && editCamp.category === c ? "selected" : ""}>${c}</option>`).join("")}
                  </select>
                </div>
                <div><label class="hb-label">Participant capacity *</label><input type="number" id="oc-cap" class="hb-input" min="1" value="${editCamp ? editCamp.capacity : 100}" required /></div>
              </div>
              <div class="hb-grid-2">
                <div><label class="hb-label">Date *</label><input type="date" id="oc-date" class="hb-input" value="${esc(editCamp ? editCamp.isoDate : "2026-12-20")}" required /></div>
                <div><label class="hb-label">Time</label><input type="text" id="oc-time" class="hb-input" value="${esc(editCamp ? editCamp.time : "9:00 AM – 2:00 PM")}" /></div>
              </div>
              <div class="hb-grid-2">
                <div><label class="hb-label">Location *</label><input type="text" id="oc-loc" class="hb-input" value="${esc(editCamp ? editCamp.location : "Mirpur, Dhaka")}" required /></div>
                <div><label class="hb-label">Venue</label><input type="text" id="oc-venue" class="hb-input" value="${esc(editCamp ? editCamp.venue : "City Care Hospital Annex")}" /></div>
              </div>
              <div><label class="hb-label">Healthcare services (comma separated)</label><input type="text" id="oc-services" class="hb-input" value="${esc(editCamp ? (editCamp.services || []).join(", ") : "Free consultation, Blood pressure check")}" /></div>
              <div><label class="hb-label">Description</label><textarea id="oc-desc" class="hb-textarea" rows="3" placeholder="Describe camp objectives and services">${esc(editCamp ? editCamp.description : "")}</textarea></div>
            </div>
          </div>

          <div class="hb-card" style="padding:1.5rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem;">
            <div style="display:grid;gap:0.9rem;">
              <h2 style="font-size:1.1rem;font-weight:800;margin:0;">Assign your team</h2>
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
                  <label class="hb-label" style="margin:0;">Camp organizer</label>
                  <a href="#/organization/organizers" style="font-size:0.78rem;font-weight:600;color:var(--primary);">Manage organizers</a>
                </div>
                <select id="oc-orgz" class="hb-select">
                  ${state.organizers.map((oz) => `<option value="${esc(oz.id)}" ${editCamp && editCamp.assignedOrganizerId === oz.id ? "selected" : ""}>${esc(oz.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="hb-label">Invite doctor</label>
                <select id="oc-doc" class="hb-select">
                  ${(() => {
                    const docPool = orgDocs.length > 0 ? orgDocs : state.doctors.filter((d) => d.verificationStatus === "Verified");
                    const preDocId = editCamp && editCamp.doctorIds && editCamp.doctorIds[0] ? editCamp.doctorIds[0] : "";
                    return (
                      `<option value="">Organization medical team</option>` +
                      docPool
                        .map(
                          (d) =>
                            `<option value="${esc(d.id)}" ${preDocId === d.id ? "selected" : ""}>${esc(d.name)} (${esc(d.specialization)})</option>`
                        )
                        .join("")
                    );
                  })()}
                </select>
              </div>
              <div>
                <label class="hb-label">Registration deadline *</label>
                <input type="date" id="oc-deadline" class="hb-input" value="${esc(editCamp ? editCamp.isoDeadline : "2026-12-18")}" required />
              </div>
              <div style="padding:0.75rem;background:var(--success-soft);border-radius:0.65rem;font-size:0.84rem;display:flex;justify-content:space-between;align-items:center;">
                <span>Registration fee</span>
                <strong style="color:var(--success);">Free</strong>
              </div>
            </div>

            <div style="display:flex;gap:0.65rem;">
              <button type="button" id="oc-save-draft" class="hb-btn hb-btn-outline" style="flex:1;">Save draft</button>
              <button type="submit" class="hb-btn hb-btn-primary" style="flex:1;">Submit for review</button>
            </div>
          </div>
        </form>

        <div class="hb-card">
          <div style="padding:1rem 1.25rem;border-bottom:1px solid var(--border);font-weight:800;">Your camps</div>
          <div class="hb-table-wrap">
            <table class="hb-table">
              <thead><tr><th>Camp</th><th>Date</th><th>Location</th><th>Registered</th><th>Status</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${
                  orgCamps.length === 0
                    ? `<tr><td colspan="6" style="text-align:center;color:var(--muted-foreground);padding:2rem;">No health camps created yet.</td></tr>`
                    : orgCamps
                        .map(
                          (c) => `
                  <tr>
                    <td><strong>${esc(c.title)}</strong></td>
                    <td>${esc(c.date)}</td>
                    <td>${esc(c.location)}</td>
                    <td>${c.registeredCount} / ${c.capacity}</td>
                    <td>${statusPill(c.status)}</td>
                    <td style="text-align:right;">
                      <div style="display:inline-flex;gap:0.4rem;">
                        <button type="button" class="hb-btn hb-btn-outline hb-btn-sm oc-edit-btn" data-id="${esc(c.id)}">Edit</button>
                        <a href="#/camps/${esc(c.id)}" class="hb-btn hb-btn-outline hb-btn-sm">View</a>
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
        </div>
      `;

      return {
        html: renderWorkspaceShell({ role: "organization", activeRoute: "/organization/camps", pageTitle: "Health camps", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          const saveCamp = (targetStatus) => {
            if (org.verificationStatus !== "Verified" && targetStatus === "Pending Approval") {
              return showToast("Your organization must be verified before submitting camps.", true);
            }
            const title = document.getElementById("oc-title").value.trim();
            const isoDate = document.getElementById("oc-date").value;
            const isoDeadline = document.getElementById("oc-deadline").value;
            const capacity = Number(document.getElementById("oc-cap").value);
            if (!title || !isoDate || !isoDeadline || capacity < 1) {
              return showToast("Please complete all required fields with valid values.", true);
            }
            if (isoDeadline > isoDate) {
              return showToast("Registration deadline cannot be after the camp start date.", true);
            }
            const services = document
              .getElementById("oc-services")
              .value.split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            const finalStatus =
              targetStatus === "Pending Approval" && state.settings && state.settings.requireCampApproval === false
                ? "Published"
                : targetStatus;
            const docVal = document.getElementById("oc-doc").value;
            const payload = {
              title,
              fullTitle: title,
              category: document.getElementById("oc-cat").value,
              shortDesc: services.slice(0, 2).join(" and ") || "Community health camp",
              description: document.getElementById("oc-desc").value.trim() || "Free community health camp organized by " + org.name,
              services,
              date: isoDate,
              isoDate,
              time: document.getElementById("oc-time").value.trim() || "9:00 AM – 2:00 PM",
              location: document.getElementById("oc-loc").value.trim(),
              venue: document.getElementById("oc-venue").value.trim() || document.getElementById("oc-loc").value.trim(),
              deadline: isoDeadline,
              isoDeadline,
              capacity,
              organizationId: org.id,
              organizerName: org.name,
              assignedOrganizerId: document.getElementById("oc-orgz").value,
              doctorIds: docVal ? [docVal] : [],
              status: finalStatus,
              submittedAt: "Just now"
            };
            if (editCamp) {
              Object.assign(editCamp, payload);
              editingCampId = null;
            } else {
              state.camps.unshift({ id: "c_" + Date.now(), registeredCount: 0, ...payload });
            }
            global.HBStore.addLog(user.name, `${finalStatus === "Draft" ? "Saved draft" : finalStatus === "Published" ? "Published camp" : "Submitted camp"}: ${title}`, "camp");
            global.HBStore.save();
            showToast(finalStatus === "Draft" ? "Camp saved as draft." : finalStatus === "Published" ? "Camp published!" : "Camp submitted for administrator review!");
            global.HBRouter.render();
          };

          document.getElementById("org-camp-form").addEventListener("submit", (e) => {
            e.preventDefault();
            saveCamp("Pending Approval");
          });
          document.getElementById("oc-save-draft").addEventListener("click", () => saveCamp("Draft"));
          document.querySelectorAll(".oc-edit-btn").forEach((b) => {
            b.addEventListener("click", () => {
              editingCampId = b.dataset.id;
              global.HBRouter.render();
            });
          });
          const cancelEdit = document.getElementById("cancel-edit-camp");
          if (cancelEdit) {
            cancelEdit.addEventListener("click", () => {
              editingCampId = null;
              global.HBRouter.render();
            });
          }
        }
      };
    }

    if (subRoute === "/organization/organizers") {
      const content = `
        <div class="hb-grid-3" style="margin-bottom:1.5rem;">
          ${state.organizers
            .map(
              (oz) => `
            <div class="hb-card" style="padding:1.25rem;">
              <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.75rem;">
                <div class="hb-avatar" style="width:42px;height:42px;">${esc(initials(oz.name))}</div>
                <div>
                  <div style="font-weight:800;">${esc(oz.name)}</div>
                  <div style="font-size:0.78rem;color:var(--muted-foreground);">${esc(oz.email)}</div>
                </div>
              </div>
              <div style="font-size:0.84rem;color:var(--muted-foreground);">${esc(oz.phone)} &bull; <strong>${oz.assignedCount} camps</strong></div>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="hb-card" style="padding:1.5rem;max-width:600px;">
          <h3 style="font-size:1.05rem;font-weight:800;margin:0 0 1rem;">Add an organizer</h3>
          <form id="org-add-oz-form" style="display:grid;gap:0.85rem;">
            <div><label class="hb-label">Full name</label><input type="text" id="oz-name" class="hb-input" required /></div>
            <div class="hb-grid-2">
              <div><label class="hb-label">Phone</label><input type="text" id="oz-phone" class="hb-input" required /></div>
              <div><label class="hb-label">Email</label><input type="email" id="oz-email" class="hb-input" required /></div>
            </div>
            <div><button type="submit" class="hb-btn hb-btn-primary">Add organizer</button></div>
          </form>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "organization", activeRoute: "/organization/organizers", pageTitle: "Organizers", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("org-add-oz-form").addEventListener("submit", (e) => {
            e.preventDefault();
            state.organizers.push({
              id: "orgz_" + Date.now(),
              name: document.getElementById("oz-name").value.trim(),
              phone: document.getElementById("oz-phone").value.trim(),
              email: document.getElementById("oz-email").value.trim(),
              organizationId: org.id,
              assignedCount: 0
            });
            global.HBStore.save();
            showToast("Organizer added.");
            global.HBRouter.render();
          });
        }
      };
    }

    if (subRoute === "/organization/reports") {
      const revenue = orgAppts.filter((a) => a.status !== "Cancelled" && a.status !== "Rejected").reduce((sum, a) => sum + (a.fee || 0), 0);
      const totalParticipants = orgCamps.reduce((sum, c) => sum + (c.registeredCount || 0), 0);
      const content = `
        <div style="display:flex;justify-content:flex-end;margin-bottom:1rem;">
          <button type="button" id="org-dl-report" class="hb-btn hb-btn-primary hb-btn-sm">Download report</button>
        </div>
        <div class="hb-grid-3" style="margin-bottom:1.5rem;">
          <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Active appointments</div><div style="font-size:1.85rem;font-weight:800;margin-top:0.35rem;">${orgAppts.length}</div></div>
          <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Consultation value</div><div style="font-size:1.85rem;font-weight:800;margin-top:0.35rem;">${formatFee(revenue)}</div></div>
          <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8125rem;color:var(--muted-foreground);font-weight:600;">Camp participants</div><div style="font-size:1.85rem;font-weight:800;margin-top:0.35rem;">${totalParticipants}</div><div style="font-size:0.78rem;color:var(--muted-foreground);">${orgCamps.length} camps</div></div>
        </div>
        <div class="hb-grid-2">
          <div class="hb-card" style="padding:1.35rem;">
            <h3 style="font-size:1rem;font-weight:800;margin:0 0 1rem;">Appointments by doctor</h3>
            <div style="display:flex;flex-direction:column;gap:0.75rem;">
              ${orgDocs
                .slice(0, 5)
                .map((d) => {
                  const cnt = orgAppts.filter((a) => a.doctorId === d.id).length;
                  const pct = Math.min(100, Math.round((cnt / Math.max(1, orgAppts.length)) * 100));
                  return `
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:0.8125rem;margin-bottom:0.25rem;"><span>${esc(d.name)}</span><strong>${cnt}</strong></div>
                      <div class="hb-progress-track"><div class="hb-progress-fill" style="width:${Math.max(8, pct)}%;"></div></div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
          <div class="hb-card" style="padding:1.35rem;">
            <h3 style="font-size:1rem;font-weight:800;margin:0 0 1rem;">Camp registrations vs capacity</h3>
            <div style="display:flex;flex-direction:column;gap:0.75rem;">
              ${orgCamps
                .slice(0, 5)
                .map((c) => {
                  const pct = Math.min(100, Math.round((c.registeredCount / Math.max(1, c.capacity)) * 100));
                  return `
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:0.8125rem;margin-bottom:0.25rem;"><span>${esc(c.title)}</span><strong>${c.registeredCount} / ${c.capacity}</strong></div>
                      <div class="hb-progress-track"><div class="hb-progress-fill" style="width:${pct}%;"></div></div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "organization", activeRoute: "/organization/reports", pageTitle: "Reports", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("org-dl-report").addEventListener("click", () => {
            downloadCsv(
              "organization-report.csv",
              ["Camp", "Date", "Status", "Registered", "Capacity"],
              orgCamps.map((c) => [c.title, c.date, c.status, c.registeredCount, c.capacity])
            );
          });
        }
      };
    }

    if (subRoute === "/organization/profile") {
      const content = `
        <div style="margin-bottom:1.25rem;">
          <h2 style="font-size:1.5rem;font-weight:800;margin:0 0 0.25rem;">Organization profile</h2>
          <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;">Shown on your health camps and doctor associations.</p>
        </div>
        <div class="hb-card" style="padding:1.75rem;max-width:740px;">
          <h3 style="font-size:1rem;font-weight:800;margin:0 0 0.2rem;">Profile details</h3>
          <p style="font-size:0.8125rem;color:var(--muted-foreground);margin:0 0 1.25rem;">This information is shown on your HealthBridge account.</p>
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.25rem;">
            <div class="hb-avatar" style="width:52px;height:52px;font-size:1.05rem;">${esc(initials(org.name))}</div>
            <div>
              <div style="font-weight:800;font-size:1.05rem;">${esc(org.name)}</div>
              <div style="font-size:0.84rem;color:var(--muted-foreground);">${esc(org.email)}</div>
            </div>
          </div>
          <form id="org-prof-form" style="display:grid;gap:1rem;">
            <div class="hb-grid-2">
              <div><label class="hb-label">Organization name</label><input type="text" id="op-name" class="hb-input" value="${esc(org.name)}" required /></div>
              <div><label class="hb-label">Email address</label><input type="email" id="op-email" class="hb-input" value="${esc(org.email)}" /></div>
              <div><label class="hb-label">Phone number</label><input type="text" id="op-phone" class="hb-input" value="${esc(org.phone)}" /></div>
              <div><label class="hb-label">Location</label><input type="text" id="op-loc" class="hb-input" value="${esc(org.location)}" /></div>
            </div>
            <div>
              <label class="hb-label">Trade licence / registration number</label>
              <input type="text" id="op-lic" class="hb-input" value="${esc(org.license || "")}" />
            </div>
            <div style="display:flex;justify-content:flex-end;gap:0.65rem;">
              <button type="button" class="hb-btn hb-btn-outline" onclick="HBRouter.render()">Discard changes</button>
              <button type="submit" class="hb-btn hb-btn-primary">Save profile</button>
            </div>
          </form>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "organization", activeRoute: "/organization/profile", pageTitle: "Organization profile", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("org-prof-form").addEventListener("submit", (e) => {
            e.preventDefault();
            org.name = document.getElementById("op-name").value.trim();
            org.email = document.getElementById("op-email").value.trim();
            org.phone = document.getElementById("op-phone").value.trim();
            org.location = document.getElementById("op-loc").value.trim();
            org.license = document.getElementById("op-lic").value.trim() || org.license;
            global.HBStore.save();
            showToast("Organization profile updated.");
            global.HBRouter.render();
          });
        }
      };
    }

    // Default /organization Overview
    const upcomingCamps = orgCamps.filter((c) => c.status === "Published" || c.status === "Pending Approval");
    const completedCamps = orgCamps.filter((c) => c.status === "Completed");
    const content = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h2 style="font-size:1.5rem;font-weight:800;margin:0 0 0.25rem;">Welcome, ${esc(org.name)}</h2>
          <p style="font-size:0.875rem;color:var(--muted-foreground);margin:0;">Organization workspace &middot; ${esc(org.type)} account</p>
        </div>
        ${statusPill(org.verificationStatus === "Verified" ? "Verified organization" : org.verificationStatus)}
      </div>

      <div class="hb-grid-4" style="margin-bottom:1.5rem;">
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Associated doctors</div>
          <div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${orgDocs.length}</div>
          <div style="font-size:0.78rem;color:var(--muted-foreground);">Across ${(org.departments || []).length} departments</div>
        </div>
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Total appointments</div>
          <div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${orgAppts.length}</div>
          <div style="font-size:0.78rem;color:var(--muted-foreground);">Across all doctors</div>
        </div>
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Upcoming camps</div>
          <div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${orgCamps.filter((c) => c.status === "Published").length}</div>
          <div style="font-size:0.78rem;color:var(--primary);font-weight:600;">Registration active</div>
        </div>
        <div class="hb-card" style="padding:1.25rem;">
          <div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Completed camps</div>
          <div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${completedCamps.length}</div>
          <div style="font-size:0.78rem;color:var(--muted-foreground);">This year</div>
        </div>
      </div>

      <div class="hb-detail-layout">
        <div class="hb-card">
          <div style="padding:1rem 1.25rem;border-bottom:1px solid var(--border);font-weight:800;">Upcoming health camps</div>
          <div class="hb-table-wrap">
            <table class="hb-table">
              <thead><tr><th>Camp</th><th>Date</th><th>Status</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${
                  upcomingCamps.length === 0
                    ? `<tr><td colspan="4" style="text-align:center;color:var(--muted-foreground);padding:1.5rem;">No upcoming health camps yet.</td></tr>`
                    : upcomingCamps
                        .map(
                          (c) => `
                  <tr>
                    <td><strong>${esc(c.title)}</strong></td>
                    <td>${esc(c.date)}</td>
                    <td>${statusPill(c.status === "Pending Approval" ? "Under review" : c.status)}</td>
                    <td style="text-align:right;"><a href="#/organization/camps" class="hb-btn hb-btn-outline hb-btn-sm">Manage</a></td>
                  </tr>
                `
                        )
                        .join("")
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="hb-card" style="padding:1.35rem;">
          <h3 style="font-size:1rem;font-weight:800;margin:0 0 1rem;">Quick actions</h3>
          <div style="display:flex;flex-direction:column;gap:0.65rem;">
            <a href="#/organization/doctors" class="hb-btn hb-btn-outline" style="width:100%;">Manage doctors &amp; departments</a>
            <a href="#/organization/camps" class="hb-btn hb-btn-primary" style="width:100%;">+ Create a health camp</a>
            <a href="#/organization/reports" class="hb-btn hb-btn-outline" style="width:100%;">View appointment reports</a>
          </div>
        </div>
      </div>
    `;
    return {
      html: renderWorkspaceShell({ role: "organization", activeRoute: "/organization", pageTitle: "Overview", contentHtml: content }),
      bind: bindWorkspaceShellEvents
    };
  }

  // ==================== CAMP ORGANIZER WORKSPACE ====================
  let orgzCampId = "c1";
  let orgzPartTab = "all";
  let orgzPartQuery = "";
  let orgzAttQuery = "";

  function renderOrganizerPage(subRoute) {
    const user = global.HBStore.getCurrentUser();
    const state = global.HBStore.getState();
    const assignedCamps = state.camps.filter((c) => c.assignedOrganizerId === (user.organizerId || "orgz1") || c.id === "c1" || c.id === "c4" || c.id === "c0");
    const activeCamp = assignedCamps.find((c) => c.id === orgzCampId) || assignedCamps[0] || state.camps[0];
    if (!activeCamp) {
      return {
        html: renderWorkspaceShell({
          role: "organizer",
          activeRoute: subRoute,
          pageTitle: "Organizer Workspace",
          contentHtml: `<div class="hb-card" style="padding:2rem;text-align:center;color:var(--muted-foreground);">No camps assigned yet.</div>`
        }),
        bind: bindWorkspaceShellEvents
      };
    }
    const campRegs = state.campRegistrations.filter((r) => r.campId === activeCamp.id);
    const activeRegs = campRegs.filter((r) => r.status !== "Cancelled");
    const attendedCount = activeRegs.filter((r) => r.attendanceStatus === "Attended").length;
    const notArrived = Math.max(0, activeRegs.length - attendedCount);
    const attPct = activeRegs.length ? Math.round((attendedCount / activeRegs.length) * 100) : 0;

    if (subRoute === "/organizer/camps") {
      const content = `
        <div class="hb-grid-3">
          ${assignedCamps
            .map((c) => {
              const regs = state.campRegistrations.filter((r) => r.campId === c.id && r.status !== "Cancelled");
              return `
                <div class="hb-card" style="padding:1.35rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem;">
                  <div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:0.65rem;">
                      ${statusPill(c.status)}
                      <span style="font-size:0.78rem;color:var(--muted-foreground);">${esc(c.date)}</span>
                    </div>
                    <h3 style="font-size:1.05rem;font-weight:800;margin:0 0 0.35rem;">${esc(c.title)}</h3>
                    <div style="font-size:0.84rem;color:var(--muted-foreground);">${esc(c.venue)}</div>
                    <div style="font-size:0.84rem;margin-top:0.65rem;"><strong>${Math.max(regs.length, c.registeredCount)}</strong> / ${c.capacity} registered</div>
                  </div>
                  <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                    <button type="button" class="hb-btn hb-btn-primary hb-btn-sm oz-go" data-id="${esc(c.id)}" data-to="/organizer/attendance">Attendance</button>
                    <button type="button" class="hb-btn hb-btn-outline hb-btn-sm oz-go" data-id="${esc(c.id)}" data-to="/organizer/participants">Participants</button>
                    <button type="button" class="hb-btn hb-btn-outline hb-btn-sm oz-go" data-id="${esc(c.id)}" data-to="/organizer/report">Report</button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "organizer", activeRoute: "/organizer/camps", pageTitle: "Assigned camps", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".oz-go").forEach((b) => {
            b.addEventListener("click", () => {
              orgzCampId = b.dataset.id;
              global.HBRouter.navigate(b.dataset.to);
            });
          });
        }
      };
    }

    if (subRoute === "/organizer/participants") {
      let list = campRegs;
      if (orgzPartTab === "confirmed") list = campRegs.filter((r) => r.attendanceStatus === "Confirmed" && r.status !== "Cancelled");
      else if (orgzPartTab === "attended") list = campRegs.filter((r) => r.attendanceStatus === "Attended");
      else if (orgzPartTab === "cancelled") list = campRegs.filter((r) => r.status === "Cancelled");

      if (orgzPartQuery) {
        const q = orgzPartQuery.toLowerCase();
        list = list.filter((r) => r.patientName.toLowerCase().includes(q) || r.registrationCode.toLowerCase().includes(q));
      }

      const content = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1rem;">
          <div>
            <h2 style="font-size:1.25rem;font-weight:800;margin:0 0 0.25rem;">${esc(activeCamp.title)} (${campRegs.length} registrations)</h2>
          </div>
          <div style="display:flex;gap:0.5rem;">
            <select id="oz-camp-sel" class="hb-select" style="width:auto;">
              ${assignedCamps.map((c) => `<option value="${esc(c.id)}" ${c.id === activeCamp.id ? "selected" : ""}>${esc(c.title)}</option>`).join("")}
            </select>
            <button type="button" id="oz-export-part" class="hb-btn hb-btn-outline hb-btn-sm">Export</button>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:1rem;">
          <div class="hb-tabs">
            ${[
              ["all", campRegs.length],
              ["confirmed", campRegs.filter((r) => r.attendanceStatus === "Confirmed" && r.status !== "Cancelled").length],
              ["attended", campRegs.filter((r) => r.attendanceStatus === "Attended").length],
              ["cancelled", campRegs.filter((r) => r.status === "Cancelled").length]
            ]
              .map(([k, cnt]) => `<button type="button" class="hb-tab oz-part-tab ${orgzPartTab === k ? "active" : ""}" data-tab="${k}">${k} (${cnt})</button>`)
              .join("")}
          </div>
          <input type="text" id="oz-part-q" class="hb-input" style="max-width:260px;" placeholder="Search name or code..." value="${esc(orgzPartQuery)}" />
        </div>

        <div class="hb-card hb-table-wrap">
          <table class="hb-table">
            <thead><tr><th>Code</th><th>Participant</th><th>Phone</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              ${
                list.length === 0
                  ? `<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--muted-foreground);">No matching participants found.</td></tr>`
                  : list
                      .slice(0, 25)
                      .map(
                        (r) => `
                <tr>
                  <td><strong>${esc(r.registrationCode)}</strong></td>
                  <td>${esc(r.patientName)}</td>
                  <td style="font-family:monospace;">${esc(
                    (r.phone || "").length >= 4
                      ? r.phone.slice(0, 2) + "XXXXXXX" + r.phone.slice(-2)
                      : r.phone || "—"
                  )}</td>
                  <td>${r.isWalkIn ? `<span class="hb-pill hb-pill-info">Walk-in</span>` : "Pre-registered"}</td>
                  <td>${statusPill(r.attendanceStatus)}</td>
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
        html: renderWorkspaceShell({ role: "organizer", activeRoute: "/organizer/participants", pageTitle: "Participants", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("oz-camp-sel").addEventListener("change", (e) => {
            orgzCampId = e.target.value;
            global.HBRouter.render();
          });
          document.querySelectorAll(".oz-part-tab").forEach((b) => {
            b.addEventListener("click", () => {
              orgzPartTab = b.dataset.tab;
              global.HBRouter.render();
            });
          });
          document.getElementById("oz-part-q").addEventListener("input", (e) => {
            const pos = e.target.selectionStart;
            orgzPartQuery = e.target.value;
            global.HBRouter.render();
            const nextEl = document.getElementById("oz-part-q");
            if (nextEl) {
              nextEl.focus();
              if (typeof pos === "number") nextEl.setSelectionRange(pos, pos);
            }
          });
          document.getElementById("oz-export-part").addEventListener("click", () => {
            downloadCsv(
              `participants-${activeCamp.id}.csv`,
              ["Code", "Name", "Status"],
              list.map((r) => [r.registrationCode, r.patientName, r.attendanceStatus])
            );
          });
        }
      };
    }

    if (subRoute === "/organizer/attendance") {
      let checkList = activeRegs;
      if (orgzAttQuery) {
        const q = orgzAttQuery.toLowerCase();
        checkList = checkList.filter((r) => r.patientName.toLowerCase().includes(q) || r.registrationCode.toLowerCase().includes(q));
      }

      const content = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
          <select id="oz-att-camp" class="hb-select" style="width:auto;min-width:290px;">
            ${assignedCamps.map((c) => `<option value="${esc(c.id)}" ${c.id === activeCamp.id ? "selected" : ""}>${esc(c.title)} &middot; ${esc(c.date)}</option>`).join("")}
          </select>
          <button type="button" id="oz-walkin-btn" class="hb-btn hb-btn-primary">+ Register walk-in</button>
        </div>

        <div class="hb-grid-3" style="margin-bottom:1.25rem;">
          <div class="hb-card" style="padding:1.15rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Registered</div><div style="font-size:1.75rem;font-weight:800;">${activeRegs.length}</div></div>
          <div class="hb-card" style="padding:1.15rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Checked in</div><div style="font-size:1.75rem;font-weight:800;color:var(--success);">${attendedCount} <span style="font-size:0.9rem;color:var(--muted-foreground);">(${attPct}%)</span></div></div>
          <div class="hb-card" style="padding:1.15rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Not arrived</div><div style="font-size:1.75rem;font-weight:800;">${notArrived}</div></div>
        </div>

        <div class="hb-card" style="margin-bottom:1rem;padding:0.85rem 1rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
          <span style="font-weight:800;">Participant check-in</span>
          <input type="text" id="oz-att-q" class="hb-input" style="max-width:300px;" placeholder="Search by registration code or name..." value="${esc(orgzAttQuery)}" />
        </div>

        <div class="hb-card hb-table-wrap">
          <table class="hb-table">
            <thead><tr><th>Registration ID</th><th>Participant</th><th>Status</th><th style="text-align:right;">Check-in</th></tr></thead>
            <tbody>
              ${
                checkList.length === 0
                  ? `<tr><td colspan="4" style="text-align:center;padding:2rem;color:var(--muted-foreground);">Registration not found.</td></tr>`
                  : checkList
                      .slice(0, 20)
                      .map(
                        (r) => `
                  <tr>
                    <td><strong>${esc(r.registrationCode)}</strong></td>
                    <td>${esc(r.patientName)} ${r.isWalkIn ? `<span class="hb-pill hb-pill-info">Walk-in</span>` : ""}</td>
                    <td>${statusPill(r.attendanceStatus)}</td>
                    <td style="text-align:right;">
                      <button type="button" class="hb-btn ${r.attendanceStatus === "Attended" ? "hb-btn-outline" : "hb-btn-primary"} hb-btn-sm oz-att-toggle" data-id="${esc(r.id)}">
                        ${r.attendanceStatus === "Attended" ? "Undo" : "Mark attended"}
                      </button>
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
        html: renderWorkspaceShell({ role: "organizer", activeRoute: "/organizer/attendance", pageTitle: "Attendance", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("oz-att-camp").addEventListener("change", (e) => {
            orgzCampId = e.target.value;
            global.HBRouter.render();
          });
          document.getElementById("oz-att-q").addEventListener("input", (e) => {
            const pos = e.target.selectionStart;
            orgzAttQuery = e.target.value;
            global.HBRouter.render();
            const nextEl = document.getElementById("oz-att-q");
            if (nextEl) {
              nextEl.focus();
              if (typeof pos === "number") nextEl.setSelectionRange(pos, pos);
            }
          });
          document.querySelectorAll(".oz-att-toggle").forEach((b) => {
            b.addEventListener("click", () => {
              global.HBStore.toggleAttendance(b.dataset.id);
              showToast("Attendance updated.");
              global.HBRouter.render();
            });
          });
          document.getElementById("oz-walkin-btn").addEventListener("click", () => {
            openModal(`
              <h3 style="font-size:1.15rem;font-weight:800;margin:0 0 0.35rem;">Register walk-in participant</h3>
              <p style="font-size:0.85rem;color:var(--muted-foreground);margin:0 0 1rem;">Add and immediately check in a walk-in participant for ${esc(activeCamp.title)}.</p>
              <form id="oz-walkin-form" style="display:grid;gap:0.85rem;">
                <div><label class="hb-label">Full name</label><input type="text" id="wi-name" class="hb-input" required /></div>
                <div><label class="hb-label">Phone number</label><input type="text" id="wi-phone" class="hb-input" required /></div>
                <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
                  <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Cancel</button>
                  <button type="submit" class="hb-btn hb-btn-primary">Register &amp; check in</button>
                </div>
              </form>
            `);
            document.getElementById("oz-walkin-form").addEventListener("submit", (e) => {
              e.preventDefault();
              const res = global.HBStore.registerWalkInParticipant({
                campId: activeCamp.id,
                fullName: document.getElementById("wi-name").value,
                phone: document.getElementById("wi-phone").value
              });
              if (!res.ok) return showToast(res.error, true);
              closeModal();
              showToast(`Checked in (${res.registration.registrationCode})`);
              global.HBRouter.render();
            });
          });
        }
      };
    }

    if (subRoute === "/organizer/report") {
      const walkIns = activeRegs.filter((r) => r.isWalkIn).length;
      const content = `
        <div class="hb-card" style="padding:1.5rem;max-width:760px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
            <div>
              <h2 style="font-size:1.2rem;font-weight:800;margin:0 0 0.2rem;">Camp completion report</h2>
              <div style="font-size:0.84rem;color:var(--muted-foreground);">${esc(activeCamp.title)} &middot; ${esc(activeCamp.date)}</div>
            </div>
            <select id="oz-rep-camp" class="hb-select" style="width:auto;">
              ${assignedCamps.map((c) => `<option value="${esc(c.id)}" ${c.id === activeCamp.id ? "selected" : ""}>${esc(c.title)}</option>`).join("")}
            </select>
          </div>

          <div class="hb-grid-4" style="margin-bottom:1.25rem;">
            <div style="padding:0.85rem;background:var(--background);border-radius:0.75rem;"><div style="font-size:0.75rem;color:var(--muted-foreground);">Registered</div><strong style="font-size:1.35rem;">${activeRegs.length}</strong></div>
            <div style="padding:0.85rem;background:var(--background);border-radius:0.75rem;"><div style="font-size:0.75rem;color:var(--muted-foreground);">Attended</div><strong style="font-size:1.35rem;color:var(--success);">${attendedCount}</strong></div>
            <div style="padding:0.85rem;background:var(--background);border-radius:0.75rem;"><div style="font-size:0.75rem;color:var(--muted-foreground);">Walk-ins</div><strong style="font-size:1.35rem;">${walkIns}</strong></div>
            <div style="padding:0.85rem;background:var(--background);border-radius:0.75rem;"><div style="font-size:0.75rem;color:var(--muted-foreground);">Attendance rate</div><strong style="font-size:1.35rem;">${attPct}%</strong></div>
          </div>

          <form id="oz-rep-form" style="display:grid;gap:1rem;">
            <div>
              <label class="hb-label">Event notes</label>
              <textarea id="oz-rep-notes" class="hb-textarea" rows="4" placeholder="Summarize participant turnout, doctor support, and any operational notes..." required>${esc(activeCamp.completionReport ? activeCamp.completionReport.notes : "")}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="hb-btn hb-btn-primary">Submit completion report</button>
            </div>
          </form>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "organizer", activeRoute: "/organizer/report", pageTitle: "Camp report", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("oz-rep-camp").addEventListener("change", (e) => {
            orgzCampId = e.target.value;
            global.HBRouter.render();
          });
          document.getElementById("oz-rep-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const res = global.HBStore.submitCampReport({
              campId: activeCamp.id,
              notes: document.getElementById("oz-rep-notes").value
            });
            if (!res.ok) return showToast(res.error, true);
            showToast("Camp completion report submitted.");
            global.HBRouter.render();
          });
        }
      };
    }

    // Default /organizer Overview
    const totalRegisteredAcrossCamps = assignedCamps.reduce((sum, c) => {
      const regCnt = state.campRegistrations.filter((r) => r.campId === c.id && r.status !== "Cancelled").length;
      return sum + Math.max(regCnt, c.registeredCount || 0);
    }, 0);
    const content = `
      <div style="margin-bottom:1.5rem;">
        <h2 style="font-size:1.5rem;font-weight:800;margin:0 0 0.25rem;">Good afternoon, ${esc(user.name.split(" ")[0])}</h2>
        <p style="font-size:0.9rem;color:var(--muted-foreground);margin:0;">Manage your assigned community health camps and participant check-ins.</p>
      </div>

      <div class="hb-grid-3" style="margin-bottom:1.5rem;">
        <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Upcoming camps</div><div style="font-size:1.85rem;font-weight:800;margin-top:0.35rem;">${assignedCamps.filter((c) => c.status === "Published").length}</div></div>
        <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Registered participants</div><div style="font-size:1.85rem;font-weight:800;margin-top:0.35rem;">${totalRegisteredAcrossCamps}</div></div>
        <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Reports submitted</div><div style="font-size:1.85rem;font-weight:800;margin-top:0.35rem;">${assignedCamps.filter((c) => c.completionReport).length}</div></div>
      </div>

      <div class="hb-card" style="padding:1.5rem;max-width:680px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
          <span class="hb-pill hb-pill-primary">Next camp</span>
          <span style="font-size:0.84rem;color:var(--muted-foreground);">${esc(activeCamp.date)}</span>
        </div>
        <h3 style="font-size:1.2rem;font-weight:800;margin:0 0 0.35rem;">${esc(activeCamp.title)}</h3>
        <div style="font-size:0.875rem;color:var(--muted-foreground);margin-bottom:1rem;">${esc(activeCamp.venue)}</div>
        <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:0.4rem;">
          <span>Check-in progress</span>
          <strong>${attendedCount} / ${activeRegs.length} checked in</strong>
        </div>
        <div class="hb-progress-track" style="margin-bottom:1.25rem;">
          <div class="hb-progress-fill" style="width:${attPct}%;"></div>
        </div>
        <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
          <a href="#/organizer/attendance" class="hb-btn hb-btn-primary">Open attendance</a>
          <a href="#/organizer/participants" class="hb-btn hb-btn-outline">Participant list</a>
        </div>
      </div>
    `;
    return {
      html: renderWorkspaceShell({ role: "organizer", activeRoute: "/organizer", pageTitle: "Overview", contentHtml: content }),
      bind: bindWorkspaceShellEvents
    };
  }

  // ==================== ADMINISTRATOR WORKSPACE ====================
  let adminUserTab = "Doctors";
  let adminRevFilter = "All pending";
  let adminCampTab = "Pending";
  let adminApptLimit = 12;

  function renderAdminPage(subRoute) {
    const user = global.HBStore.getCurrentUser();
    const state = global.HBStore.getState();

    const pendingDoctors = state.doctors.filter((d) => d.verificationStatus === "Pending");
    const pendingOrgs = state.organizations.filter((o) => o.verificationStatus === "Pending");
    const pendingCamps = state.camps.filter((c) => c.status === "Pending Approval");
    const totalPending = pendingDoctors.length + pendingOrgs.length + pendingCamps.length;
    const verifiedDoctors = state.doctors.filter((d) => d.verificationStatus === "Verified");
    const liveCamps = state.camps.filter((c) => c.status === "Published");

    if (subRoute === "/admin/users") {
      const content = `
        <div class="hb-tabs" style="margin-bottom:1.25rem;">
          ${["Doctors", "Organizations", "Organizers"]
            .map((t) => `<button type="button" class="hb-tab adm-user-tab ${adminUserTab === t ? "active" : ""}" data-tab="${t}">${t}</button>`)
            .join("")}
        </div>
        <div class="hb-card hb-table-wrap">
          ${
            adminUserTab === "Doctors"
              ? `
            <table class="hb-table">
              <thead><tr><th>Doctor</th><th>Specialization</th><th>Hospital</th><th>BMDC</th><th>Status</th></tr></thead>
              <tbody>
                ${state.doctors
                  .map(
                    (d) => `
                  <tr>
                    <td><strong>${esc(d.name)}</strong></td>
                    <td>${esc(d.specialization)}</td>
                    <td>${esc(d.hospital)}</td>
                    <td>${esc(d.bmdc)}</td>
                    <td>${statusPill(d.verificationStatus)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          `
              : adminUserTab === "Organizations"
              ? `
            <table class="hb-table">
              <thead><tr><th>Organization</th><th>Type</th><th>Location</th><th>Licence</th><th>Status</th></tr></thead>
              <tbody>
                ${state.organizations
                  .map(
                    (o) => `
                  <tr>
                    <td><strong>${esc(o.name)}</strong></td>
                    <td>${esc(o.type)}</td>
                    <td>${esc(o.location)}</td>
                    <td>${esc(o.license)}</td>
                    <td>${statusPill(o.verificationStatus)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          `
              : `
            <table class="hb-table">
              <thead><tr><th>Organizer</th><th>Email</th><th>Phone</th><th>Assigned camps</th></tr></thead>
              <tbody>
                ${state.organizers
                  .map(
                    (oz) => `
                  <tr>
                    <td><strong>${esc(oz.name)}</strong></td>
                    <td>${esc(oz.email)}</td>
                    <td>${esc(oz.phone)}</td>
                    <td>${oz.assignedCount}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          `
          }
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "admin", activeRoute: "/admin/users", pageTitle: "Users & organizations", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".adm-user-tab").forEach((b) => {
            b.addEventListener("click", () => {
              adminUserTab = b.dataset.tab;
              global.HBRouter.render();
            });
          });
        }
      };
    }

    if (subRoute === "/admin/verifications") {
      const queueItems = [
        ...pendingDoctors.map((d) => ({ kind: "Doctor", id: d.id, title: d.name, subtitle: `${d.specialization} · ${d.hospital}`, submittedAt: d.submittedAt || "Recent", status: d.verificationStatus, raw: d })),
        ...pendingOrgs.map((o) => ({ kind: "Organization", id: o.id, title: o.name, subtitle: `${o.type} · ${o.location}`, submittedAt: o.submittedAt || "Recent", status: o.verificationStatus, raw: o })),
        ...pendingCamps.map((c) => ({ kind: "Camp", id: c.id, title: c.title, subtitle: `${c.organizerName} · ${c.date}`, submittedAt: c.submittedAt || "Recent", status: c.status, raw: c }))
      ];
      const resolvedItems = [
        ...state.doctors.filter((d) => d.verificationStatus === "Rejected").map((d) => ({ kind: "Doctor", id: d.id, title: d.name, subtitle: d.hospital, submittedAt: d.submittedAt || "Reviewed", status: d.verificationStatus, raw: d })),
        ...state.organizations.filter((o) => o.verificationStatus === "Rejected").map((o) => ({ kind: "Organization", id: o.id, title: o.name, subtitle: `${o.type} · ${o.location}`, submittedAt: o.submittedAt || "Reviewed", status: o.verificationStatus, raw: o })),
        ...state.camps.filter((c) => c.status === "Rejected").map((c) => ({ kind: "Camp", id: c.id, title: c.title, subtitle: c.organizerName, submittedAt: c.submittedAt || "Reviewed", status: c.status, raw: c }))
      ];

      let shown = queueItems;
      if (adminRevFilter === "Doctors") shown = queueItems.filter((i) => i.kind === "Doctor");
      else if (adminRevFilter === "Organizations") shown = queueItems.filter((i) => i.kind === "Organization");
      else if (adminRevFilter === "Camps") shown = queueItems.filter((i) => i.kind === "Camp");
      else if (adminRevFilter === "Resolved") shown = resolvedItems;

      const content = `
        <div class="hb-grid-3" style="margin-bottom:1.25rem;">
          <div class="hb-card" style="padding:1.15rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Doctor profiles</div><div style="font-size:1.75rem;font-weight:800;">${pendingDoctors.length}</div></div>
          <div class="hb-card" style="padding:1.15rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Organizations</div><div style="font-size:1.75rem;font-weight:800;">${pendingOrgs.length}</div></div>
          <div class="hb-card" style="padding:1.15rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Health camps</div><div style="font-size:1.75rem;font-weight:800;">${pendingCamps.length}</div></div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
          <div>
            <span style="font-weight:800;font-size:1.05rem;">Pending review queue</span>
            <span class="hb-pill hb-pill-warning" style="margin-left:0.5rem;">Needs attention &middot; ${totalPending}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
            ${["All pending", "Doctors", "Organizations", "Camps", "Resolved"]
              .map((f) => `<button type="button" class="hb-filter-chip adm-rev-chip ${adminRevFilter === f ? "active" : ""}" data-filter="${f}">${f}</button>`)
              .join("")}
          </div>
        </div>

        <div class="hb-card hb-table-wrap">
          <table class="hb-table">
            <thead><tr><th>Submission</th><th>Type</th><th>Submitted</th><th>Status</th><th style="text-align:right;">Actions</th></tr></thead>
            <tbody>
              ${
                shown.length === 0
                  ? `<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--muted-foreground);">No submissions in this filter.</td></tr>`
                  : shown
                      .map(
                        (item) => `
                  <tr>
                    <td>
                      <div style="font-weight:700;">${esc(item.title)}</div>
                      <div style="font-size:0.78rem;color:var(--muted-foreground);">${esc(item.subtitle)}</div>
                    </td>
                    <td><span class="hb-pill hb-pill-muted">${esc(item.kind)}</span></td>
                    <td>${esc(item.submittedAt)}</td>
                    <td>${statusPill(item.status)}</td>
                    <td style="text-align:right;">
                      ${
                        adminRevFilter === "Resolved"
                          ? `<span style="font-size:0.78rem;color:var(--muted-foreground);">Reviewed</span>`
                          : `<div style="display:inline-flex;gap:0.4rem;">
                              <button type="button" class="hb-btn hb-btn-primary hb-btn-sm adm-review-btn" data-kind="${item.kind}" data-id="${esc(item.id)}">Review</button>
                              <button type="button" class="hb-btn hb-btn-outline hb-btn-sm adm-quick-rej" data-kind="${item.kind}" data-id="${esc(item.id)}">Reject</button>
                            </div>`
                      }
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
        html: renderWorkspaceShell({ role: "admin", activeRoute: "/admin/verifications", pageTitle: "Verifications", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".adm-rev-chip").forEach((c) => {
            c.addEventListener("click", () => {
              adminRevFilter = c.dataset.filter;
              global.HBRouter.render();
            });
          });
          bindAdminReviewActions();
        }
      };
    }

    if (subRoute === "/admin/camps") {
      const content = `
        <div class="hb-tabs" style="margin-bottom:1.25rem;">
          <button type="button" class="hb-tab adm-camp-tab ${adminCampTab === "Pending" ? "active" : ""}" data-tab="Pending">Pending (${pendingCamps.length})</button>
          <button type="button" class="hb-tab adm-camp-tab ${adminCampTab === "Published" ? "active" : ""}" data-tab="Published">Published upcoming (${liveCamps.length})</button>
        </div>
        <div class="hb-card hb-table-wrap">
          <table class="hb-table">
            <thead><tr><th>Camp</th><th>Organization</th><th>Date &amp; Venue</th><th>Capacity</th><th>Status</th><th style="text-align:right;">Action</th></tr></thead>
            <tbody>
              ${(() => {
                const campRows = adminCampTab === "Pending" ? pendingCamps : liveCamps;
                if (campRows.length === 0) {
                  return `<tr><td colspan="6" style="text-align:center;color:var(--muted-foreground);padding:2rem;">No camps in this tab.</td></tr>`;
                }
                return campRows
                  .map(
                    (c) => `
                <tr>
                  <td><strong>${esc(c.title)}</strong></td>
                  <td>${esc(c.organizerName)}</td>
                  <td>${esc(c.date)} &middot; ${esc(c.location)}</td>
                  <td>${c.registeredCount} / ${c.capacity}</td>
                  <td>${statusPill(c.status)}</td>
                  <td style="text-align:right;">
                    ${
                      c.status === "Pending Approval"
                        ? `<button type="button" class="hb-btn hb-btn-primary hb-btn-sm adm-review-btn" data-kind="Camp" data-id="${esc(c.id)}">Review</button>`
                        : `<a href="#/camps/${esc(c.id)}" class="hb-btn hb-btn-outline hb-btn-sm">View</a>`
                    }
                  </td>
                </tr>
              `
                  )
                  .join("");
              })()}
            </tbody>
          </table>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "admin", activeRoute: "/admin/camps", pageTitle: "Camp approvals", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".adm-camp-tab").forEach((b) => {
            b.addEventListener("click", () => {
              adminCampTab = b.dataset.tab;
              global.HBRouter.render();
            });
          });
          bindAdminReviewActions();
        }
      };
    }

    if (subRoute === "/admin/appointments") {
      const visible = state.appointments.slice(0, adminApptLimit);
      const content = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:0.75rem;">
          <div style="font-size:0.875rem;color:var(--muted-foreground);">Showing ${visible.length} of ${state.appointments.length} appointments</div>
          <button type="button" id="adm-export-appts" class="hb-btn hb-btn-outline hb-btn-sm">Export CSV</button>
        </div>
        <div class="hb-card hb-table-wrap">
          <table class="hb-table">
            <thead><tr><th>Ref</th><th>Patient</th><th>Doctor</th><th>Hospital</th><th>Date &amp; Time</th><th>Status</th></tr></thead>
            <tbody>
              ${visible
                .map(
                  (a) => `
                <tr>
                  <td><strong>${esc(a.id)}</strong></td>
                  <td>${esc(a.patientName)}</td>
                  <td>${esc(a.doctorName)}</td>
                  <td>${esc(a.hospital)}</td>
                  <td>${esc(a.date)} &middot; ${esc(a.time)}</td>
                  <td>${statusPill(a.status)}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
        ${
          state.appointments.length > visible.length
            ? `<div style="text-align:center;margin-top:1rem;"><button type="button" id="adm-more-appts" class="hb-btn hb-btn-outline hb-btn-sm">Show more</button></div>`
            : ""
        }
      `;
      return {
        html: renderWorkspaceShell({ role: "admin", activeRoute: "/admin/appointments", pageTitle: "Appointments", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.getElementById("adm-export-appts").addEventListener("click", () => {
            downloadCsv(
              "all-appointments.csv",
              ["Ref", "Patient", "Doctor", "Hospital", "Date", "Time", "Status"],
              state.appointments.map((a) => [a.id, a.patientName, a.doctorName, a.hospital, a.date, a.time, a.status])
            );
          });
          const more = document.getElementById("adm-more-appts");
          if (more) {
            more.addEventListener("click", () => {
              adminApptLimit += 12;
              global.HBRouter.render();
            });
          }
        }
      };
    }

    if (subRoute === "/admin/reports") {
      const totalCampParts = state.camps.reduce((s, c) => s + (c.registeredCount || 0), 0);
      const completedVisits = state.appointments.filter((a) => a.status === "Completed").length;
      const content = `
        <div class="hb-grid-4" style="margin-bottom:1.5rem;">
          <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Verified doctors</div><div style="font-size:1.75rem;font-weight:800;">${verifiedDoctors.length}</div></div>
          <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Pending reviews</div><div style="font-size:1.75rem;font-weight:800;">${totalPending}</div></div>
          <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Camp participants</div><div style="font-size:1.75rem;font-weight:800;">${totalCampParts}</div></div>
          <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);">Completed visits</div><div style="font-size:1.75rem;font-weight:800;">${completedVisits}</div></div>
        </div>

        <div class="hb-grid-2">
          <div class="hb-card" style="padding:1.35rem;">
            <h3 style="font-size:1rem;font-weight:800;margin:0 0 1rem;">Platform settings</h3>
            <div style="display:flex;flex-direction:column;gap:0.85rem;">
              ${[
                ["allowNewRegistrations", "Allow new user registrations"],
                ["requireDoctorVerification", "Require admin verification for doctors"],
                ["requireCampApproval", "Require admin approval before camp publishing"],
                ["enablePatientFeedback", "Enable post-visit patient feedback"]
              ]
                .map(
                  ([key, label]) => `
                <label style="display:flex;align-items:center;justify-content:space-between;gap:1rem;font-size:0.875rem;cursor:pointer;">
                  <span>${label}</span>
                  <span class="hb-switch">
                    <input type="checkbox" class="adm-setting-toggle" data-key="${key}" ${state.settings[key] ? "checked" : ""} />
                    <span class="hb-switch-slider"></span>
                  </span>
                </label>
              `
                )
                .join("")}
            </div>
            <div style="margin-top:1.25rem;padding-top:1rem;border-top:1px solid var(--border);">
              <button type="button" id="adm-reset-data" class="hb-btn hb-btn-danger-soft hb-btn-sm">Reset all demo data</button>
            </div>
          </div>

          <div class="hb-card" style="padding:1.35rem;">
            <h3 style="font-size:1rem;font-weight:800;margin:0 0 1rem;">Activity log</h3>
            <div style="display:flex;flex-direction:column;gap:0.65rem;max-height:300px;overflow-y:auto;">
              ${state.activityLogs
                .slice(0, 10)
                .map(
                  (l) => `
                <div style="padding:0.65rem 0.8rem;background:var(--background);border-radius:0.625rem;font-size:0.8125rem;">
                  <div style="font-weight:700;">${esc(l.action)}</div>
                  <div style="font-size:0.75rem;color:var(--muted-foreground);margin-top:0.15rem;">${esc(l.actor)} &middot; ${esc(l.timestamp)}</div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
      return {
        html: renderWorkspaceShell({ role: "admin", activeRoute: "/admin/reports", pageTitle: "Reports & settings", contentHtml: content }),
        bind: () => {
          bindWorkspaceShellEvents();
          document.querySelectorAll(".adm-setting-toggle").forEach((cb) => {
            cb.addEventListener("change", () => {
              state.settings[cb.dataset.key] = cb.checked;
              global.HBStore.save();
              showToast("Platform setting updated.");
            });
          });
          document.getElementById("adm-reset-data").addEventListener("click", () => {
            global.HBStore.resetAllData();
            showToast("Platform data restored to initial defaults.");
            global.HBRouter.navigate("/login");
          });
        }
      };
    }

    // Default /admin Overview
    const content = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h2 style="font-size:1.5rem;font-weight:800;margin:0 0 0.25rem;">Good afternoon, ${esc(user.name.split(" ")[0])}</h2>
          <p style="font-size:0.9rem;color:var(--muted-foreground);margin:0;">Monitor verifications, camp approvals, and platform activity.</p>
        </div>
        <a href="#/admin/verifications" class="hb-btn hb-btn-primary">Open review center (${totalPending})</a>
      </div>

      <div class="hb-grid-4" style="margin-bottom:1.5rem;">
        <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Pending reviews</div><div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${totalPending}</div><div style="font-size:0.78rem;color:var(--warning);font-weight:600;">Needs attention</div></div>
        <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Verified doctors</div><div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${verifiedDoctors.length}</div><div style="font-size:0.78rem;color:var(--muted-foreground);">${state.doctors.length} registered</div></div>
        <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Live camps</div><div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${liveCamps.length}</div><div style="font-size:0.78rem;color:var(--primary);font-weight:600;">Published</div></div>
        <div class="hb-card" style="padding:1.25rem;"><div style="font-size:0.8rem;color:var(--muted-foreground);font-weight:600;">Appointments</div><div style="font-size:1.75rem;font-weight:800;margin:0.35rem 0;">${state.appointments.length}</div><div style="font-size:0.78rem;color:var(--muted-foreground);">All time</div></div>
      </div>

      <div class="hb-card" style="padding:1.35rem;">
        <h3 style="font-size:1rem;font-weight:800;margin:0 0 1rem;">Recent activity</h3>
        <div style="display:flex;flex-direction:column;gap:0.6rem;">
          ${state.activityLogs
            .slice(0, 6)
            .map(
              (l) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:0.7rem 0.9rem;background:var(--background);border-radius:0.65rem;font-size:0.84rem;flex-wrap:wrap;">
              <span><strong>${esc(l.actor)}</strong> &mdash; ${esc(l.action)}</span>
              <span style="font-size:0.75rem;color:var(--muted-foreground);">${esc(l.timestamp)}</span>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;
    return {
      html: renderWorkspaceShell({ role: "admin", activeRoute: "/admin", pageTitle: "Overview", contentHtml: content }),
      bind: bindWorkspaceShellEvents
    };
  }

  function bindAdminReviewActions() {
    const state = global.HBStore.getState();
    const user = global.HBStore.getCurrentUser();

    const applyDecision = (kind, id, decision, note) => {
      if (kind === "Doctor") {
        const doc = state.doctors.find((d) => d.id === id);
        if (doc) {
          doc.verificationStatus = decision === "Approve" ? "Verified" : "Rejected";
          doc.hiddenFromPublicDirectory = false;
          global.HBStore.addLog(user.name, `${decision === "Approve" ? "Verified" : "Rejected"} doctor ${doc.name}${note ? ` (${note})` : ""}`, "verification");
        }
      } else if (kind === "Organization") {
        const org = state.organizations.find((o) => o.id === id);
        if (org) {
          org.verificationStatus = decision === "Approve" ? "Verified" : "Rejected";
          global.HBStore.addLog(user.name, `${decision === "Approve" ? "Verified" : "Rejected"} organization ${org.name}${note ? ` (${note})` : ""}`, "verification");
        }
      } else if (kind === "Camp") {
        const camp = state.camps.find((c) => c.id === id);
        if (camp) {
          camp.status = decision === "Approve" ? "Published" : "Rejected";
          global.HBStore.addLog(user.name, `${decision === "Approve" ? "Approved & published" : "Rejected"} camp ${camp.title}${note ? ` (${note})` : ""}`, "camp");
        }
      }
      global.HBStore.save();
      showToast(`${kind} ${decision === "Approve" ? "approved" : "rejected"}.`);
      global.HBRouter.render();
    };

    document.querySelectorAll(".adm-review-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const kind = b.dataset.kind;
        const id = b.dataset.id;
        let detailsHtml = "";
        if (kind === "Doctor") {
          const d = state.doctors.find((x) => x.id === id);
          if (!d) return;
          detailsHtml = `
            <h3 style="font-size:1.15rem;font-weight:800;margin:0 0 0.75rem;">Review doctor verification</h3>
            <div style="display:grid;gap:0.5rem;font-size:0.875rem;padding:0.85rem;background:var(--background);border-radius:0.75rem;margin-bottom:1rem;">
              <div><strong>Name:</strong> ${esc(d.name)}</div>
              <div><strong>Specialization:</strong> ${esc(d.specialization)}</div>
              <div><strong>BMDC registration:</strong> ${esc(d.bmdc)}</div>
              <div><strong>Hospital:</strong> ${esc(d.hospital)}</div>
              <div><strong>Documents:</strong> ${esc((d.documents || []).join(", "))}</div>
            </div>
          `;
        } else if (kind === "Organization") {
          const o = state.organizations.find((x) => x.id === id);
          if (!o) return;
          detailsHtml = `
            <h3 style="font-size:1.15rem;font-weight:800;margin:0 0 0.75rem;">Review organization verification</h3>
            <div style="display:grid;gap:0.5rem;font-size:0.875rem;padding:0.85rem;background:var(--background);border-radius:0.75rem;margin-bottom:1rem;">
              <div><strong>Name:</strong> ${esc(o.name)} (${esc(o.type)})</div>
              <div><strong>Location:</strong> ${esc(o.location)}</div>
              <div><strong>Licence:</strong> ${esc(o.license)}</div>
              <div><strong>Documents:</strong> ${esc((o.documents || []).join(", "))}</div>
            </div>
          `;
        } else {
          const c = state.camps.find((x) => x.id === id);
          if (!c) return;
          detailsHtml = `
            <h3 style="font-size:1.15rem;font-weight:800;margin:0 0 0.75rem;">Review health camp submission</h3>
            <div style="display:grid;gap:0.5rem;font-size:0.875rem;padding:0.85rem;background:var(--background);border-radius:0.75rem;margin-bottom:1rem;">
              <div><strong>Camp:</strong> ${esc(c.title)}</div>
              <div><strong>Organization:</strong> ${esc(c.organizerName)}</div>
              <div><strong>Date &amp; time:</strong> ${esc(c.date)} &middot; ${esc(c.time)}</div>
              <div><strong>Venue:</strong> ${esc(c.venue)}</div>
              <div><strong>Capacity:</strong> ${c.capacity}</div>
            </div>
          `;
        }

        openModal(`
          ${detailsHtml}
          <div style="margin-bottom:1rem;">
            <label class="hb-label">Reviewer note (optional for approval, required for rejection)</label>
            <textarea id="adm-rev-note" class="hb-textarea" rows="2" placeholder="Add review comments..."></textarea>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
            <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Cancel</button>
            <button type="button" id="adm-do-reject" class="hb-btn hb-btn-danger-soft">Reject</button>
            <button type="button" id="adm-do-approve" class="hb-btn hb-btn-primary">Approve</button>
          </div>
        `);
        document.getElementById("adm-do-approve").addEventListener("click", () => {
          const note = document.getElementById("adm-rev-note").value.trim();
          closeModal();
          applyDecision(kind, id, "Approve", note);
        });
        document.getElementById("adm-do-reject").addEventListener("click", () => {
          const note = document.getElementById("adm-rev-note").value.trim();
          if (!note) return showToast("Please enter a rejection note.", true);
          closeModal();
          applyDecision(kind, id, "Reject", note);
        });
      });
    });

    document.querySelectorAll(".adm-quick-rej").forEach((b) => {
      b.addEventListener("click", () => {
        openModal(`
          <h3 style="font-size:1.1rem;font-weight:800;margin:0 0 0.5rem;">Reject ${esc(b.dataset.kind)}?</h3>
          <form id="adm-qrej-form" style="display:grid;gap:0.85rem;">
            <textarea id="adm-qrej-note" class="hb-textarea" rows="2" placeholder="Reason for rejection" required></textarea>
            <div style="display:flex;justify-content:flex-end;gap:0.6rem;">
              <button type="button" class="hb-btn hb-btn-outline" onclick="HBUI.closeModal()">Cancel</button>
              <button type="submit" class="hb-btn hb-btn-danger-soft">Confirm rejection</button>
            </div>
          </form>
        `);
        document.getElementById("adm-qrej-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const note = document.getElementById("adm-qrej-note").value.trim();
          closeModal();
          applyDecision(b.dataset.kind, b.dataset.id, "Reject", note);
        });
      });
    });
  }

  global.HBWorkspacesB = {
    renderOrganizationPage,
    renderOrganizerPage,
    renderAdminPage
  };
})(window);
