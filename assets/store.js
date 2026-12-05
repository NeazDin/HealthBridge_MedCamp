// HealthBridge Persistent Store & Business Rules
(function (global) {
  const STORAGE_KEY = "healthbridge_app_state_v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  const SEED_USERNAME_MAP = {
    u_patient: "patient",
    u_doctor: "doctor",
    u_org: "organization",
    u_organizer: "organizer",
    u_admin: "admin"
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.doctors || !parsed.camps || !parsed.users) {
        return createInitialState();
      }
      // Sync seeded account usernames so older saved sessions accept role usernames
      parsed.users.forEach((u) => {
        if (SEED_USERNAME_MAP[u.id]) {
          u.email = SEED_USERNAME_MAP[u.id];
        }
      });
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  function createInitialState() {
    const seed = clone(global.HB_SEED_DATA);
    seed.currentUserId = null;
    return seed;
  }

  let state = loadState();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in restricted modes
    }
  }

  function getState() {
    return state;
  }

  function resetAllData() {
    state = createInitialState();
    save();
    return state;
  }

  function getCurrentUser() {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) || null;
  }

  function loginWithEmail(email, roleHint, password) {
    const clean = (email || "").trim().toLowerCase();
    if (!clean) {
      return { ok: false, error: "Please enter your username." };
    }
    const user = state.users.find((u) => u.email.toLowerCase() === clean);
    if (!user) {
      return { ok: false, error: "No account found for that username." };
    }
    if (password !== undefined && user.password && password !== user.password) {
      return { ok: false, error: "Incorrect password. Please try again." };
    }
    if (roleHint && user.role !== roleHint) {
      return {
        ok: false,
        error: `This username is registered as a ${roleLabel(user.role)}. Please choose matching account type.`
      };
    }
    state.currentUserId = user.id;
    save();
    return { ok: true, user };
  }

  function registerAccount({ name, email, password, role }) {
    if (state.settings && state.settings.allowNewRegistrations === false) {
      return { ok: false, error: "New user registrations are currently disabled by the administrator." };
    }
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!name || !cleanEmail || !password) {
      return { ok: false, error: "Please fill in your name, username, and password." };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "An account with this username already exists." };
    }
    const id = "u_" + Date.now();
    const newUser = {
      id,
      name: name.trim(),
      email: cleanEmail,
      password,
      role: role || "patient",
      phone: "01700000000",
      location: "Dhaka, Bangladesh",
      bloodGroup: "O+",
      status: "Active"
    };
    if (newUser.role === "doctor") {
      const docId = "d_new_" + Date.now();
      const initials = newUser.name
        .replace(/^Dr\.\s*/i, "")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      state.doctors.push({
        id: docId,
        name: newUser.name.startsWith("Dr.") ? newUser.name : `Dr. ${newUser.name}`,
        initials: initials || "DR",
        specialization: "Medicine",
        title: "Medicine Specialist",
        qualifications: "MBBS",
        experienceYears: 3,
        fee: 800,
        rating: 4.5,
        organizationId: "org1",
        hospital: "City Care Hospital",
        department: "Medicine",
        area: "Mirpur",
        address: "Mirpur-10, Dhaka",
        bmdc: "A-Pending",
        phone: newUser.phone,
        email: cleanEmail,
        about: "New doctor profile awaiting verification.",
        verificationStatus: state.settings && state.settings.requireDoctorVerification === false ? "Verified" : "Pending",
        submittedAt: formatTodayLabel(),
        documents: ["MBBS certificate", "BMDC licence"],
        weeklyDays: ["Sun", "Mon", "Wed", "Thu"],
        slotDuration: 30,
        dailyLimit: 10
      });
      newUser.doctorId = docId;
    } else if (newUser.role === "organization") {
      const orgId = "org_new_" + Date.now();
      state.organizations.push({
        id: orgId,
        name: newUser.name,
        type: "Hospital",
        email: cleanEmail,
        phone: newUser.phone,
        location: "Dhaka",
        license: "Pending Verification",
        verificationStatus: "Pending",
        submittedAt: formatTodayLabel(),
        documents: ["Registration certificate"],
        departments: []
      });
      newUser.organizationId = orgId;
    } else if (newUser.role === "organizer") {
      const orgzId = "orgz_new_" + Date.now();
      state.organizers.push({
        id: orgzId,
        name: newUser.name,
        email: cleanEmail,
        phone: newUser.phone,
        organizationId: "org6",
        assignedCount: 0
      });
      newUser.organizerId = orgzId;
    }
    state.users.push(newUser);
    state.currentUserId = id;
    addLog(newUser.name, `Created ${roleLabel(newUser.role)} account`, "account");
    save();
    return { ok: true, user: newUser };
  }

  function logout() {
    state.currentUserId = null;
    save();
  }

  function roleLabel(role) {
    const map = {
      patient: "Patient",
      doctor: "Doctor",
      organization: "Organization",
      organizer: "Camp organizer",
      admin: "Administrator"
    };
    return map[role] || "User";
  }

  function roleHomeRoute(role) {
    const map = {
      patient: "/patient",
      doctor: "/doctor",
      organization: "/organization",
      organizer: "/organizer",
      admin: "/admin"
    };
    return map[role] || "/";
  }

  function formatTodayLabel() {
    return "15 Nov 2026";
  }

  function addNotification(userId, message) {
    state.notifications.unshift({
      id: "n_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      userId,
      message,
      createdAt: "Just now",
      read: false
    });
  }

  function markNotificationsRead(userId) {
    state.notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    save();
  }

  function addLog(actor, action, type) {
    state.activityLogs.unshift({
      id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      actor,
      action,
      timestamp: "Just now",
      type: type || "system"
    });
  }

  // ===== Business Rules: Doctor Slots & Booking (UC-01, FR-06, BR-02, BR-03, BR-04) =====
  const SLOT_TEMPLATE = [
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "12:00 PM",
    "12:30 PM",
    "4:00 PM",
    "4:30 PM",
    "5:00 PM"
  ];

  const BOOKING_DATES = [
    { day: "SUN", num: "15", isoDate: "2026-11-15", label: "15 Nov 2026", weekday: "Sun" },
    { day: "MON", num: "16", isoDate: "2026-11-16", label: "16 Nov 2026", weekday: "Mon" },
    { day: "TUE", num: "17", isoDate: "2026-11-17", label: "17 Nov 2026", weekday: "Tue" },
    { day: "WED", num: "18", isoDate: "2026-11-18", label: "18 Nov 2026", weekday: "Wed" },
    { day: "THU", num: "19", isoDate: "2026-11-19", label: "19 Nov 2026", weekday: "Thu" },
    { day: "FRI", num: "20", isoDate: "2026-11-20", label: "20 Nov 2026", weekday: "Fri" },
    { day: "SAT", num: "21", isoDate: "2026-11-21", label: "21 Nov 2026", weekday: "Sat" }
  ];

  function isSlotBooked(doctorId, isoDate, time) {
    return state.appointments.some(
      (a) =>
        a.doctorId === doctorId &&
        a.isoDate === isoDate &&
        a.time === time &&
        (a.status === "Pending" || a.status === "Confirmed")
    );
  }

  function isDateBlocked(doctor, isoDate) {
    if (!doctor || !doctor.blockedDates) return false;
    return doctor.blockedDates.some((b) => b.date === isoDate);
  }

  function parseTimeMinutes(hhmm) {
    if (!hhmm || !hhmm.includes(":")) return null;
    const [h, m] = hhmm.split(":").map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
  }

  function formatMinutes12h(totalMins) {
    const h24 = Math.floor(totalMins / 60) % 24;
    const m = totalMins % 60;
    const period = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${period}`;
  }

  function getDateSlotsForDoctor(doctor, isoDate, weekday) {
    if (!doctor) return [];
    if (isDateBlocked(doctor, isoDate)) {
      return [];
    }

    const schedRow = doctor.weeklySchedule && doctor.weeklySchedule[weekday];
    const activeDays = doctor.weeklyDays || ["Sun", "Mon", "Wed", "Thu"];
    const isEnabled = schedRow ? !!schedRow.enabled : activeDays.includes(weekday);
    if (!isEnabled) {
      return [];
    }

    let times = [];
    if (schedRow && schedRow.start && schedRow.end) {
      const startM = parseTimeMinutes(schedRow.start);
      const endM = parseTimeMinutes(schedRow.end);
      const dur = Math.max(15, Number(doctor.slotDuration) || 30);
      if (startM !== null && endM !== null && endM > startM) {
        for (let t = startM; t + dur <= endM; t += dur) {
          times.push(formatMinutes12h(t));
        }
      }
    }
    if (times.length === 0) {
      times = SLOT_TEMPLATE.slice(0, 6);
    }
    const limit = Number(doctor.dailyLimit) || 12;
    times = times.slice(0, limit);

    return times.map((time) => ({
      time,
      booked: isSlotBooked(doctor.id, isoDate, time)
    }));
  }

  function bookAppointment({ doctorId, isoDate, dateLabel, time, reason }) {
    const user = getCurrentUser();
    if (!user || user.role !== "patient") {
      return { ok: false, error: "Please sign in as a patient to book an appointment." };
    }
    const doctor = state.doctors.find((d) => d.id === doctorId);
    if (!doctor || doctor.verificationStatus !== "Verified") {
      return { ok: false, error: "Only verified doctors can accept appointment bookings." };
    }
    if (isDateBlocked(doctor, isoDate)) {
      return { ok: false, error: "This date is unavailable on the doctor's schedule." };
    }
    const dayCount = state.appointments.filter(
      (a) =>
        a.doctorId === doctorId &&
        a.isoDate === isoDate &&
        (a.status === "Pending" || a.status === "Confirmed")
    ).length;
    if (doctor.dailyLimit && dayCount >= doctor.dailyLimit) {
      return { ok: false, error: "This doctor has reached their daily appointment limit for the selected date." };
    }
    // FR-06 / NFR-PER-04: recheck slot availability at submission time
    if (isSlotBooked(doctorId, isoDate, time)) {
      return { ok: false, error: "This slot has just been booked. Please select another available time." };
    }
    const id = "A" + (state.appointments.length + 1 + Math.floor(Math.random() * 90));
    const appt = {
      id,
      patientId: user.id,
      patientName: user.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      organizationId: doctor.organizationId,
      hospital: doctor.hospital,
      location: doctor.address,
      date: dateLabel,
      isoDate,
      time,
      fee: doctor.fee,
      reason: (reason || "").trim() || "General consultation",
      status: "Pending",
      feedbackSubmitted: false
    };
    state.appointments.unshift(appt);
    const docUser = state.users.find((u) => u.doctorId === doctor.id);
    if (docUser) {
      addNotification(docUser.id, `New appointment request from ${user.name} for ${dateLabel} at ${time}.`);
    }
    addNotification(user.id, `Appointment request (${id}) sent to ${doctor.name} for ${dateLabel} at ${time}.`);
    addLog(user.name, `Booked appointment ${id} with ${doctor.name}`, "appointment");
    save();
    return { ok: true, appointment: appt };
  }

  function updateAppointmentStatus(appointmentId, newStatus, note) {
    const appt = state.appointments.find((a) => a.id === appointmentId);
    if (!appt) return { ok: false, error: "Appointment not found." };
    appt.status = newStatus;
    if (note) appt.decisionNote = note;
    addNotification(
      appt.patientId,
      `Your appointment ${appt.id} with ${appt.doctorName} (${appt.date}) is now ${newStatus}.`
    );
    const actor = getCurrentUser();
    addLog(actor ? actor.name : "System", `Marked appointment ${appt.id} as ${newStatus}`, "appointment");
    save();
    return { ok: true, appointment: appt };
  }

  function submitFeedback({ relatedType, relatedId, rating, comment }) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: "Sign in required." };
    state.feedback.unshift({
      id: "fb_" + Date.now(),
      userId: user.id,
      relatedType,
      relatedId,
      rating: Number(rating) || 5,
      comment: (comment || "").trim(),
      createdAt: formatTodayLabel()
    });
    if (relatedType === "appointment") {
      const appt = state.appointments.find((a) => a.id === relatedId);
      if (appt) appt.feedbackSubmitted = true;
    }
    save();
    return { ok: true };
  }

  // ===== Business Rules: Health Camps & Registrations (UC-03, UC-04, UC-06, FR-16, FR-17) =====
  function getCampRegistrations(campId) {
    return state.campRegistrations.filter((r) => r.campId === campId && r.status !== "Cancelled");
  }

  function getUserCampRegistration(campId, userId) {
    return state.campRegistrations.find(
      (r) => r.campId === campId && r.patientId === userId && r.status !== "Cancelled"
    );
  }

  function registerForCamp({ campId, fullName, phone }) {
    const user = getCurrentUser();
    if (!user || user.role !== "patient") {
      return { ok: false, error: "Please sign in as a patient to register for a health camp." };
    }
    const camp = state.camps.find((c) => c.id === campId);
    if (!camp || camp.status !== "Published") {
      return { ok: false, error: "This camp is not currently open for public registration." };
    }
    const existing = getUserCampRegistration(campId, user.id);
    if (existing) {
      return { ok: false, error: `You are already registered (${existing.registrationCode}).` };
    }
    const currentRegs = getCampRegistrations(campId).length;
    const effectiveCount = Math.max(currentRegs, camp.registeredCount || 0);
    if (effectiveCount >= camp.capacity) {
      return { ok: false, error: "This camp has reached full capacity." };
    }
    const code = `HC-2026-${String(200 + state.campRegistrations.length + 1).padStart(4, "0")}`;
    const reg = {
      id: "reg_" + Date.now(),
      campId,
      patientId: user.id,
      patientName: (fullName || user.name).trim(),
      phone: (phone || user.phone).trim(),
      registrationCode: code,
      registeredAt: new Date().toISOString(),
      status: "Confirmed",
      attendanceStatus: "Confirmed",
      checkedInAt: null,
      isWalkIn: false
    };
    state.campRegistrations.unshift(reg);
    camp.registeredCount = effectiveCount + 1;
    addNotification(user.id, `Registered for ${camp.title}. Registration ID: ${code}.`);
    addLog(user.name, `Registered for camp ${camp.title} (${code})`, "camp");
    save();
    return { ok: true, registration: reg };
  }

  function cancelCampRegistration(regId) {
    const reg = state.campRegistrations.find((r) => r.id === regId);
    if (!reg) return { ok: false, error: "Registration not found." };
    reg.status = "Cancelled";
    reg.attendanceStatus = "Cancelled";
    const camp = state.camps.find((c) => c.id === reg.campId);
    if (camp && camp.registeredCount > 0) camp.registeredCount -= 1;
    save();
    return { ok: true };
  }

  function registerWalkInParticipant({ campId, fullName, phone }) {
    const camp = state.camps.find((c) => c.id === campId);
    if (!camp) return { ok: false, error: "Camp not found." };
    if (!fullName || !phone) return { ok: false, error: "Name and phone number are required." };
    const code = `HC-2026-${String(500 + state.campRegistrations.length + 1).padStart(4, "0")}`;
    const reg = {
      id: "reg_walkin_" + Date.now(),
      campId,
      patientId: "walkin_" + Date.now(),
      patientName: fullName.trim(),
      phone: phone.trim(),
      registrationCode: code,
      registeredAt: new Date().toISOString(),
      status: "Confirmed",
      attendanceStatus: "Attended",
      checkedInAt: new Date().toISOString(),
      isWalkIn: true
    };
    state.campRegistrations.unshift(reg);
    camp.registeredCount = (camp.registeredCount || 0) + 1;
    const actor = getCurrentUser();
    addLog(actor ? actor.name : "Organizer", `Checked in walk-in ${fullName} (${code})`, "attendance");
    save();
    return { ok: true, registration: reg };
  }

  function toggleAttendance(regId) {
    const reg = state.campRegistrations.find((r) => r.id === regId);
    if (!reg) return { ok: false };
    if (reg.attendanceStatus === "Attended") {
      reg.attendanceStatus = "Confirmed";
      reg.checkedInAt = null;
    } else {
      reg.attendanceStatus = "Attended";
      reg.checkedInAt = new Date().toISOString();
    }
    save();
    return { ok: true, registration: reg };
  }

  function submitCampReport({ campId, notes }) {
    const camp = state.camps.find((c) => c.id === campId);
    if (!camp) return { ok: false, error: "Camp not found." };
    if (!notes || !notes.trim()) {
      return { ok: false, error: "Please enter completion notes before submitting." };
    }
    const actor = getCurrentUser();
    camp.status = "Completed";
    camp.completionReport = {
      submittedBy: actor ? actor.name : "Camp Organizer",
      submittedAt: "Just now",
      notes: notes.trim()
    };
    addLog(actor ? actor.name : "Organizer", `Submitted completion report for ${camp.title}`, "report");
    save();
    return { ok: true, camp };
  }

  global.HBStore = {
    BOOKING_DATES,
    getState,
    save,
    resetAllData,
    getCurrentUser,
    loginWithEmail,
    registerAccount,
    logout,
    roleLabel,
    roleHomeRoute,
    addNotification,
    markNotificationsRead,
    addLog,
    getDateSlotsForDoctor,
    bookAppointment,
    updateAppointmentStatus,
    submitFeedback,
    getCampRegistrations,
    getUserCampRegistration,
    registerForCamp,
    cancelCampRegistration,
    registerWalkInParticipant,
    toggleAttendance,
    submitCampReport
  };
})(window);
