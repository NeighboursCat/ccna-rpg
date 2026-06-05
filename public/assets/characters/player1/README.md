# Player 1 Animation Assets

Use this folder for split animation sheets for the first playable character.

Recommended first files:

```text
idle.png
walk.png
```

Frame size:

```text
32x64
```

Recommended layout:

```text
idle.png
  frames 0-5: right
  frames 6-11: up
  frames 12-17: left
  frames 18-23: down

walk.png
  frames 0-5: right
  frames 6-11: up
  frames 12-17: left
  frames 18-23: down
```

Both starter sheets are expected to be `768x64`: 24 frames wide, 1 row high.

Keep the original combined sheet at:

```text
public/assets/characters/player1.png
```

Once `idle.png` and `walk.png` are ready, the Phaser loader can switch from the combined sheet to these smaller sheets.
