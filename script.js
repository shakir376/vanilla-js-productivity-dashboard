// ===========================
// Utility Helpers
// ===========================

/**
 * Format seconds as MM:SS string.
 * @param {number} totalSeconds
 * @returns {string}
 */
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${mm}:${ss}`;
}

/**
 * Safe JSON parse from localStorage.
 */
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors (e.g., quota)
  }
}

// ===========================
// Motivational Quote
// ===========================

function initQuote() {
  const quotes = [
    "Small steps every day lead to big results.",
    "Discipline is just choosing between what you want now and what you want most.",
    "Done is better than perfect.",
    "Focus on the next meaningful action.",
    "Your future is built by what you do today, not tomorrow.",
    "You don’t need more time, you need more focus.",
    "Every deep work session is a vote for the person you’re becoming.",
  ];

  const el = document.getElementById("quote");
  if (!el) return;
  const index = Math.floor(Math.random() * quotes.length);
  el.textContent = quotes[index];
}

// ===========================
// Theme (Light / Dark)
// ===========================

function initTheme() {
  const THEME_KEY = "productivity-theme";
  const storedTheme = loadFromStorage(THEME_KEY, "light");
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");

  function applyTheme(theme) {
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    if (toggleBtn) {
      const iconSpan = toggleBtn.querySelector(".theme-icon");
      const textSpan = toggleBtn.querySelector(".theme-text");
      if (iconSpan && textSpan) {
        if (theme === "dark") {
          iconSpan.textContent = "☀️";
          textSpan.textContent = "Light";
        } else {
          iconSpan.textContent = "🌙";
          textSpan.textContent = "Dark";
        }
      }
    }
  }

  applyTheme(storedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.classList.contains("dark")
        ? "dark"
        : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveToStorage(THEME_KEY, next);
    });
  }
}

// ===========================
// Pomodoro Timer
// ===========================

function initTimer() {
  const display = document.getElementById("timerDisplay");
  const startBtn = document.getElementById("startTimer");
  const pauseBtn = document.getElementById("pauseTimer");
  const resetBtn = document.getElementById("resetTimer");
  const minutesInput = document.getElementById("timerMinutes");
  const soundToggle = document.getElementById("soundToggle");

  if (
    !display ||
    !startBtn ||
    !pauseBtn ||
    !resetBtn ||
    !minutesInput ||
    !soundToggle
  ) {
    return;
  }

  let durationSeconds = 25 * 60;
  let remainingSeconds = durationSeconds;
  let timerId = null;
  let isRunning = false;

  function updateDisplay() {
    display.textContent = formatTime(remainingSeconds);
  }

  function readDurationFromInput() {
    const minutes = parseInt(minutesInput.value, 10);
    if (!isNaN(minutes) && minutes > 0) {
      durationSeconds = minutes * 60;
    } else {
      durationSeconds = 25 * 60;
      minutesInput.value = "25";
    }
  }

  function setToDuration() {
    readDurationFromInput();
    remainingSeconds = durationSeconds;
    updateDisplay();
  }

  function clearTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    isRunning = false;
  }

  function playBeep() {
    if (!("AudioContext" in window || "webkitAudioContext" in window)) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.15;

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 900);
  }

  function onTick() {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      updateDisplay();
    } else {
      clearTimer();
      if (soundToggle.checked) {
        playBeep();
      }
      alert("Time is up! Great job focusing.");
    }
  }

  startBtn.addEventListener("click", () => {
    if (isRunning) return;
    if (remainingSeconds <= 0) {
      setToDuration();
    }
    isRunning = true;
    timerId = setInterval(onTick, 1000);
  });

  pauseBtn.addEventListener("click", () => {
    clearTimer();
  });

  resetBtn.addEventListener("click", () => {
    clearTimer();
    setToDuration();
  });

  minutesInput.addEventListener("change", () => {
    if (!isRunning) {
      setToDuration();
    }
  });

  // Initial display
  updateDisplay();
}

// ===========================
// To-Do List with Progress
// ===========================

function initTodo() {
  const STORAGE_KEY = "productivity-todos";
  const form = document.getElementById("todoForm");
  const input = document.getElementById("todoInput");
  const list = document.getElementById("todoList");
  const stats = document.getElementById("taskStats");

  if (!form || !input || !list || !stats) return;

  /**
   * @typedef {{ id: string; text: string; completed: boolean }} TodoItem
   */

  /** @type {TodoItem[]} */
  let todos = loadFromStorage(STORAGE_KEY, []);

  function updateStats() {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    stats.textContent = `${completed} completed / ${total} total`;
  }

  function persist() {
    saveToStorage(STORAGE_KEY, todos);
    updateStats();
  }

  function createTodoElement(item) {
    const li = document.createElement("li");
    li.className = "todo-item";
    if (item.completed) {
      li.classList.add("completed");
    }
    li.dataset.id = item.id;

    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = item.completed;

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = item.text;
    if (item.completed) {
      span.classList.add("completed");
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "todo-delete";
    deleteBtn.type = "button";
    deleteBtn.textContent = "✕";
    deleteBtn.setAttribute("aria-label", "Delete task");

    label.appendChild(checkbox);
    label.appendChild(span);

    li.appendChild(label);
    li.appendChild(deleteBtn);

    // Event listeners
    checkbox.addEventListener("change", () => {
      item.completed = checkbox.checked;
      span.classList.toggle("completed", item.completed);
      li.classList.toggle("completed", item.completed);
      persist();
    });

    deleteBtn.addEventListener("click", () => {
      li.style.opacity = "0";
      li.style.transform = "translateY(4px)";
      setTimeout(() => {
        todos = todos.filter((t) => t.id !== item.id);
        li.remove();
        persist();
      }, 160);
    });

    return li;
  }

  function renderAll() {
    list.innerHTML = "";
    todos.forEach((item) => {
      const el = createTodoElement(item);
      list.appendChild(el);
    });
    updateStats();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const newItem = {
      id: String(Date.now()),
      text,
      completed: false,
    };
    todos.unshift(newItem);
    const el = createTodoElement(newItem);
    list.insertBefore(el, list.firstChild);
    input.value = "";
    input.focus();
    persist();
  });

  renderAll();
}

// ===========================
// Calendar with Notes
// ===========================

function initCalendar() {
  const STORAGE_KEY = "productivity-calendar-notes";
  const prevBtn = document.getElementById("prevMonth");
  const nextBtn = document.getElementById("nextMonth");
  const monthLabel = document.getElementById("currentMonth");
  const daysContainer = document.getElementById("calendarDays");

  if (!prevBtn || !nextBtn || !monthLabel || !daysContainer) return;

  /** @type {Record<string, string>} */
  let notes = loadFromStorage(STORAGE_KEY, {});

  const today = new Date();
  let currentYear = today.getFullYear();
  let currentMonth = today.getMonth(); // 0-11

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  function dateKey(year, month, day) {
    const m = String(month + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  }

  function persistNotes() {
    saveToStorage(STORAGE_KEY, notes);
  }

  function renderCalendar() {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const startingWeekday = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    monthLabel.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    daysContainer.innerHTML = "";

    // Empty cells before first day
    for (let i = 0; i < startingWeekday; i++) {
      const cell = document.createElement("div");
      cell.className = "calendar-day empty";
      daysContainer.appendChild(cell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cell = document.createElement("button");
      cell.className = "calendar-day";

      const key = dateKey(currentYear, currentMonth, day);
      const noteText = notes[key] || "";
      const hasNote = Boolean(noteText);

      const numberEl = document.createElement("div");
      numberEl.className = "day-number";
      numberEl.textContent = String(day);

      const noteEl = document.createElement("div");
      noteEl.className = "day-note";
      noteEl.textContent = noteText;

      cell.appendChild(numberEl);
      cell.appendChild(noteEl);

      if (hasNote) {
        cell.classList.add("has-note");
        cell.title = noteText;
      }

      const isToday =
        day === today.getDate() &&
        currentMonth === today.getMonth() &&
        currentYear === today.getFullYear();
      if (isToday) {
        cell.classList.add("today");
      }

      cell.addEventListener("click", () => {
        const existing = notes[key] || "";
        const promptText = existing
          ? "Update note for this date (leave empty to remove):"
          : "Add a short note or schedule for this date:";
        const newNote = window.prompt(promptText, existing);

        if (newNote === null) {
          // User cancelled, no changes
          return;
        }

        const trimmed = newNote.trim();
        if (!trimmed) {
          delete notes[key];
        } else {
          notes[key] = trimmed;
        }
        persistNotes();
        renderCalendar();
      });

      daysContainer.appendChild(cell);
    }
  }

  prevBtn.addEventListener("click", () => {
    currentMonth -= 1;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear -= 1;
    }
    renderCalendar();
  });

  nextBtn.addEventListener("click", () => {
    currentMonth += 1;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear += 1;
    }
    renderCalendar();
  });

  renderCalendar();
}

// ===========================
// Init
// ===========================

document.addEventListener("DOMContentLoaded", () => {
  initQuote();
  initTheme();
  initTimer();
  initTodo();
  initCalendar();
});

