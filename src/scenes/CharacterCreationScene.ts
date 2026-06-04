import Phaser from "phaser";
import type { AvatarConfig } from "../types/index.js";
import { AVATAR_PRESETS } from "../state/gameState.js";
import { store } from "../state/GameStore.js";
import { createPlayer } from "../state/gameState.js";
import { addItem } from "../state/gameState.js";
import { ITEM_CATALOG } from "../state/gameState.js";

export class CharacterCreationScene extends Phaser.Scene {
  private selectedPresetIndex = 0;
  private previewGraphics: Phaser.GameObjects.Graphics | null = null;
  private nameInput = "";
  private errorText = "";
  private domContainer: HTMLDivElement | null = null;

  constructor() {
    super({ key: "CharacterCreationScene" });
  }

  create(): void {
    this.cameras.main.setBackgroundColor("#18201b");
    this.renderPreview();
    this.createDOM();
  }

  private renderPreview(): void {
    // Clear all non-DOM preview objects
    this.children.removeAll(true);

    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2 - 90;
    const preset = AVATAR_PRESETS[this.selectedPresetIndex];

    // Decorative background circle
    const bg = this.add.graphics();
    bg.fillStyle(0x1e2520, 0.8);
    bg.fillCircle(cx, cy, 90);
    bg.lineStyle(2, parseInt(preset.accent.replace("#", ""), 16), 0.4);
    bg.strokeCircle(cx, cy, 88);
    bg.lineStyle(1, parseInt(preset.accent.replace("#", ""), 16), 0.15);
    bg.strokeCircle(cx, cy, 70);

    // Title above preview
    this.add.text(cx, cy - 95, "Academy Student", {
      fontFamily: "Inter, sans-serif",
      fontSize: "11px",
      color: "#c9b16b",
    }).setOrigin(0.5);

    // Character sprite (scaled up)
    if (this.textures.exists("char-player")) {
      const char = this.add.sprite(cx, cy, "char-player");
      char.setScale(3);
      // Tint the body with preset accent
      char.setTint(parseInt(preset.accent.replace("#", ""), 16));
    }

    // Avatar name label
    this.add.text(cx, cy + 80, preset.name, {
      fontFamily: "Inter, sans-serif",
      fontSize: "16px",
      color: "#d6b85f",
      fontStyle: "bold",
    }).setOrigin(0.5);
  }

  private createDOM(): void {
    // Remove existing DOM container
    this.domContainer?.remove();

    const container = document.createElement("div");
    container.id = "character-creation-overlay";
    container.innerHTML = this.getFormHTML();
    document.body.appendChild(container);
    this.domContainer = container;

    this.bindDOMEvents();
  }

  private getFormHTML(): string {
    const preset = AVATAR_PRESETS[this.selectedPresetIndex];
    const avatarButtons = AVATAR_PRESETS.map((avatar, i) => {
      const selected = i === this.selectedPresetIndex ? "is-selected" : "";
      return `
        <button class="avatar-card ${selected}" data-avatar-index="${i}" type="button">
          <span class="avatar-portrait" style="--accent:${avatar.accent}"></span>
          <span>${avatar.name}</span>
        </button>
      `;
    }).join("");

    const errorHTML = this.errorText
      ? `<p class="error-text">${this.escapeHtml(this.errorText)}</p>`
      : "";

    return `
      <style>
        #character-creation-overlay {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 100;
          width: min(480px, calc(100vw - 32px));
          border: 1px solid rgba(246, 240, 223, 0.18);
          background: rgba(30, 37, 32, 0.92);
          box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
          backdrop-filter: blur(10px);
          border-radius: 8px;
          padding: 20px;
        }
        #character-creation-overlay .field-label {
          display: block;
          color: #f1e5bf;
          font-size: 14px;
          font-weight: 700;
          margin: 0 0 6px;
        }
        #character-creation-overlay .text-input {
          width: 100%;
          min-height: 44px;
          border: 1px solid rgba(246, 240, 223, 0.28);
          border-radius: 6px;
          padding: 0 12px;
          background: rgba(255, 255, 255, 0.08);
          color: #fff8e8;
          font: inherit;
          font-size: 15px;
          box-sizing: border-box;
        }
        #character-creation-overlay .avatar-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          margin-top: 6px;
        }
        #character-creation-overlay .avatar-card {
          display: grid;
          gap: 6px;
          min-height: 80px;
          border: 1px solid rgba(246, 240, 223, 0.18);
          border-radius: 8px;
          padding: 8px;
          background: rgba(255, 255, 255, 0.06);
          color: #f6f0df;
          cursor: pointer;
          font: inherit;
          font-size: 12px;
          text-align: center;
        }
        #character-creation-overlay .avatar-card.is-selected {
          border-color: #d6b85f;
          background: rgba(214, 184, 95, 0.15);
        }
        #character-creation-overlay .avatar-portrait {
          display: block;
          width: 36px;
          height: 36px;
          border: 2px solid rgba(255, 255, 255, 0.42);
          border-radius: 50%;
          margin: 0 auto;
          background:
            radial-gradient(circle at 50% 32%, #f2d2ac 0 20%, transparent 21%),
            linear-gradient(145deg, var(--accent), #1b2320);
        }
        #character-creation-overlay .primary-action {
          width: 100%;
          min-height: 44px;
          border: 0;
          border-radius: 6px;
          padding: 0 18px;
          background: #d6b85f;
          color: #1c211c;
          cursor: pointer;
          font: inherit;
          font-weight: 800;
          font-size: 15px;
          margin-top: 12px;
        }
        #character-creation-overlay .primary-action:hover {
          background: #e0c870;
        }
        #character-creation-overlay .error-text {
          margin: 8px 0 0;
          color: #ffb8a8;
          font-weight: 700;
          font-size: 13px;
        }
        #character-creation-overlay .eyebrow {
          color: #c9b16b;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          margin: 0 0 12px;
        }
        #character-creation-overlay .form-row {
          margin-bottom: 14px;
        }
      </style>
      <p class="eyebrow">Create your academy student</p>
      <form id="creation-form">
        <div class="form-row">
          <label class="field-label" for="player-name">Student name</label>
          <input
            id="player-name"
            name="player-name"
            class="text-input"
            maxlength="24"
            autocomplete="off"
            placeholder="Enter a name"
            value="${this.escapeHtml(this.nameInput)}"
          >
        </div>
        <p class="field-label">Choose your avatar</p>
        <div class="avatar-grid">${avatarButtons}</div>
        ${errorHTML}
        <button class="primary-action" type="submit">Begin your journey</button>
      </form>
    `;
  }

  private bindDOMEvents(): void {
    const container = this.domContainer!;

    container.querySelectorAll("[data-avatar-index]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = parseInt(
          (button as HTMLElement).dataset.avatarIndex ?? "0"
        );
        this.selectedPresetIndex = index;
        this.renderPreview();
        this.createDOM();
      });
    });

    const nameInput = container.querySelector(
      "#player-name"
    ) as HTMLInputElement;
    nameInput?.addEventListener("input", () => {
      this.nameInput = nameInput.value;
    });
    nameInput?.focus();

    container.querySelector("#creation-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  private handleSubmit(): void {
    const name =
      (this.domContainer?.querySelector("#player-name") as HTMLInputElement)
        ?.value ?? "";

    try {
      const preset = AVATAR_PRESETS[this.selectedPresetIndex];
      const state = store.getState();

      store.dispatch((s) =>
        createPlayer(s, { name, avatar: preset.avatar })
      );
      store.dispatch((s) =>
        addItem(s, ITEM_CATALOG["student-handbook"])
      );

      this.cleanup();
      this.scene.start("AcademyScene");
    } catch (error) {
      this.errorText =
        error instanceof Error ? error.message : "Something went wrong.";
      this.createDOM();
    }
  }

  private cleanup(): void {
    this.domContainer?.remove();
    this.domContainer = null;
  }

  private escapeHtml(value: string): string {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
}
