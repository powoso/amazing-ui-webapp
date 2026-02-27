const STORAGE_KEY = "lumenflow-items-v1";
const STATUS_ORDER = ["todo", "doing", "done"];

const defaultItems = [
  { id: crypto.randomUUID(), title: "Publish pricing refresh experiments", category: "Growth", priority: "high", status: "doing" },
  { id: crypto.randomUUID(), title: "Storyboard creator onboarding walkthrough", category: "Design", priority: "medium", status: "todo" },
  { id: crypto.randomUUID(), title: "Finalize launch metrics dashboard", category: "Product", priority: "high", status: "done" }
];

const elements = {
  form: document.getElementById("itemForm"),
  titleInput: document.getElementById("titleInput"),
  categoryInput: document.getElementById("categoryInput"),
  priorityInput: document.getElementById("priorityInput"),
  searchInput: document.getElementById("searchInput"),
  statusFilter: document.getElementById("statusFilter"),
  priorityFilter: document.getElementById("priorityFilter"),
  cardsContainer: document.getElementById("cardsContainer"),
  cardTemplate: document.getElementById("cardTemplate"),
  totalCount: document.getElementById("totalCount"),
  doingCount: document.getElementById("doingCount"),
  doneCount: document.getElementById("doneCount"),
  flowScore: document.getElementById("flowScore"),
  meterFill: document.getElementById("meterFill"),
  startNow: document.getElementById("startNow"),
  palette: document.getElementById("palette"),
  paletteTrigger: document.getElementById("paletteTrigger")
};

let items = loadItems();

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultItems;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return defaultItems;
    }
    return parsed;
  } catch {
    return defaultItems;
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function statusLabel(status) {
  if (status === "doing") {
    return "In Progress";
  }
  if (status === "done") {
    return "Done";
  }
  return "To Do";
}

function titleCase(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function nextStatus(status) {
  const idx = STATUS_ORDER.indexOf(status);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
}

function getFilteredItems() {
  const searchTerm = elements.searchInput.value.trim().toLowerCase();
  const statusValue = elements.statusFilter.value;
  const priorityValue = elements.priorityFilter.value;

  return items.filter((item) => {
    const searchHit =
      !searchTerm ||
      item.title.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm);
    const statusHit = statusValue === "all" || item.status === statusValue;
    const priorityHit = priorityValue === "all" || item.priority === priorityValue;
    return searchHit && statusHit && priorityHit;
  });
}

function renderStats() {
  const total = items.length;
  const doing = items.filter((item) => item.status === "doing").length;
  const done = items.filter((item) => item.status === "done").length;
  const score = total ? Math.round((((done * 1) + (doing * 0.5)) / total) * 100) : 0;

  elements.totalCount.textContent = String(total);
  elements.doingCount.textContent = String(doing);
  elements.doneCount.textContent = String(done);
  elements.flowScore.textContent = `${score}%`;
  elements.meterFill.style.width = `${score}%`;
}

function renderCards() {
  const filtered = getFilteredItems();
  elements.cardsContainer.innerHTML = "";

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No matching cards. Adjust filters or add a new item.";
    elements.cardsContainer.append(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  filtered.forEach((item) => {
    const node = elements.cardTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector("h3").textContent = item.title;

    const categoryPill = node.querySelector(".category-pill");
    categoryPill.textContent = item.category;

    const priorityPill = node.querySelector(".priority-pill");
    priorityPill.textContent = titleCase(item.priority);
    priorityPill.classList.add(item.priority);

    const statusPill = node.querySelector(".status-pill");
    statusPill.textContent = statusLabel(item.status);
    statusPill.classList.add(item.status);

    statusPill.addEventListener("click", () => {
      items = items.map((current) =>
        current.id === item.id ? { ...current, status: nextStatus(current.status) } : current
      );
      saveItems();
      renderAll();
    });

    node.querySelector(".delete-btn").addEventListener("click", () => {
      items = items.filter((current) => current.id !== item.id);
      saveItems();
      renderAll();
    });

    fragment.append(node);
  });

  elements.cardsContainer.append(fragment);
}

function renderAll() {
  renderStats();
  renderCards();
}

function handleCreateItem(event) {
  event.preventDefault();

  const title = elements.titleInput.value.trim();
  if (!title) {
    elements.titleInput.focus();
    return;
  }

  const item = {
    id: crypto.randomUUID(),
    title,
    category: elements.categoryInput.value,
    priority: elements.priorityInput.value,
    status: "todo"
  };

  items.unshift(item);
  saveItems();
  elements.form.reset();
  elements.titleInput.focus();
  renderAll();
}

function openPalette() {
  elements.palette.classList.add("open");
  elements.palette.setAttribute("aria-hidden", "false");
}

function closePalette() {
  elements.palette.classList.remove("open");
  elements.palette.setAttribute("aria-hidden", "true");
}

function togglePalette() {
  if (elements.palette.classList.contains("open")) {
    closePalette();
    return;
  }
  openPalette();
}

function handlePaletteAction(action) {
  if (action === "focus-input") {
    closePalette();
    elements.titleInput.focus();
    return;
  }

  if (action === "filter-high") {
    elements.priorityFilter.value = "high";
    closePalette();
    renderAll();
    return;
  }

  if (action === "show-all") {
    elements.searchInput.value = "";
    elements.statusFilter.value = "all";
    elements.priorityFilter.value = "all";
    closePalette();
    renderAll();
    return;
  }

  if (action === "clear-done") {
    items = items.filter((item) => item.status !== "done");
    saveItems();
    closePalette();
    renderAll();
    return;
  }

  if (action === "jump-board") {
    closePalette();
    document.getElementById("board").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function wireEvents() {
  elements.form.addEventListener("submit", handleCreateItem);
  elements.searchInput.addEventListener("input", renderCards);
  elements.statusFilter.addEventListener("change", renderCards);
  elements.priorityFilter.addEventListener("change", renderCards);

  elements.startNow.addEventListener("click", () => {
    document.getElementById("workspace").scrollIntoView({ behavior: "smooth", block: "start" });
    elements.titleInput.focus();
  });

  elements.paletteTrigger.addEventListener("click", togglePalette);

  elements.palette.addEventListener("click", (event) => {
    if (event.target === elements.palette) {
      closePalette();
      return;
    }

    if (event.target instanceof HTMLButtonElement && event.target.dataset.action) {
      handlePaletteAction(event.target.dataset.action);
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      togglePalette();
      return;
    }

    if (event.key === "Escape") {
      closePalette();
    }
  });
}

function enableSectionReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll(".section-reveal").forEach((section) => observer.observe(section));
}

wireEvents();
enableSectionReveal();
renderAll();
