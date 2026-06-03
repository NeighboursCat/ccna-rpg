# Game Foundation MVP

Date: 2026-06-03

## Goal

Create the smallest RPG foundation needed before building the CCNA quest content. The first playable version should feel like a game with a player character and inventory, not just a sequence of lessons.

This foundation supports the first CCNA learning arc:

- Day 1: Network Devices
- Day 2: Interfaces and Cables

## Design Principles

- Keep the game foundation small and expandable.
- Make the player feel like a student entering a fantasy network academy.
- Use real CCNA item names once networking content appears.
- Avoid large MMO systems until the single-player core works.
- Store player state in a way that can later support quests, multiplayer, and persistence.

## MVP Flow

The first-time player flow is:

1. Start the game.
2. Create a character.
3. Enter a player name.
4. Choose a simple avatar.
5. Arrive at the academy.
6. Meet the Senior Network Instructor.
7. Open the inventory for the first time.
8. Begin Day 1: Network Devices.

## Character Creation

Character creation should include only:

- Player name
- Avatar selection

### Player Name

Requirements:

- Required before starting the game.
- Used in mentor dialogue.
- Stored in player state.
- Can be simple text for MVP.

Validation:

- Cannot be empty.
- Leading and trailing whitespace is trimmed.
- Very long names should be capped to keep UI stable.

### Avatar Selection

The MVP should offer a small fixed set of academy student avatars.

Requirements:

- 3 to 6 selectable avatar options.
- One default option selected.
- Avatar is visible in the game world or player panel.
- Avatar choice is stored in player state.

Out of scope:

- Detailed character editor.
- Stats.
- Classes.
- Equipment appearance.
- Cosmetic unlocks.

## Player State

The MVP player state should contain:

- Player name
- Selected avatar id
- Inventory items
- Current quest id
- Quest objective progress

Suggested shape:

- PlayerProfile: name, avatarId
- Inventory: list of inventory entries
- QuestProgress: activeQuestId, completedQuestIds, objective states

## Inventory

The inventory is required because Day 2 depends on buying and using cables.

### Inventory Requirements

The MVP inventory should support:

- Showing owned items.
- Showing item name.
- Showing a short item description.
- Marking some items as quest items.
- Adding items from a shop or quest interaction.
- Using an item when a quest objective asks for it.

### Inventory UI

The inventory can be a simple panel or grid.

Each item should show:

- Item name
- Optional small icon or placeholder image
- Quantity, if more than one
- Quest item marker, if relevant

Selecting an item should show:

- Full item name
- Description
- Use action, when the current context allows it

## Initial Items

The player can start with an empty inventory.

The first meaningful inventory items arrive during Day 2:

- UTP Ethernet cable
- Console cable

Future items can include:

- Fiber optic cable
- RJ-45 connector
- Router
- Switch
- Access Point
- Network documentation

## Basic Interactions

The foundation should support these interactions:

- Talk to NPC
- Examine object
- Pick up or buy item
- Open inventory
- Select inventory item
- Use inventory item in the current context

For MVP, buying does not need a full economy. A shop can simply provide quest items when the player chooses correctly.

## Prologue Quest: Enroll at the Network Academy

This short prologue introduces the game foundation before CCNA Day 1 begins.

### Objectives

1. Create your student profile.
2. Choose an academy avatar.
3. Enter the academy hall.
4. Speak to the Senior Network Instructor.
5. Open your inventory.

### Completion

The prologue completes when:

- The player has a saved name.
- The player has a selected avatar.
- The inventory has been opened at least once.
- The Senior Network Instructor has introduced the academy.

After completion, Day 1: Network Devices becomes available.

## Out of Scope

These are intentionally excluded from the foundation MVP:

- Multiplayer.
- Accounts and authentication.
- Cloud saves.
- Combat.
- Character stats.
- Character classes.
- Equipment slots.
- Crafting.
- Gold economy.
- Skill trees.
- Achievements.
- Detailed avatar customization.

## Acceptance Criteria

- A new player can create a named character.
- A new player can choose an avatar.
- The game stores the player name and avatar choice.
- The player can open an inventory.
- The inventory can display item names and descriptions.
- The inventory can hold quest items needed by later quests.
- The prologue can hand off cleanly into Day 1: Network Devices.

## Next Step

Update the Day 1-2 vertical slice so it depends on this foundation. Then create an implementation plan for the first playable prototype.
