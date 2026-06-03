# CCNA Fantasy RPG Design: Day 1-2 Vertical Slice

Date: 2026-06-03

## Goal

Create the first playable learning slice for a fantasy academy RPG where real CCNA terms and concepts are the gameplay. The slice follows the early Jeremy's IT Lab learning order:

1. Day 1: Network Devices
2. Day 2: Interfaces and Cables

The purpose is to prove the core learning loop before expanding into broader RPG, MMO, combat, or exam-prep systems.

This slice depends on the Game Foundation MVP: character creation, player name, simple avatar selection, inventory, and basic interactions.

## Design Principles

- Use real CCNA terminology without fantasy renaming.
- Put fantasy in the world, characters, atmosphere, and quest framing.
- Teach before testing: senior explanation comes before player choice.
- Test through world actions, not standalone quizzes.
- Keep mistakes recoverable with clear feedback and another attempt.
- Build toward exam readiness by making the player recognize, choose, and apply concepts correctly.

## Core Learning Loop

Each quest follows the same structure:

1. Senior lesson: a mentor explains the concept conversationally.
2. Inspect: the player examines real network devices, interfaces, or cables.
3. Choose: the player selects the correct object for a practical task.
4. Apply: the player uses the object in the world.
5. Debrief: the mentor confirms the reasoning or explains the misconception.

## Setting

The player is a new student at a fantasy network academy. The academy uses real network infrastructure, but it is embedded in a magical school setting with halls, dormitories, shops, towers, and senior instructors.

The first slice uses two locations:

- Academy Entrance Hall: introduction to network devices.
- Cable Shop and Dormitory Network Room: introduction to interfaces and cables.

## Main NPC

### Senior Network Instructor

Role: mentor, quest giver, and debrief character.

Tone: calm, experienced, direct, encouraging.

Purpose:

- Explains what the player needs before each task.
- Uses correct CCNA vocabulary.
- Gives feedback when the player chooses the wrong device or cable.
- Connects each action back to why it matters in networking.

## Day 1 Quest: Meet the Network Devices

### Learning Objectives

The player should be able to identify the basic role of:

- Router
- Switch
- Firewall
- Server
- Client
- Access Point

### Location

Academy Entrance Hall, connected to a small device storage room.

### Mentor Lesson

The Senior Network Instructor introduces the academy network and explains:

- A client is an end device that uses network services.
- A server provides services to clients.
- A switch connects devices within the same LAN.
- A router connects different networks and forwards traffic between them.
- A firewall filters traffic based on security rules.
- An access point lets wireless devices connect to the wired network.

### Gameplay

The player walks through a storage room and inspects devices. Each device has an examine panel with:

- Device name
- Short description
- Example use
- One common misconception

Example:

Router

- Connects different networks.
- Used when traffic needs to move between networks.
- Misconception: a router is not mainly for connecting many local endpoints in one room; that is usually a switch.

### Tasks

The mentor gives three practical scenarios:

1. Student laptops in the same classroom need to communicate with each other.
   - Correct answer: switch
2. The academy network must connect to the village network.
   - Correct answer: router
3. Only approved traffic should reach the library server.
   - Correct answer: firewall

### Success Feedback

The mentor confirms the reasoning:

- Switch for local LAN connectivity.
- Router for communication between networks.
- Firewall for traffic filtering and security policy enforcement.

### Failure Feedback

If the player chooses the wrong device, the mentor does not fail the quest. Instead, the mentor explains the distinction and asks the player to try again.

Example:

"A server provides a service, but it does not normally connect all devices in a classroom LAN. Look for the device that forwards frames between local devices."

## Day 2 Quest: First Trip to the Cable Shop

### Learning Objectives

The player should understand:

- An interface is a connection point on a device.
- Ethernet interfaces are common wired network ports.
- RJ-45 is a common connector for copper Ethernet cabling.
- UTP Ethernet cable is commonly used for LAN endpoint connections.
- Fiber optic cable uses light and is often used for longer distance or high bandwidth links.
- Console cable is used for direct local management access to routers and switches.

### Locations

- Cable Shop
- Dormitory Network Room

### Mentor Lesson

Before sending the player to the shop, the Senior Network Instructor explains:

"Before repairing the dormitory network, you need to understand the physical layer. A network interface is a connection point on a device. Ethernet interfaces are common wired ports. In many LANs, endpoints connect to switches using UTP Ethernet cables with RJ-45 connectors. Fiber optic cable is often used for longer distances or high bandwidth links. A console cable is different: it is used for direct local management access to a router or switch."

### Shop Items

The Cable Shop contains:

- UTP Ethernet cable
- Fiber optic cable
- Console cable
- RJ-45 connector

Each item has an examine panel with a concise, accurate description.

### Shopping Objectives

The player must:

1. Buy 1 UTP Ethernet cable for a client-to-switch connection.
2. Buy 1 console cable for direct switch access.
3. Examine fiber optic cable but avoid buying it for this short dormitory repair.
4. Ask the shopkeeper what RJ-45 is.

### Application Task

In the Dormitory Network Room, the player must:

1. Identify the switch interfaces.
2. Connect a client to the switch using UTP Ethernet cable.
3. Connect to the switch for local management using console cable.
4. Return to the mentor for debrief.

### Success Feedback

The mentor explains:

- UTP Ethernet cable was appropriate for the short client-to-switch LAN connection.
- Console cable was appropriate for direct local management.
- Fiber optic cable is useful, but not necessary for this short endpoint repair.
- RJ-45 is the connector commonly associated with copper Ethernet cabling.

### Failure Feedback

Wrong choices produce guided correction:

- If the player buys fiber for the dormitory endpoint task, the mentor explains that fiber is often used for longer distance or high bandwidth links, but the current task only needs copper Ethernet.
- If the player misses the console cable, the mentor explains that normal Ethernet connectivity and direct local device management are different tasks.
- If the player cannot identify interfaces, the mentor highlights physical connection points on the switch.

## Knowledge Checks

Knowledge is checked through actions:

- Device selection for real scenarios.
- Cable purchase based on a repair task.
- Correct use of UTP Ethernet cable versus console cable.
- Recognition of interfaces on a device.

No standalone multiple-choice quiz is required for this first slice.

## MVP Scope

In scope:

- Existing player character from the Game Foundation MVP.
- Existing inventory from the Game Foundation MVP.
- One mentor NPC.
- Two quest locations.
- Six Day 1 device concepts.
- Four Day 2 cable/interface concepts.
- Inspectable items.
- Scenario-based choices.
- Success and failure feedback.
- Simple quest completion state.

Out of scope for this slice:

- Character creation implementation details.
- MMO multiplayer.
- Combat.
- Character classes.
- Inventory economy beyond quest items.
- Real device configuration commands.
- Packet Tracer integration.
- Exam scoring.
- Full Jeremy's IT Lab curriculum mapping.

## Data Model Sketch

Quest content should be data-driven so later CCNA days can reuse the same structure.

Suggested entities:

- Topic: curriculum order, title, learning objectives.
- Quest: location, mentor dialogue, objectives, completion criteria.
- Item: name, description, category, correct uses, common misconceptions.
- Scenario: prompt, valid answer, feedback for correct and incorrect choices.
- PlayerProgress: completed topics, completed objectives, attempts, misconception history.

## Acceptance Criteria

- A player can complete Day 1 by correctly matching router, switch, and firewall to practical scenarios.
- A player can complete Day 2 by buying and applying UTP Ethernet cable and console cable correctly.
- The game uses real CCNA terms for all devices, interfaces, and cables.
- The mentor explains concepts before asking the player to choose.
- Incorrect answers provide useful feedback and allow retry.
- The slice feels like a fantasy academy quest, not a plain quiz page.

## Next Design Step

After this slice is approved, create an implementation plan for a first playable prototype. The likely first implementation should be a single-player 2D or visual quest-map prototype before introducing MMO systems.
