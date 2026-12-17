
/* =========================================================
   SCHEDORA - SMART APPOINTMENT BOOKING SYSTEM
   Built using Vanilla TypeScript, HTML and CSS
========================================================= */

type Status = "Confirmed" | "Pending" | "Cancelled";

interface Appointment {
    id: number;
    name: string;
    email: string;
    phone: string;
    service: string;
    specialist: string;
    date: string;
    time: string;
    status: Status;
    notes: string;
}

const STORAGE_KEY = "schedora_appointments";

const services = [
    { name: "General Consultation", icon: "stethoscope", duration: "30 min", price: 500 },
    { name: "Dental Checkup", icon: "smile", duration: "45 min", price: 800 },
    { name: "Eye Examination", icon: "eye", duration: "30 min", price: 600 },
    { name: "Skin Consultation", icon: "heart-pulse", duration: "40 min", price: 700 },
    { name: "Health Checkup", icon: "activity", duration: "60 min", price: 1200 }
];

const specialists = [
    "Dr. Ananya Rao",
    "Dr. Rahul Sharma",
    "Dr. Priya Nair",
    "Dr. Kiran Patel"
];

const initialAppointments: Appointment[] = [
    {
        id: 1001,
        name: "Aarav Kumar",
        email: "aarav@example.com",
        phone: "9876543210",
        service: "General Consultation",
        specialist: "Dr. Ananya Rao",
        date: today(),
        time: "10:00",
        status: "Confirmed",
        notes: ""
    },
    {
        id: 1002,
        name: "Meera Joshi",
        email: "meera@example.com",
        phone: "9876543211",
        service: "Dental Checkup",
        specialist: "Dr. Rahul Sharma",
        date: today(),
        time: "11:30",
        status: "Pending",
        notes: ""
    },
    {
        id: 1003,
        name: "Rohan Desai",
        email: "rohan@example.com",
        phone: "9876543212",
        service: "Eye Examination",
        specialist: "Dr. Priya Nair",
        date: tomorrow(),
        time: "12:00",
        status: "Confirmed",
        notes: ""
    },
    {
        id: 1004,
        name: "Ishita Rao",
        email: "ishita@example.com",
        phone: "9876543213",
        service: "Skin Consultation",
        specialist: "Dr. Kiran Patel",
        date: tomorrow(),
        time: "14:00",
        status: "Pending",
        notes: ""
    }
];

function today(): string {
    return new Date().toISOString().split("T")[0];
}

function tomorrow(): string {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split("T")[0];
}

function formatDate(date: string): string {
    if (!date) return "";
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function escapeHTML(value: string): string {
    return value.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char] || char);
}

let appointments: Appointment[] = loadAppointments();
let currentPage = "Overview";
let searchText = "";
let currentFilter = "All";
let editingId: number | null = null;
let selectedCalendarDate = today();

function loadAppointments(): Appointment[] {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) as Appointment[] : [...initialAppointments];
    } catch {
        return [...initialAppointments];
    }
}

function saveAppointments(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
    throw new Error("Application root element #app was not found.");
}

function icon(name: string): string {
    const icons: Record<string, string> = {
        grid: "▦",
        calendar: "▣",
        clock: "◷",
        users: "♙",
        settings: "⚙",
        plus: "+",
        search: "⌕",
        bell: "♧",
        menu: "☰",
        stethoscope: "✚",
        smile: "☺",
        eye: "◉",
        heart: "♡",
        activity: "⌁",
        arrow: "↗",
        close: "×"
    };

    return icons[name] || "•";
}

function statusBadge(status: Status): string {
    return `<span class="status ${status.toLowerCase()}">${status}</span>`;
}

function render(): void {
    app!.innerHTML = `
    <div class="layout">

        <aside class="sidebar">
            <div class="brand">
                <div class="brand-icon">S</div>
                <div>
                    <h2>Schedora<span>.</span></h2>
                    <small>SMART SCHEDULING</small>
                </div>
            </div>

            <div class="nav-label">WORKSPACE</div>

            <nav class="navigation">
                <button class="nav-item ${currentPage === "Overview" ? "active" : ""}" data-page="Overview">
                    <span>▦</span> Overview
                </button>
                <button class="nav-item ${currentPage === "Appointments" ? "active" : ""}" data-page="Appointments">
                    <span>▣</span> Appointments
                </button>
                <button class="nav-item ${currentPage === "Calendar" ? "active" : ""}" data-page="Calendar">
                    <span>◷</span> Calendar
                </button>
                <button class="nav-item ${currentPage === "Services" ? "active" : ""}" data-page="Services">
                    <span>✚</span> Services
                </button>
            </nav>

            <div class="nav-label second-label">PREFERENCES</div>

            <nav class="navigation">
                <button class="nav-item ${currentPage === "Settings" ? "active" : ""}" data-page="Settings">
                    <span>⚙</span> Settings
                </button>
            </nav>

            <div class="sidebar-bottom">
                <div class="help-card">
                    <div class="help-icon">✦</div>
                    <h4>Need assistance?</h4>
                    <p>Manage your schedule with ease.</p>
                    <button data-page="Settings">Explore settings →</button>
                </div>

                <div class="profile">
                    <div class="avatar">SA</div>
                    <div class="profile-info">
                        <strong>Schedora Admin</strong>
                        <small>Administrator</small>
                    </div>
                    <span>•••</span>
                </div>
            </div>
        </aside>

        <main class="main">

            <header class="topbar">
                <div class="breadcrumb">
                    <span>Workspace</span>
                    <b>/</b>
                    <strong>${currentPage}</strong>
                </div>

                <div class="top-actions">
                    <div class="today-label">◷ ${new Date().toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short"
                    })}</div>
                    <button class="notification">♧</button>
                    <div class="top-avatar">SA</div>
                </div>
            </header>

            <section class="content">
                ${renderPage()}
            </section>

            <footer class="footer">
                © ${new Date().getFullYear()} Schedora. Smart scheduling made simple.
            </footer>

        </main>
    </div>

    <div id="modal-root"></div>
    <div id="toast-root"></div>
    `;

    attachEvents();
}

function renderPage(): string {
    switch (currentPage) {
        case "Appointments":
            return renderAppointments();
        case "Calendar":
            return renderCalendar();
        case "Services":
            return renderServices();
        case "Settings":
            return renderSettings();
        default:
            return renderDashboard();
    }
}

function renderDashboard(): string {
    const total = appointments.filter(a => a.status !== "Cancelled").length;
    const confirmed = appointments.filter(a => a.status === "Confirmed").length;
    const pending = appointments.filter(a => a.status === "Pending").length;
    const cancelled = appointments.filter(a => a.status === "Cancelled").length;

    const todayAppointments = appointments
        .filter(a => a.date === today() && a.status !== "Cancelled")
        .sort((a, b) => a.time.localeCompare(b.time));

    const upcoming = appointments
        .filter(a => a.date >= today() && a.status !== "Cancelled")
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
        .slice(0, 5);

    return `
    <div class="page-heading">
        <div>
            <div class="eyebrow">YOUR WORKSPACE</div>
            <h1>Good day, Admin <span class="wave">✦</span></h1>
            <p>Here's what's happening with your appointments today.</p>
        </div>
        <button class="primary-btn" id="new-booking">＋ New appointment</button>
    </div>

    <div class="welcome-banner">
        <div>
            <span class="banner-tag">SCHEDORA OVERVIEW</span>
            <h2>Make every appointment<br>count.</h2>
            <p>Keep your schedule organized and your day running smoothly.</p>
            <button class="banner-btn" data-page="Appointments">Manage appointments →</button>
        </div>
        <div class="banner-art">
            <div class="art-circle circle-one"></div>
            <div class="art-circle circle-two"></div>
            <div class="art-calendar">
                <div class="art-calendar-top">SCHEDULE</div>
                <div class="art-calendar-number">${new Date().getDate()}</div>
                <div class="art-calendar-day">${new Date().toLocaleDateString("en-IN", { weekday: "long" })}</div>
                <div class="art-calendar-line"></div>
                <div class="art-calendar-line short"></div>
            </div>
            <div class="art-star">✦</div>
        </div>
    </div>

    <div class="section-heading">
        <div>
            <h2>Overview</h2>
            <p>A quick look at your booking activity.</p>
        </div>
    </div>

    <div class="stats-grid">
        <div class="stat-card">
            <div class="stat-top">
                <span>Total appointments</span>
                <div class="stat-icon purple">▣</div>
            </div>
            <h2>${total}</h2>
            <small>Active bookings</small>
        </div>

        <div class="stat-card">
            <div class="stat-top">
                <span>Confirmed</span>
                <div class="stat-icon green">✓</div>
            </div>
            <h2>${confirmed}</h2>
            <small>Successfully confirmed</small>
        </div>

        <div class="stat-card">
            <div class="stat-top">
                <span>Pending</span>
                <div class="stat-icon orange">◷</div>
            </div>
            <h2>${pending}</h2>
            <small>Awaiting confirmation</small>
        </div>

        <div class="stat-card">
            <div class="stat-top">
                <span>Cancelled</span>
                <div class="stat-icon red">×</div>
            </div>
            <h2>${cancelled}</h2>
            <small>Cancelled bookings</small>
        </div>
    </div>

    <div class="dashboard-grid">
        <div class="panel">
            <div class="panel-heading">
                <div>
                    <h3>Today's schedule</h3>
                    <p>${formatDate(today())}</p>
                </div>
                <button class="text-btn" data-page="Calendar">View calendar →</button>
            </div>

            ${todayAppointments.length ? todayAppointments.map(a => `
                <div class="schedule-item">
                    <div class="schedule-time">${a.time}</div>
                    <div class="schedule-dot"></div>
                    <div class="schedule-details">
                        <strong>${escapeHTML(a.name)}</strong>
                        <small>${escapeHTML(a.service)} · ${escapeHTML(a.specialist)}</small>
                    </div>
                    ${statusBadge(a.status)}
                </div>
            `).join("") : `<div class="empty-state">No appointments scheduled for today.</div>`}
        </div>

        <div class="panel">
            <div class="panel-heading">
                <div>
                    <h3>Appointment status</h3>
                    <p>Current booking summary</p>
                </div>
            </div>

            <div class="status-summary">
                <div class="summary-number">${total}</div>
                <span>Total active bookings</span>
            </div>

            ${[
                ["Confirmed", confirmed, "#7059e8"],
                ["Pending", pending, "#f0a34a"],
                ["Cancelled", cancelled, "#e47782"]
            ].map(([label, count, color]) => `
                <div class="progress-item">
                    <div><span>${label}</span><strong>${count}</strong></div>
                    <div class="progress-track">
                        <div style="width:${appointments.length ? Number(count) / appointments.length * 100 : 0}%;background:${color}"></div>
                    </div>
                </div>
            `).join("")}
        </div>
    </div>

    <div class="panel upcoming-panel">
        <div class="panel-heading">
            <div>
                <h3>Upcoming appointments</h3>
                <p>Your next scheduled bookings</p>
            </div>
            <button class="text-btn" data-page="Appointments">View all →</button>
        </div>
        ${renderAppointmentTable(upcoming)}
    </div>
    `;
}

function renderAppointments(): string {
    const filtered = appointments
        .filter(a => {
            const matchesSearch = [
                a.name, a.email, a.service, a.specialist
            ].join(" ").toLowerCase().includes(searchText.toLowerCase());

            const matchesStatus = currentFilter === "All" || a.status === currentFilter;

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    return `
    <div class="page-heading">
        <div>
            <div class="eyebrow">BOOKING MANAGEMENT</div>
            <h1>Appointments</h1>
            <p>Manage, track and organize all your bookings.</p>
        </div>
        <button class="primary-btn" id="new-booking">＋ New appointment</button>
    </div>

    <div class="filter-panel">
        <div class="search-box">
            <span>⌕</span>
            <input id="search-input" type="search" placeholder="Search name, service or specialist..." value="${escapeHTML(searchText)}">
        </div>
        <select id="status-filter" class="filter-select">
            ${["All", "Confirmed", "Pending", "Cancelled"].map(s =>
                `<option ${currentFilter === s ? "selected" : ""}>${s}</option>`
            ).join("")}
        </select>
    </div>

    <div class="panel table-panel">
        <div class="panel-heading">
            <div>
                <h3>All appointments</h3>
                <p>${filtered.length} booking(s) found</p>
            </div>
        </div>
        ${renderAppointmentTable(filtered, true)}
    </div>
    `;
}

function renderAppointmentTable(items: Appointment[], actions = false): string {
    if (!items.length) {
        return `<div class="empty-state">No appointments found. Create a new appointment to get started.</div>`;
    }

    return `
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>CLIENT</th>
                    <th>SERVICE</th>
                    <th>DATE & TIME</th>
                    <th>SPECIALIST</th>
                    <th>STATUS</th>
                    ${actions ? "<th>ACTION</th>" : ""}
                </tr>
            </thead>
            <tbody>
                ${items.map(a => `
                    <tr>
                        <td>
                            <div class="client-cell">
                                <div class="client-avatar">${escapeHTML(a.name.charAt(0).toUpperCase())}</div>
                                <div>
                                    <strong>${escapeHTML(a.name)}</strong>
                                    <small>${escapeHTML(a.email)}</small>
                                </div>
                            </div>
                        </td>
                        <td>${escapeHTML(a.service)}</td>
                        <td>
                            <strong>${formatDate(a.date)}</strong>
                            <small class="table-sub">${a.time}</small>
                        </td>
                        <td>${escapeHTML(a.specialist)}</td>
                        <td>${statusBadge(a.status)}</td>
                        ${actions ? `
                            <td>
                                <div class="action-buttons">
                                    ${a.status !== "Cancelled" ? `
                                        <button class="action-btn edit-btn" data-edit="${a.id}" title="Edit">✎</button>
                                        <button class="action-btn cancel-btn" data-cancel="${a.id}" title="Cancel">×</button>
                                    ` : `<span class="muted">No actions</span>`}
                                </div>
                            </td>
                        ` : ""}
                    </tr>
                `).join("")}
            </tbody>
        </table>
    </div>
    `;
}

function renderCalendar(): string {
    const date = new Date(selectedCalendarDate + "T00:00:00");
    const dayAppointments = appointments.filter(a =>
        a.date === selectedCalendarDate && a.status !== "Cancelled"
    ).sort((a, b) => a.time.localeCompare(b.time));

    return `
    <div class="page-heading">
        <div>
            <div class="eyebrow">SCHEDULE PLANNER</div>
            <h1>Calendar</h1>
            <p>View appointments for a selected date.</p>
        </div>
        <button class="primary-btn" id="new-booking">＋ New appointment</button>
    </div>

    <div class="panel calendar-panel">
        <div class="panel-heading">
            <div>
                <h3>Select a date</h3>
                <p>Choose a date to view scheduled appointments.</p>
            </div>
            <input type="date" id="calendar-date" value="${selectedCalendarDate}">
        </div>

        <div class="calendar-date-display">
            <div class="calendar-date-number">${date.getDate()}</div>
            <div>
                <strong>${date.toLocaleDateString("en-IN", { weekday: "long" })}</strong>
                <small>${date.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</small>
            </div>
        </div>

        <h3 class="calendar-list-heading">Scheduled appointments (${dayAppointments.length})</h3>

        ${dayAppointments.length ? dayAppointments.map(a => `
            <div class="calendar-event">
                <div class="event-time">${a.time}</div>
                <div class="event-bar"></div>
                <div class="event-content">
                    <strong>${escapeHTML(a.name)}</strong>
                    <small>${escapeHTML(a.service)} · ${escapeHTML(a.specialist)}</small>
                </div>
                ${statusBadge(a.status)}
            </div>
        `).join("") : `<div class="empty-state">No appointments on this date.</div>`}
    </div>
    `;
}

function renderServices(): string {
    return `
    <div class="page-heading">
        <div>
            <div class="eyebrow">SERVICE DIRECTORY</div>
            <h1>Our Services</h1>
            <p>Explore the services available for appointment booking.</p>
        </div>
        <button class="primary-btn" id="new-booking">＋ Book a service</button>
    </div>

    <div class="services-grid">
        ${services.map((s, index) => `
            <div class="service-card">
                <div class="service-icon service-color-${index}">${icon(s.icon)}</div>
                <span class="service-category">AVAILABLE SERVICE</span>
                <h3>${s.name}</h3>
                <p>Professional consultation with our experienced specialists.</p>
                <div class="service-meta">
                    <span>◷ ${s.duration}</span>
                    <strong>₹${s.price}</strong>
                </div>
                <button class="service-book-btn" data-service="${escapeHTML(s.name)}">Book this service →</button>
            </div>
        `).join("")}
    </div>
    `;
}

function renderSettings(): string {
    return `
    <div class="page-heading">
        <div>
            <div class="eyebrow">PREFERENCES</div>
            <h1>Settings</h1>
            <p>Application information and data management.</p>
        </div>
    </div>

    <div class="panel settings-panel">
        <div class="settings-icon">S</div>
        <h2>Schedora</h2>
        <p>Smart Appointment Booking and Management System</p>
        <div class="settings-row">
            <span>Application version</span><strong>1.0.0</strong>
        </div>
        <div class="settings-row">
            <span>Technology</span><strong>Vanilla TypeScript</strong>
        </div>
        <div class="settings-row">
            <span>Storage</span><strong>Browser Local Storage</strong>
        </div>
        <div class="settings-row">
            <span>Total saved appointments</span><strong>${appointments.length}</strong>
        </div>
        <div class="settings-actions">
            <button class="secondary-btn" id="export-data">Export appointments</button>
            <button class="danger-btn" id="reset-data">Reset demo data</button>
        </div>
        <p class="settings-note">Resetting demo data replaces all current appointments with the original sample appointments.</p>
    </div>
    `;
}

function openBookingModal(existing?: Appointment, serviceName?: string): void {
    editingId = existing?.id ?? null;

    const root = document.querySelector<HTMLDivElement>("#modal-root");
    if (!root) return;

    root.innerHTML = `
    <div class="modal-overlay" id="modal-overlay">
        <div class="booking-modal">
            <div class="modal-heading">
                <div>
                    <div class="eyebrow">${existing ? "UPDATE BOOKING" : "NEW BOOKING"}</div>
                    <h2>${existing ? "Edit appointment" : "Create appointment"}</h2>
                    <p>${existing ? "Update the appointment details below." : "Enter the details to schedule a new appointment."}</p>
                </div>
                <button class="modal-close" id="close-modal">×</button>
            </div>

            <form id="booking-form">
                <div class="form-section-title">CLIENT INFORMATION</div>

                <div class="form-grid">
                    <label class="full-width">
                        Client name *
                        <input name="name" required maxlength="60" placeholder="Enter full name" value="${escapeHTML(existing?.name || "")}">
                    </label>

                    <label>
                        Email address *
                        <input name="email" type="email" required placeholder="example@email.com" value="${escapeHTML(existing?.email || "")}">
                    </label>

                    <label>
                        Phone number *
                        <input name="phone" type="tel" pattern="[0-9]{10}" maxlength="10" required placeholder="10 digit mobile number" value="${escapeHTML(existing?.phone || "")}">
                    </label>
                </div>

                <div class="form-section-title">APPOINTMENT DETAILS</div>

                <div class="form-grid">
                    <label>
                        Select service *
                        <select name="service" required>
                            <option value="">Choose service</option>
                            ${services.map(s => `
                                <option value="${s.name}" ${(existing?.service || serviceName) === s.name ? "selected" : ""}>${s.name}</option>
                            `).join("")}
                        </select>
                    </label>

                    <label>
                        Specialist *
                        <select name="specialist" required>
                            <option value="">Choose specialist</option>
                            ${specialists.map(s => `
                                <option value="${s}" ${existing?.specialist === s ? "selected" : ""}>${s}</option>
                            `).join("")}
                        </select>
                    </label>

                    <label>
                        Appointment date *
                        <input type="date" name="date" min="${today()}" required value="${existing?.date || today()}">
                    </label>

                    <label>
                        Appointment time *
                        <select name="time" required>
                            <option value="">Choose time</option>
                            ${[
                                "09:00", "09:30", "10:00", "10:30",
                                "11:00", "11:30", "12:00", "12:30",
                                "14:00", "14:30", "15:00", "15:30",
                                "16:00", "16:30", "17:00"
                            ].map(t => `
                                <option value="${t}" ${existing?.time === t ? "selected" : ""}>${t}</option>
                            `).join("")}
                        </select>
                    </label>

                    <label class="full-width">
                        Booking status
                        <select name="status">
                            <option value="Confirmed" ${existing?.status === "Confirmed" ? "selected" : ""}>Confirmed</option>
                            <option value="Pending" ${!existing || existing.status === "Pending" ? "selected" : ""}>Pending</option>
                        </select>
                    </label>

                    <label class="full-width">
                        Additional notes
                        <textarea name="notes" rows="3" placeholder="Optional notes...">${escapeHTML(existing?.notes || "")}</textarea>
                    </label>
                </div>

                <div class="form-error" id="form-error"></div>

                <div class="modal-actions">
                    <button type="button" class="secondary-btn" id="close-modal-bottom">Cancel</button>
                    <button type="submit" class="primary-btn">${existing ? "Save changes" : "Create appointment"}</button>
                </div>
            </form>
        </div>
    </div>
    `;

    document.querySelector("#close-modal")?.addEventListener("click", closeModal);
    document.querySelector("#close-modal-bottom")?.addEventListener("click", closeModal);

    document.querySelector("#modal-overlay")?.addEventListener("click", e => {
        if (e.target === document.querySelector("#modal-overlay")) closeModal();
    });

    document.querySelector<HTMLFormElement>("#booking-form")?.addEventListener("submit", handleBookingSubmit);
}

function closeModal(): void {
    const root = document.querySelector("#modal-root");
    if (root) root.innerHTML = "";
    editingId = null;
}

function handleBookingSubmit(event: SubmitEvent): void {
    event.preventDefault();

    const form = event.currentTarget as HTMLFormElement;
    const data = new FormData(form);

    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "");
    const specialist = String(data.get("specialist") || "");
    const date = String(data.get("date") || "");
    const time = String(data.get("time") || "");
    const status = String(data.get("status") || "Pending") as Status;
    const notes = String(data.get("notes") || "").trim();

    if (!name || !email || !phone || !service || !specialist || !date || !time) {
        showToast("Please complete all required fields.", "error");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showToast("Enter a valid 10-digit phone number.", "error");
        return;
    }

    if (date < today()) {
        showToast("Past dates cannot be booked.", "error");
        return;
    }

    const conflict = appointments.some(a =>
        a.id !== editingId &&
        a.specialist === specialist &&
        a.date === date &&
        a.time === time &&
        a.status !== "Cancelled"
    );

    if (conflict) {
        const error = document.querySelector("#form-error");
        if (error) {
            error.textContent = "This specialist already has an appointment at this date and time. Please choose another slot.";
        }
        return;
    }

    if (editingId !== null) {
        const index = appointments.findIndex(a => a.id === editingId);

        if (index !== -1) {
            appointments[index] = {
                ...appointments[index],
                name, email, phone, service, specialist, date, time, status, notes
            };
        }

        showToast("Appointment updated successfully.");
    } else {
        appointments.push({
            id: Date.now(),
            name, email, phone, service, specialist, date, time, status, notes
        });

        showToast("New appointment created successfully.");
    }

    saveAppointments();
    closeModal();
    render();
}

function showToast(message: string, type: "success" | "error" = "success"): void {
    const root = document.querySelector("#toast-root");
    if (!root) return;

    root.innerHTML = `<div class="toast ${type}">${type === "success" ? "✓" : "!"} ${escapeHTML(message)}</div>`;

    window.setTimeout(() => {
        if (root) root.innerHTML = "";
    }, 3000);
}

function cancelAppointment(id: number): void {
    const appointment = appointments.find(a => a.id === id);
    if (!appointment) return;

    if (!confirm(`Cancel the appointment for ${appointment.name}?`)) return;

    appointment.status = "Cancelled";
    saveAppointments();
    render();
    showToast("Appointment cancelled.");
}

function exportAppointments(): void {
    const blob = new Blob(
        [JSON.stringify(appointments, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "schedora-appointments.json";
    link.click();

    URL.revokeObjectURL(url);
    showToast("Appointment data exported.");
}

function attachEvents(): void {
    document.querySelectorAll<HTMLElement>("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            currentPage = button.dataset.page || "Overview";
            searchText = "";
            currentFilter = "All";
            render();
        });
    });

    document.querySelector("#new-booking")?.addEventListener("click", () => openBookingModal());

    document.querySelectorAll<HTMLElement>("[data-edit]").forEach(button => {
        button.addEventListener("click", () => {
            const id = Number(button.dataset.edit);
            const appointment = appointments.find(a => a.id === id);
            if (appointment) openBookingModal(appointment);
        });
    });

    document.querySelectorAll<HTMLElement>("[data-cancel]").forEach(button => {
        button.addEventListener("click", () => {
            cancelAppointment(Number(button.dataset.cancel));
        });
    });

    document.querySelectorAll<HTMLElement>("[data-service]").forEach(button => {
        button.addEventListener("click", () => {
            openBookingModal(undefined, button.dataset.service);
        });
    });

    document.querySelector<HTMLInputElement>("#search-input")?.addEventListener("input", event => {
        searchText = (event.target as HTMLInputElement).value;
        const cursor = searchText.length;
        render();
        const input = document.querySelector<HTMLInputElement>("#search-input");
        input?.focus();
        input?.setSelectionRange(cursor, cursor);
    });

    document.querySelector("#status-filter")?.addEventListener("change", event => {
        currentFilter = (event.target as HTMLSelectElement).value;
        render();
    });

    document.querySelector("#calendar-date")?.addEventListener("change", event => {
        selectedCalendarDate = (event.target as HTMLInputElement).value || today();
        render();
    });

    document.querySelector("#export-data")?.addEventListener("click", exportAppointments);

    document.querySelector("#reset-data")?.addEventListener("click", () => {
        if (!confirm("Reset all appointments to the original demo data?")) return;
        appointments = [...initialAppointments];
        saveAppointments();
        render();
        showToast("Demo data restored.");
    });
}

/* =========================================================
   DESIGN SYSTEM - SCHEDORA
========================================================= */

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
    --purple: #7059e8;
    --purple-dark: #5943cf;
    --navy: #19172d;
    --background: #f7f7fb;
    --text: #26243b;
    --muted: #9291a5;
    --border: #eeedf4;
    --green: #238e68;
}

* {
    box-sizing: border-box;
}

body {
    margin: 0;
    background: var(--background);
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
}

button, input, select, textarea {
    font: inherit;
}

button {
    cursor: pointer;
}

.layout {
    display: flex;
    min-height: 100vh;
}

.sidebar {
    width: 255px;
    min-width: 255px;
    background: var(--navy);
    color: white;
    min-height: 100vh;
    padding: 27px 18px 16px;
    display: flex;
    flex-direction: column;
}

.brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 9px;
    margin-bottom: 48px;
}

.brand-icon {
    height: 42px;
    width: 42px;
    border-radius: 13px;
    display: grid;
    place-items: center;
    background: linear-gradient(145deg,#8e79ff,#6146d8);
    font-family: 'Manrope',sans-serif;
    font-size: 25px;
    font-weight: 800;
    box-shadow: 0 5px 20px #7159e85c;
}

.brand h2 {
    margin: 0;
    font-family: 'Manrope',sans-serif;
    font-size: 21px;
    letter-spacing: -.8px;
}

.brand h2 span {
    color: #a995ff;
}

.brand small {
    display: block;
    color: #918da9;
    font-size: 8px;
    letter-spacing: 2px;
    margin-top: 3px;
}

.nav-label {
    color: #77738f;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.7px;
    padding: 0 12px;
    margin-bottom: 13px;
}

.second-label {
    margin-top: 35px;
}

.navigation {
    display: grid;
    gap: 7px;
}

.nav-item {
    border: none;
    background: transparent;
    color: #aaa7be;
    text-align: left;
    padding: 13px 14px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    gap: 13px;
    font-size: 13px;
    transition: .2s;
}

.nav-item span {
    font-size: 19px;
    width: 21px;
    text-align: center;
}

.nav-item:hover {
    background: #ffffff0e;
    color: white;
}

.nav-item.active {
    color: white;
    background: linear-gradient(90deg,#7059e8,#5947c8);
    box-shadow: 0 5px 18px #7059e83b;
}

.sidebar-bottom {
    margin-top: auto;
}

.help-card {
    background: #25223e;
    border: 1px solid #393450;
    border-radius: 13px;
    padding: 16px;
    margin-bottom: 20px;
}

.help-icon {
    color: #b7a8ff;
    font-size: 22px;
}

.help-card h4 {
    margin: 12px 0 5px;
    font-size: 13px;
}

.help-card p {
    color: #aaa6bd;
    font-size: 11px;
    line-height: 1.6;
}

.help-card button {
    color: #b8aaff;
    background: none;
    border: 0;
    padding: 5px 0;
    font-size: 11px;
    font-weight: 700;
}

.profile {
    border-top: 1px solid #38344c;
    padding: 17px 4px 0;
    display: flex;
    align-items: center;
    gap: 10px;
}

.avatar, .top-avatar {
    height: 36px;
    width: 36px;
    border-radius: 50%;
    background: #dfd8ff;
    color: #5e48c8;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 12px;
}

.profile-info {
    display: grid;
    gap: 4px;
    flex: 1;
}

.profile-info strong {
    font-size: 11px;
}

.profile-info small {
    color: #9691aa;
    font-size: 10px;
}

.main {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
}

.topbar {
    height: 75px;
    background: white;
    border-bottom: 1px solid var(--border);
    padding: 0 40px;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.breadcrumb {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 12px;
}

.breadcrumb span, .breadcrumb b {
    color: #a3a1b1;
    font-weight: 400;
}

.breadcrumb strong {
    font-weight: 700;
}

.top-actions {
    display: flex;
    align-items: center;
    gap: 18px;
}

.today-label {
    color: #77748c;
    font-size: 12px;
}

.notification {
    height: 35px;
    width: 35px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: white;
    font-size: 18px;
}

.content {
    width: 100%;
    max-width: 1550px;
    padding: 34px 40px 45px;
    margin: 0 auto;
    flex: 1;
}

.page-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 26px;
}

.eyebrow {
    color: var(--purple);
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 1.8px;
    margin-bottom: 9px;
}

.page-heading h1 {
    font-family: 'Manrope',sans-serif;
    font-size: 29px;
    letter-spacing: -1px;
    margin: 0;
    font-weight: 800;
}

.page-heading p {
    color: var(--muted);
    font-size: 12px;
    margin: 7px 0 0;
}

.primary-btn {
    border: 0;
    background: var(--purple);
    color: white;
    border-radius: 9px;
    padding: 12px 18px;
    font-size: 12px;
    font-weight: 700;
    box-shadow: 0 5px 14px #7059e82b;
    transition: .2s;
}

.primary-btn:hover {
    background: var(--purple-dark);
    transform: translateY(-1px);
}

.welcome-banner {
    background: linear-gradient(110deg,#282344,#5141a6 75%,#755fe1);
    border-radius: 16px;
    padding: 32px 38px;
    color: white;
    min-height: 220px;
    display: flex;
    justify-content: space-between;
    overflow: hidden;
    position: relative;
    margin-bottom: 32px;
}

.banner-tag {
    color: #c8bdff;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 2px;
}

.welcome-banner h2 {
    font-family: 'Manrope',sans-serif;
    font-size: 27px;
    line-height: 1.3;
    margin: 13px 0 8px;
    letter-spacing: -.6px;
}

.welcome-banner p {
    color: #d1ccef;
    font-size: 11px;
}

.banner-btn {
    background: white;
    color: #5945c8;
    border: 0;
    border-radius: 7px;
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 700;
    margin-top: 8px;
}

.banner-art {
    position: relative;
    width: 270px;
    flex-shrink: 0;
}

.art-circle {
    position: absolute;
    border-radius: 50%;
    background: #ffffff0e;
}

.circle-one {
    width: 235px;
    height: 235px;
    top: -45px;
    right: -5px;
}

.circle-two {
    width: 165px;
    height: 165px;
    top: -10px;
    right: 30px;
    border: 1px solid #ffffff30;
    background: transparent;
}

.art-calendar {
    position: absolute;
    right: 55px;
    top: 3px;
    background: white;
    color: #34304f;
    width: 125px;
    height: 160px;
    border-radius: 12px;
    padding: 16px;
    transform: rotate(6deg);
    box-shadow: 0 15px 35px #17142c55;
}

.art-calendar-top {
    color: #8974e9;
    font-size: 8px;
    letter-spacing: 1px;
    font-weight: 800;
}

.art-calendar-number {
    font-family: 'Manrope',sans-serif;
    font-size: 43px;
    font-weight: 800;
    margin-top: 12px;
}

.art-calendar-day {
    font-size: 9px;
    color: #77748c;
}

.art-calendar-line {
    height: 5px;
    border-radius: 5px;
    background: #e7e2ff;
    margin-top: 13px;
}

.art-calendar-line.short {
    width: 60%;
    margin-top: 7px;
    background: #b7a9ff;
}

.art-star {
    position: absolute;
    right: 18px;
    top: 15px;
    font-size: 30px;
    color: #e4dfff;
}

.section-heading {
    margin-bottom: 15px;
}

.section-heading h2 {
    margin: 0;
    font-size: 17px;
}

.section-heading p {
    margin: 5px 0;
    font-size: 11px;
    color: var(--muted);
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(4,minmax(0,1fr));
    gap: 16px;
    margin-bottom: 25px;
}

.stat-card {
    background: white;
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 18px;
}

.stat-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #77758a;
    font-size: 11px;
}

.stat-icon {
    height: 34px;
    width: 34px;
    display: grid;
    place-items: center;
    border-radius: 10px;
    font-size: 17px;
    font-weight: 700;
}

.stat-icon.purple { background: #eeeaff; color: #7059e8; }
.stat-icon.green { background: #e6f6ef; color: #26936a; }
.stat-icon.orange { background: #fff2e2; color: #dc8a32; }
.stat-icon.red { background: #fff0f0; color: #dc6d77; }

.stat-card h2 {
    font-family: 'Manrope',sans-serif;
    font-size: 29px;
    margin: 13px 0 4px;
}

.stat-card small {
    color: #aaa8b8;
    font-size: 10px;
}

.dashboard-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 18px;
    margin-bottom: 20px;
}

.panel {
    background: white;
    border: 1px solid var(--border);
    border-radius: 13px;
    padding: 21px;
    min-width: 0;
}

.panel-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 17px;
}

.panel-heading h3 {
    font-size: 14px;
    margin: 0;
}

.panel-heading p {
    color: var(--muted);
    font-size: 10px;
    margin: 5px 0 0;
}

.text-btn {
    border: 0;
    background: transparent;
    color: var(--purple);
    font-size: 10px;
    font-weight: 700;
}

.schedule-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 0;
    border-bottom: 1px solid #f1f0f6;
}

.schedule-item:last-child {
    border: 0;
}

.schedule-time {
    font-size: 11px;
    color: #77748b;
    width: 42px;
}

.schedule-dot {
    height: 8px;
    width: 8px;
    border-radius: 50%;
    background: var(--purple);
    box-shadow: 0 0 0 4px #eeeaff;
}

.schedule-details {
    flex: 1;
    display: grid;
    gap: 5px;
}

.schedule-details strong {
    font-size: 11px;
}

.schedule-details small {
    font-size: 10px;
    color: #9997a9;
}

.status {
    display: inline-block;
    padding: 5px 9px;
    border-radius: 20px;
    font-size: 9px;
    font-weight: 700;
    white-space: nowrap;
}

.status.confirmed { background: #e6f6ee; color: #21875e; }
.status.pending { background: #fff3e3; color: #c7822c; }
.status.cancelled { background: #fff0f0; color: #cf6871; }

.status-summary {
    text-align: center;
    padding: 10px;
    margin-bottom: 13px;
}

.summary-number {
    font-family: 'Manrope',sans-serif;
    font-size: 38px;
    font-weight: 800;
    color: var(--purple);
}

.status-summary span {
    color: var(--muted);
    font-size: 10px;
}

.progress-item {
    margin-top: 16px;
}

.progress-item > div:first-child {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    margin-bottom: 7px;
}

.progress-item > div:first-child span {
    color: #7e7b90;
}

.progress-track {
    height: 6px;
    background: #f0eff5;
    border-radius: 10px;
    overflow: hidden;
}

.progress-track div {
    height: 100%;
    border-radius: 10px;
}

.upcoming-panel {
    margin-bottom: 20px;
}

.table-wrap {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    min-width: 650px;
}

th {
    color: #9996a9;
    font-size: 9px;
    letter-spacing: 1px;
    text-align: left;
    padding: 13px 10px;
    background: #faf9fc;
    font-weight: 700;
}

td {
    border-bottom: 1px solid #f0eff5;
    padding: 13px 10px;
    font-size: 10px;
    color: #69667d;
}

tr:last-child td {
    border-bottom: 0;
}

td strong {
    color: #37344b;
    font-size: 10px;
}

.client-cell {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 155px;
}

.client-cell > div:last-child {
    display: grid;
    gap: 4px;
}

.client-cell small, .table-sub {
    display: block;
    color: #a3a0b1;
    font-size: 9px;
    margin-top: 4px;
}

.client-avatar {
    height: 31px;
    width: 31px;
    background: #eeeaff;
    color: #7059e8;
    border-radius: 9px;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 11px;
}

.filter-panel {
    display: flex;
    gap: 12px;
    margin-bottom: 18px;
}

.search-box {
    display: flex;
    align-items: center;
    gap: 9px;
    background: white;
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 0 12px;
    flex: 1;
    max-width: 430px;
    color: #9692a7;
}

.search-box span {
    font-size: 21px;
}

.search-box input {
    border: 0;
    outline: 0;
    height: 42px;
    width: 100%;
    font-size: 11px;
    background: transparent;
}

.filter-select, #calendar-date {
    background: white;
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 0 13px;
    outline: 0;
    font-size: 11px;
    color: #625f75;
}

.table-panel {
    padding-bottom: 10px;
}

.action-buttons {
    display: flex;
    gap: 6px;
}

.action-btn {
    width: 27px;
    height: 27px;
    border-radius: 7px;
    border: 1px solid var(--border);
    background: white;
    font-size: 14px;
}

.edit-btn { color: var(--purple); }
.cancel-btn { color: #d76b75; }

.action-btn:hover {
    background: #f3f0ff;
}

.muted {
    color: #aaa;
    font-size: 10px;
}

.empty-state {
    padding: 30px 12px;
    text-align: center;
    color: #9996a8;
    font-size: 12px;
}

.calendar-panel {
    max-width: 850px;
}

.calendar-date-display {
    display: flex;
    align-items: center;
    gap: 17px;
    background: #f7f5ff;
    padding: 19px;
    border-radius: 11px;
    margin: 15px 0 25px;
}

.calendar-date-number {
    background: var(--purple);
    color: white;
    height: 55px;
    width: 55px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    font-size: 24px;
    font-weight: 800;
}

.calendar-date-display strong,
.calendar-date-display small {
    display: block;
}

.calendar-date-display small {
    color: var(--muted);
    margin-top: 5px;
}

.calendar-list-heading {
    font-size: 13px;
    margin-bottom: 15px;
}

.calendar-event {
    display: flex;
    align-items: center;
    gap: 15px;
    border-bottom: 1px solid var(--border);
    padding: 15px 0;
}

.event-time {
    width: 45px;
    color: #77738b;
    font-size: 11px;
}

.event-bar {
    width: 3px;
    height: 36px;
    border-radius: 5px;
    background: var(--purple);
}

.event-content {
    flex: 1;
    display: grid;
    gap: 5px;
}

.event-content strong {
    font-size: 11px;
}

.event-content small {
    font-size: 10px;
    color: var(--muted);
}

.services-grid {
    display: grid;
    grid-template-columns: repeat(3,minmax(0,1fr));
    gap: 17px;
}

.service-card {
    background: white;
    border: 1px solid var(--border);
    border-radius: 13px;
    padding: 23px;
    transition: .2s;
}

.service-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 28px #30205b0c;
}

.service-icon {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: #eeeaff;
    color: var(--purple);
    font-size: 21px;
    margin-bottom: 19px;
}

.service-color-1 { background: #e5f5ef; color: #268d69; }
.service-color-2 { background: #fff1e2; color: #d68b3c; }
.service-color-3 { background: #fff0f2; color: #d46d85; }
.service-color-4 { background: #eaf1ff; color: #4e78c9; }

.service-category {
    color: #a19caf;
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 1px;
}

.service-card h3 {
    font-size: 15px;
    margin: 8px 0;
}

.service-card p {
    font-size: 10px;
    line-height: 1.7;
    color: #9996a8;
    min-height: 34px;
}

.service-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid var(--border);
    padding-top: 14px;
    margin-top: 16px;
    font-size: 10px;
    color: #89869b;
}

.service-meta strong {
    color: var(--purple);
    font-size: 14px;
}

.service-book-btn {
    border: 0;
    background: #f2efff;
    color: var(--purple);
    font-weight: 700;
    border-radius: 7px;
    padding: 10px;
    width: 100%;
    margin-top: 15px;
    font-size: 10px;
}

.settings-panel {
    max-width: 650px;
}

.settings-icon {
    height: 55px;
    width: 55px;
    background: var(--purple);
    color: white;
    border-radius: 15px;
    display: grid;
    place-items: center;
    font-size: 29px;
    font-weight: 800;
}

.settings-panel h2 {
    margin-bottom: 5px;
}

.settings-panel > p {
    color: var(--muted);
    font-size: 11px;
}

.settings-row {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
    padding: 15px 0;
    font-size: 11px;
    gap: 15px;
}

.settings-row span {
    color: #88859a;
}

.settings-row strong {
    text-align: right;
}

.settings-actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 22px;
}

.secondary-btn, .danger-btn {
    border: 1px solid var(--border);
    border-radius: 8px;
    background: white;
    padding: 11px 15px;
    font-size: 11px;
    font-weight: 700;
    color: #69657c;
}

.danger-btn {
    color: #d26872;
    border-color: #f4d9dc;
}

.settings-panel .settings-note {
    margin-top: 16px;
    line-height: 1.6;
    font-size: 10px;
}

.footer {
    padding: 16px 40px;
    border-top: 1px solid var(--border);
    color: #aaa7b7;
    font-size: 10px;
    background: white;
}

.modal-overlay {
    position: fixed;
    inset: 0;
    background: #17152b99;
    backdrop-filter: blur(4px);
    z-index: 20;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
    overflow-y: auto;
}

.booking-modal {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 660px;
    padding: 27px;
    max-height: 94vh;
    overflow-y: auto;
    box-shadow: 0 20px 70px #17152b33;
}

.modal-heading {
    display: flex;
    justify-content: space-between;
    margin-bottom: 25px;
}

.modal-heading h2 {
    font-family: 'Manrope',sans-serif;
    font-size: 22px;
    margin: 0;
}

.modal-heading p {
    color: var(--muted);
    font-size: 11px;
    margin: 6px 0 0;
}

.modal-close {
    border: 0;
    background: #f4f2f9;
    border-radius: 9px;
    height: 32px;
    width: 32px;
    font-size: 22px;
    color: #77738a;
}

.form-section-title {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 1.3px;
    color: var(--purple);
    border-bottom: 1px solid var(--border);
    padding-bottom: 10px;
    margin: 23px 0 16px;
}

.form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
}

.form-grid label {
    font-size: 10px;
    font-weight: 700;
    color: #666278;
    display: grid;
    gap: 8px;
}

.form-grid input, .form-grid select, .form-grid textarea {
    width: 100%;
    min-width: 0;
    padding: 11px;
    border: 1px solid #e9e7f0;
    border-radius: 8px;
    outline: 0;
    background: white;
    font-size: 11px;
    color: #444156;
}

.form-grid input:focus, .form-grid select:focus, .form-grid textarea:focus {
    border-color: var(--purple);
    box-shadow: 0 0 0 3px #7059e817;
}

.form-grid textarea {
    resize: vertical;
}

.full-width {
    grid-column: 1 / -1;
}

.form-error {
    color: #d34d5a;
    font-size: 11px;
    margin-top: 12px;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    border-top: 1px solid var(--border);
    padding-top: 18px;
    margin-top: 23px;
}

.toast {
    position: fixed;
    bottom: 25px;
    right: 25px;
    z-index: 50;
    background: #24213b;
    color: white;
    padding: 14px 19px;
    border-radius: 9px;
    font-size: 12px;
    box-shadow: 0 10px 30px #0002;
    animation: toast-in .2s ease-out;
}

.toast.error {
    background: #b83e4b;
}

@keyframes toast-in {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

@media(max-width:1100px) {
    .content { padding: 28px 24px; }
    .topbar { padding: 0 24px; }
    .stats-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
    .services-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
}

@media(max-width:760px) {
    .sidebar {
        width: 68px;
        min-width: 68px;
        padding: 20px 8px;
    }

    .brand {
        justify-content: center;
        padding: 0;
        margin-bottom: 35px;
    }

    .brand > div:last-child,
    .nav-label,
    .nav-item:not(.active),
    .nav-item.active {
        font-size: 0;
    }

    .brand > div:last-child,
    .sidebar-bottom {
        display: none;
    }

    .nav-item {
        justify-content: center;
        padding: 12px 0;
    }

    .nav-item span {
        font-size: 20px;
    }

    .topbar {
        height: 62px;
        padding: 0 14px;
    }

    .content {
        padding: 23px 14px;
    }

    .page-heading {
        align-items: flex-start;
        flex-direction: column;
    }

    .page-heading h1 {
        font-size: 24px;
    }

    .welcome-banner {
        padding: 23px;
    }

    .banner-art {
        display: none;
    }

    .dashboard-grid {
        grid-template-columns: 1fr;
    }

    .stats-grid {
        gap: 10px;
    }

    .stat-card {
        padding: 13px;
    }

    .stat-card h2 {
        font-size: 24px;
    }

    .services-grid {
        grid-template-columns: 1fr;
    }

    .filter-panel {
        flex-direction: column;
    }

    .search-box {
        max-width: none;
    }

    .filter-select {
        height: 40px;
    }

    .footer {
        padding: 15px;
    }

    .today-label {
        display: none;
    }
}

@media(max-width:450px) {
    .stats-grid {
        grid-template-columns: 1fr 1fr;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }

    .full-width {
        grid-column: auto;
    }

    .booking-modal {
        padding: 18px;
    }

    .top-actions {
        gap: 9px;
    }
}
`;

function installStyles(): void {
    const styleElement = document.createElement("style");
    styleElement.id = "schedora-styles";
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
}

/* =========================================================
   START APPLICATION
========================================================= */

saveAppointments();
installStyles();
render();
