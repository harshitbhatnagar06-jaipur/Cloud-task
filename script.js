
// Supabase Configuration
const SUPABASE_URL = "https://rijsgdnpdmvlrhjwzqyh.supabase.co";
const SUPABASE_KEY = "sb_publishable__O-7kyKB1JPAaIuARYGGbA_m7_JhfGK";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
let tasks = [];
let currentUser = null;
let isSigningUp = false;
let isLoggingIn = false;

 // Register New User
async function signup() {
    if (isSigningUp || isLoggingIn) return;

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("authMessage");
    const signupButton = document.querySelector('button[onclick="signup()"]');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Please enter a valid email address.";
        return;
    }

    if (password.length < 6) {
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    isSigningUp = true;

    if (signupButton) {
        signupButton.disabled = true;
        signupButton.textContent = "Creating account...";
        signupButton.style.opacity = "0.6";
        signupButton.style.cursor = "not-allowed";
    }

    message.style.color = "#2563eb";
    message.textContent = "Creating your account. Please wait...";

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: "https://cloud-task-mu.vercel.app/"
            }
        });

        if (error) {
            message.style.color = "#ef4444";

            if (error.code === "user_already_exists" ||
                error.message.toLowerCase().includes("already registered")) {
                message.textContent =
                    "Please try logging in or check your email for confirmation.";
            } else if (error.message.toLowerCase().includes("database error")) {
                message.textContent =
                    "Registration could not be completed. Check your inbox for a confirmation email before trying again.";
            } else if (error.status === 429) {
                message.textContent =
                    "Too many requests. Please wait before trying again.";
            } else {
                message.textContent = error.message;
            }

            return;
        }

        message.style.color = "#16a34a";

        message.textContent = data.session
            ? "Account created successfully!"
            : "Check your inbox and spam folder to confirm your email.";

    } catch (error) {
        message.style.color = "#ef4444";
        message.textContent =
            "Something went wrong. Please try again later.";
        console.error(error);

    } finally {
        isSigningUp = false;

        if (signupButton) {
            signupButton.disabled = false;
            signupButton.textContent = "Create Account";
            signupButton.style.opacity = "1";
            signupButton.style.cursor = "";
        }
    }
}

// Resend Verification Email
async function resendVerification() {
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("authMessage");
    const button = document.querySelector(
        'button[onclick="resendVerification()"]'
    );

    if (button.disabled || isSigningUp || isLoggingIn) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.style.color = "#ef4444";
        message.textContent = "Please enter a valid email address.";
        return;
    }

    button.disabled = true;
    button.textContent = "Sending...";
    message.style.color = "#2563eb";
    message.textContent = "Sending verification email...";

    try {
        const { error } = await supabaseClient.auth.resend({
            type: "signup",
            email: email,
            options: {
                emailRedirectTo: "https://cloud-task-mu.vercel.app/"
            }
        });

        if (error) {
            message.style.color = "#ef4444";
            message.textContent = error.status === 429
                ? "Please wait before requesting another email."
                : "Unable to resend email. Please try again later.";
            return;
        }

        message.style.color = "#16a34a";
        message.textContent =
            "If your account needs verification, check your inbox and spam folder.";

    } catch (error) {
        message.style.color = "#ef4444";
        message.textContent = "Connection error. Please try again.";
    } finally {
        button.disabled = false;
        button.textContent = "Resend Verification Email";
    }
}


// Login User
async function login() {
    if (isLoggingIn || isSigningUp) return;

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("authMessage");
    const loginButton = document.querySelector('button[onclick="login()"]');

    message.style.color = "#ef4444";

    if (!email || !password) {
        message.textContent = "Please enter your email and password.";
        return;
    }

    isLoggingIn = true;

    if (loginButton) {
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";
        loginButton.style.opacity = "0.6";
        loginButton.style.cursor = "not-allowed";
    }

    message.style.color = "#2563eb";
    message.textContent = "Logging into your account...";

    try {
        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            message.style.color = "#ef4444";

            if (error.code === "email_not_confirmed") {
                message.textContent =
                    "Please verify your email. Check your inbox and spam folder.";
            } else if (error.code === "invalid_credentials") {
                message.textContent =
                    "Incorrect email or password. Please try again.";
            } else if (error.status === 429) {
                message.textContent =
                    "Too many attempts. Please wait and try again.";
            } else {
                message.textContent =
                    "Login failed. Please try again.";
            }
        } else {
            message.textContent = "";
        }

    } catch (error) {
        message.style.color = "#ef4444";
        message.textContent =
            "Connection error. Please try again.";
        console.error(error);

    } finally {
        isLoggingIn = false;

        if (loginButton) {
            loginButton.disabled = false;
            loginButton.textContent = "Login";
            loginButton.style.opacity = "1";
            loginButton.style.cursor = "";
        }
    }
}


// Logout User
async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
    }
}

// Display Login Page
function showLogin() {
    currentUser = null;
    tasks = [];

    document.getElementById("authSection").style.display = "block";
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("password").value = "";
    document.getElementById("userEmail").textContent = "";

    renderTasks();
}

// Display Dashboard
function showDashboard(user) {
    currentUser = user;

    document.getElementById("authSection").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
    document.getElementById("userEmail").textContent = user.email;

    loadTasks();
}

// Load Private Tasks
async function loadTasks() {
    if (!currentUser) return;

    const userId = currentUser.id;

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("*")
        .eq("user_id", userId)
        .order("id", { ascending: false });

    if (currentUser?.id !== userId) return;

    if (error) {
        console.error(error);
        alert("Could not load tasks from cloud.");
        return;
    }

    tasks = data || [];
    renderTasks();
}

// Add New Task
async function addTask() {
    if (!currentUser) return;

    const input = document.getElementById("taskInput");
    const taskName = input.value.trim();
    const priority = document.getElementById("priority").value;
const dueDate = document.getElementById("dueDate").value || null;
    if (!taskName) {
        alert("Please enter a task.");
        return;
    }

    const { error } = await supabaseClient
        .from("tasks")
        .insert({
            task_name: taskName,
            priority: priority,
            due_date: dueDate,
            completed: false,
            user_id: currentUser.id
        });

    if (error) {
        alert(error.message);
        return;
    }

    input.value = "";
    document.getElementById("dueDate").value = "";
    loadTasks();
}

// Complete or Undo Task
async function toggleTask(id, completed) {
    if (!currentUser) return;

    const { error } = await supabaseClient
        .from("tasks")
        .update({ completed: !completed })
        .eq("id", id)
        .eq("user_id", currentUser.id);

    if (error) {
        alert(error.message);
        return;
    }

    loadTasks();
}

// Delete Task
async function deleteTask(id) {
    if (!currentUser) return;

    const { error } = await supabaseClient
        .from("tasks")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUser.id);

    if (error) {
        alert(error.message);
        return;
    }

    loadTasks();
}

// Open Edit Task Dialog
function openEditModal(id) {
    if (!currentUser) return;

    const task = tasks.find(
        task => String(task.id) === String(id)
    );

    if (!task) return;

    document.getElementById("editTaskId").value = task.id;
    document.getElementById("editTaskName").value = task.task_name;
    document.getElementById("editTaskPriority").value = task.priority;
    document.getElementById("editTaskDueDate").value = task.due_date || "";
    document.getElementById("editTaskMessage").textContent = "";

    document.getElementById("editTaskModal").showModal();
}

// Close Edit Task Dialog
function closeEditModal() {
    document.getElementById("editTaskModal").close();
}

// Save Edited Task
async function saveEditedTask(event) {
    event.preventDefault();

    if (!currentUser) return;

    const id = document.getElementById("editTaskId").value;
    const taskName = document.getElementById("editTaskName").value.trim();
    const priority = document.getElementById("editTaskPriority").value;
    const dueDate = document.getElementById("editTaskDueDate").value || null;
    const message = document.getElementById("editTaskMessage");
    const button = document.getElementById("saveEditButton");
    const userId = currentUser.id;

    if (button.disabled) return;

    if (!taskName) {
        message.style.color = "#ef4444";
        message.textContent = "Please enter a task name.";
        return;
    }

    if (!["Low", "Medium", "High"].includes(priority)) {
        message.style.color = "#ef4444";
        message.textContent = "Please select a valid priority.";
        return;
    }

    button.disabled = true;
    button.textContent = "Saving...";

    message.style.color = "#2563eb";
    message.textContent = "Updating your task...";

    try {
        const { data, error } = await supabaseClient
            .from("tasks")
           
.update({
    task_name: taskName,
    priority: priority,
    due_date: dueDate
})

            .eq("id", id)
            .eq("user_id", userId)
            .select("id")
            .single();

        if (currentUser?.id !== userId) return;

        if (error || !data) {
            message.style.color = "#ef4444";
            message.textContent = "Unable to update task.";
            return;
        }

        closeEditModal();
        await loadTasks();

    } catch (error) {
        message.style.color = "#ef4444";
        message.textContent = "Connection error. Please try again.";
        console.error(error);

    } finally {
        button.disabled = false;
        button.textContent = "Save Changes";
    }
}

// Search and Filter Tasks
function getFilteredTasks() {
    const search = document
        .getElementById("searchTask")
        .value.trim().toLowerCase();

    const priority = document
        .getElementById("filterPriority").value;

    const status = document
        .getElementById("filterStatus").value;

    return tasks.filter(task => {

        const matchesSearch = task.task_name
            .toLowerCase().includes(search);

        const matchesPriority =
            priority === "All" ||
            task.priority === priority;

        const matchesStatus =
            status === "All" ||
            (status === "Completed" && task.completed) ||
            (status === "Pending" && !task.completed);

        return matchesSearch &&
               matchesPriority &&
               matchesStatus;
    });
}

// Sort Tasks
function getSortedTasks(taskArray) {

    const sortBy = document.getElementById("sortTasks").value;

    const priorityOrder = {
        High: 3,
        Medium: 2,
        Low: 1
    };

    return [...taskArray].sort((a, b) => {

        switch (sortBy) {

            case "newest":
                return new Date(b.created_at) -
                       new Date(a.created_at);

            case "oldest":
                return new Date(a.created_at) -
                       new Date(b.created_at);

            case "priority":
                return priorityOrder[b.priority] -
                       priorityOrder[a.priority];

            case "deadline":
                if (!a.due_date && !b.due_date) return 0;
                if (!a.due_date) return 1;
                if (!b.due_date) return -1;

                return a.due_date.localeCompare(b.due_date);

            case "az":
                return a.task_name.localeCompare(b.task_name);

            case "za":
                return b.task_name.localeCompare(a.task_name);

            default:
                return 0;
        }
    });
}

// Smart Deadline Calculation

function getDeadlineStatus(task) {

    if (!task.due_date) return null;

    if (task.completed) {
        return {
            label: "Completed",
            className: "deadline-completed"
        };
    }

    const today = new Date();

    const todayUTC = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    const [year, month, day] =
        task.due_date.split("-").map(Number);

    const dueUTC = Date.UTC(year, month - 1, day);

    const daysRemaining = Math.round(
        (dueUTC - todayUTC) / 86400000
    );

    if (daysRemaining < 0) {
        const days = Math.abs(daysRemaining);

        return {
            label: `${days} ${days === 1 ? "day" : "days"} overdue`,
            className: "deadline-overdue"
        };
    }

    if (daysRemaining === 0) {
        return {
            label: "Due Today",
            className: "deadline-today"
        };
    }

    if (daysRemaining === 1) {
        return {
            label: "Due Tomorrow",
            className: "deadline-tomorrow"
        };
    }

    return {
        label: `${daysRemaining} days remaining`,
        className: "deadline-upcoming"
    };
}


// Display Tasks Safely
function renderTasks() {
    const taskList = document.getElementById("taskList");
    taskList.replaceChildren();

    
const filteredTasks = getSortedTasks(getFilteredTasks());


// Display Filter Results
document.getElementById("filterResults").textContent =
    `Showing ${filteredTasks.length} of ${tasks.length} tasks`;

// Display Empty Results Message
if (filteredTasks.length === 0) {
    const emptyMessage = document.createElement("li");

    emptyMessage.className = "empty-state";

    emptyMessage.textContent = tasks.length === 0
        ? "No tasks yet. Add your first task!"
        : "No matching tasks found. Try changing your filters.";

    taskList.appendChild(emptyMessage);
}

    filteredTasks.forEach(task => {
       const li = document.createElement("li");

li.className = `task-card task-priority-${task.priority.toLowerCase()}`;

if (task.completed) {
    li.classList.add("task-completed");
}

const name = document.createElement("div");

name.className = "task-content";

       

// Task Name and Priority Badge

const taskTitle = document.createElement("span");

taskTitle.className = "task-title";
taskTitle.textContent = task.task_name;

const priorityBadge = document.createElement("span");

priorityBadge.className = `priority-badge priority-${task.priority.toLowerCase()}`;

priorityBadge.textContent = task.priority;

const taskHeader = document.createElement("div");

taskHeader.className = "task-header";

taskHeader.append(taskTitle, priorityBadge);

name.appendChild(taskHeader);


if (task.due_date) {
    const deadline = document.createElement("small");

    deadline.className = "task-deadline";

    const [year, month, day] = task.due_date.split("-");

    deadline.textContent = `📅 Due: ${day}/${month}/${year}`;

    name.appendChild(deadline);
    // Smart Deadline Indicator

const status = getDeadlineStatus(task);

if (status) {

    const indicator = document.createElement("small");

    indicator.className = `deadline-indicator ${status.className}`;

    indicator.textContent = status.label;

    name.appendChild(indicator);
}
}


      if (task.completed) {
    taskTitle.classList.add("completed-title");
}

        const buttons = document.createElement("div");
buttons.className = "task-actions";
        const doneButton = document.createElement("button");
        doneButton.textContent = task.completed ? "↶ Undo" : "✓ Done";

doneButton.className = task.completed
    ? "task-action-btn undo-btn"
    : "task-action-btn done-btn";
        doneButton.onclick = () => toggleTask(task.id, task.completed);
const editButton = document.createElement("button");
editButton.textContent = "✎ Edit";
editButton.className = "task-action-btn edit-btn";
editButton.onclick = () => openEditModal(task.id);
        const deleteButton = document.createElement("button");
      deleteButton.textContent = "✕ Delete";
deleteButton.className = "task-action-btn delete-btn";
        deleteButton.onclick = () => deleteTask(task.id);

       buttons.append(doneButton, editButton, deleteButton);
        li.append(name, buttons);
        taskList.appendChild(li);
    });

    updateStats();
}


function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    // Update Statistics Cards

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

    // Calculate Completion Percentage

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Update Progress Bar

    document.getElementById("progressPercentage").textContent =
        `${percentage}%`;

    document.getElementById("progressFill").style.width =
        `${percentage}%`;

    document.getElementById("progressText").textContent =
        `${completed} of ${total} tasks completed`;

    // Update Accessibility Attribute

    document.getElementById("taskProgress").setAttribute(
        "aria-valuenow",
        String(percentage)
    );
    updateAnalytics();
}
// Productivity Analytics Calculations

function updateAnalytics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const overdue = tasks.filter(task =>
        !task.completed &&
        getDeadlineStatus(task)?.className === "deadline-overdue"
    ).length;

    const pending = total - completed - overdue;

    const completionRate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Update Analytics Summary

    document.getElementById("analyticsCompletion").textContent =
        `${completionRate}%`;

    document.getElementById("analyticsOverdue").textContent =
        overdue;

    // Update Task Distribution

    document.getElementById("analyticsTotal").textContent =
        total;

    document.getElementById("analyticsCompleted").textContent =
        completed;

    document.getElementById("analyticsPending").textContent =
        pending;

    document.getElementById("analyticsOverdueCount").textContent =
        overdue;
    // Dynamic Donut Chart

    const donut = document.getElementById("analyticsDonut");

    if (total === 0) {

        donut.style.background = "";

    } else {

        const completedPercent = (completed / total) * 100;

        const pendingPercent = (pending / total) * 100;

        const pendingEnd = completedPercent + pendingPercent;

        donut.style.background = `conic-gradient(
            #16a34a 0% ${completedPercent}%,
            #f59e0b ${completedPercent}% ${pendingEnd}%,
            #ef4444 ${pendingEnd}% 100%
        )`;

    }
    // Priority Distribution Calculations

    const high = tasks.filter(
        task => task.priority === "High"
    ).length;

    const medium = tasks.filter(
        task => task.priority === "Medium"
    ).length;

    const low = tasks.filter(
        task => task.priority === "Low"
    ).length;

    // Update Priority Counts

    document.getElementById("analyticsHigh").textContent = high;

    document.getElementById("analyticsMedium").textContent = medium;

    document.getElementById("analyticsLow").textContent = low;

    // Calculate Priority Percentages

    const highPercent = total === 0 ? 0 : (high / total) * 100;

    const mediumPercent = total === 0 ? 0 : (medium / total) * 100;

    const lowPercent = total === 0 ? 0 : (low / total) * 100;

    // Update Priority Bars

    document.getElementById("highPriorityBar").style.width = `${highPercent}%`;

document.getElementById("mediumPriorityBar").style.width = `${mediumPercent}%`;

document.getElementById("lowPriorityBar").style.width = `${lowPercent}%`;
}



// Monitor Authentication State
supabaseClient.auth.onAuthStateChange((event, session) => {
    setTimeout(() => {
        if (session?.user) {
            showDashboard(session.user);
        } else {
            showLogin();
        }
    }, 0);
});
// Handle Edit Task Form Submission
document.getElementById("editTaskForm")
    .addEventListener("submit", saveEditedTask);

// Search and Filter Event Listeners

document.getElementById("searchTask")
    .addEventListener("input", renderTasks);

document.getElementById("filterPriority")
    .addEventListener("change", renderTasks);

document.getElementById("filterStatus")
    .addEventListener("change", renderTasks);

// Sorting Event Listener

document.getElementById("sortTasks")
    .addEventListener("change", renderTasks);

// Reset All Task Filters

document.getElementById("resetFilters")
    .addEventListener("click", () => {

        document.getElementById("searchTask").value = "";

        document.getElementById("filterPriority").value = "All";

        document.getElementById("filterStatus").value = "All";

document.getElementById("sortTasks").value = "newest";

        renderTasks();
    });

// =============================
// Dark Mode Functionality
// =============================

const themeToggle = document.getElementById("themeToggle");

// Apply Selected Theme

function applyTheme(theme) {

    const isDark = theme === "dark";

    document.body.classList.toggle("dark-mode", isDark);

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
    );
}

// Restore Saved Theme

let savedTheme = "light";

try {
    savedTheme = localStorage.getItem("cloudtask-theme") || "light";
} catch (error) {
    console.warn("Theme storage unavailable.");
}

applyTheme(savedTheme);

// Theme Toggle Event Listener

themeToggle.addEventListener("click", () => {

    const isDark = document.body.classList.contains("dark-mode");

    const newTheme = isDark ? "light" : "dark";

    applyTheme(newTheme);

    try {
        localStorage.setItem("cloudtask-theme", newTheme);
    } catch (error) {
        console.warn("Unable to save theme preference.");
    }
});
