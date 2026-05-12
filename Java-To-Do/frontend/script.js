const API_URL = "/api/tasks";

const state = {
    tasks: [],
    filter: "all",
    search: "",
    editingTaskId: null
};

const elements = {
    form: document.getElementById("task-form"),
    titleInput: document.getElementById("title"),
    descriptionInput: document.getElementById("description"),
    submitButton: document.getElementById("submit-btn"),
    cancelEditButton: document.getElementById("cancel-edit-btn"),
    formHeading: document.getElementById("form-heading"),
    searchInput: document.getElementById("search-input"),
    filterButtons: document.getElementById("filter-buttons"),
    taskList: document.getElementById("task-list"),
    emptyState: document.getElementById("empty-state"),
    emptyStateText: document.getElementById("empty-state-text"),
    loadingState: document.getElementById("loading-state"),
    totalCount: document.getElementById("total-count"),
    activeCount: document.getElementById("active-count"),
    completedCount: document.getElementById("completed-count"),
    toast: document.getElementById("feedback-toast"),
    toastMessage: document.getElementById("toast-message")
};

document.addEventListener("DOMContentLoaded", () => {
    elements.form.addEventListener("submit", handleFormSubmit);
    elements.cancelEditButton.addEventListener("click", resetForm);
    elements.searchInput.addEventListener("input", handleSearch);
    elements.filterButtons.addEventListener("click", handleFilterChange);

    loadTasks();
});

async function loadTasks() {
    setLoadingState(true, "Loading tasks...");

    try {
        const tasks = await request(API_URL);
        state.tasks = Array.isArray(tasks) ? tasks : [];
        updateSummaryCards();
        renderTasks();
    } catch (error) {
        state.tasks = [];
        updateSummaryCards();
        renderTasks();
        showToast(error.message || "Unable to load tasks.", "error");
    } finally {
        setLoadingState(false);
    }
}

async function handleFormSubmit(event) {
    event.preventDefault();
    elements.form.classList.add("was-validated");

    if (!elements.form.checkValidity()) {
        return;
    }

    const currentTask = state.tasks.find(task => task.id === state.editingTaskId);
    const payload = {
        title: elements.titleInput.value.trim(),
        description: elements.descriptionInput.value.trim(),
        completed: currentTask ? currentTask.completed : false
    };

    try {
        setLoadingState(true, state.editingTaskId ? "Updating task..." : "Saving task...");

        if (state.editingTaskId) {
            await request(`${API_URL}/${state.editingTaskId}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            showToast("Task updated successfully.", "success");
        } else {
            await request(API_URL, {
                method: "POST",
                body: JSON.stringify(payload)
            });
            showToast("Task created successfully.", "success");
        }

        resetForm();
        await loadTasks();
    } catch (error) {
        setLoadingState(false);
        showToast(error.message || "Unable to save the task.", "error");
    }
}

function handleSearch(event) {
    state.search = event.target.value.toLowerCase().trim();
    renderTasks();
}

function handleFilterChange(event) {
    const button = event.target.closest("[data-filter]");
    if (!button) {
        return;
    }

    state.filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(filterButton => {
        filterButton.classList.toggle("active", filterButton.dataset.filter === state.filter);
    });
    renderTasks();
}

function renderTasks() {
    const filteredTasks = getVisibleTasks();

    if (filteredTasks.length === 0) {
        elements.taskList.innerHTML = "";
        elements.emptyState.hidden = false;
        elements.emptyStateText.textContent = getEmptyStateMessage();
        return;
    }

    elements.emptyState.hidden = true;
    elements.taskList.innerHTML = filteredTasks.map(createTaskCardMarkup).join("");

    document.querySelectorAll("[data-action]").forEach(button => {
        button.addEventListener("click", handleTaskAction);
    });
}

function getVisibleTasks() {
    return state.tasks.filter(task => {
        const matchesFilter =
            state.filter === "all" ||
            (state.filter === "active" && !task.completed) ||
            (state.filter === "completed" && task.completed);

        const content = `${task.title} ${task.description || ""}`.toLowerCase();
        const matchesSearch = content.includes(state.search);

        return matchesFilter && matchesSearch;
    });
}

function createTaskCardMarkup(task) {
    const completedBadge = task.completed
        ? '<span class="badge rounded-pill text-bg-success">Completed</span>'
        : '<span class="badge rounded-pill text-bg-warning">Active</span>';

    const description = task.description
        ? `<p class="task-description mb-3">${escapeHtml(task.description)}</p>`
        : '<p class="task-description mb-3 text-secondary">No description added.</p>';

    return `
        <article class="task-item ${task.completed ? "completed" : ""}">
            <div class="d-flex flex-column flex-lg-row gap-3 justify-content-between mb-2">
                <div>
                    <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <h3 class="h5 mb-0 task-title">${escapeHtml(task.title)}</h3>
                        ${completedBadge}
                    </div>
                    <p class="task-meta mb-0">Created: ${formatDate(task.createdAt)}</p>
                </div>
            </div>
            ${description}
            <div class="task-actions">
                <button type="button" class="btn btn-outline-dark task-action" data-action="edit" data-id="${task.id}">
                    Edit
                </button>
                <button type="button" class="btn btn-outline-success task-action" data-action="complete" data-id="${task.id}" ${task.completed ? "disabled" : ""}>
                    ${task.completed ? "Completed" : "Mark Completed"}
                </button>
                <button type="button" class="btn btn-outline-danger task-action" data-action="delete" data-id="${task.id}">
                    Delete
                </button>
            </div>
        </article>
    `;
}

async function handleTaskAction(event) {
    const button = event.currentTarget;
    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "edit") {
        startEditing(taskId);
        return;
    }

    if (action === "complete") {
        await markTaskAsCompleted(taskId);
        return;
    }

    if (action === "delete") {
        await deleteTask(taskId);
    }
}

function startEditing(taskId) {
    const task = state.tasks.find(item => item.id === taskId);
    if (!task) {
        showToast("The selected task could not be found.", "error");
        return;
    }

    state.editingTaskId = taskId;
    elements.titleInput.value = task.title;
    elements.descriptionInput.value = task.description || "";
    elements.formHeading.textContent = "Edit Task";
    elements.submitButton.textContent = "Update Task";
    elements.cancelEditButton.hidden = false;
    elements.form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetForm() {
    state.editingTaskId = null;
    elements.form.reset();
    elements.form.classList.remove("was-validated");
    elements.formHeading.textContent = "Add a Task";
    elements.submitButton.textContent = "Save Task";
    elements.cancelEditButton.hidden = true;
}

async function deleteTask(taskId) {
    const confirmed = window.confirm("Are you sure you want to delete this task?");
    if (!confirmed) {
        return;
    }

    try {
        setLoadingState(true, "Deleting task...");
        await request(`${API_URL}/${taskId}`, { method: "DELETE" });

        if (state.editingTaskId === taskId) {
            resetForm();
        }

        showToast("Task deleted successfully.", "success");
        await loadTasks();
    } catch (error) {
        setLoadingState(false);
        showToast(error.message || "Unable to delete the task.", "error");
    }
}

async function markTaskAsCompleted(taskId) {
    try {
        setLoadingState(true, "Marking task as completed...");
        await request(`${API_URL}/${taskId}/complete`, { method: "PATCH" });
        showToast("Task marked as completed.", "success");
        await loadTasks();
    } catch (error) {
        setLoadingState(false);
        showToast(error.message || "Unable to mark the task as completed.", "error");
    }
}

function updateSummaryCards() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(task => task.completed).length;
    const active = total - completed;

    elements.totalCount.textContent = String(total);
    elements.activeCount.textContent = String(active);
    elements.completedCount.textContent = String(completed);
}

function setLoadingState(isLoading, message = "") {
    elements.loadingState.hidden = !isLoading;
    if (message) {
        elements.loadingState.textContent = message;
    }
}

function getEmptyStateMessage() {
    if (state.search) {
        return "No tasks match your current search.";
    }

    if (state.filter === "active") {
        return "No active tasks yet. Add a new task or complete a different filter view.";
    }

    if (state.filter === "completed") {
        return "No completed tasks yet. Mark a task as completed to see it here.";
    }

    return "Create your first task to get started.";
}

function showToast(message, variant = "info") {
    elements.toastMessage.textContent = message;
    elements.toast.classList.remove("toast-success", "toast-error", "toast-info");

    const variantClass = {
        success: "toast-success",
        error: "toast-error",
        info: "toast-info"
    }[variant] || "toast-info";

    elements.toast.classList.add(variantClass);
    bootstrap.Toast.getOrCreateInstance(elements.toast).show();
}

function formatDate(value) {
    if (!value) {
        return "Not available";
    }

    return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(new Date(value));
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

async function request(url, options = {}) {
    const config = {
        method: options.method || "GET",
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(options.headers || {})
        },
        body: options.body
    };

    const response = await fetch(url, config);

    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const message = typeof payload === "object" && payload !== null
            ? payload.message || payload.error || "Request failed."
            : payload || "Request failed.";
        throw new Error(message);
    }

    return payload;
}

