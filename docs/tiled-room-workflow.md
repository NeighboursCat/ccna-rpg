# Tiled Room Workflow

This guide explains how to create new rooms in Tiled for the CCNA RPG.

## Goal

Rooms are designed visually in Tiled and loaded by Phaser from exported JSON files.

Use this workflow for every room:

```text
Build room in Tiled
Export JSON to public/assets/maps
Phaser loads layers, collision, spawn, doors, and interactables
```

## Map Settings

Create a new map with:

```text
Orientation: Orthogonal
Tile layer format: CSV
Tile render order: Right Down
Tile size: 32 x 32
Map size: whatever the room needs
```

For a small starter room, `12 x 8` tiles works well.

## Room Size Presets

Use these presets so rooms feel consistent.

### Small Bedroom

Use for:

```text
Dorm rooms
Bedrooms
Small storage rooms
Tiny shops
```

Tiled settings:

```text
Width: 15 tiles
Height: 10 tiles
Tile size: 32 x 32
World size: 480 x 320 pixels
Recommended camera zoom: 2x
```

This fills a `960 x 640` game viewport at `2x` zoom.

Good layout:

```text
Bed against one wall
Desk or terminal in a corner
One door
One or two interactables
Enough empty floor around PlayerSpawn
```

### Medium Classroom

Use for:

```text
Classrooms
Training labs
Small shops
Quest rooms
```

Tiled settings:

```text
Width: 20 tiles
Height: 14 tiles
Tile size: 32 x 32
World size: 640 x 448 pixels
Recommended camera zoom: 1x
```

Good layout:

```text
Instructor/board area at the front
Tables or desks in rows
PCs or network devices along a wall
One main door
Optional side door to storage or hallway
```

### Large Hub

Use for:

```text
Academy hall
Library hub
Central hallway
Room with doors to smaller rooms
```

Tiled settings:

```text
Width: 30 tiles
Height: 20 tiles
Tile size: 32 x 32
World size: 960 x 640 pixels
Recommended camera zoom: 1x
```

This fills the current game viewport at `1x` zoom.

Good layout:

```text
Open walking space in the middle
Library shelves or seating areas around the edges
Multiple doors along walls
Each door gets its own door object
Each destination room gets a matching spawn object
```

Example hub doors:

```text
DoorDorm
  Class: door
  targetMap: starter_room
  targetSpawn: from_hub
  label: Dorm Room

DoorClassroom
  Class: door
  targetMap: classroom_01
  targetSpawn: from_hub
  label: Classroom

DoorLab
  Class: door
  targetMap: network_lab
  targetSpawn: from_hub
  label: Network Lab
```

Each target room should include the matching spawn object:

```text
Name: from_hub
Class: spawn
```

## Tilesets

Use `32x32` assets where possible.

Good starter choices:

```text
public/assets/tilesets/moderninteriors-win/6_Home_Designs/Generic_Home_Designs/32x32/
public/assets/tilesets/moderninteriors-win/1_Interiors/32x32/
```

In Tiled, add tilesets with:

```text
Map > New Tileset
```

Recommended:

```text
Type: Based on Tileset Image
Tile width: 32
Tile height: 32
Embed in map: yes
```

Embedding is easiest for now because the exported JSON contains the tileset references.

## Required Layers

Create these layers in Tiled:

```text
Floor
Walls
Furniture
AbovePlayer
Collision
Objects
```

Use them like this:

```text
Floor       visible floor tiles
Walls       visible wall and doorframe tiles
Furniture   beds, desks, PCs, bookshelves, tables, props
AbovePlayer tall/foreground objects that should render over the player
Collision   invisible gameplay blockers
Objects     spawn, doors, interactables
```

Layer order in Tiled can be:

```text
Objects
Collision
AbovePlayer
Furniture
Walls
Floor
```

In Phaser:

```text
Floor, Walls, Furniture render below player
AbovePlayer renders above player
Collision is hidden and used for physics
Objects are hidden game data
```

## Collision

Collision is controlled by the `Collision` tile layer.

Put any visible tile on `Collision` where the player should not walk:

```text
walls
bed
desk
PC
switch/rack
tables
closed doors
large furniture
```

Leave these empty on `Collision`:

```text
walkable floor
rugs
open doors
decor that should not block the player
small wall details
```

The game treats every non-empty tile on `Collision` as a solid `32x32` physics blocker.

The actual tile graphic does not matter. It can be ugly because Phaser hides the `Collision` layer in-game.

In Tiled, set `Collision` opacity to around `25%` while editing:

```text
Collision opacity: 0.25
```

Hide the layer with the eye icon when you want to preview the room.

## Objects Layer

Use the `Objects` layer for gameplay markers.

Objects should usually be rectangles or points. They do not need to look good because Phaser uses them as data.

### Player Spawn

Add an object where the player starts:

```text
Name: PlayerSpawn
Class: spawn
```

No custom properties are needed.

Use a small point or small rectangle near the player's feet.

### Door

Add a rectangle on or just inside a doorway:

```text
Name: DoorExit
Class: door
```

Custom properties:

```text
targetMap: academy_hall
targetSpawn: from_dorm
label: Academy Hall
```

Meaning:

```text
targetMap    map id to load later
targetSpawn  spawn id in the target map
label        text shown to the player
```

For doors the player can walk through, do not place collision on the doorway.

### Interactable

Add a rectangle on or near an object the player can inspect/use:

```text
Name: NoteBook
Class: interactable
```

Custom properties:

```text
interactionId: notebook
label: Notebook
```

Examples:

```text
Name: StudyTerminal
Class: interactable
interactionId: starter_pc
label: Study Terminal
```

```text
Name: NetworkSwitch
Class: interactable
interactionId: starter_switch
label: Network Switch
```

## Export

Use:

```text
File > Export As...
```

Export to:

```text
public/assets/maps/<room-name>.json
```

Example:

```text
public/assets/maps/starter-room.json
```

Use JSON map format.

After exporting, refresh the browser.

## Current Phaser Expectations

The current prototype loads:

```text
public/assets/maps/starter-room.json
```

Expected layer names:

```text
Floor
Walls
Furniture
AbovePlayer
Collision
Objects
```

Expected object names/classes:

```text
PlayerSpawn  class spawn
DoorExit     class door
interactables class interactable
```

The current code also expects configured tileset names to match the names inside the exported JSON.

When adding a new tileset to a room, Phaser needs a matching loader config in:

```text
src/starterRoom.js
```

Specifically in:

```text
TILED_STARTER_ROOM.tilesets
```

## Adding Another Room Later

For a second room, use the same Tiled workflow and export for example:

```text
public/assets/maps/academy-hall.json
```

The next code step will be to add a room registry, for example:

```text
starter_room -> starter-room.json
academy_hall -> academy-hall.json
```

Until that registry exists, the game only loads `starter-room.json`.

## Quick Checklist

Before exporting, check:

```text
[ ] Room uses 32x32 tiles
[ ] Required layers exist with exact names
[ ] Floor is walkable
[ ] Walls/furniture have collision where needed
[ ] Open doors have no collision
[ ] PlayerSpawn exists on Objects
[ ] Door objects have targetMap, targetSpawn, label
[ ] Interactables have interactionId and label
[ ] Exported JSON goes to public/assets/maps
```
