// lakshya - simple student task planner

// 1. Select the HTML elements we need.
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");

// 2. Load saved tasks from the browser.
let tasks = JSON.parse(localStorage.getItem("taskoraTasks")) || [];
let currentFilter = "all";

// 3. Show today's date.
document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });

// 4. Save the tasks array in Local Storage.
function saveTasks() {
  localStorage.setItem("taskoraTasks", JSON.stringify(tasks));
}

// 5. Display tasks on the page.
function showTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();

  // Select tasks according to the chosen filter and search text.
  const visibleTasks = tasks.filter(function(task) {
    const matchesSearch = task.name.toLowerCase().includes(searchText);

    if (currentFilter === "active") {
      return !task.completed && matchesSearch;
    }

    if (currentFilter === "completed") {
      return task.completed && matchesSearch;
    }

    return matchesSearch;
  });

  // Create one list item for every visible task.
  visibleTasks.forEach(function(task) {
    const li = document.createElement("li");
    li.className = "task-item";

    if (task.completed) {
      li.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task as complete");

    // When checkbox changes, update the task status.
    checkbox.addEventListener("change", function() {
      task.completed = checkbox.checked;
      saveTasks();
      showTasks();
    });

    const info = document.createElement("div");
    info.className = "task-info";

    const name = document.createElement("p");
    name.className = "task-name";
    name.textContent = task.name;

    const details = document.createElement("div");
    details.className = "task-details";

    const category = document.createElement("span");
    category.className = "task-category";
    category.textContent = task.category;

    const dueDate = document.createElement("span");
    dueDate.textContent = task.date ? "Due: " + task.date : "No due date";

    details.appendChild(category);
    details.appendChild(dueDate);
    info.appendChild(name);
    info.appendChild(details);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    // Delete this task when the button is clicked.
    deleteButton.addEventListener("click", function() {
      tasks = tasks.filter(function(item) {
        return item.id !== task.id;
      });

      saveTasks();
      showTasks();
    });

    li.appendChild(checkbox);
    li.appendChild(info);
    li.appendChild(deleteButton);
    taskList.appendChild(li);
  });

  // Show the empty message when no task matches.
  document.getElementById("emptyMessage").classList.toggle(
    "show",
    visibleTasks.length === 0
  );

  updateStatistics();
}

// 6. Update the dashboard numbers and progress bar.
function updateStatistics() {
  const total = tasks.length;
  const completed = tasks.filter(function(task) {
    return task.completed;
  }).length;

  const remaining = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("remainingTasks").textContent = remaining;
  document.getElementById("taskCount").textContent =
    total + (total === 1 ? " task" : " tasks");

  document.getElementById("progressPercent").textContent = percentage + "%";
  document.getElementById("progressBar").style.width = percentage + "%";

  document.getElementById("progressNote").textContent =
    total === 0
      ? "Add a task to get started."
      : percentage === 100
        ? "Excellent! You completed every task."
        : "Keep going. Every completed task is progress.";
}

// 7. Add a new task when the form is submitted.
taskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const taskName = taskInput.value.trim();

  if (taskName === "") {
    alert("Please enter a task name.");
    return;
  }

  const newTask = {
    id: Date.now(),
    name: taskName,
    category: categoryInput.value,
    date: dateInput.value,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();

  taskForm.reset();
  showTasks();
  taskInput.focus();
});

// 8. Change the task filter when a filter button is clicked.
const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach(function(button) {
  button.addEventListener("click", function() {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(function(item) {
      item.classList.remove("active");
    });

    button.classList.add("active");
    showTasks();
  });
});

// 9. Search tasks while the user types.
searchInput.addEventListener("input", showTasks);

// 10. Display saved tasks when the page first opens.
showTasks();
