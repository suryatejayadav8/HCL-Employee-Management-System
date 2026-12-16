const API_BASE = (window.API_BASE_URL || "http://localhost:8083/api").replace(/\/$/, "");
const PHOTO_STORAGE_KEY = "peopledesk_employee_photos_v1";
const PHONE_REGEX = /^[+0-9() .-]{7,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const CHART_PALETTE = [
    "#2563eb",
    "#7c3aed",
    "#4db6ac",
    "#f59e0b",
    "#ec4899",
    "#06b6d4",
    "#10b981",
    "#6366f1"
];

const AVATAR_COLORS = [
    "linear-gradient(135deg, #2563eb, #1d4ed8)",
    "linear-gradient(135deg, #7c3aed, #5b21b6)",
    "linear-gradient(135deg, #0d9488, #0f766e)",
    "linear-gradient(135deg, #d97706, #b45309)",
    "linear-gradient(135deg, #db2777, #9d174d)",
    "linear-gradient(135deg, #0284c7, #0369a1)"
];

const state = {
    employees: [],
    currentView: "dashboard",
    searchQuery: "",
    departmentFilter: "ALL",
    statusFilter: "ALL",
    currentPage: 1,
    pageSize: 5,
    isLoading: false,
    lastError: null,
    addPhotoDataUrl: null,
    editPhotoDataUrl: null,
    pendingDeleteId: null,
    viewingEmployeeId: null,
    charts: {
        overviewDonut: null,
        departmentBar: null,
        salaryBar: null,
        statusDonut: null
    }
};

const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    navItems: document.querySelectorAll(".sidebar-nav .nav-item[data-view]"),
    views: document.querySelectorAll(".view-section"),
    globalSearch: document.getElementById("globalSearchInput"),
    apiStatusChip: document.getElementById("apiStatusChip"),
    apiStatusText: document.getElementById("apiStatusText"),
    notificationBtn: document.getElementById("notificationBtn"),
    notificationMenu: document.getElementById("notificationMenu"),
    notificationList: document.getElementById("notificationList"),
    notifCountLabel: document.getElementById("notifCountLabel"),
    notifBadge: document.getElementById("notifBadge"),
    topbarProfileBtn: document.getElementById("topbarProfileBtn"),
    profileMenu: document.getElementById("profileMenu"),

    todayDateText: document.getElementById("todayDateText"),
    dashboardErrorBanner: document.getElementById("dashboardErrorBanner"),
    dashboardErrorText: document.getElementById("dashboardErrorText"),
    retryLoadBtn: document.getElementById("retryLoadBtn"),

    statTotal: document.getElementById("statTotal"),
    statTotalTrend: document.getElementById("statTotalTrend"),
    statActive: document.getElementById("statActive"),
    statActiveTrend: document.getElementById("statActiveTrend"),
    statOnLeave: document.getElementById("statOnLeave"),
    statOnLeaveTrend: document.getElementById("statOnLeaveTrend"),
    statDepartments: document.getElementById("statDepartments"),
    statDepartmentsTrend: document.getElementById("statDepartmentsTrend"),
    donutCenterTotal: document.getElementById("donutCenterTotal"),
    overviewLegend: document.getElementById("overviewLegend"),

    directorySearch: document.getElementById("directorySearchInput"),
    departmentFilter: document.getElementById("departmentFilter"),
    statusFilter: document.getElementById("statusFilter"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    employeeTableBody: document.getElementById("employeeTableBody"),
    paginationSummary: document.getElementById("paginationSummary"),
    paginationControls: document.getElementById("paginationControls"),

    addEmployeeForm: document.getElementById("addEmployeeForm"),
    addFullName: document.getElementById("addFullName"),
    addDepartment: document.getElementById("addDepartment"),
    addEmail: document.getElementById("addEmail"),
    addDesignation: document.getElementById("addDesignation"),
    addCustomDesignation: document.getElementById("addCustomDesignation"),
    addPhone: document.getElementById("addPhone"),
    addSalary: document.getElementById("addSalary"),
    addJoiningDate: document.getElementById("addJoiningDate"),
    addStatus: document.getElementById("addStatus"),
    addStatusDot: document.getElementById("addStatusDot"),
    addPhotoInput: document.getElementById("addPhotoInput"),
    addPhotoPreview: document.getElementById("addPhotoPreview"),
    addUploadPhotoBtn: document.getElementById("addUploadPhotoBtn"),
    addRemovePhotoBtn: document.getElementById("addRemovePhotoBtn"),
    addPhotoLocalNote: document.getElementById("addPhotoLocalNote"),
    addFormAlert: document.getElementById("addFormAlert"),
    saveEmployeeBtn: document.getElementById("saveEmployeeBtn"),

    departmentsGrid: document.getElementById("departmentsGrid"),
    kpiTotalPayroll: document.getElementById("kpiTotalPayroll"),
    kpiAvgSalary: document.getElementById("kpiAvgSalary"),
    kpiActiveRate: document.getElementById("kpiActiveRate"),
    kpiTopDept: document.getElementById("kpiTopDept"),

    settingsApiUrl: document.getElementById("settingsApiUrl"),
    settingsHealthStatus: document.getElementById("settingsHealthStatus"),
    testConnectionBtn: document.getElementById("testConnectionBtn"),
    pageSizeSelect: document.getElementById("pageSizeSelect"),

    editModal: document.getElementById("editEmployeeModal"),
    editForm: document.getElementById("editEmployeeForm"),
    editEmployeeId: document.getElementById("editEmployeeId"),
    editFullName: document.getElementById("editFullName"),
    editDepartment: document.getElementById("editDepartment"),
    editEmail: document.getElementById("editEmail"),
    editDesignation: document.getElementById("editDesignation"),
    editCustomDesignation: document.getElementById("editCustomDesignation"),
    editPhone: document.getElementById("editPhone"),
    editSalary: document.getElementById("editSalary"),
    editJoiningDate: document.getElementById("editJoiningDate"),
    editStatus: document.getElementById("editStatus"),
    editStatusDot: document.getElementById("editStatusDot"),
    editPhotoPreview: document.getElementById("editPhotoPreview"),
    editPhotoInput: document.getElementById("editPhotoInput"),
    editChangePhotoBtn: document.getElementById("editChangePhotoBtn"),
    editFormError: document.getElementById("editFormError"),
    updateEmployeeBtn: document.getElementById("updateEmployeeBtn"),

    viewModal: document.getElementById("viewEmployeeModal"),
    viewEmployeeBody: document.getElementById("viewEmployeeBody"),
    viewToEditBtn: document.getElementById("viewToEditBtn"),

    deleteModal: document.getElementById("deleteConfirmModal"),
    deleteModalText: document.getElementById("deleteModalText"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

    logoutModal: document.getElementById("logoutModal"),
    toast: document.getElementById("toast")
};

/* ==================== UTILITIES ==================== */
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[ch]);
}

function getTodayIso() {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

function formatDisplayDate(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatINR(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount || 0));
}

function getFullName(emp) {
    return `${emp.firstName || ""} ${emp.lastName || ""}`.trim();
}

function getInitials(empOrName) {
    const name = typeof empOrName === "string" ? empOrName : getFullName(empOrName);
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "EM";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarGradient(seed) {
    const str = String(seed || "0");
    let hash = 0;
    for (let i = 0; i < str.length; i += 1) {
        hash = (hash * 31 + str.charCodeAt(i)) % AVATAR_COLORS.length;
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function loadPhotoMap() {
    try {
        const raw = localStorage.getItem(PHOTO_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function getEmployeePhoto(email) {
    if (!email) return null;
    const map = loadPhotoMap();
    return map[email.trim().toLowerCase()] || null;
}

function saveEmployeePhoto(email, dataUrl) {
    if (!email) return;
    try {
        const map = loadPhotoMap();
        const key = email.trim().toLowerCase();
        if (dataUrl) {
            map[key] = dataUrl;
        } else {
            delete map[key];
        }
        localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Ignore storage quota errors cleanly
    }
}

function showToast(message, type = "default") {
    el.toast.textContent = message;
    el.toast.className = "toast show";
    if (type === "success" || type === "error") {
        el.toast.classList.add(type);
    }
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
        el.toast.classList.remove("show");
    }, 3400);
}

/* ==================== API CLIENT ==================== */
async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        let message = `Request failed (${response.status}).`;
        if (payload && typeof payload === "object") {
            if (payload.messages && typeof payload.messages === "object") {
                message = Object.values(payload.messages).join(" ");
            } else {
                message = payload.message || payload.error || message;
            }
        } else if (typeof payload === "string" && payload.trim()) {
            message = payload;
        }
        throw new Error(message);
    }

    return payload;
}

function setApiStatus(status, text) {
    el.apiStatusChip.classList.remove("connected", "error");
    if (status === "connected") {
        el.apiStatusChip.classList.add("connected");
    } else if (status === "error") {
        el.apiStatusChip.classList.add("error");
    }
    el.apiStatusText.textContent = text;
}

async function checkApiHealth() {
    if (el.settingsHealthStatus) {
        el.settingsHealthStatus.className = "status-pill status-inactive";
        el.settingsHealthStatus.textContent = "Checking…";
    }
    try {
        const health = await apiRequest("/health");
        if (el.settingsHealthStatus) {
            el.settingsHealthStatus.className = "status-pill status-active";
            el.settingsHealthStatus.textContent = `${health.status || "UP"} • Connected`;
        }
        return true;
    } catch (error) {
        if (el.settingsHealthStatus) {
            el.settingsHealthStatus.className = "status-pill status-leave";
            el.settingsHealthStatus.textContent = "Offline / Unreachable";
        }
        return false;
    }
}

async function loadEmployees({ showLoadingToast = false } = {}) {
    state.isLoading = true;
    state.lastError = null;
    renderLoadingState();

    try {
        const data = await apiRequest("/employees");
        state.employees = Array.isArray(data) ? data : [];
        setApiStatus("connected", "API Connected");
        el.dashboardErrorBanner.classList.add("hidden");

        syncDynamicSelectOptions();
        renderAllViews();
        updateNotifications();

        if (showLoadingToast) {
            showToast(`Loaded ${state.employees.length} employee records.`, "success");
        }
    } catch (error) {
        state.employees = [];
        state.lastError = error.message;
        setApiStatus("error", "API Offline");
        el.dashboardErrorText.textContent = `Could not connect to Spring Boot API (${API_BASE}): ${error.message}`;
        el.dashboardErrorBanner.classList.remove("hidden");

        renderAllViews();
        updateNotifications();
        showToast(error.message, "error");
    } finally {
        state.isLoading = false;
    }
}

function renderLoadingState() {
    el.employeeTableBody.innerHTML = `
        <tr>
            <td colspan="7" class="table-state">
                <div class="spinner"></div>
                <span>Loading employees from Spring Boot API…</span>
            </td>
        </tr>`;
}

/* ==================== NAVIGATION ==================== */
function setView(viewName) {
    state.currentView = viewName;

    el.views.forEach(section => {
        section.classList.toggle("hidden", section.id !== `view-${viewName}`);
    });

    const activeNavKey = viewName === "add-employee" ? "employees" : viewName;
    el.navItems.forEach(item => {
        const isActive = item.dataset.view === activeNavKey;
        item.classList.toggle("active", isActive);
        if (isActive) {
            item.setAttribute("aria-current", "page");
        } else {
            item.removeAttribute("aria-current");
        }
    });

    if (viewName === "add-employee") {
        resetAddForm();
    } else if (viewName === "dashboard") {
        renderDashboardCharts();
    } else if (viewName === "analytics") {
        renderAnalytics();
    } else if (viewName === "settings") {
        el.settingsApiUrl.textContent = API_BASE;
        checkApiHealth();
    }

    closeMobileSidebar();
}

function openMobileSidebar() {
    el.sidebar.classList.add("open");
    el.sidebarBackdrop.classList.remove("hidden");
}

function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarBackdrop.classList.add("hidden");
}

/* ==================== DYNAMIC OPTIONS & FILTERING ==================== */
function ensureOptionExists(selectEl, value) {
    if (!value) return;
    const exists = Array.from(selectEl.options).some(opt => opt.value === value);
    if (!exists) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        const customOpt = selectEl.querySelector('option[value="__CUSTOM__"]');
        if (customOpt) {
            selectEl.insertBefore(option, customOpt);
        } else {
            selectEl.appendChild(option);
        }
    }
}

function syncDynamicSelectOptions() {
    const departments = new Set();
    const designations = new Set();

    state.employees.forEach(emp => {
        if (emp.department) departments.add(emp.department);
        if (emp.designation) designations.add(emp.designation);
    });

    const currentDeptFilter = el.departmentFilter.value || "ALL";
    const sortedDepts = Array.from(departments).sort((a, b) => a.localeCompare(b));
    el.departmentFilter.innerHTML = `<option value="ALL">All Departments</option>` +
        sortedDepts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");
    el.departmentFilter.value = sortedDepts.includes(currentDeptFilter) ? currentDeptFilter : "ALL";
    state.departmentFilter = el.departmentFilter.value;

    sortedDepts.forEach(d => {
        ensureOptionExists(el.addDepartment, d);
        ensureOptionExists(el.editDepartment, d);
    });

    designations.forEach(des => {
        ensureOptionExists(el.addDesignation, des);
        ensureOptionExists(el.editDesignation, des);
    });
}

function getFilteredEmployees() {
    const query = state.searchQuery.trim().toLowerCase();
    return state.employees.filter(emp => {
        if (state.departmentFilter !== "ALL" && emp.department !== state.departmentFilter) {
            return false;
        }
        if (state.statusFilter !== "ALL" && emp.status !== state.statusFilter) {
            return false;
        }
        if (query) {
            const fullName = getFullName(emp).toLowerCase();
            const email = (emp.email || "").toLowerCase();
            const dept = (emp.department || "").toLowerCase();
            const desig = (emp.designation || "").toLowerCase();
            return (
                fullName.includes(query) ||
                email.includes(query) ||
                dept.includes(query) ||
                desig.includes(query)
            );
        }
        return true;
    });
}

/* ==================== RENDERING: ALL VIEWS ==================== */
function renderAllViews() {
    renderDashboardStats();
    renderDashboardCharts();
    renderEmployeeTable();
    renderDepartmentsPage();
    renderAnalytics();
}

function renderDashboardStats() {
    const total = state.employees.length;
    const active = state.employees.filter(e => e.status === "ACTIVE").length;
    const onLeave = state.employees.filter(e => e.status === "ON_LEAVE").length;
    const inactive = state.employees.filter(e => e.status === "INACTIVE").length;
    const departments = new Set(state.employees.map(e => e.department).filter(Boolean)).size;
    const activePct = total ? Math.round((active / total) * 100) : 0;

    el.statTotal.textContent = total;
    el.statTotalTrend.innerHTML = `<i class="fa-solid fa-database"></i> ${total === 1 ? "1 MySQL record" : `${total} MySQL records`}`;

    el.statActive.textContent = active;
    el.statActiveTrend.innerHTML = `<i class="fa-solid fa-arrow-up"></i> ${activePct}% of workforce`;

    el.statOnLeave.textContent = onLeave;
    el.statOnLeaveTrend.innerHTML = `<i class="fa-solid fa-user-clock"></i> ${inactive} inactive in directory`;

    el.statDepartments.textContent = departments;
    el.statDepartmentsTrend.innerHTML = `<i class="fa-solid fa-sitemap"></i> Active teams`;

    el.donutCenterTotal.textContent = total;
}

function getDepartmentBreakdown() {
    const counts = new Map();
    state.employees.forEach(emp => {
        const dept = emp.department || "Unassigned";
        counts.set(dept, (counts.get(dept) || 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
}

function renderDashboardCharts() {
    const breakdown = getDepartmentBreakdown();
    const total = state.employees.length;

    // Legend
    if (!breakdown.length) {
        el.overviewLegend.innerHTML = `<li class="legend-empty">No employee data available yet.</li>`;
    } else {
        el.overviewLegend.innerHTML = breakdown.map(([dept, count], idx) => {
            const pct = total ? Math.round((count / total) * 100) : 0;
            const color = CHART_PALETTE[idx % CHART_PALETTE.length];
            return `
                <li class="legend-item">
                    <span class="legend-left">
                        <span class="legend-dot" style="background:${color}"></span>
                        <span title="${escapeHtml(dept)}">${escapeHtml(dept)}</span>
                    </span>
                    <span class="legend-pct">${pct}%</span>
                </li>`;
        }).join("");
    }

    if (typeof window.Chart === "undefined") return;

    const labels = breakdown.length ? breakdown.map(([d]) => d) : ["No Data"];
    const values = breakdown.length ? breakdown.map(([, c]) => c) : [1];
    const colors = breakdown.length
        ? breakdown.map((_, idx) => CHART_PALETTE[idx % CHART_PALETTE.length])
        : ["#e2e8f0"];

    const donutCtx = document.getElementById("overviewDonutChart")?.getContext("2d");
    if (donutCtx) {
        if (state.charts.overviewDonut) state.charts.overviewDonut.destroy();
        state.charts.overviewDonut = new window.Chart(donutCtx, {
            type: "doughnut",
            data: {
                labels,
                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: "#ffffff",
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "66%",
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: breakdown.length > 0,
                        callbacks: {
                            label: ctx => {
                                const val = ctx.raw || 0;
                                const pct = total ? Math.round((val / total) * 100) : 0;
                                return ` ${ctx.label}: ${val} (${pct}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    const barCtx = document.getElementById("departmentBarChart")?.getContext("2d");
    if (barCtx) {
        if (state.charts.departmentBar) state.charts.departmentBar.destroy();
        state.charts.departmentBar = new window.Chart(barCtx, {
            type: "bar",
            data: {
                labels: breakdown.map(([d]) => d),
                datasets: [{
                    label: "Employees",
                    data: breakdown.map(([, c]) => c),
                    backgroundColor: "#3b82f6",
                    hoverBackgroundColor: "#2563eb",
                    borderRadius: 6,
                    barThickness: 28,
                    maxBarThickness: 36
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: "#475569", font: { size: 11, weight: "600" } }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1,
                            precision: 0,
                            color: "#64748b",
                            font: { size: 11 }
                        },
                        grid: { color: "#f1f5f9" }
                    }
                }
            }
        });
    }
}

function getStatusBadge(status) {
    if (status === "ACTIVE") {
        return `<span class="status-pill status-active">Active</span>`;
    }
    if (status === "ON_LEAVE") {
        return `<span class="status-pill status-leave">On Leave</span>`;
    }
    return `<span class="status-pill status-inactive">Inactive</span>`;
}

function renderEmployeeTable() {
    if (state.lastError) {
        el.employeeTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="table-state">
                    Could not load employees from <code>${escapeHtml(API_BASE)}</code>. Ensure the Spring Boot server is running.
                </td>
            </tr>`;
        el.paginationSummary.textContent = "Showing 0 to 0 of 0 employees";
        el.paginationControls.innerHTML = "";
        return;
    }

    const filtered = getFilteredEmployees();
    const totalFiltered = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / state.pageSize));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const startIdx = (state.currentPage - 1) * state.pageSize;
    const pageRows = filtered.slice(startIdx, startIdx + state.pageSize);

    if (!totalFiltered) {
        const msg = state.employees.length
            ? "No employees match your current search or filters."
            : "No employees found in MySQL. Click \"+ Add Employee\" to create one.";
        el.employeeTableBody.innerHTML = `<tr><td colspan="7" class="table-state">${escapeHtml(msg)}</td></tr>`;
        el.paginationSummary.textContent = "Showing 0 to 0 of 0 employees";
        el.paginationControls.innerHTML = "";
        return;
    }

    el.employeeTableBody.innerHTML = pageRows.map((emp, idx) => {
        const rowNum = startIdx + idx + 1;
        const fullName = getFullName(emp);
        const initials = getInitials(emp);
        const photoUrl = getEmployeePhoto(emp.email);
        const avatarHtml = photoUrl
            ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(fullName)}">`
            : escapeHtml(initials);

        return `
            <tr>
                <td class="col-index">${rowNum}</td>
                <td>
                    <div class="emp-name-cell">
                        <div class="emp-avatar" style="background:${getAvatarGradient(emp.email || emp.id)}">
                            ${avatarHtml}
                        </div>
                        <span class="emp-full-name">${escapeHtml(fullName)}</span>
                    </div>
                </td>
                <td>${escapeHtml(emp.email)}</td>
                <td>${escapeHtml(emp.department)}</td>
                <td>${escapeHtml(emp.designation)}</td>
                <td>${getStatusBadge(emp.status)}</td>
                <td>
                    <div class="action-icons">
                        <button type="button" class="row-icon-btn view" data-action="view" data-id="${emp.id}" title="View details" aria-label="View ${escapeHtml(fullName)}">
                            <i class="fa-regular fa-eye"></i>
                        </button>
                        <button type="button" class="row-icon-btn edit" data-action="edit" data-id="${emp.id}" title="Edit employee" aria-label="Edit ${escapeHtml(fullName)}">
                            <i class="fa-regular fa-pen-to-square"></i>
                        </button>
                        <button type="button" class="row-icon-btn delete" data-action="delete" data-id="${emp.id}" title="Delete employee" aria-label="Delete ${escapeHtml(fullName)}">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            </tr>`;
    }).join("");

    const from = startIdx + 1;
    const to = Math.min(startIdx + pageRows.length, totalFiltered);
    el.paginationSummary.textContent = `Showing ${from} to ${to} of ${totalFiltered} employee${totalFiltered === 1 ? "" : "s"}`;

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const pages = [];
    const current = state.currentPage;

    if (totalPages <= 5) {
        for (let i = 1; i <= totalPages; i += 1) pages.push(i);
    } else {
        pages.push(1);
        if (current > 3) pages.push("...");
        const start = Math.max(2, current - 1);
        const end = Math.min(totalPages - 1, current + 1);
        for (let i = start; i <= end; i += 1) pages.push(i);
        if (current < totalPages - 2) pages.push("...");
        pages.push(totalPages);
    }

    const prevDisabled = current <= 1 ? "disabled" : "";
    const nextDisabled = current >= totalPages ? "disabled" : "";

    el.paginationControls.innerHTML = `
        <button type="button" class="page-btn" data-page="${current - 1}" ${prevDisabled} aria-label="Previous page">
            <i class="fa-solid fa-chevron-left"></i>
        </button>
        ${pages.map(p => p === "..."
            ? `<span class="page-ellipsis">…</span>`
            : `<button type="button" class="page-btn ${p === current ? "active" : ""}" data-page="${p}">${p}</button>`
        ).join("")}
        <button type="button" class="page-btn" data-page="${current + 1}" ${nextDisabled} aria-label="Next page">
            <i class="fa-solid fa-chevron-right"></i>
        </button>`;
}

function renderDepartmentsPage() {
    if (!state.employees.length) {
        el.departmentsGrid.innerHTML = `<div class="card empty-card">No department records found. Add employees to populate departments.</div>`;
        return;
    }

    const deptMap = new Map();
    state.employees.forEach(emp => {
        const key = emp.department || "Unassigned";
        if (!deptMap.has(key)) deptMap.set(key, []);
        deptMap.get(key).push(emp);
    });

    const cards = Array.from(deptMap.entries())
        .sort((a, b) => b[1].length - a[1].length)
        .map(([dept, members]) => {
            const activeCount = members.filter(m => m.status === "ACTIVE").length;
            const totalPayroll = members.reduce((sum, m) => sum + Number(m.salary || 0), 0);
            const avgSalary = members.length ? totalPayroll / members.length : 0;

            return `
                <article class="card dept-card">
                    <div class="dept-card-top">
                        <h3>${escapeHtml(dept)}</h3>
                        <span class="dept-count-pill">${members.length} ${members.length === 1 ? "Member" : "Members"}</span>
                    </div>
                    <div class="dept-stats">
                        <div>
                            <span>Active</span>
                            <strong>${activeCount} / ${members.length}</strong>
                        </div>
                        <div>
                            <span>Avg Salary</span>
                            <strong>${formatINR(avgSalary)}</strong>
                        </div>
                        <div>
                            <span>Payroll</span>
                            <strong>${formatINR(totalPayroll)}</strong>
                        </div>
                    </div>
                    <button type="button" class="btn btn-outline btn-sm dept-jump-btn" data-dept="${escapeHtml(dept)}">
                        View Team <i class="fa-solid fa-arrow-right"></i>
                    </button>
                </article>`;
        });

    el.departmentsGrid.innerHTML = cards.join("");
}

function renderAnalytics() {
    const total = state.employees.length;
    const active = state.employees.filter(e => e.status === "ACTIVE").length;
    const totalPayroll = state.employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
    const avgSalary = total ? totalPayroll / total : 0;
    const activeRate = total ? Math.round((active / total) * 100) : 0;

    const breakdown = getDepartmentBreakdown();
    const topDept = breakdown.length ? `${breakdown[0][0]} (${breakdown[0][1]})` : "—";

    el.kpiTotalPayroll.textContent = formatINR(totalPayroll);
    el.kpiAvgSalary.textContent = formatINR(avgSalary);
    el.kpiActiveRate.textContent = `${activeRate}%`;
    el.kpiTopDept.textContent = topDept;

    if (typeof window.Chart === "undefined") return;

    const deptPayroll = new Map();
    state.employees.forEach(emp => {
        const dept = emp.department || "Unassigned";
        deptPayroll.set(dept, (deptPayroll.get(dept) || 0) + Number(emp.salary || 0));
    });
    const sortedPayroll = Array.from(deptPayroll.entries()).sort((a, b) => b[1] - a[1]);

    const salaryCtx = document.getElementById("salaryBarChart")?.getContext("2d");
    if (salaryCtx) {
        if (state.charts.salaryBar) state.charts.salaryBar.destroy();
        state.charts.salaryBar = new window.Chart(salaryCtx, {
            type: "bar",
            data: {
                labels: sortedPayroll.map(([d]) => d),
                datasets: [{
                    label: "Total Payroll (INR)",
                    data: sortedPayroll.map(([, val]) => val),
                    backgroundColor: "#2563eb",
                    borderRadius: 6,
                    maxBarThickness: 38
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false } },
                    y: {
                        beginAtZero: true,
                        grid: { color: "#f1f5f9" },
                        ticks: {
                            callback: value => formatINR(value)
                        }
                    }
                }
            }
        });
    }

    const inactive = state.employees.filter(e => e.status === "INACTIVE").length;
    const onLeave = state.employees.filter(e => e.status === "ON_LEAVE").length;
    const statusCtx = document.getElementById("statusDonutChart")?.getContext("2d");
    if (statusCtx) {
        if (state.charts.statusDonut) state.charts.statusDonut.destroy();
        state.charts.statusDonut = new window.Chart(statusCtx, {
            type: "doughnut",
            data: {
                labels: ["Active", "Inactive", "On Leave"],
                datasets: [{
                    data: total ? [active, inactive, onLeave] : [1, 0, 0],
                    backgroundColor: total ? ["#16a34a", "#94a3b8", "#f59e0b"] : ["#e2e8f0"],
                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "62%",
                plugins: {
                    legend: { position: "bottom" }
                }
            }
        });
    }
}

function updateNotifications() {
    const items = [];
    if (state.lastError) {
        items.push(`<strong>API Offline:</strong> ${escapeHtml(state.lastError)}`);
        el.notifBadge.classList.remove("hidden");
    } else {
        items.push(`<strong>API Connected:</strong> ${state.employees.length} employee record(s) synced with MySQL.`);
        const activeCount = state.employees.filter(e => e.status === "ACTIVE").length;
        const inactiveCount = state.employees.length - activeCount;
        items.push(`<strong>Team Status:</strong> ${activeCount} active, ${inactiveCount} inactive.`);
        el.notifBadge.classList.toggle("hidden", state.employees.length === 0);
    }
    el.notifCountLabel.textContent = `${items.length}`;
    el.notificationList.innerHTML = items.map(html => `<div class="notif-item">${html}</div>`).join("");
}

/* ==================== FORM VALIDATION & PAYLOAD ==================== */
function splitFullName(fullName) {
    const cleaned = String(fullName || "").trim().replace(/\s+/g, " ");
    const parts = cleaned.split(" ").filter(Boolean);
    if (parts.length < 2) {
        return { error: "Please enter full name including first and last name (e.g. Priya Sharma)." };
    }
    const firstName = parts[0];
    const lastName = parts.slice(1).join(" ");
    if (firstName.length > 60 || lastName.length > 60) {
        return { error: "First name and last name must each be 60 characters or fewer." };
    }
    return { firstName, lastName };
}

function resolveDesignation(selectEl, customInputEl) {
    if (selectEl.value === "__CUSTOM__") {
        return customInputEl.value.trim();
    }
    return selectEl.value.trim();
}

function validateAndBuildPayload({
    fullName,
    department,
    email,
    designation,
    phone,
    salary,
    joiningDate,
    status,
    requirePhone
}) {
    const nameResult = splitFullName(fullName);
    if (nameResult.error) return { error: nameResult.error };

    if (!department) return { error: "Please select a department." };

    const trimmedEmail = String(email || "").trim();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 120) {
        return { error: "Please enter a valid email address (up to 120 characters)." };
    }

    if (!designation || designation.length > 80) {
        return { error: "Please select or enter a valid designation (up to 80 characters)." };
    }

    const trimmedPhone = String(phone || "").trim();
    if (requirePhone && !trimmedPhone) {
        return { error: "Please enter a phone number." };
    }
    if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
        return { error: "Phone number must be 7–20 characters using digits, spaces, +, -, (, or )." };
    }

    const numSalary = Number(salary);
    if (!Number.isFinite(numSalary) || numSalary <= 0) {
        return { error: "Salary must be a number greater than zero." };
    }

    if (!joiningDate) {
        return { error: "Please select a date of joining." };
    }
    if (joiningDate > getTodayIso()) {
        return { error: "Date of joining cannot be in the future." };
    }

    if (status !== "ACTIVE" && status !== "INACTIVE") {
        return { error: "Status must be Active or Inactive." };
    }

    return {
        payload: {
            firstName: nameResult.firstName,
            lastName: nameResult.lastName,
            email: trimmedEmail,
            phone: trimmedPhone || null,
            department,
            designation,
            salary: Number(numSalary.toFixed(2)),
            joiningDate,
            status
        }
    };
}

function handlePhotoFileSelection(file, onSuccess, onError) {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
        onError("Please select a JPG or PNG image.");
        return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
        onError("Image size must be 2MB or smaller.");
        return;
    }
    const reader = new FileReader();
    reader.onload = () => onSuccess(reader.result);
    reader.onerror = () => onError("Failed to read the selected image.");
    reader.readAsDataURL(file);
}

/* ==================== ADD EMPLOYEE PAGE ==================== */
function resetAddForm() {
    el.addEmployeeForm.reset();
    el.addJoiningDate.max = getTodayIso();
    el.addJoiningDate.value = getTodayIso();
    el.addStatus.value = "ACTIVE";
    updateStatusDot(el.addStatus, el.addStatusDot);
    el.addCustomDesignation.classList.add("hidden");
    el.addFormAlert.classList.add("hidden");
    clearAddPhotoPreview();
}

function clearAddPhotoPreview() {
    state.addPhotoDataUrl = null;
    el.addPhotoInput.value = "";
    el.addPhotoPreview.classList.remove("has-image");
    el.addPhotoPreview.innerHTML = `<i class="fa-solid fa-camera"></i>`;
    el.addRemovePhotoBtn.classList.add("hidden");
    el.addPhotoLocalNote.classList.add("hidden");
}

function setAddPhotoPreview(dataUrl) {
    state.addPhotoDataUrl = dataUrl;
    el.addPhotoPreview.classList.add("has-image");
    el.addPhotoPreview.innerHTML = `<img src="${escapeHtml(dataUrl)}" alt="Employee photo preview">`;
    el.addRemovePhotoBtn.classList.remove("hidden");
    el.addPhotoLocalNote.classList.remove("hidden");
}

function showAddFormAlert(message, type = "error") {
    el.addFormAlert.textContent = message;
    el.addFormAlert.className = `form-alert ${type}`;
}

async function handleAddEmployeeSubmit(event) {
    event.preventDefault();
    el.addFormAlert.classList.add("hidden");

    const validation = validateAndBuildPayload({
        fullName: el.addFullName.value,
        department: el.addDepartment.value,
        email: el.addEmail.value,
        designation: resolveDesignation(el.addDesignation, el.addCustomDesignation),
        phone: el.addPhone.value,
        salary: el.addSalary.value,
        joiningDate: el.addJoiningDate.value,
        status: el.addStatus.value,
        requirePhone: true
    });

    if (validation.error) {
        showAddFormAlert(validation.error, "error");
        return;
    }

    el.saveEmployeeBtn.disabled = true;
    const prevHtml = el.saveEmployeeBtn.innerHTML;
    el.saveEmployeeBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Saving…`;

    try {
        const created = await apiRequest("/employees", {
            method: "POST",
            body: JSON.stringify(validation.payload)
        });

        if (state.addPhotoDataUrl) {
            saveEmployeePhoto(created.email || validation.payload.email, state.addPhotoDataUrl);
        }

        showToast("Employee added successfully!", "success");
        await loadEmployees();
        setView("employees");
    } catch (error) {
        showAddFormAlert(error.message, "error");
    } finally {
        el.saveEmployeeBtn.disabled = false;
        el.saveEmployeeBtn.innerHTML = prevHtml;
    }
}

/* ==================== EDIT EMPLOYEE MODAL ==================== */
function openEditModal(employee) {
    el.editForm.reset();
    el.editFormError.classList.add("hidden");
    el.editJoiningDate.max = getTodayIso();

    el.editEmployeeId.value = employee.id;
    el.editFullName.value = getFullName(employee);
    el.editEmail.value = employee.email || "";
    el.editPhone.value = employee.phone || "";
    el.editSalary.value = employee.salary ?? "";
    el.editJoiningDate.value = employee.joiningDate || getTodayIso();

    ensureOptionExists(el.editDepartment, employee.department);
    el.editDepartment.value = employee.department || "";

    ensureOptionExists(el.editDesignation, employee.designation);
    el.editDesignation.value = employee.designation || "";
    el.editCustomDesignation.classList.add("hidden");
    el.editCustomDesignation.value = "";

    el.editStatus.value = employee.status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
    updateStatusDot(el.editStatus, el.editStatusDot);

    const existingPhoto = getEmployeePhoto(employee.email);
    state.editPhotoDataUrl = existingPhoto;
    renderEditPhotoPreview(employee, existingPhoto);

    el.editModal.classList.remove("hidden");
    el.editFullName.focus();
}

function renderEditPhotoPreview(employee, photoDataUrl) {
    if (photoDataUrl) {
        el.editPhotoPreview.innerHTML = `<img src="${escapeHtml(photoDataUrl)}" alt="${escapeHtml(getFullName(employee))}">`;
    } else {
        el.editPhotoPreview.innerHTML = `<span>${escapeHtml(getInitials(employee))}</span>`;
    }
}

function closeEditModal() {
    el.editModal.classList.add("hidden");
}

async function handleEditEmployeeSubmit(event) {
    event.preventDefault();
    el.editFormError.classList.add("hidden");

    const id = Number(el.editEmployeeId.value);
    const originalEmp = state.employees.find(e => e.id === id);

    const validation = validateAndBuildPayload({
        fullName: el.editFullName.value,
        department: el.editDepartment.value,
        email: el.editEmail.value,
        designation: resolveDesignation(el.editDesignation, el.editCustomDesignation),
        phone: el.editPhone.value,
        salary: el.editSalary.value,
        joiningDate: el.editJoiningDate.value,
        status: el.editStatus.value,
        requirePhone: false
    });

    if (validation.error) {
        el.editFormError.textContent = validation.error;
        el.editFormError.className = "form-alert error";
        return;
    }

    el.updateEmployeeBtn.disabled = true;
    const prevText = el.updateEmployeeBtn.textContent;
    el.updateEmployeeBtn.textContent = "Updating…";

    try {
        const updated = await apiRequest(`/employees/${id}`, {
            method: "PUT",
            body: JSON.stringify(validation.payload)
        });

        if (state.editPhotoDataUrl) {
            saveEmployeePhoto(updated.email || validation.payload.email, state.editPhotoDataUrl);
            if (originalEmp && originalEmp.email && originalEmp.email.toLowerCase() !== validation.payload.email.toLowerCase()) {
                saveEmployeePhoto(originalEmp.email, null);
            }
        }

        closeEditModal();
        showToast("Employee updated successfully!", "success");
        await loadEmployees();
    } catch (error) {
        el.editFormError.textContent = error.message;
        el.editFormError.className = "form-alert error";
    } finally {
        el.updateEmployeeBtn.disabled = false;
        el.updateEmployeeBtn.textContent = prevText;
    }
}

/* ==================== VIEW & DELETE MODALS ==================== */
function openViewModal(employee) {
    state.viewingEmployeeId = employee.id;
    const fullName = getFullName(employee);
    const photoUrl = getEmployeePhoto(employee.email);
    const avatarContent = photoUrl
        ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(fullName)}">`
        : escapeHtml(getInitials(employee));

    el.viewEmployeeBody.innerHTML = `
        <div class="view-profile-hero">
            <div class="view-avatar" style="background:${getAvatarGradient(employee.email || employee.id)}">
                ${avatarContent}
            </div>
            <div class="view-profile-meta">
                <h3>${escapeHtml(fullName)}</h3>
                <p>${escapeHtml(employee.designation)} • ${escapeHtml(employee.department)}</p>
                ${getStatusBadge(employee.status)}
            </div>
        </div>
        <div class="view-details-grid">
            <div class="detail-box">
                <span>Employee ID</span>
                <strong>#${escapeHtml(employee.id)}</strong>
            </div>
            <div class="detail-box">
                <span>Email Address</span>
                <strong>${escapeHtml(employee.email)}</strong>
            </div>
            <div class="detail-box">
                <span>Phone Number</span>
                <strong>${escapeHtml(employee.phone || "Not provided")}</strong>
            </div>
            <div class="detail-box">
                <span>Annual Salary</span>
                <strong>${formatINR(employee.salary)}</strong>
            </div>
            <div class="detail-box">
                <span>Date of Joining</span>
                <strong>${formatDisplayDate(employee.joiningDate)}</strong>
            </div>
            <div class="detail-box">
                <span>Department</span>
                <strong>${escapeHtml(employee.department)}</strong>
            </div>
        </div>`;

    el.viewModal.classList.remove("hidden");
}

function closeViewModal() {
    el.viewModal.classList.add("hidden");
    state.viewingEmployeeId = null;
}

function openDeleteModal(employee) {
    state.pendingDeleteId = employee.id;
    el.deleteModalText.textContent = `Are you sure you want to delete ${getFullName(employee)} (${employee.email})? This action cannot be undone.`;
    el.deleteModal.classList.remove("hidden");
}

function closeDeleteModal() {
    state.pendingDeleteId = null;
    el.deleteModal.classList.add("hidden");
}

async function confirmDeleteEmployee() {
    const id = state.pendingDeleteId;
    if (!id) return;

    const targetEmp = state.employees.find(e => e.id === id);
    el.confirmDeleteBtn.disabled = true;
    el.confirmDeleteBtn.textContent = "Deleting…";

    try {
        await apiRequest(`/employees/${id}`, { method: "DELETE" });
        if (targetEmp?.email) {
            saveEmployeePhoto(targetEmp.email, null);
        }
        closeDeleteModal();
        showToast("Employee deleted successfully.", "success");
        await loadEmployees();
    } catch (error) {
        showToast(error.message, "error");
    } finally {
        el.confirmDeleteBtn.disabled = false;
        el.confirmDeleteBtn.textContent = "Delete Employee";
    }
}

function updateStatusDot(selectEl, dotEl) {
    const isActive = selectEl.value === "ACTIVE";
    dotEl.classList.toggle("active", isActive);
    dotEl.classList.toggle("inactive", !isActive);
}

/* ==================== EVENT LISTENERS ==================== */
function initDateBanner() {
    const now = new Date();
    el.todayDateText.textContent = now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function closeDropdowns() {
    el.notificationMenu.classList.add("hidden");
    el.profileMenu.classList.add("hidden");
    el.notificationBtn.setAttribute("aria-expanded", "false");
    el.topbarProfileBtn.setAttribute("aria-expanded", "false");
}

function bindEvents() {
    // Sidebar navigation
    el.navItems.forEach(item => {
        item.addEventListener("click", () => setView(item.dataset.view));
    });

    el.mobileMenuBtn.addEventListener("click", () => {
        if (el.sidebar.classList.contains("open")) closeMobileSidebar();
        else openMobileSidebar();
    });
    el.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    // Jump links & card clicks
    document.querySelectorAll("[data-view-jump]").forEach(btn => {
        btn.addEventListener("click", () => {
            closeDropdowns();
            setView(btn.dataset.viewJump);
        });
    });

    document.querySelectorAll("[data-card-nav]").forEach(card => {
        card.addEventListener("click", () => {
            const target = card.dataset.cardNav;
            if (target === "employees-active") {
                state.statusFilter = "ACTIVE";
                el.statusFilter.value = "ACTIVE";
                state.currentPage = 1;
                renderEmployeeTable();
                setView("employees");
            } else if (target === "employees-inactive") {
                state.statusFilter = "INACTIVE";
                el.statusFilter.value = "INACTIVE";
                state.currentPage = 1;
                renderEmployeeTable();
                setView("employees");
            } else {
                setView(target);
            }
        });
    });

    // Global topbar search syncs with directory search
    el.globalSearch.addEventListener("input", event => {
        state.searchQuery = event.target.value;
        el.directorySearch.value = state.searchQuery;
        state.currentPage = 1;
        renderEmployeeTable();
    });

    el.globalSearch.addEventListener("keydown", event => {
        if (event.key === "Enter" && state.currentView !== "employees") {
            event.preventDefault();
            setView("employees");
        }
    });

    // Directory search & filters
    el.directorySearch.addEventListener("input", event => {
        state.searchQuery = event.target.value;
        el.globalSearch.value = state.searchQuery;
        state.currentPage = 1;
        renderEmployeeTable();
    });

    el.departmentFilter.addEventListener("change", event => {
        state.departmentFilter = event.target.value;
        state.currentPage = 1;
        renderEmployeeTable();
    });

    el.statusFilter.addEventListener("change", event => {
        state.statusFilter = event.target.value;
        state.currentPage = 1;
        renderEmployeeTable();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
        state.searchQuery = "";
        state.departmentFilter = "ALL";
        state.statusFilter = "ALL";
        state.currentPage = 1;
        el.globalSearch.value = "";
        el.directorySearch.value = "";
        el.departmentFilter.value = "ALL";
        el.statusFilter.value = "ALL";
        renderEmployeeTable();
        showToast("Filters reset.");
    });

    // Pagination clicks
    el.paginationControls.addEventListener("click", event => {
        const btn = event.target.closest("button[data-page]");
        if (!btn || btn.disabled) return;
        state.currentPage = Number(btn.dataset.page);
        renderEmployeeTable();
    });

    // Table row actions
    el.employeeTableBody.addEventListener("click", event => {
        const btn = event.target.closest("button[data-action]");
        if (!btn) return;
        const id = Number(btn.dataset.id);
        const emp = state.employees.find(item => item.id === id);
        if (!emp) return;

        if (btn.dataset.action === "view") openViewModal(emp);
        else if (btn.dataset.action === "edit") openEditModal(emp);
        else if (btn.dataset.action === "delete") openDeleteModal(emp);
    });

    // Departments view jump
    el.departmentsGrid.addEventListener("click", event => {
        const btn = event.target.closest(".dept-jump-btn");
        if (!btn) return;
        const dept = btn.dataset.dept;
        state.departmentFilter = dept;
        el.departmentFilter.value = dept;
        state.currentPage = 1;
        renderEmployeeTable();
        setView("employees");
    });

    // Add Employee page navigation & form
    document.getElementById("openAddPageBtn").addEventListener("click", () => setView("add-employee"));
    document.getElementById("deptAddEmployeeBtn").addEventListener("click", () => setView("add-employee"));
    document.getElementById("backToListBtn").addEventListener("click", () => setView("employees"));

    el.addDesignation.addEventListener("change", () => {
        const isCustom = el.addDesignation.value === "__CUSTOM__";
        el.addCustomDesignation.classList.toggle("hidden", !isCustom);
        if (isCustom) el.addCustomDesignation.focus();
    });

    el.addStatus.addEventListener("change", () => updateStatusDot(el.addStatus, el.addStatusDot));
    el.addUploadPhotoBtn.addEventListener("click", () => el.addPhotoInput.click());
    el.addRemovePhotoBtn.addEventListener("click", clearAddPhotoPreview);
    el.addPhotoInput.addEventListener("change", event => {
        const file = event.target.files?.[0];
        handlePhotoFileSelection(
            file,
            dataUrl => setAddPhotoPreview(dataUrl),
            errMsg => showAddFormAlert(errMsg, "error")
        );
    });
    el.addEmployeeForm.addEventListener("submit", handleAddEmployeeSubmit);

    // Edit Employee modal
    el.editDesignation.addEventListener("change", () => {
        const isCustom = el.editDesignation.value === "__CUSTOM__";
        el.editCustomDesignation.classList.toggle("hidden", !isCustom);
        if (isCustom) el.editCustomDesignation.focus();
    });
    el.editStatus.addEventListener("change", () => updateStatusDot(el.editStatus, el.editStatusDot));
    el.editChangePhotoBtn.addEventListener("click", () => el.editPhotoInput.click());
    el.editPhotoInput.addEventListener("change", event => {
        const file = event.target.files?.[0];
        const id = Number(el.editEmployeeId.value);
        const emp = state.employees.find(item => item.id === id) || { firstName: el.editFullName.value };
        handlePhotoFileSelection(
            file,
            dataUrl => {
                state.editPhotoDataUrl = dataUrl;
                renderEditPhotoPreview(emp, dataUrl);
            },
            errMsg => {
                el.editFormError.textContent = errMsg;
                el.editFormError.className = "form-alert error";
            }
        );
    });
    el.editForm.addEventListener("submit", handleEditEmployeeSubmit);
    document.getElementById("closeEditModalBtn").addEventListener("click", closeEditModal);
    document.getElementById("cancelEditModalBtn").addEventListener("click", closeEditModal);
    el.editModal.addEventListener("click", event => {
        if (event.target === el.editModal) closeEditModal();
    });

    // View Employee modal
    document.getElementById("closeViewModalBtn").addEventListener("click", closeViewModal);
    document.getElementById("closeViewFooterBtn").addEventListener("click", closeViewModal);
    el.viewToEditBtn.addEventListener("click", () => {
        const emp = state.employees.find(item => item.id === state.viewingEmployeeId);
        closeViewModal();
        if (emp) openEditModal(emp);
    });
    el.viewModal.addEventListener("click", event => {
        if (event.target === el.viewModal) closeViewModal();
    });

    // Delete modal
    document.getElementById("cancelDeleteBtn").addEventListener("click", closeDeleteModal);
    el.confirmDeleteBtn.addEventListener("click", confirmDeleteEmployee);
    el.deleteModal.addEventListener("click", event => {
        if (event.target === el.deleteModal) closeDeleteModal();
    });

    // Logout modal
    const openLogout = () => {
        closeDropdowns();
        closeMobileSidebar();
        el.logoutModal.classList.remove("hidden");
    };
    document.getElementById("logoutNavBtn").addEventListener("click", openLogout);
    document.getElementById("dropdownLogoutBtn").addEventListener("click", openLogout);
    document.getElementById("cancelLogoutBtn").addEventListener("click", () => el.logoutModal.classList.add("hidden"));
    document.getElementById("confirmLogoutBtn").addEventListener("click", () => {
        el.logoutModal.classList.add("hidden");
        state.searchQuery = "";
        state.departmentFilter = "ALL";
        state.statusFilter = "ALL";
        state.currentPage = 1;
        el.globalSearch.value = "";
        el.directorySearch.value = "";
        el.departmentFilter.value = "ALL";
        el.statusFilter.value = "ALL";
        setView("dashboard");
        loadEmployees();
        showToast("Session view reset to Dashboard.");
    });
    el.logoutModal.addEventListener("click", event => {
        if (event.target === el.logoutModal) el.logoutModal.classList.add("hidden");
    });

    // Header dropdowns
    el.notificationBtn.addEventListener("click", event => {
        event.stopPropagation();
        const isHidden = el.notificationMenu.classList.contains("hidden");
        closeDropdowns();
        if (isHidden) {
            el.notificationMenu.classList.remove("hidden");
            el.notificationBtn.setAttribute("aria-expanded", "true");
        }
    });

    el.topbarProfileBtn.addEventListener("click", event => {
        event.stopPropagation();
        const isHidden = el.profileMenu.classList.contains("hidden");
        closeDropdowns();
        if (isHidden) {
            el.profileMenu.classList.remove("hidden");
            el.topbarProfileBtn.setAttribute("aria-expanded", "true");
        }
    });

    document.getElementById("sidebarProfileTrigger").addEventListener("click", () => setView("settings"));
    document.getElementById("dropdownRefreshBtn").addEventListener("click", () => {
        closeDropdowns();
        loadEmployees({ showLoadingToast: true });
    });

    document.addEventListener("click", closeDropdowns);

    // Retry & Settings controls
    el.retryLoadBtn.addEventListener("click", () => loadEmployees({ showLoadingToast: true }));
    document.getElementById("analyticsRefreshBtn").addEventListener("click", () => loadEmployees({ showLoadingToast: true }));
    el.testConnectionBtn.addEventListener("click", async () => {
        const ok = await checkApiHealth();
        showToast(ok ? "Spring Boot API is healthy!" : "Could not reach Spring Boot API.", ok ? "success" : "error");
    });
    el.pageSizeSelect.addEventListener("change", event => {
        state.pageSize = Number(event.target.value) || 5;
        state.currentPage = 1;
        renderEmployeeTable();
        showToast(`Directory set to ${state.pageSize} rows per page.`);
    });

    // Escape closes modals/dropdowns
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeEditModal();
            closeViewModal();
            closeDeleteModal();
            el.logoutModal.classList.add("hidden");
            closeDropdowns();
            closeMobileSidebar();
        }
    });
}

/* ==================== BOOTSTRAP ==================== */
initDateBanner();
bindEvents();
loadEmployees();
