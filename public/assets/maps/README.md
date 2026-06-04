# Academy Map — Tiled workflow

## Eenmalige setup

```
npm install
npm run tileset
```

Dit genereert:
- `ccna-tileset.png` — alle LimeZu tiles in één plaatje (voor Tiled)
- `ccna-tileset.json` — mapping van Tiled GID → originele sheet + coördinaten (voor de game)

## Map maken in Tiled

1. Download Tiled: https://www.mapeditor.org/ (gratis, open source)

2. Tiled openen → **New Tileset**
   - Type: Based on Tileset Image
   - Source: kies `public/assets/maps/ccna-tileset.png`
   - Tile width: **16**, Tile height: **16**
   - Margin: 0, Spacing: 0
   - ☑ Embed in map
   - Save as: `ccna-tileset.tsx` in dezelfde folder

3. **New Map** (Ctrl+N)
   - Orientation: Orthogonal
   - Tile size: 16 x 16
   - Map size: 40 x 30 (of groter/kleiner)
   - Sla op als: `academy.tmx` in `public/assets/maps/`

4. **Map tekenen!** Zie de tiles in je palette.

5. **Export as JSON** — File → Export As → JSON
   - Sla op als: `public/assets/maps/academy.json`

6. `npm run dev` → je map laadt in de game

## Opnieuw doen

Als je opnieuw `npm run tileset` draait (bv na tilesets updaten), moet je in Tiled de tileset opnieuw laden (File → Reload).

## Walkability

Floors en doors zijn automagisch walkable (sheet-floors, sheet-doors).
Alles van sheet-walls, sheet-3d-walls, sheet-classroom, sheet-generic is solid.
