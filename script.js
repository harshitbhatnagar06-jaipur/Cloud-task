
// Supabase Configuration
const SUPABASE_URL = "https://rijsgdnpdmvlrhjwzqyh.supabase.co";
const SUPABASE_KEY = "sb_publishable__O-7kyKB1JPAaIuARYGGbA_m7_JhfGK";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let tasks = [];
let currentUser = null;

// Register New User
async function signup() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("authMessage");

    if (!email || password.length < 6) {
        message.textContent = "Enter a valid email and a password of at least 6 characters.";
        return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password
    });

    if (error) {
        message.textContent = error.message;
        return;
    }

    message.textContent = data.session
        ? "Account created successfully!"
        : "Check your email to confirm your account.";
}

// Login User
async function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("authMessage");

    const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent = "";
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

    if (!taskName) {
        alert("Please enter a task.");
        return;
    }

    const { error } = await supabaseClient
        .from("tasks")
        .insert({
            task_name: taskName,
            priority: priority,
            completed: false,
            user_id: currentUser.id
        });

    if (error) {
        alert(error.message);
        return;
    }

    input.value = "";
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

// Display Tasks Safely
function renderTasks() {
    const taskList = document.getElementById("taskList");
    taskList.replaceChildren();

    tasks.forEach(task => {
        const li = document.createElement("li");
        const name = document.createElement("span");

        name.textContent = `${task.task_name} (${task.priority})`;

        if (task.completed) {
            name.style.textDecoration = "line-through";
        }

        const buttons = document.createElement("div");

        const doneButton = document.createElement("button");
        doneButton.textContent = task.completed ? "Undo" : "Done";
        doneButton.onclick = () => toggleTask(task.id, task.completed);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.style.backgroundColor = "#ef4444";
        deleteButton.onclick = () => deleteTask(task.id);

        buttons.append(doneButton, deleteButton);
        li.append(name, buttons);
        taskList.appendChild(li);
    });

    updateStats();
}

// Update Dashboard Statistics
function updateStats() {
    const completed = tasks.filter(task => task.completed).length;

    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent =
        tasks.length - completed;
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
