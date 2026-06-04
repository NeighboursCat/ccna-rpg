import Phaser from "phaser";
import { BootScene } from "./scenes/BootScene.js";
import { TitleScene } from "./scenes/TitleScene.js";
import { CharacterCreationScene } from "./scenes/CharacterCreationScene.js";
import { AcademyScene } from "./scenes/AcademyScene.js";
import { HUDScene } from "./scenes/HUDScene.js";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1024,
  height: 640,
  parent: "app",
  backgroundColor: "#18201b",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, TitleScene, CharacterCreationScene, AcademyScene, HUDScene],
  input: {
    keyboard: true,
  },
};

new Phaser.Game(config);
