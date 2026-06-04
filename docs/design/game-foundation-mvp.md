# Game Foundation MVP
**Date:** 2026-06-04
**Versie:** 1.3 (Uitgebreid met account, character creator, LimeZu, homelab, flashcards etc.)

## Goal

Maak de kleinste toch solide RPG-foundation die aanvoelt als een echte game, met een duidelijke player character, inventory en interactieve elementen.

Deze foundation ondersteunt de eerste CCNA leerlijn (Day 1 & 2) en biedt ruimte voor latere uitbreiding, terwijl de kern behouden blijft: een student in een fantasy Network Academy.

## Design Principles

- Houd de foundation klein, coherent en uitbreidbaar.
- De speler moet zich direct een student in een Network Academy voelen.
- Gebruik echte CCNA termen en items waar relevant.
- Balans tussen eenvoud (originele MVP) en gewenste uitbreidingen (account, character creator, homelab, etc.).
- **Visuele stijl**: Mooie, moderne stylized pixel art met LimeZu tilesets.
- Prioriteit aan speelplezier en leerervaring boven complexiteit.

## Belangrijkste Features voor deze MVP

- **Account systeem**: Registreren / Inloggen met cloud opslag
- **Character Creation**: Basis + uitgebreide opties (lichaam, haar, kleding, kleuren)
- **Open Academy omgeving**: Eenvoudig rondlopen (met LimeZu tilesets)
- **Inventory** met inspect functionaliteit
- **Store**: Items kopen met Academy Credits
- **Homelab**: Basis interactie met apparatuur
- **Flashcard systeem**: Eigen kaarten + preset sets
- **Quest & Progressie** systeem

## MVP Flow (Nieuwe Speler)

1. Game starten → Account aanmaken / Inloggen
2. Character Creation (naam + uitgebreide avatar)
3. Spawn in de Academy Hall (LimeZu tiles)
4. Prologue quest: Kennismaking met Senior Network Instructor
5. Inventory openen
6. Naar de Store gaan
7. Items kopen en inspecteren
8. Apparatuur naar persoonlijke Homelab slepen
9. Basis interactie in Homelab (plaatsen, rotaten, kabels)
10. Flashcards gebruiken
11. Start Day 1: Network Devices

## Visuele Assets

- **Tilesets / Maps**: **LimeZu Modern Interiors** packs (Academy Hall, Homelab, Store, etc.)
- **Character Creation**: Modular LPC of vergelijkbare customizable sprite packs
- **Apparatuur**: Losse sprites voor switches, routers, kabels

## Karakter Creatie

- **Verplicht**: Player name
- **Uitgebreid**:
  - Lichaamstype
  - Haarkleur + kapsels
  - Kleding (boven/onder + kleuren)
  - Accessoires (bril, etc.)
  - Real-time preview
- Avatar wordt opgeslagen in player state

## Player State

Bevat:
- `profile`: name, avatarData (uitgebreid object)
- `inventory`: lijst van items
- `questProgress`: activeQuestId, completedQuestIds, objectives
- `academyCredits`
- `homelabLayout`
- `flashcardProgress`

## Inventory

- Grid weergave
- Item inspect (naam, beschrijving, afbeelding, specs)
- Quest item marker
- "Place in Homelab" knop voor apparatuur
- Toevoegen via Store of quests

## Store

- Eenvoudige valuta: **Academy Credits**
- Koopbare items: UTP cables, Console cables, Switches (bijv. Catalyst 2960), Routers, etc.
- Direct toevoegen aan inventory

## Homelab

- Persoonlijke homelab ruimte
- Drag & drop apparatuur uit inventory
- Roteren (90° stappen) + flippen
- Klikbare poorten
- Visueel kabels aansluiten
- Inspecteren en basis configuratie (via console kabel)

## Flashcard Systeem

- Eigen flashcards aanmaken
- Preset sets (o.a. "Network Devices", "Cable Types")
- Review modus

## Prologue Quest: Enroll at the Network Academy

**Objectives:**
1. Account aanmaken + inloggen
2. Character Creation voltooien
3. Praat met Senior Network Instructor
4. Open inventory
5. Koop eerste item in de Store
6. Plaats eerste apparaat in Homelab

**Completion:**
- Naam en avatar opgeslagen
- Inventory geopend
- Homelab interactie gestart
- Introductie dialoog voltooid

Na voltooiing → Day 1: Network Devices ontgrendeld.

## Out of Scope voor deze MVP

- Volledige open wereld quests
- Multiplayer
- Geavanceerde 3D physics
- Volledige SER-ruimte met serverracks
- Complexe netwerken met meerdere apparaten
- Combat, skill trees, diep economisch systeem
- Crafting

## Acceptance Criteria

- Account aanmaken en inloggen werkt + data wordt persistent opgeslagen
- Uitgebreide character creator is functioneel
- Speler kan rondlopen in de Academy
- Inventory + inspect + Store werken
- Basis Homelab interactie (plaatsen, rotaten, kabels) werkt
- Flashcard systeem is bruikbaar
- Prologue flow loopt soepel door naar Day 1

## Tech Stack (Voorgesteld)

- **Engine**: Phaser 4 + enable3d (voor Homelab)
- **Taal**: TypeScript
- **Backend**: Supabase of Firebase (auth + database + saves)
- **UI**: Rex UI + custom modals
- **Assets**: LimeZu Modern Interiors + modular character packs

## Next Step

Maak een gedetailleerd implementatieplan met fasering (Fase 1 t/m 4) en prioriteiten.