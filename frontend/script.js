const API_BASE = (window.API_BASE_URL || "http://localhost:8080/api").replace(/\/$/, "");

const elements = {
    table: document.getElementById("employeeTableBody"),
    total: document.getElementById("totalEmployees"),
    active: document.getElementById("activeEmployees"),
    inactive: document.getElementById("inactiveEmployees"),
    departments: document.getElementById("departmentCount"),
    count: document.getElementById("recordCount"),
    search: document.getElementById("searchInput"),
    modal: document.getElementById("employeeModal"),
    form: document.getElementById("employeeForm"),
    modalTitle: document.getElementById("modalTitle"),
    formError: document.getElementById("formError"),
    saveButton: document.getElementById("saveButton"),
    connection: document.getElementById("connectionBanner"),
    connectionText: document.getElementById("connectionText"),
    toast: document.getElementById("toast")
};

let employees = [];
let searchTimer;

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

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
        let message = "Request failed. Please try again.";
        if (payload && typeof payload === "object") {
            message = payload.message || payload.error || message;
            if (payload.messages) {
                message = Object.values(payload.messages).join(" ");
            }
        } else if (typeof payload === "string" && payload.trim()) {
            message = payload;
        }
        throw new Error(message);
    }
    return payload;
}

function setConnection(state, message) {
    elements.connection.classList.remove("connected", "error");
    if (state) elements.connection.classList.add(state);
    elements.connectionText.textContent = message;
}

function showToast(message, isError = false) {
    elements.toast.textContent = message;
    elements.toast.classList.toggle("error", isError);
    elements.toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => elements.toast.classList.remove("show"), 3000);
}

function formatDate(dateValue) {
    if (!dateValue) return "—";
    const date = new Date(`${dateValue}T00:00:00`);
    return Number.isNaN(date.getTime()) ? dateValue :
        date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency", currency: "INR", maximumFractionDigits: 0
    }).format(Number(amount || 0));
}

function renderEmployees() {
    const activeCount = employees.filter(employee => employee.status === "ACTIVE").length;
    const departments = new Set(employees.map(employee => employee.department).filter(Boolean));

    elements.total.textContent = employees.length;
    elements.active.textContent = activeCount;
    elements.inactive.textContent = employees.length - activeCount;
    elements.departments.textContent = departments.size;
    elements.count.textContent = `${employees.length} employee${employees.length === 1 ? "" : "s"}`;

    if (!employees.length) {
        elements.table.innerHTML = `<tr><td colspan="7" class="empty-state">No employees found. Add your first employee to get started.</td></tr>`;
        return;
    }

    elements.table.innerHTML = employees.map(employee => {
        const initials = `${employee.firstName?.[0] || ""}${employee.lastName?.[0] || ""}`.toUpperCase();
        const statusClass = employee.status === "ACTIVE" ? "status-active" : "status-inactive";
        return `
            <tr>
                <td>
                    <div class="employee-cell">
                        <div class="employee-avatar">${escapeHtml(initials)}</div>
                        <div><div class="employee-name">${escapeHtml(employee.firstName)} ${escapeHtml(employee.lastName)}</div>
                        <div class="employee-email">${escapeHtml(employee.email)}</div></div>
                    </div>
                </td>
                <td>${escapeHtml(employee.department)}</td>
                <td>${escapeHtml(employee.designation)}</td>
                <td>${formatDate(employee.joiningDate)}</td>
                <td>${formatCurrency(employee.salary)}</td>
                <td><span class="status-pill ${statusClass}">${employee.status === "ACTIVE" ? "Active" : "Inactive"}</span></td>
                <td><div class="row-actions">
                    <button class="action-button" data-action="edit" data-id="${employee.id}">Edit</button>
                    <button class="action-button delete-button" data-action="delete" data-id="${employee.id}">Delete</button>
                </div></td>
            </tr>`;
    }).join("");
}

async function loadEmployees(search = "") {
    elements.table.innerHTML = `<tr><td colspan="7" class="empty-state">Loading employees…</td></tr>`;
    try {
        const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
        employees = await apiRequest(`/employees${query}`);
        renderEmployees();
        setConnection("connected", "Connected to Spring Boot API • Employee data is loaded from MySQL.");
    } catch (error) {
        employees = [];
        renderEmployees();
        setConnection("error", `API connection failed: ${error.message}`);
        elements.table.innerHTML = `<tr><td colspan="7" class="empty-state">Could not load employees. Check the backend URL and that the Spring Boot API is running.</td></tr>`;
    }
}

function openModal(employee = null) {
    elements.form.reset();
    elements.formError.classList.add("hidden");
    document.getElementById("employeeId").value = employee?.id || "";
    elements.modalTitle.textContent = employee ? "Edit employee" : "Add employee";
    elements.saveButton.textContent = employee ? "Update employee" : "Save employee";

    if (employee) {
        for (const field of ["firstName", "lastName", "email", "phone", "department",
            "designation", "salary", "joiningDate", "status"]) {
            document.getElementById(field).value = employee[field] ?? "";
        }
    } else {
        document.getElementById("joiningDate").value = new Date().toISOString().slice(0, 10);
        document.getElementById("status").value = "ACTIVE";
    }

    elements.modal.classList.remove("hidden");
    document.getElementById("firstName").focus();
}

function closeModal() {
    elements.modal.classList.add("hidden");
}

function getFormData() {
    return {
        firstName: document.getElementById("firstName").value.trim(),
        lastName: document.getElementById("lastName").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim() || null,
        department: document.getElementById("department").value,
        designation: document.getElementById("designation").value.trim(),
        salary: Number(document.getElementById("salary").value),
        joiningDate: document.getElementById("joiningDate").value,
        status: document.getElementById("status").value
    };
}

async function saveEmployee(event) {
    event.preventDefault();
    elements.formError.classList.add("hidden");

    if (!elements.form.reportValidity()) return;

    const id = document.getElementById("employeeId").value;
    const method = id ? "PUT" : "POST";
    const path = id ? `/employees/${id}` : "/employees";
    elements.saveButton.disabled = true;
    elements.saveButton.textContent = "Saving…";

    try {
        await apiRequest(path, { method, body: JSON.stringify(getFormData()) });
        closeModal();
        showToast(id ? "Employee updated successfully." : "Employee added successfully.");
        await loadEmployees(elements.search.value);
    } catch (error) {
        elements.formError.textContent = error.message;
        elements.formError.classList.remove("hidden");
    } finally {
        elements.saveButton.disabled = false;
        elements.saveButton.textContent = id ? "Update employee" : "Save employee";
    }
}

async function handleTableAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const employee = employees.find(item => item.id === id);
    if (!employee) return;

    if (button.dataset.action === "edit") {
        openModal(employee);
        return;
    }

    if (button.dataset.action === "delete") {
        const confirmed = window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This cannot be undone.`);
        if (!confirmed) return;

        try {
            await apiRequest(`/employees/${id}`, { method: "DELETE" });
            showToast("Employee deleted successfully.");
            await loadEmployees(elements.search.value);
        } catch (error) {
            showToast(error.message, true);
        }
    }
}

document.getElementById("addEmployeeButton").addEventListener("click", () => openModal());
document.getElementById("closeModalButton").addEventListener("click", closeModal);
document.getElementById("cancelButton").addEventListener("click", closeModal);
document.getElementById("refreshButton").addEventListener("click", () => loadEmployees(elements.search.value));
elements.form.addEventListener("submit", saveEmployee);
elements.table.addEventListener("click", handleTableAction);

elements.search.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => loadEmployees(elements.search.value), 300);
});

elements.modal.addEventListener("click", event => {
    if (event.target === elements.modal) closeModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
});

loadEmployees();
