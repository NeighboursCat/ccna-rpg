import Phaser from "phaser";
import { store } from "../state/GameStore.js";
import { createPlayer, addItem, ITEM_CATALOG } from "../state/gameState.js";
import { CHAR_COUNT } from "./BootScene.js";

export class CharacterCreationScene extends Phaser.Scene {
  private selectedIndex = 0; // 0-19, maps to char-01 through char-20
  private nameInput = "";
  private errorText = "";
  private domContainer: HTMLDivElement | null = null;

  constructor() { super({ key: "CharacterCreationScene" }); }

  create(): void {
    this.cameras.main.setBackgroundColor("#18201b");
    this.renderPreview();
    this.createDOM();
  }

  private texKey(): string {
    return `char-${String(this.selectedIndex + 1).padStart(2, "0")}`;
  }

  private renderPreview(): void {
    this.children.removeAll(true);

    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2 - 120;

    // Decorative circle
    const bg = this.add.graphics();
    bg.fillStyle(0x1e2520, 0.8);
    bg.fillCircle(cx, cy, 70);
    bg.lineStyle(2, 0xd6b85f, 0.3);
    bg.strokeCircle(cx, cy, 68);

    // Title
    this.add.text(cx, cy - 80, "Choose your student", {
      fontFamily: "Inter, sans-serif", fontSize: "11px", color: "#c9b16b",
    }).setOrigin(0.5);

    // Character preview (3x scale)
    const key = this.texKey();
    if (this.textures.exists(key)) {
      const char = this.add.image(cx, cy, key);
      char.setScale(3);
    } else {
      // Fallback
      const g = this.add.graphics();
      g.fillStyle(0x4d8cff); g.fillRect(-21, -21, 42, 42);
      g.setPosition(cx, cy);
    }

    // Index label
    this.add.text(cx, cy + 80, `#${this.selectedIndex + 1} / ${CHAR_COUNT}`, {
      fontFamily: "Inter, sans-serif", fontSize: "13px", color: "#8a8a7a",
    }).setOrigin(0.5);
  }

  private createDOM(): void {
    this.domContainer?.remove();

    const container = document.createElement("div");
    container.id = "character-creation-overlay";
    container.innerHTML = this.getFormHTML();
    document.body.appendChild(container);
    this.domContainer = container;
    this.bindDOMEvents();
  }

  private getFormHTML(): string {
    const chars = [];
    for (let i = 0; i < CHAR_COUNT; i++) {
      const sel = i === this.selectedIndex ? "is-selected" : "";
      chars.push(`
        <button class="char-card ${sel}" data-char-index="${i}" type="button">
          <img src="/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32/Premade_Character_32x32_${String(i + 1).padStart(2, "0")}.png" width="32" height="32" style="image-rendering:pixelated">
        </button>
      `);
    }

    const err = this.errorText
      ? `<p class="error-text">${this.escapeHtml(this.errorText)}</p>`
      : "";

    return `
      <style>
        #character-creation-overlay {
          position: fixed;
          bottom: 16px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 100;
          width: min(520px, calc(100vw - 16px));
          border: 1px solid rgba(246,240,223,0.18);
          background: rgba(30,37,32,0.92);
          box-shadow: 0 18px 50px rgba(0,0,0,0.35);
          backdrop-filter: blur(10px);
          border-radius: 8px;
          padding: 16px;
        }
        #character-creation-overlay .eyebrow {
          color: #c9b16b; font-size: 11px; font-weight: 800;
          text-transform: uppercase; margin: 0 0 10px;
        }
        #character-creation-overlay .form-row { margin-bottom: 10px; }
        #character-creation-overlay .field-label {
          display: block; color: #f1e5bf; font-size: 13px;
          font-weight: 700; margin: 0 0 4px;
        }
        #character-creation-overlay .text-input {
          width: 100%; min-height: 40px;
          border: 1px solid rgba(246,240,223,0.28); border-radius: 6px;
          padding: 0 12px; background: rgba(255,255,255,0.08);
          color: #fff8e8; font: inherit; font-size: 14px; box-sizing: border-box;
        }
        #character-creation-overlay .char-grid {
          display: grid;
          grid-template-columns: repeat(10, 1fr);
          gap: 4px;
          margin-top: 4px;
        }
        #character-creation-overlay .char-card {
          width: 100%; aspect-ratio: 1;
          border: 2px solid rgba(246,240,223,0.12); border-radius: 4px;
          padding: 2px; background: rgba(255,255,255,0.04);
          cursor: pointer; display: flex; align-items: center; justify-content: center;
        }
        #character-creation-overlay .char-card img { width: 32px; height: 32px; }
        #character-creation-overlay .char-card.is-selected {
          border-color: #d6b85f; background: rgba(214,184,95,0.2);
        }
        #character-creation-overlay .char-card:hover { border-color: #8a7a4a; }
        #character-creation-overlay .primary-action {
          width: 100%; min-height: 40px; border: 0; border-radius: 6px;
          padding: 0 18px; background: #d6b85f; color: #1c211c;
          cursor: pointer; font: inherit; font-weight: 800; font-size: 14px;
          margin-top: 10px;
        }
        #character-creation-overlay .primary-action:hover { background: #e0c870; }
        #character-creation-overlay .error-text {
          margin: 6px 0 0; color: #ffb8a8; font-weight: 700; font-size: 12px;
        }
      </style>
      <p class="eyebrow">Create your academy student</p>
      <form id="creation-form">
        <div class="form-row">
          <label class="field-label" for="player-name">Student name</label>
          <input id="player-name" name="player-name" class="text-input"
            maxlength="24" autocomplete="off" placeholder="Enter a name"
            value="${this.escapeHtml(this.nameInput)}">
        </div>
        <p class="field-label">Choose your character (${this.selectedIndex + 1}/${CHAR_COUNT})</p>
        <div class="char-grid">${chars.join("")}</div>
        ${err}
        <button class="primary-action" type="submit">Begin your journey</button>
      </form>
    `;
  }

  private bindDOMEvents(): void {
    const c = this.domContainer!;

    c.querySelectorAll("[data-char-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.selectedIndex = parseInt((btn as HTMLElement).dataset.charIndex ?? "0");
        this.renderPreview();
        this.createDOM();
      });
    });

    const nameInput = c.querySelector("#player-name") as HTMLInputElement;
    nameInput?.addEventListener("input", () => { this.nameInput = nameInput.value; });
    nameInput?.focus();

    c.querySelector("#creation-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  private handleSubmit(): void {
    const name = (this.domContainer?.querySelector("#player-name") as HTMLInputElement)?.value ?? "";

    try {
      const trimmed = name.trim();
      if (!trimmed) throw new Error("Please enter a name.");

      store.dispatch((s) => createPlayer(s, { name: trimmed, charIndex: this.selectedIndex }));
      store.dispatch((s) => addItem(s, ITEM_CATALOG["student-handbook"]));

      this.cleanup();
      this.scene.start("AcademyScene");
    } catch (error) {
      this.errorText = error instanceof Error ? error.message : "Something went wrong.";
      this.createDOM();
    }
  }

  private cleanup(): void {
    this.domContainer?.remove();
    this.domContainer = null;
  }

  private escapeHtml(value: string): string {
    return String(value)
      .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  }
}
