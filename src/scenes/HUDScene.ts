import Phaser from "phaser";
import { store } from "../state/GameStore.js";

export class HUDScene extends Phaser.Scene {
  private creditsText!: Phaser.GameObjects.Text;
  private questText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: "HUDScene" });
  }

  create(): void {
    const state = store.getState();
    const { width } = this.scale;

    // Top bar background
    const bg = this.add.graphics();
    bg.fillStyle(0x0f1612, 0.85);
    bg.fillRect(0, 0, width, 44);
    bg.lineStyle(1, 0x2a352d, 0.6);
    bg.lineBetween(0, 44, width, 44);

    // Credits
    this.creditsText = this.add.text(16, 14, "", {
      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      fontSize: "13px",
      color: "#d6b85f",
    });
    this.updateCredits();

    // Quest indicator
    this.questText = this.add.text(width - 16, 14, "", {
      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      fontSize: "13px",
      color: "#f6f0df",
    });
    this.questText.setOrigin(1, 0);
    this.updateQuest();

    // Inventory button
    const invBtn = this.add.text(width / 2, 14, "[ Inventory ]", {
      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      fontSize: "13px",
      color: "#c9b16b",
    });
    invBtn.setOrigin(0.5, 0);
    invBtn.setInteractive({ useHandCursor: true });
    invBtn.on("pointerover", () => invBtn.setColor("#d6b85f"));
    invBtn.on("pointerout", () => invBtn.setColor("#c9b16b"));
    invBtn.on("pointerdown", () => {
      this.toggleInventory();
    });

    // Subscribe to state changes
    store.subscribe(() => {
      this.updateCredits();
      this.updateQuest();
    });
  }

  private updateCredits(): void {
    const state = store.getState();
    this.creditsText.setText(`${state.academyCredits} AC`);
  }

  private updateQuest(): void {
    const state = store.getState();
    if (state.activeQuestId) {
      this.questText.setText(`Quest: ${state.activeQuestId}`);
    } else {
      this.questText.setText("");
    }
  }

  private toggleInventory(): void {
    const existing = document.querySelector("#inventory-overlay");
    if (existing) {
      existing.remove();
      if (this.scene.isActive("AcademyScene")) {
        this.scene.get("AcademyScene").events.emit("inventory-closed");
      }
      return;
    }
    this.showInventory();
  }

  private showInventory(): void {
    const state = store.getState();
    const el = document.createElement("div");
    el.id = "inventory-overlay";

    const itemsHTML =
      state.inventory.length === 0
        ? `<p style="color:#ded6c3;font-size:13px;margin:0">Your inventory is empty.</p>`
        : state.inventory
            .map(
              (item) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid rgba(246,240,223,0.14);border-radius:6px;background:rgba(255,255,255,0.06)">
                <div>
                  <span style="color:#f6f0df;font-size:13px;font-weight:700">${item.name}</span>
                  <div style="color:#c9b16b;font-size:11px">${item.questItem ? "Quest item" : `Qty ${item.quantity}`}</div>
                </div>
                ${item.placeableInHomelab ? `<button style="border:1px solid #d6b85f;border-radius:4px;padding:4px 8px;background:rgba(214,184,95,0.1);color:#d6b85f;cursor:pointer;font:inherit;font-size:11px">Place</button>` : ""}
              </div>
            `
            )
            .join("");

    el.style.cssText = `
      position: fixed;
      top: 56px;
      right: 16px;
      z-index: 200;
      width: 280px;
      max-height: 60vh;
      overflow-y: auto;
      border: 1px solid rgba(246, 240, 223, 0.18);
      background: rgba(30, 37, 32, 0.95);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(10px);
      border-radius: 8px;
      padding: 16px;
      color: #f6f0df;
      font-family: Inter, ui-sans-serif, system-ui, sans-serif;
    `;
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h2 style="margin:0;font-size:15px">Inventory</h2>
        <button id="inv-close" style="background:rgba(255,255,255,0.1);border:0;color:#f6f0df;cursor:pointer;font:inherit;font-size:18px;width:28px;height:28px;border-radius:4px">&times;</button>
      </div>
      <div style="display:grid;gap:8px">${itemsHTML}</div>
    `;
    document.body.appendChild(el);

    el.querySelector("#inv-close")?.addEventListener("click", () => el.remove());
  }
}
