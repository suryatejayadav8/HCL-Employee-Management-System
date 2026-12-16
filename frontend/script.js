const IS_LOCAL_HOST = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const API_BASE = (window.API_BASE_URL || (IS_LOCAL_HOST ? "http://localhost:8083/api" : "")).replace(/\/$/, "");
const PHOTO_STORAGE_KEY = "peopledesk_employee_photos_v1";
const PHONE_REGEX = /^[+0-9() .-]{7,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const AVATAR_GRADIENTS = [
    "linear-gradient(135deg, #34d399, #10b981)",
    "linear-gradient(135deg, #2dd4bf, #0d9488)",
    "linear-gradient(135deg, #a78bfa, #7c3aed)",
    "linear-gradient(135deg, #60a5fa, #2563eb)",
    "linear-gradient(135deg, #fb7185, #e11d48)"
];

const FALLBACK_SAMPLE_EMPLOYEES = [
    { id: 1001, firstName: "John", lastName: "Doe", email: "john.doe@email.com", phone: "9876543210", department: "IT", designation: "Software Engineer", salary: 750000, joiningDate: "2025-01-01", status: "ACTIVE" },
    { id: 1002, firstName: "Jane", lastName: "Smith", email: "jane.smith@email.com", phone: "9876543211", department: "HR", designation: "HR Manager", salary: 680000, joiningDate: "2025-02-12", status: "ON_LEAVE" },
    { id: 1003, firstName: "Alex", lastName: "Johnson", email: "alex.johnson@email.com", phone: "9876543212", department: "Engineering", designation: "UX Designer", salary: 720000, joiningDate: "2025-02-12", status: "PENDING" },
    { id: 1004, firstName: "Emily", lastName: "Davis", email: "emily.davis@email.com", phone: "9876543213", department: "Marketing", designation: "Marketing Lead", salary: 640000, joiningDate: "2025-03-18", status: "ACTIVE" },
    { id: 1005, firstName: "Michael", lastName: "Brown", email: "michael.brown@email.com", phone: "9876543214", department: "Sales", designation: "Sales Executive", salary: 580000, joiningDate: "2025-04-22", status: "INACTIVE" }
];

const MODULE_DESCRIPTIONS = {
    attendance: {
        title: "Attendance",
        desc: "Attendance tracking endpoints are not yet configured in the Spring Boot backend. Currently available endpoints are /api/employees and /api/health."
    },
    invoices: {
        title: "Invoices",
        desc: "Invoice management is not yet supported by the Spring Boot backend schema."
    },
    performance: {
        title: "Performance",
        desc: "Performance review tracking requires additional backend endpoints and database tables."
    },
    reimbursements: {
        title: "Reimbursements",
        desc: "Expense reimbursement workflows are not currently exposed by the backend API."
    },
    timesheets: {
        title: "Timesheets",
        desc: "Timesheet logging is not currently supported by the Spring Boot backend."
    },
    overtime: {
        title: "Overtime Logs",
        desc: "Overtime tracking requires backend shift/attendance models not present in the current API."
    },
    feedback: {
        title: "Feedback",
        desc: "Internal feedback submission is not yet backed by a server endpoint."
    },
    help: {
        title: "Help Center",
        desc: "PeopleDesk connects to your local Spring Boot API for full Employee CRUD (Create, Read, Update, Delete), live search, filtering, and MySQL-backed statistics."
    }
};

const state = {
    employees: [],
    currentView: "employees",
    searchQuery: "",
    dateRange: "ALL",
    statusFilter: "ALL",
    departmentFilter: "ALL",
    sortOrder: "ID_ASC",
    chartYear: "ALL",
    currentPage: 1,
    pageSize: 5,
    selectedIds: new Set(),
    activeRowMenuId: null,
    viewingId: null,
    pendingDeleteId: null,
    modalPhotoDataUrl: null,
    lastUpdatedAt: null,
    lastError: null,
    chartInstance: null,
    accent: "default"
};

const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    sidebarSearch: document.getElementById("sidebarSearchInput"),
    sidebarApiDomain: document.getElementById("sidebarApiDomain"),
    sidebarNotifCount: document.getElementById("sidebarNotifCount"),
    favoritesToggle: document.getElementById("favoritesToggle"),
    favoritesList: document.getElementById("favoritesList"),
    navItems: document.querySelectorAll(".sidebar .nav-item[data-view]"),

    topbarTitle: document.getElementById("topbarPageTitle"),
    topbarIcon: document.getElementById("topbarPageIcon"),
    lastUpdatedText: document.getElementById("lastUpdatedText"),
    appearanceToggleBtn: document.getElementById("appearanceToggleBtn"),
    refreshDataBtn: document.getElementById("refreshDataBtn"),
    editLayoutBtn: document.getElementById("editLayoutBtn"),
    editLayoutMenu: document.getElementById("editLayoutMenu"),
    toggleOverviewCards: document.getElementById("toggleOverviewCards"),
    toggleChartCard: document.getElementById("toggleChartCard"),
    toggleCompactMode: document.getElementById("toggleCompactMode"),

    apiAlertBanner: document.getElementById("apiAlertBanner"),
    apiAlertText: document.getElementById("apiAlertText"),
    retryApiBtn: document.getElementById("retryApiBtn"),

    overviewCardsSection: document.getElementById("overviewCardsSection"),
    hiresChartSection: document.getElementById("hiresChartSection"),
    statTotal: document.getElementById("statTotal"),
    statActive: document.getElementById("statActive"),
    statInactive: document.getElementById("statInactive"),
    statDepartments: document.getElementById("statDepartments"),

    chartYearSelect: document.getElementById("chartYearSelect"),
    chartScopeNote: document.getElementById("chartScopeNote"),

    tableSearch: document.getElementById("tableSearchInput"),
    joinedDateFilterBtn: document.getElementById("joinedDateFilterBtn"),
    joinedDateLabel: document.getElementById("joinedDateLabel"),
    joinedDateMenu: document.getElementById("joinedDateMenu"),
    statusFilterSelect: document.getElementById("statusFilterSelect"),
    moreFiltersBtn: document.getElementById("moreFiltersBtn"),
    moreFiltersLabel: document.getElementById("moreFiltersLabel"),
    moreFiltersMenu: document.getElementById("moreFiltersMenu"),
    departmentFilterSelect: document.getElementById("departmentFilterSelect"),
    sortOrderSelect: document.getElementById("sortOrderSelect"),
    clearAllFiltersBtn: document.getElementById("clearAllFiltersBtn"),
    selectAllCheckbox: document.getElementById("selectAllCheckbox"),
    bulkSelectionInfo: document.getElementById("bulkSelectionInfo"),
    employeeTableBody: document.getElementById("employeeTableBody"),
    paginationInfo: document.getElementById("paginationInfo"),
    paginationControls: document.getElementById("paginationControls"),
    rowActionMenu: document.getElementById("rowActionMenu"),

    csvImportInput: document.getElementById("csvImportInput"),
    importCsvBtn: document.getElementById("importCsvBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),

    dashboardSummaryGrid: document.getElementById("dashboardSummaryGrid"),
    payrollContent: document.getElementById("payrollContent"),
    notificationsContent: document.getElementById("notificationsContent"),
    settingsApiUrl: document.getElementById("settingsApiUrl"),
    settingsHealthBadge: document.getElementById("settingsHealthBadge"),
    rowsPerPageSelect: document.getElementById("rowsPerPageSelect"),
    moduleViewTitle: document.getElementById("moduleViewTitle"),
    moduleViewBody: document.getElementById("moduleViewBody"),

    employeeModal: document.getElementById("employeeModal"),
    employeeModalTitle: document.getElementById("employeeModalTitle"),
    employeeModalSubtitle: document.getElementById("employeeModalSubtitle"),
    employeeForm: document.getElementById("employeeForm"),
    empIdInput: document.getElementById("empIdInput"),
    empFullName: document.getElementById("empFullName"),
    empEmail: document.getElementById("empEmail"),
    empPhone: document.getElementById("empPhone"),
    empDepartment: document.getElementById("empDepartment"),
    empJobTitle: document.getElementById("empJobTitle"),
    empSalary: document.getElementById("empSalary"),
    empJoinedDate: document.getElementById("empJoinedDate"),
    empStatus: document.getElementById("empStatus"),
    empPhotoInput: document.getElementById("empPhotoInput"),
    modalPhotoPreview: document.getElementById("modalPhotoPreview"),
    choosePhotoBtn: document.getElementById("choosePhotoBtn"),
    removePhotoBtn: document.getElementById("removePhotoBtn"),
    employeeFormError: document.getElementById("employeeFormError"),
    saveEmployeeBtn: document.getElementById("saveEmployeeBtn"),

    viewModal: document.getElementById("viewEmployeeModal"),
    viewEmployeeBody: document.getElementById("viewEmployeeBody"),
    editFromViewBtn: document.getElementById("editFromViewBtn"),

    deleteModal: document.getElementById("deleteConfirmModal"),
    deleteModalMessage: document.getElementById("deleteModalMessage"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

    toast: document.getElementById("toast")
};

/* ==================== HELPERS ==================== */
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
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function formatTableDate(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount || 0));
}

function formatUserId(id) {
    return `EMP-${String(id).padStart(4, "0")}`;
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

function hashIndex(text, modulo) {
    let h = 0;
    const str = String(text || "");
    for (let i = 0; i < str.length; i += 1) {
        h = (h * 31 + str.charCodeAt(i)) % modulo;
    }
    return Math.abs(h) % modulo;
}

function getDepartmentTagClass(dept) {
    const d = String(dept || "").toLowerCase();
    if (d === "it" || d.includes("support")) return "dept-it";
    if (d.includes("hr") || d.includes("human")) return "dept-hr";
    if (d.includes("eng")) return "dept-engineering";
    if (d.includes("market")) return "dept-marketing";
    if (d.includes("sales")) return "dept-sales";
    if (d.includes("fin")) return "dept-finance";
    if (d.includes("oper")) return "dept-operations";
    return "dept-qa";
}

function getJobTagClass(job) {
    return `job-${hashIndex(job, 6)}`;
}

function getStatusBadgeHtml(status) {
    if (status === "ACTIVE") {
        return `<span class="status-badge status-active"><i class="fa-regular fa-circle-check"></i> Active</span>`;
    }
    if (status === "ON_LEAVE") {
        return `<span class="status-badge status-leave"><i class="fa-regular fa-clock"></i> On Leave</span>`;
    }
    if (status === "PENDING") {
        return `<span class="status-badge status-pending"><i class="fa-regular fa-clock"></i> Pending</span>`;
    }
    return `<span class="status-badge status-inactive"><i class="fa-regular fa-circle-xmark"></i> Inactive</span>`;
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
        if (dataUrl) map[key] = dataUrl;
        else delete map[key];
        localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Ignore quota errors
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
    }, 3200);
}

/* ==================== API CLIENT ==================== */
async function apiRequest(path, options = {}) {
    if (!API_BASE) {
        throw new Error("Production backend URL is not configured in frontend/config.js.");
    }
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

function updateLastUpdatedDisplay() {
    if (state.lastError) {
        el.lastUpdatedText.textContent = "API offline";
        return;
    }
    if (!state.lastUpdatedAt) {
        el.lastUpdatedText.textContent = "Connecting…";
        return;
    }
    const diffSec = Math.floor((Date.now() - state.lastUpdatedAt) / 1000);
    if (diffSec < 60) {
        el.lastUpdatedText.textContent = "Last update just now";
    } else {
        const mins = Math.floor(diffSec / 60);
        el.lastUpdatedText.textContent = `Last update ${mins} min ago`;
    }
}

async function checkApiHealth() {
    if (el.settingsHealthBadge) {
        el.settingsHealthBadge.className = "status-badge status-pending";
        el.settingsHealthBadge.textContent = "Checking…";
    }
    try {
        const res = await apiRequest("/health");
        if (el.settingsHealthBadge) {
            el.settingsHealthBadge.className = "status-badge status-active";
            el.settingsHealthBadge.textContent = `${res.status || "UP"} • Connected`;
        }
        return true;
    } catch {
        if (el.settingsHealthBadge) {
            el.settingsHealthBadge.className = "status-badge status-inactive";
            el.settingsHealthBadge.textContent = "Offline";
        }
        return false;
    }
}

async function loadEmployees({ notify = false } = {}) {
    el.employeeTableBody.innerHTML = `
        <tr>
            <td colspan="9" class="table-state">
                <div class="spinner"></div>
                <span>Loading employees from Spring Boot API…</span>
            </td>
        </tr>`;

    try {
        const data = await apiRequest("/employees");
        state.employees = Array.isArray(data) ? data : [];
        state.lastError = null;
        state.lastUpdatedAt = Date.now();
        el.apiAlertBanner.classList.add("hidden");

        syncFilterDropdowns();
        renderAll();
        updateLastUpdatedDisplay();

        if (notify) {
            showToast(`Synced ${state.employees.length} employee record(s).`, "success");
        }
    } catch (error) {
        state.employees = [...FALLBACK_SAMPLE_EMPLOYEES];
        state.lastError = error.message;
        const label = API_BASE || "unconfigured production URL";
        el.apiAlertText.textContent = `Spring Boot API unreachable (${label}) — showing temporary offline preview records: ${error.message}`;
        el.apiAlertBanner.classList.remove("hidden");

        syncFilterDropdowns();
        renderAll();
        updateLastUpdatedDisplay();
        showToast("Backend API unreachable — displaying offline fallback preview.", "error");
    }
}

/* ==================== FILTERS & SORTING ==================== */
function syncFilterDropdowns() {
    const departments = Array.from(
        new Set(state.employees.map(e => e.department).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const prevDept = el.departmentFilterSelect.value || "ALL";
    el.departmentFilterSelect.innerHTML = `<option value="ALL">All Departments</option>` +
        departments.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");
    el.departmentFilterSelect.value = departments.includes(prevDept) ? prevDept : "ALL";
    state.departmentFilter = el.departmentFilterSelect.value;

    // Also add any existing DB department to the modal <select>
    departments.forEach(d => {
        const exists = Array.from(el.empDepartment.options).some(opt => opt.value === d);
        if (!exists) {
            const opt = document.createElement("option");
            opt.value = d;
            opt.textContent = d;
            el.empDepartment.appendChild(opt);
        }
    });

    // Sync chart years
    const years = Array.from(
        new Set(
            state.employees
                .map(e => (e.joiningDate ? String(e.joiningDate).slice(0, 4) : null))
                .filter(Boolean)
        )
    ).sort((a, b) => b.localeCompare(a));

    const prevYear = el.chartYearSelect.value || "ALL";
    el.chartYearSelect.innerHTML = `<option value="ALL">All Years</option>` +
        years.map(y => `<option value="${escapeHtml(y)}">${escapeHtml(y)}</option>`).join("");
    el.chartYearSelect.value = years.includes(prevYear) ? prevYear : "ALL";
    state.chartYear = el.chartYearSelect.value;
}

function matchesDateRange(joiningDate, range) {
    if (range === "ALL" || !joiningDate) return true;
    const joined = new Date(`${joiningDate}T00:00:00`);
    if (Number.isNaN(joined.getTime())) return true;
    const now = new Date();
    if (range === "THIS_YEAR") {
        return joined.getFullYear() === now.getFullYear();
    }
    const daysDiff = (now - joined) / (1000 * 60 * 60 * 24);
    if (range === "30D") return daysDiff <= 30;
    if (range === "6M") return daysDiff <= 183;
    return true;
}

function getFilteredEmployees() {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = state.employees.filter(emp => {
        if (state.statusFilter !== "ALL" && emp.status !== state.statusFilter) return false;
        if (state.departmentFilter !== "ALL" && emp.department !== state.departmentFilter) return false;
        if (!matchesDateRange(emp.joiningDate, state.dateRange)) return false;

        if (q) {
            const uid = formatUserId(emp.id).toLowerCase();
            const fullName = getFullName(emp).toLowerCase();
            const email = (emp.email || "").toLowerCase();
            const dept = (emp.department || "").toLowerCase();
            const job = (emp.designation || "").toLowerCase();
            return (
                uid.includes(q) ||
                fullName.includes(q) ||
                email.includes(q) ||
                dept.includes(q) ||
                job.includes(q)
            );
        }
        return true;
    });

    const sorted = [...filtered];
    if (state.sortOrder === "NAME_ASC") {
        sorted.sort((a, b) => getFullName(a).localeCompare(getFullName(b)));
    } else if (state.sortOrder === "DATE_DESC") {
        sorted.sort((a, b) => String(b.joiningDate || "").localeCompare(String(a.joiningDate || "")));
    } else if (state.sortOrder === "SALARY_DESC") {
        sorted.sort((a, b) => Number(b.salary || 0) - Number(a.salary || 0));
    } else {
        sorted.sort((a, b) => Number(a.id) - Number(b.id));
    }
    return sorted;
}

/* ==================== RENDERING ==================== */
function renderAll() {
    renderOverviewCards();
    renderHiresExitsChart();
    renderEmployeeTable();
    renderSecondaryViews();
}

function renderOverviewCards() {
    const total = state.employees.length;
    const active = state.employees.filter(e => e.status === "ACTIVE").length;
    const inactive = state.employees.filter(e => e.status === "INACTIVE").length;
    const depts = new Set(state.employees.map(e => e.department).filter(Boolean)).size;

    el.statTotal.textContent = total;
    el.statActive.textContent = active;
    el.statInactive.textContent = inactive;
    el.statDepartments.textContent = depts;
}

function getAccentBarColor() {
    if (state.accent === "teal") return "#0d9488";
    if (state.accent === "purple") return "#6366f1";
    return "#2cb5a0";
}

function renderHiresExitsChart() {
    const canvas = document.getElementById("hiresExitsChart");
    if (!canvas || typeof window.Chart === "undefined") return;

    const hiresByMonth = new Array(12).fill(0);
    const exitsByMonth = new Array(12).fill(0);

    state.employees.forEach(emp => {
        if (!emp.joiningDate) return;
        const [yearStr, monthStr] = String(emp.joiningDate).split("-");
        if (state.chartYear !== "ALL" && yearStr !== state.chartYear) return;
        const monthIdx = Number(monthStr) - 1;
        if (monthIdx >= 0 && monthIdx < 12) {
            hiresByMonth[monthIdx] += 1;
        }
    });

    el.chartScopeNote.textContent = state.chartYear === "ALL"
        ? "MySQL joiningDate"
        : `${state.chartYear} • joiningDate`;

    const ctx = canvas.getContext("2d");
    const tealColor = getAccentBarColor();

    const makeVerticalGradient = (topColor, bottomColor) => {
        const grad = ctx.createLinearGradient(0, 0, 0, 260);
        grad.addColorStop(0, topColor);
        grad.addColorStop(1, bottomColor);
        return grad;
    };

    const hiresGradient = state.accent === "purple"
        ? makeVerticalGradient("#6366f1", "rgba(99, 102, 241, 0.42)")
        : state.accent === "teal"
            ? makeVerticalGradient("#0d9488", "rgba(13, 148, 136, 0.42)")
            : makeVerticalGradient("#25b5a0", "rgba(44, 181, 160, 0.45)");
    const exitsGradient = makeVerticalGradient("#f17171", "rgba(241, 113, 113, 0.42)");

    if (state.chartInstance) {
        state.chartInstance.destroy();
    }

    state.chartInstance = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels: MONTHS,
            datasets: [
                {
                    label: "New Hires",
                    data: hiresByMonth,
                    backgroundColor: hiresGradient,
                    hoverBackgroundColor: tealColor,
                    borderRadius: { topLeft: 6, topRight: 6 },
                    maxBarThickness: 26,
                    barPercentage: 0.78,
                    categoryPercentage: 0.62
                },
                {
                    label: "Exits",
                    data: exitsByMonth,
                    backgroundColor: exitsGradient,
                    hoverBackgroundColor: "#e55c5c",
                    borderRadius: { topLeft: 6, topRight: 6 },
                    maxBarThickness: 26,
                    barPercentage: 0.78,
                    categoryPercentage: 0.62
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: "index",
                intersect: false
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: "#ffffff",
                    titleColor: "#111827",
                    bodyColor: "#374151",
                    borderColor: "#e5e7eb",
                    borderWidth: 1,
                    padding: 10,
                    displayColors: true,
                    callbacks: {
                        title: items => {
                            const m = items[0]?.label || "";
                            return state.chartYear === "ALL" ? `${m} (All Years)` : `${m} ${state.chartYear}`;
                        },
                        label: ctxItem => {
                            if (ctxItem.dataset.label === "Exits") {
                                return ` Exits: ${ctxItem.raw} (not tracked in backend)`;
                            }
                            return ` New Hires: ${ctxItem.raw}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    border: { display: false },
                    ticks: {
                        color: "#6b7280",
                        font: { size: 11, weight: "500" }
                    }
                },
                y: {
                    beginAtZero: true,
                    suggestedMax: Math.max(4, ...hiresByMonth),
                    border: { display: false },
                    grid: {
                        color: "#f1f3f5"
                    },
                    ticks: {
                        stepSize: 1,
                        precision: 0,
                        color: "#9ca3af",
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}

function renderEmployeeTable() {
    if (state.lastError && !state.employees.length) {
        el.employeeTableBody.innerHTML = `
            <tr>
                <td colspan="9" class="table-state">
                    Could not load employees from <code>${escapeHtml(API_BASE)}</code>. Ensure Spring Boot is running.
                </td>
            </tr>`;
        el.paginationInfo.textContent = "Showing 0 to 0 of 0 employees";
        el.paginationControls.innerHTML = "";
        return;
    }

    const filtered = getFilteredEmployees();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const startIdx = (state.currentPage - 1) * state.pageSize;
    const rows = filtered.slice(startIdx, startIdx + state.pageSize);

    if (!total) {
        const msg = state.employees.length
            ? "No employees match the selected filters."
            : "No employees found in MySQL. Click \"+ New Employee\" to add one.";
        el.employeeTableBody.innerHTML = `<tr><td colspan="9" class="table-state">${escapeHtml(msg)}</td></tr>`;
        el.paginationInfo.textContent = "Showing 0 to 0 of 0 employees";
        el.paginationControls.innerHTML = "";
        el.selectAllCheckbox.checked = false;
        return;
    }

    el.employeeTableBody.innerHTML = rows.map(emp => {
        const fullName = getFullName(emp);
        const photoUrl = getEmployeePhoto(emp.email);
        const avatarGrad = AVATAR_GRADIENTS[hashIndex(emp.email || emp.id, AVATAR_GRADIENTS.length)];
        const avatarInner = photoUrl
            ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(fullName)}">`
            : escapeHtml(getInitials(emp));
        const checked = state.selectedIds.has(emp.id) ? "checked" : "";

        return `
            <tr>
                <td class="col-check">
                    <input type="checkbox" class="row-checkbox" data-id="${emp.id}" ${checked} aria-label="Select ${escapeHtml(fullName)}">
                </td>
                <td class="user-id-cell">${escapeHtml(formatUserId(emp.id))}</td>
                <td>
                    <div class="emp-name-wrap">
                        <div class="emp-avatar" style="background:${avatarGrad}">${avatarInner}</div>
                        <span class="emp-name-text">${escapeHtml(fullName)}</span>
                    </div>
                </td>
                <td>${escapeHtml(emp.email)}</td>
                <td><span class="tag-pill ${getDepartmentTagClass(emp.department)}">${escapeHtml(emp.department)}</span></td>
                <td><span class="tag-pill ${getJobTagClass(emp.designation)}">${escapeHtml(emp.designation)}</span></td>
                <td>${formatTableDate(emp.joiningDate)}</td>
                <td>${getStatusBadgeHtml(emp.status)}</td>
                <td class="col-actions">
                    <button type="button" class="row-dots-btn" data-dots-id="${emp.id}" aria-label="Actions for ${escapeHtml(fullName)}">
                        <i class="fa-solid fa-ellipsis"></i>
                    </button>
                </td>
            </tr>`;
    }).join("");

    const allOnPageSelected = rows.length > 0 && rows.every(r => state.selectedIds.has(r.id));
    el.selectAllCheckbox.checked = allOnPageSelected;

    if (state.selectedIds.size > 0) {
        el.bulkSelectionInfo.textContent = `${state.selectedIds.size} selected`;
        el.bulkSelectionInfo.classList.remove("hidden");
    } else {
        el.bulkSelectionInfo.classList.add("hidden");
    }

    const from = startIdx + 1;
    const to = Math.min(startIdx + rows.length, total);
    el.paginationInfo.textContent = `Showing ${from} to ${to} of ${total} employee${total === 1 ? "" : "s"}`;

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const cur = state.currentPage;
    const pages = [];
    if (totalPages <= 5) {
        for (let i = 1; i <= totalPages; i += 1) pages.push(i);
    } else {
        pages.push(1);
        if (cur > 3) pages.push("...");
        for (let i = Math.max(2, cur - 1); i <= Math.min(totalPages - 1, cur + 1); i += 1) {
            pages.push(i);
        }
        if (cur < totalPages - 2) pages.push("...");
        pages.push(totalPages);
    }

    el.paginationControls.innerHTML = `
        <button type="button" class="page-btn" data-page="${cur - 1}" ${cur <= 1 ? "disabled" : ""} aria-label="Previous">
            <i class="fa-solid fa-chevron-left"></i>
        </button>
        ${pages.map(p => p === "..."
            ? `<span class="pagination-info">…</span>`
            : `<button type="button" class="page-btn ${p === cur ? "active" : ""}" data-page="${p}">${p}</button>`
        ).join("")}
        <button type="button" class="page-btn" data-page="${cur + 1}" ${cur >= totalPages ? "disabled" : ""} aria-label="Next">
            <i class="fa-solid fa-chevron-right"></i>
        </button>`;
}

function renderSecondaryViews() {
    const total = state.employees.length;
    const active = state.employees.filter(e => e.status === "ACTIVE").length;
    const totalPayroll = state.employees.reduce((s, e) => s + Number(e.salary || 0), 0);
    const avgSalary = total ? totalPayroll / total : 0;

    el.dashboardSummaryGrid.innerHTML = `
        <article class="surface-card module-card">
            <h3>Workforce Total</h3>
            <strong class="stat-value">${total}</strong>
            <p class="muted-text">${active} active • ${total - active} inactive in MySQL</p>
        </article>
        <article class="surface-card module-card">
            <h3>Annual Payroll</h3>
            <strong class="stat-value">${formatCurrency(totalPayroll)}</strong>
            <p class="muted-text">Average salary: ${formatCurrency(avgSalary)}</p>
        </article>
        <article class="surface-card module-card">
            <h3>API Endpoint</h3>
            <p class="muted-text"><code>${escapeHtml(API_BASE)}</code></p>
            <p class="muted-text">${state.lastError ? "Status: Offline" : "Status: Connected to Spring Boot"}</p>
        </article>`;

    el.payrollContent.innerHTML = `
        <h3>Salary Distribution (Live MySQL Data)</h3>
        <div class="kv-row"><span>Total Annual Compensation</span><strong>${formatCurrency(totalPayroll)}</strong></div>
        <div class="kv-row"><span>Average Annual Salary</span><strong>${formatCurrency(avgSalary)}</strong></div>
        <div class="kv-row"><span>Employees Covered</span><strong>${total}</strong></div>
        <p class="muted-text">Payroll run scheduling and payslip PDF generation require additional backend endpoints.</p>`;

    const notifCount = state.lastError ? 1 : (total > 0 ? 1 : 0);
    el.sidebarNotifCount.textContent = String(notifCount);
    el.sidebarNotifCount.classList.toggle("hidden", notifCount === 0);

    el.notificationsContent.innerHTML = state.lastError
        ? `<h3>Connection Alert</h3><p class="muted-text">${escapeHtml(state.lastError)}</p>`
        : `<h3>System Synced</h3><p class="muted-text">Loaded ${total} employee record(s) from MySQL via <code>${escapeHtml(API_BASE)}/employees</code>.</p>`;
}

/* ==================== NAVIGATION ==================== */
function switchView(viewName) {
    state.currentView = viewName;
    closePopovers();
    closeMobileSidebar();

    const titles = {
        employees: ["Employees", "fa-solid fa-users"],
        dashboard: ["Dashboard", "fa-solid fa-table-cells-large"],
        notifications: ["Notifications", "fa-regular fa-bell"],
        payroll: ["Payroll", "fa-solid fa-money-check-dollar"],
        settings: ["Settings", "fa-solid fa-gear"]
    };

    const meta = titles[viewName] || [MODULE_DESCRIPTIONS[viewName]?.title || "Module", "fa-regular fa-folder"];
    el.topbarTitle.textContent = meta[0];
    el.topbarIcon.className = `${meta[1]} topbar-page-icon`;

    document.querySelectorAll(".view-section").forEach(sec => sec.classList.add("hidden"));

    if (["employees", "dashboard", "notifications", "payroll", "settings"].includes(viewName)) {
        document.getElementById(`view-${viewName}`).classList.remove("hidden");
        if (viewName === "settings") {
            el.settingsApiUrl.textContent = API_BASE;
            checkApiHealth();
        }
        if (viewName === "employees") {
            renderHiresExitsChart();
        }
    } else {
        const mod = MODULE_DESCRIPTIONS[viewName] || { title: "Module", desc: "Not configured on backend." };
        el.moduleViewTitle.textContent = mod.title;
        el.moduleViewBody.innerHTML = `
            <h3>${escapeHtml(mod.title)}</h3>
            <p class="muted-text">${escapeHtml(mod.desc)}</p>`;
        document.getElementById("view-module").classList.remove("hidden");
    }

    el.navItems.forEach(item => {
        const isActive = item.dataset.view === viewName;
        item.classList.toggle("active", isActive);
        if (isActive) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
    });
}

function openMobileSidebar() {
    el.sidebar.classList.add("open");
    el.sidebarBackdrop.classList.remove("hidden");
}

function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarBackdrop.classList.add("hidden");
}

function closePopovers() {
    el.editLayoutMenu.classList.add("hidden");
    el.joinedDateMenu.classList.add("hidden");
    el.moreFiltersMenu.classList.add("hidden");
    el.rowActionMenu.classList.add("hidden");
    el.editLayoutBtn.setAttribute("aria-expanded", "false");
    el.joinedDateFilterBtn.setAttribute("aria-expanded", "false");
    el.moreFiltersBtn.setAttribute("aria-expanded", "false");
}

/* ==================== ADD / EDIT / VIEW / DELETE ==================== */
function openEmployeeModal(employee = null) {
    el.employeeForm.reset();
    el.employeeFormError.classList.add("hidden");
    el.empJoinedDate.max = getTodayIso();

    if (employee) {
        el.empIdInput.value = employee.id;
        el.employeeModalTitle.textContent = "Edit Employee";
        el.employeeModalSubtitle.textContent = `Updating ${formatUserId(employee.id)} in MySQL.`;
        el.saveEmployeeBtn.textContent = "Update Employee";

        el.empFullName.value = getFullName(employee);
        el.empEmail.value = employee.email || "";
        el.empPhone.value = employee.phone || "";
        el.empDepartment.value = employee.department || "";
        el.empJobTitle.value = employee.designation || "";
        el.empSalary.value = employee.salary ?? "";
        el.empJoinedDate.value = employee.joiningDate || getTodayIso();
        el.empStatus.value = employee.status === "INACTIVE" ? "INACTIVE" : "ACTIVE";

        const photo = getEmployeePhoto(employee.email);
        setModalPhotoPreview(photo);
    } else {
        el.empIdInput.value = "";
        el.employeeModalTitle.textContent = "Add New Employee";
        el.employeeModalSubtitle.textContent = "Save employee record to MySQL via Spring Boot API.";
        el.saveEmployeeBtn.textContent = "Save Employee";
        el.empJoinedDate.value = getTodayIso();
        el.empStatus.value = "ACTIVE";
        setModalPhotoPreview(null);
    }

    el.employeeModal.classList.remove("hidden");
    el.empFullName.focus();
}

function closeEmployeeModal() {
    el.employeeModal.classList.add("hidden");
}

function setModalPhotoPreview(dataUrl) {
    state.modalPhotoDataUrl = dataUrl || null;
    if (dataUrl) {
        el.modalPhotoPreview.innerHTML = `<img src="${escapeHtml(dataUrl)}" alt="Profile preview">`;
        el.removePhotoBtn.classList.remove("hidden");
    } else {
        el.modalPhotoPreview.innerHTML = `<i class="fa-regular fa-user"></i>`;
        el.removePhotoBtn.classList.add("hidden");
        el.empPhotoInput.value = "";
    }
}

function validateEmployeeForm() {
    const fullName = el.empFullName.value.trim().replace(/\s+/g, " ");
    const nameParts = fullName.split(" ").filter(Boolean);
    if (nameParts.length < 2) {
        return { error: "Please enter full name with first and last name (e.g. Priya Sharma)." };
    }
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ");
    if (firstName.length > 60 || lastName.length > 60) {
        return { error: "First and last name must each be 60 characters or fewer." };
    }

    const email = el.empEmail.value.trim();
    if (!email || !EMAIL_REGEX.test(email) || email.length > 120) {
        return { error: "Please enter a valid email address." };
    }

    const phone = el.empPhone.value.trim();
    if (phone && !PHONE_REGEX.test(phone)) {
        return { error: "Phone number must be 7–20 characters using digits, spaces, +, -, (, or )." };
    }

    const department = el.empDepartment.value.trim();
    if (!department) return { error: "Please select a department." };

    const designation = el.empJobTitle.value.trim();
    if (!designation || designation.length > 80) {
        return { error: "Please enter a valid job title (up to 80 characters)." };
    }

    const salary = Number(el.empSalary.value);
    if (!Number.isFinite(salary) || salary <= 0) {
        return { error: "Salary must be greater than zero." };
    }

    const joiningDate = el.empJoinedDate.value;
    if (!joiningDate) return { error: "Please select a joined date." };
    if (joiningDate > getTodayIso()) {
        return { error: "Joined date cannot be in the future." };
    }

    const status = el.empStatus.value;
    if (status !== "ACTIVE" && status !== "INACTIVE") {
        return { error: "Status must be Active or Inactive." };
    }

    return {
        payload: {
            firstName,
            lastName,
            email,
            phone: phone || null,
            department,
            designation,
            salary: Number(salary.toFixed(2)),
            joiningDate,
            status
        }
    };
}

async function handleEmployeeFormSubmit(event) {
    event.preventDefault();
    el.employeeFormError.classList.add("hidden");

    const validation = validateEmployeeForm();
    if (validation.error) {
        el.employeeFormError.textContent = validation.error;
        el.employeeFormError.classList.remove("hidden");
        return;
    }

    const id = el.empIdInput.value ? Number(el.empIdInput.value) : null;
    const prevEmp = id ? state.employees.find(e => e.id === id) : null;
    const method = id ? "PUT" : "POST";
    const path = id ? `/employees/${id}` : "/employees";

    el.saveEmployeeBtn.disabled = true;
    const prevText = el.saveEmployeeBtn.textContent;
    el.saveEmployeeBtn.textContent = "Saving…";

    try {
        const saved = await apiRequest(path, {
            method,
            body: JSON.stringify(validation.payload)
        });

        const savedEmail = saved.email || validation.payload.email;
        if (state.modalPhotoDataUrl) {
            saveEmployeePhoto(savedEmail, state.modalPhotoDataUrl);
            if (prevEmp && prevEmp.email && prevEmp.email.toLowerCase() !== savedEmail.toLowerCase()) {
                saveEmployeePhoto(prevEmp.email, null);
            }
        } else if (id && prevEmp) {
            saveEmployeePhoto(prevEmp.email, null);
        }

        closeEmployeeModal();
        showToast(id ? "Employee updated successfully." : "Employee added successfully.", "success");
        await loadEmployees();
    } catch (error) {
        el.employeeFormError.textContent = error.message;
        el.employeeFormError.classList.remove("hidden");
    } finally {
        el.saveEmployeeBtn.disabled = false;
        el.saveEmployeeBtn.textContent = prevText;
    }
}

function openViewModal(emp) {
    state.viewingId = emp.id;
    const fullName = getFullName(emp);
    const photo = getEmployeePhoto(emp.email);
    const grad = AVATAR_GRADIENTS[hashIndex(emp.email || emp.id, AVATAR_GRADIENTS.length)];

    el.viewEmployeeBody.innerHTML = `
        <div class="view-hero">
            <div class="view-avatar-lg" style="background:${grad}">
                ${photo ? `<img src="${escapeHtml(photo)}" alt="${escapeHtml(fullName)}">` : escapeHtml(getInitials(emp))}
            </div>
            <div>
                <h3>${escapeHtml(fullName)}</h3>
                ${getStatusBadgeHtml(emp.status)}
            </div>
        </div>
        <div class="view-grid">
            <div class="view-cell"><span>User ID</span><strong>${escapeHtml(formatUserId(emp.id))}</strong></div>
            <div class="view-cell"><span>Email Address</span><strong>${escapeHtml(emp.email)}</strong></div>
            <div class="view-cell"><span>Phone Number</span><strong>${escapeHtml(emp.phone || "Not provided")}</strong></div>
            <div class="view-cell"><span>Department</span><strong>${escapeHtml(emp.department)}</strong></div>
            <div class="view-cell"><span>Job Title</span><strong>${escapeHtml(emp.designation)}</strong></div>
            <div class="view-cell"><span>Salary</span><strong>${formatCurrency(emp.salary)}</strong></div>
            <div class="view-cell"><span>Joined Date</span><strong>${formatTableDate(emp.joiningDate)}</strong></div>
            <div class="view-cell"><span>Status</span><strong>${escapeHtml(emp.status)}</strong></div>
        </div>`;
    el.viewModal.classList.remove("hidden");
}

function closeViewModal() {
    el.viewModal.classList.add("hidden");
    state.viewingId = null;
}

function openDeleteModal(emp) {
    state.pendingDeleteId = emp.id;
    el.deleteModalMessage.textContent = `Delete ${getFullName(emp)} (${formatUserId(emp.id)})? This cannot be undone.`;
    el.deleteModal.classList.remove("hidden");
}

function closeDeleteModal() {
    el.deleteModal.classList.add("hidden");
    state.pendingDeleteId = null;
}

async function confirmDeleteEmployee() {
    const id = state.pendingDeleteId;
    if (!id) return;
    const emp = state.employees.find(e => e.id === id);

    el.confirmDeleteBtn.disabled = true;
    el.confirmDeleteBtn.textContent = "Deleting…";
    try {
        await apiRequest(`/employees/${id}`, { method: "DELETE" });
        if (emp?.email) saveEmployeePhoto(emp.email, null);
        state.selectedIds.delete(id);
        closeDeleteModal();
        showToast("Employee deleted successfully.", "success");
        await loadEmployees();
    } catch (error) {
        showToast(error.message, "error");
    } finally {
        el.confirmDeleteBtn.disabled = false;
        el.confirmDeleteBtn.textContent = "Delete";
    }
}

/* ==================== CSV EXPORT / IMPORT ==================== */
function exportFilteredCsv() {
    const rows = getFilteredEmployees();
    if (!rows.length) {
        showToast("No employees to export.", "error");
        return;
    }
    const headers = ["User ID", "First Name", "Last Name", "Email", "Phone", "Department", "Job Title", "Salary", "Joined Date", "Status"];
    const escapeCsv = val => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const lines = [
        headers.join(","),
        ...rows.map(e => [
            formatUserId(e.id), e.firstName, e.lastName, e.email, e.phone || "",
            e.department, e.designation, e.salary, e.joiningDate, e.status
        ].map(escapeCsv).join(","))
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `peopledesk-employees-${getTodayIso()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} employee(s) to CSV.`, "success");
}

async function handleCsvImport(file) {
    if (!file) return;
    try {
        const text = await file.text();
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length < 2) {
            showToast("CSV must include a header row and at least one employee row.", "error");
            return;
        }
        const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/['"]/g, ""));
        let imported = 0;
        for (let i = 1; i < lines.length; i += 1) {
            const cols = lines[i].split(",").map(c => c.trim().replace(/^"|"$/g, ""));
            const row = {};
            headers.forEach((h, idx) => { row[h] = cols[idx] || ""; });
            const payload = {
                firstName: row.firstname || row.first_name || (row.name ? row.name.split(" ")[0] : ""),
                lastName: row.lastname || row.last_name || (row.name ? row.name.split(" ").slice(1).join(" ") : ""),
                email: row.email || row["email address"] || "",
                phone: row.phone || null,
                department: row.department || "Engineering",
                designation: row.designation || row["job title"] || "Software Engineer",
                salary: Number(row.salary || 500000),
                joiningDate: row.joiningdate || row["joined date"] || getTodayIso(),
                status: (row.status || "ACTIVE").toUpperCase() === "INACTIVE" ? "INACTIVE" : "ACTIVE"
            };
            await apiRequest("/employees", { method: "POST", body: JSON.stringify(payload) });
            imported += 1;
        }
        showToast(`Imported ${imported} employee(s).`, "success");
        await loadEmployees();
    } catch (error) {
        showToast(`Import failed: ${error.message}`, "error");
    } finally {
        el.csvImportInput.value = "";
    }
}

/* ==================== EVENTS ==================== */
function bindEvents() {
    el.sidebarApiDomain.textContent = API_BASE
        ? API_BASE.replace(/^https?:\/\//, "")
        : "Backend URL not set";

    // Sidebar navigation
    el.navItems.forEach(btn => {
        btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll("[data-jump-view]").forEach(btn => {
        btn.addEventListener("click", () => switchView(btn.dataset.jumpView));
    });

    el.favoritesToggle.addEventListener("click", () => {
        const expanded = el.favoritesToggle.getAttribute("aria-expanded") === "true";
        el.favoritesToggle.setAttribute("aria-expanded", String(!expanded));
        el.favoritesList.classList.toggle("hidden", expanded);
    });

    el.mobileMenuBtn.addEventListener("click", () => {
        if (el.sidebar.classList.contains("open")) closeMobileSidebar();
        else openMobileSidebar();
    });
    el.sidebarBackdrop.addEventListener("click", closeMobileSidebar);
    document.getElementById("sidebarProfileBtn").addEventListener("click", () => switchView("settings"));

    // Keyboard shortcut Cmd+K / Ctrl+K for sidebar search
    document.addEventListener("keydown", event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            el.sidebarSearch.focus();
        }
        if (event.key === "Escape") {
            closeEmployeeModal();
            closeViewModal();
            closeDeleteModal();
            closePopovers();
            closeMobileSidebar();
        }
    });

    // Search syncing between sidebar & table
    const syncSearch = val => {
        state.searchQuery = val;
        el.sidebarSearch.value = val;
        el.tableSearch.value = val;
        state.currentPage = 1;
        renderEmployeeTable();
    };
    el.sidebarSearch.addEventListener("input", e => syncSearch(e.target.value));
    el.sidebarSearch.addEventListener("keydown", e => {
        if (e.key === "Enter" && state.currentView !== "employees") {
            e.preventDefault();
            switchView("employees");
        }
    });
    el.tableSearch.addEventListener("input", e => syncSearch(e.target.value));

    // Theme & Appearance Controls
    document.querySelectorAll(".theme-dot").forEach(dot => {
        dot.addEventListener("click", () => {
            document.querySelectorAll(".theme-dot").forEach(d => d.classList.remove("active"));
            dot.classList.add("active");
            state.accent = dot.dataset.accent;
            document.body.dataset.accent = state.accent;
            renderHiresExitsChart();
        });
    });

    el.appearanceToggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("soft-contrast");
    });

    el.refreshDataBtn.addEventListener("click", () => loadEmployees({ notify: true }));
    el.retryApiBtn.addEventListener("click", () => loadEmployees({ notify: true }));

    // Edit Layout Popover
    el.editLayoutBtn.addEventListener("click", e => {
        e.stopPropagation();
        const isOpen = !el.editLayoutMenu.classList.contains("hidden");
        closePopovers();
        if (!isOpen) {
            el.editLayoutMenu.classList.remove("hidden");
            el.editLayoutBtn.setAttribute("aria-expanded", "true");
        }
    });

    el.toggleOverviewCards.addEventListener("change", e => {
        el.overviewCardsSection.classList.toggle("hidden", !e.target.checked);
    });
    el.toggleChartCard.addEventListener("change", e => {
        el.hiresChartSection.classList.toggle("hidden", !e.target.checked);
    });
    el.toggleCompactMode.addEventListener("change", e => {
        document.body.classList.toggle("compact-table", e.target.checked);
    });

    // Overview card quick-filter clicks
    document.querySelectorAll(".stat-card[data-stat-filter]").forEach(card => {
        card.addEventListener("click", () => {
            state.statusFilter = card.dataset.statFilter;
            el.statusFilterSelect.value = state.statusFilter;
            state.currentPage = 1;
            renderEmployeeTable();
        });
    });
    document.getElementById("departmentsCard").addEventListener("click", () => {
        el.moreFiltersMenu.classList.remove("hidden");
        el.moreFiltersBtn.setAttribute("aria-expanded", "true");
    });

    // Chart Year filter
    el.chartYearSelect.addEventListener("change", e => {
        state.chartYear = e.target.value;
        renderHiresExitsChart();
    });

    // Joined Date filter popover
    el.joinedDateFilterBtn.addEventListener("click", e => {
        e.stopPropagation();
        const isOpen = !el.joinedDateMenu.classList.contains("hidden");
        closePopovers();
        if (!isOpen) {
            el.joinedDateMenu.classList.remove("hidden");
            el.joinedDateFilterBtn.setAttribute("aria-expanded", "true");
        }
    });

    el.joinedDateMenu.addEventListener("click", e => {
        const opt = e.target.closest(".popover-option[data-date-range]");
        if (!opt) return;
        state.dateRange = opt.dataset.dateRange;
        el.joinedDateMenu.querySelectorAll(".popover-option").forEach(o => o.classList.remove("active"));
        opt.classList.add("active");
        el.joinedDateLabel.textContent = state.dateRange === "ALL" ? "Joined Date" : opt.textContent;
        state.currentPage = 1;
        closePopovers();
        renderEmployeeTable();
    });

    // Status & More filters
    el.statusFilterSelect.addEventListener("change", e => {
        state.statusFilter = e.target.value;
        state.currentPage = 1;
        renderEmployeeTable();
    });

    el.moreFiltersBtn.addEventListener("click", e => {
        e.stopPropagation();
        const isOpen = !el.moreFiltersMenu.classList.contains("hidden");
        closePopovers();
        if (!isOpen) {
            el.moreFiltersMenu.classList.remove("hidden");
            el.moreFiltersBtn.setAttribute("aria-expanded", "true");
        }
    });
    el.moreFiltersMenu.addEventListener("click", e => e.stopPropagation());

    el.departmentFilterSelect.addEventListener("change", e => {
        state.departmentFilter = e.target.value;
        el.moreFiltersLabel.textContent = state.departmentFilter === "ALL" ? "More" : state.departmentFilter;
        state.currentPage = 1;
        renderEmployeeTable();
    });

    el.sortOrderSelect.addEventListener("change", e => {
        state.sortOrder = e.target.value;
        state.currentPage = 1;
        renderEmployeeTable();
    });

    el.clearAllFiltersBtn.addEventListener("click", () => {
        state.searchQuery = "";
        state.dateRange = "ALL";
        state.statusFilter = "ALL";
        state.departmentFilter = "ALL";
        state.sortOrder = "ID_ASC";
        state.currentPage = 1;
        el.sidebarSearch.value = "";
        el.tableSearch.value = "";
        el.joinedDateLabel.textContent = "Joined Date";
        el.joinedDateMenu.querySelectorAll(".popover-option").forEach(o => {
            o.classList.toggle("active", o.dataset.dateRange === "ALL");
        });
        el.statusFilterSelect.value = "ALL";
        el.departmentFilterSelect.value = "ALL";
        el.sortOrderSelect.value = "ID_ASC";
        el.moreFiltersLabel.textContent = "More";
        closePopovers();
        renderEmployeeTable();
    });

    // Table checkboxes & row action menu
    el.selectAllCheckbox.addEventListener("change", e => {
        const checkboxes = el.employeeTableBody.querySelectorAll(".row-checkbox");
        checkboxes.forEach(cb => {
            const id = Number(cb.dataset.id);
            cb.checked = e.target.checked;
            if (e.target.checked) state.selectedIds.add(id);
            else state.selectedIds.delete(id);
        });
        renderEmployeeTable();
    });

    el.employeeTableBody.addEventListener("change", e => {
        const cb = e.target.closest(".row-checkbox");
        if (!cb) return;
        const id = Number(cb.dataset.id);
        if (cb.checked) state.selectedIds.add(id);
        else state.selectedIds.delete(id);
        renderEmployeeTable();
    });

    el.employeeTableBody.addEventListener("click", e => {
        const dotsBtn = e.target.closest("button[data-dots-id]");
        if (!dotsBtn) return;
        e.stopPropagation();

        const id = Number(dotsBtn.dataset.dotsId);
        const isSame = state.activeRowMenuId === id && !el.rowActionMenu.classList.contains("hidden");
        closePopovers();
        if (isSame) {
            state.activeRowMenuId = null;
            return;
        }

        state.activeRowMenuId = id;
        const rect = dotsBtn.getBoundingClientRect();
        el.rowActionMenu.classList.remove("hidden");
        const menuWidth = el.rowActionMenu.offsetWidth || 164;
        const maxLeft = Math.max(12, window.innerWidth - menuWidth - 12);
        el.rowActionMenu.style.top = `${Math.min(rect.bottom + 4, window.innerHeight - 130)}px`;
        el.rowActionMenu.style.left = `${Math.min(maxLeft, Math.max(12, rect.right - menuWidth))}px`;
    });

    el.rowActionMenu.addEventListener("click", e => {
        const btn = e.target.closest("button[data-menu-action]");
        if (!btn) return;
        const emp = state.employees.find(item => item.id === state.activeRowMenuId);
        closePopovers();
        if (!emp) return;

        const action = btn.dataset.menuAction;
        if (action === "view") openViewModal(emp);
        else if (action === "edit") openEmployeeModal(emp);
        else if (action === "delete") openDeleteModal(emp);
    });

    // Pagination
    el.paginationControls.addEventListener("click", e => {
        const btn = e.target.closest("button[data-page]");
        if (!btn || btn.disabled) return;
        state.currentPage = Number(btn.dataset.page);
        renderEmployeeTable();
    });

    // Export / Import / New Employee
    el.exportCsvBtn.addEventListener("click", exportFilteredCsv);
    el.importCsvBtn.addEventListener("click", () => el.csvImportInput.click());
    el.csvImportInput.addEventListener("change", e => handleCsvImport(e.target.files?.[0]));
    document.getElementById("newEmployeeBtn").addEventListener("click", () => openEmployeeModal());

    // Employee Add/Edit Modal
    document.getElementById("closeEmployeeModalBtn").addEventListener("click", closeEmployeeModal);
    document.getElementById("cancelEmployeeModalBtn").addEventListener("click", closeEmployeeModal);
    el.employeeModal.addEventListener("click", e => {
        if (e.target === el.employeeModal) closeEmployeeModal();
    });

    el.choosePhotoBtn.addEventListener("click", () => el.empPhotoInput.click());
    el.removePhotoBtn.addEventListener("click", () => setModalPhotoPreview(null));
    el.empPhotoInput.addEventListener("change", e => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!["image/jpeg", "image/png"].includes(file.type)) {
            el.employeeFormError.textContent = "Please choose a JPG or PNG image.";
            el.employeeFormError.classList.remove("hidden");
            return;
        }
        if (file.size > MAX_PHOTO_BYTES) {
            el.employeeFormError.textContent = "Image must be 2MB or smaller.";
            el.employeeFormError.classList.remove("hidden");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => setModalPhotoPreview(reader.result);
        reader.readAsDataURL(file);
    });
    el.employeeForm.addEventListener("submit", handleEmployeeFormSubmit);

    // View Modal
    document.getElementById("closeViewModalBtn").addEventListener("click", closeViewModal);
    document.getElementById("closeViewModalFooterBtn").addEventListener("click", closeViewModal);
    el.editFromViewBtn.addEventListener("click", () => {
        const emp = state.employees.find(e => e.id === state.viewingId);
        closeViewModal();
        if (emp) openEmployeeModal(emp);
    });
    el.viewModal.addEventListener("click", e => {
        if (e.target === el.viewModal) closeViewModal();
    });

    // Delete Modal
    document.getElementById("cancelDeleteBtn").addEventListener("click", closeDeleteModal);
    el.confirmDeleteBtn.addEventListener("click", confirmDeleteEmployee);
    el.deleteModal.addEventListener("click", e => {
        if (e.target === el.deleteModal) closeDeleteModal();
    });

    // Settings
    document.getElementById("testHealthBtn").addEventListener("click", async () => {
        const ok = await checkApiHealth();
        showToast(ok ? "Spring Boot API is healthy." : "Spring Boot API is unreachable.", ok ? "success" : "error");
    });
    el.rowsPerPageSelect.addEventListener("change", e => {
        state.pageSize = Number(e.target.value) || 5;
        state.currentPage = 1;
        renderEmployeeTable();
        showToast(`Showing ${state.pageSize} rows per page.`);
    });

    document.addEventListener("click", closePopovers);
}

/* ==================== INIT ==================== */
bindEvents();
loadEmployees();
window.setInterval(updateLastUpdatedDisplay, 30000);
