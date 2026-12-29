"use strict";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskError = document.querySelector("#taskError");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");

const totalTasks = document.querySelector("#totalTasks");
const completedTasks = document.querySelector("#completedTasks");
const pendingTasks = document.querySelector("#pendingTasks");
const taskCount = document.querySelector("#taskCount");

const addTaskBtn = document.querySelector("#addTaskBtn");
const filterBtns = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let selectedFilter = "all";

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
  const inputText = taskInput.value.trim();

  if (inputText === "") {
    taskError.textContent = "Please enter a task";
    taskInput.focus();
    return;
  }

  const newTask = {
    id: crypto.randomUUID(),
    text: inputText,
    completed: false,
  };

  tasks.push(newTask);

  taskInput.value = "";
  taskError.textContent = "";

  saveTasks();
  renderTasks();

  taskInput.focus();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);

  if (!task) return;

  task.completed = !task.completed;

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const task = tasks.find((t) => t.id === id);

  if (!task) return;

  tasks = tasks.filter((t) => t.id !== id);

  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find((t) => t.id === id);

  if (!task) return;

  const updatedText = prompt("Enter your updated task:", task.text);

  if (updatedText === null) return;

  if (updatedText.trim() === "") {
    alert("Task cannot be empty!");
    return;
  }

  task.text = updatedText.trim();

  saveTasks();
  renderTasks();
}

function filterTasks(filter) {
  selectedFilter = filter;

  filterBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === selectedFilter);
  });

  renderTasks();
}

function updateStats() {
  const total = tasks.length;

  const completed = tasks.filter((task) => task.completed).length;

  const pending = total - completed;

  totalTasks.textContent = total;
  completedTasks.textContent = completed;
  pendingTasks.textContent = pending;

  if (taskCount) {
    taskCount.textContent = total;
  }
}

function renderTasks() {
  taskList.textContent = "";

  let filteredTasks = tasks;

  if (selectedFilter === "active") {
    filteredTasks = tasks.filter((task) => !task.completed);
  } else if (selectedFilter === "completed") {
    filteredTasks = tasks.filter((task) => task.completed);
  }

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.classList.add("task-item");

    if (task.completed) {
      li.classList.add("completed");
    }

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");
    checkbox.checked = task.completed;

    checkbox.addEventListener("change", () => {
      toggleTask(task.id);
    });

    const taskText = document.createElement("span");

    taskText.classList.add("task-text");
    taskText.textContent = task.text;

    const editBtn = document.createElement("button");

    editBtn.textContent = "Edit";
    editBtn.classList.add("task-action-btn");

    editBtn.addEventListener("click", () => {
      editTask(task.id);
    });

    const deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("task-action-btn", "delete");

    deleteBtn.addEventListener("click", () => {
      deleteTask(task.id);
    });

    const actions = document.createElement("div");

    actions.classList.add("task-actions");

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(taskText);
    li.appendChild(actions);

    taskList.appendChild(li);
  });

  if (filteredTasks.length === 0) {
    emptyState.style.display = "block";

    if (tasks.length === 0) {
      emptyState.textContent = "No tasks yet. Add your first task!";
    } else {
      emptyState.textContent = "No tasks found in this filter.";
    }
  } else {
    emptyState.style.display = "none";
  }

  updateStats();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask();
});

taskInput.addEventListener("input", () => {
  taskError.textContent = "";
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterTasks(btn.dataset.filter);
  });
});

filterTasks("all");
