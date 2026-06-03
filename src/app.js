import {
  AVATARS,
  addItem,
  completeObjective,
  createInitialState,
  createPlayer,
  getActiveQuest,
  getAvatar,
  getVisibleObjectives,
} from "./gameState.js";

const STORAGE_KEY = "ccna-rpg-state";
const handbook = {
  id: "student-handbook",
  name: "Student handbook",
  description: "A short guide for new academy students. It reminds you to check your objectives and inventory.",
  questItem: true,
};

let state = loadState();
let selectedAvatarId = state.player.avatarId || AVATARS[0].id;
let inventoryOpen = false;
let selectedItemId = null;

const app = document.querySelector("#app");
render();

function render() {
  if (!state.activeQuestId) {
    renderCharacterCreation();
    return;
  }
  renderAcademy();
}

function renderCharacterCreation(error = "") {
  const avatarButtons = AVATARS.map((avatar) => {
    const selected = avatar.id === selectedAvatarId ? "is-selected" : "";
    return `
      <button class="avatar-card ${selected}" data-avatar-id="${avatar.id}" type="button">
        <span class="avatar-portrait" style="--accent:${avatar.accent}"></span>
        <span>${avatar.name}</span>
      </button>
    `;
  }).join("");

  app.innerHTML = `
    <section class="creation-layout">
      <div class="creation-copy">
        <p class="eyebrow">CCNA RPG Prototype</p>
        <h1>Enroll at the Network Academy</h1>
        <p class="intro-copy">Create your academy student before your first lesson with the Senior Network Instructor.</p>
      </div>

      <form class="creation-panel" id="creation-form">
        <label class="field-label" for="player-name">Student name</label>
        <input id="player-name" name="player-name" class="text-input" maxlength="24" autocomplete="off" placeholder="Enter a name">

        <div class="avatar-section">
          <p class="field-label">Avatar</p>
          <div class="avatar-grid">${avatarButtons}</div>
        </div>

        ${error ? `<p class="error-text">${escapeHtml(error)}</p>` : ""}
        <button class="primary-action" type="submit">Start prologue</button>
      </form>
    </section>
  `;

  document.querySelectorAll("[data-avatar-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedAvatarId = button.dataset.avatarId;
      renderCharacterCreation();
    });
  });

  document.querySelector("#creation-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("player-name");
    try {
      state = createPlayer(state, { name, avatarId: selectedAvatarId });
      state = addItem(state, handbook);
      saveState();
      render();
    } catch (error) {
      renderCharacterCreation(error.message);
    }
  });
}

function renderAcademy() {
  const avatar = getAvatar(state.player.avatarId);
  const quest = getActiveQuest(state);
  const objectives = getVisibleObjectives(state, "prologue-enroll");
  const selectedItem = state.inventory.find((item) => item.id === selectedItemId) ?? state.inventory[0];

  app.innerHTML = `
    <section class="academy-layout">
      <aside class="player-panel">
        <span class="avatar-portrait large" style="--accent:${avatar.accent}"></span>
        <div>
          <p class="eyebrow">Academy student</p>
          <h2>${escapeHtml(state.player.name)}</h2>
          <p>${escapeHtml(avatar.name)}</p>
        </div>
      </aside>

      <section class="academy-scene">
        <div class="scene-banner">
          <p class="eyebrow">Academy Entrance Hall</p>
          <h1>${quest ? escapeHtml(quest.title) : "Academy"}</h1>
        </div>

        <div class="mentor-box">
          <div class="mentor-badge">Senior Network Instructor</div>
          <p>${mentorLine()}</p>
        </div>

        <div class="action-row">
          <button class="secondary-action" id="enter-academy" type="button">Enter hall</button>
          <button class="secondary-action" id="speak-senior" type="button">Speak to senior</button>
          <button class="secondary-action" id="open-inventory" type="button">Inventory</button>
        </div>
      </section>

      <aside class="quest-panel">
        <h2>Objectives</h2>
        <ol class="objective-list">
          ${objectives.map((objective) => `
            <li class="${objective.completed ? "is-complete" : ""}">
              <span>${objective.completed ? "✓" : ""}</span>
              ${escapeHtml(objective.label)}
            </li>
          `).join("")}
        </ol>
      </aside>

      <section class="inventory-panel ${inventoryOpen ? "is-open" : ""}">
        <div class="inventory-header">
          <h2>Inventory</h2>
          <button class="icon-action" id="close-inventory" type="button" aria-label="Close inventory">×</button>
        </div>
        ${renderInventory(selectedItem)}
      </section>
    </section>
  `;

  bindAcademyEvents();
}

function renderInventory(selectedItem) {
  if (!state.inventory.length) {
    return `<p class="muted">Your inventory is empty.</p>`;
  }

  const items = state.inventory.map((item) => `
    <button class="inventory-item ${selectedItem?.id === item.id ? "is-selected" : ""}" data-item-id="${item.id}" type="button">
      <span>${escapeHtml(item.name)}</span>
      <small>${item.questItem ? "Quest item" : `Qty ${item.quantity}`}</small>
    </button>
  `).join("");

  return `
    <div class="inventory-grid">${items}</div>
    <div class="item-detail">
      <h3>${escapeHtml(selectedItem.name)}</h3>
      <p>${escapeHtml(selectedItem.description)}</p>
      <button class="primary-action compact" id="use-selected-item" type="button">Use item</button>
    </div>
  `;
}

function bindAcademyEvents() {
  document.querySelector("#enter-academy").addEventListener("click", () => {
    updateState(completeObjective(state, "prologue-enroll", "enterAcademy"));
  });

  document.querySelector("#speak-senior").addEventListener("click", () => {
    updateState(completeObjective(state, "prologue-enroll", "speakToSenior"));
  });

  document.querySelector("#open-inventory").addEventListener("click", () => {
    inventoryOpen = true;
    updateState(completeObjective(state, "prologue-enroll", "openInventory"));
  });

  document.querySelector("#close-inventory")?.addEventListener("click", () => {
    inventoryOpen = false;
    render();
  });

  document.querySelectorAll("[data-item-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedItemId = button.dataset.itemId;
      render();
    });
  });

  document.querySelector("#use-selected-item")?.addEventListener("click", () => {
    inventoryOpen = false;
    render();
  });
}

function mentorLine() {
  const progress = state.questProgress["prologue-enroll"];
  if (progress.completed) {
    return `Good, ${escapeHtml(state.player.name)}. Your profile is ready and your inventory works. Next we begin Day 1: Network Devices.`;
  }
  if (!progress.objectives.enterAcademy) {
    return "Welcome. First, step into the academy hall so we can prepare your first CCNA lesson.";
  }
  if (!progress.objectives.speakToSenior) {
    return "I am the Senior Network Instructor. Before cables and routers, every student needs a profile and an inventory.";
  }
  if (!progress.objectives.openInventory) {
    return "Open your inventory. Later it will hold real networking items such as UTP Ethernet cable and console cable.";
  }
  return "Your foundation is ready.";
}

function updateState(nextState) {
  state = nextState;
  saveState();
  render();
}

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return createInitialState();
  }

  try {
    return JSON.parse(stored);
  } catch {
    return createInitialState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
