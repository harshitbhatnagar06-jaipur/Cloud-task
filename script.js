const SUPABASE_URL = "https://rijsgdnpdmvlrhjwzqyh.supabase.co";
const SUPABASE_KEY = "sb_publishable__O-7kyKB1JPAaIuARYGGbA_m7_JhfGK";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let tasks = [];

async function loadTasks() {
    const { data, error } = await supabaseClient
        .from("tasks")
        .select("*")
        .order("id", { ascending: false });

    if (error) {
        console.error("Error loading tasks:", error.message);
        alert("Could not load tasks from cloud.");
        return;
    }

    tasks = data;
    displayTasks();
}

async function addTask() {
    const input = document.getElementById("taskInput");
    const priority = document.getElementById("priority").value;
    const taskName = input.value.trim();

    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }

    const { data, error } = await supabaseClient
        .from("tasks")
        .insert([
            {
                task_name: taskName,
                priority: priority,
                completed: false
            }
        ])
        .select();

    if (error) {
        console.error("Error adding task:", error.message);
        alert("Task could not be saved to the cloud.");
        return;
    }

    tasks.unshift(data[0]);
    input.value = "";
    displayTasks();
}

function displayTasks() {
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");

        const taskText = document.createElement("span");
        taskText.textContent = `${task.task_name} (${task.priority})`;

        if (task.completed) {
            taskText.classList.add("completed");
        }

        const buttons = document.createElement("div");

        const doneButton = document.createElement("button");
        doneButton.textContent = task.completed ? "Undo" : "Done";
        doneButton.onclick = () => toggleTask(task.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");
        deleteButton.onclick = () => deleteTask(task.id);

        buttons.appendChild(doneButton);
        buttons.appendChild(deleteButton);

        li.appendChild(taskText);
        li.appendChild(buttons);

        taskList.appendChild(li);
    });

    updateStats();
}

async function toggleTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const newStatus = !task.completed;

    const { error } = await supabaseClient
        .from("tasks")
        .update({ completed: newStatus })
        .eq("id", id);

    if (error) {
        console.error("Error updating task:", error.message);
        alert("Could not update task.");
        return;
    }

    task.completed = newStatus;
    displayTasks();
}

async function deleteTask(id) {
    const { error } = await supabaseClient
        .from("tasks")
        .delete()
        .eq("id", id);

    if (error) {
        console.error("Error deleting task:", error.message);
        alert("Could not delete task.");
        return;
    }

    tasks = tasks.filter(task => task.id !== id);
    displayTasks();
}

function updateStats() {
    document.getElementById("totalTasks").textContent = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent =
        tasks.length - completed;
}

// Load cloud data when website opens
loadTasks();
