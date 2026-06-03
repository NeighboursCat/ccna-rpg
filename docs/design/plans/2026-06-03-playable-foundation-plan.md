# Playable Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first playable browser prototype with character creation, avatar selection, inventory, and a prologue handoff into Day 1.

**Architecture:** Use a dependency-free static web app. Keep reusable game rules in `src/gameState.js`, browser UI in `src/app.js`, styling in `src/styles.css`, and tests in `tests/gameState.test.js`.

**Tech Stack:** HTML, CSS, vanilla JavaScript ES modules, Node.js built-in test runner.

---

### Task 1: Game State

**Files:**
- Create: `src/gameState.js`
- Create: `tests/gameState.test.js`

- [ ] Write tests for name validation, avatar selection, inventory actions, and prologue completion.
- [ ] Run `node --test tests/gameState.test.js` and verify the tests fail because `src/gameState.js` does not exist.
- [ ] Implement minimal exported functions in `src/gameState.js`.
- [ ] Run `node --test tests/gameState.test.js` and verify all tests pass.

### Task 2: Browser Prototype

**Files:**
- Create: `index.html`
- Create: `src/app.js`
- Create: `src/styles.css`

- [ ] Build a character creation screen with name input and avatar buttons.
- [ ] Build an academy screen with player panel, mentor dialogue, inventory panel, and prologue objectives.
- [ ] Wire UI actions to `gameState.js`.
- [ ] Open the app in the browser and verify the flow manually.

### Task 3: Repository Hygiene

**Files:**
- Modify: `.gitignore`
- Modify: `README.md`

- [ ] Ignore local dependency/build clutter.
- [ ] Document how to open the prototype and run tests.
- [ ] Commit the working prototype locally.
