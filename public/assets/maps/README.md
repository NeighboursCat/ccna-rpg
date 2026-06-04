Doe dit één keer:

1.  npm install
2.  npm run dev
3.  Browser open: http://localhost:5173/tileset-generator.html
    → Klik "Download ccna-tileset.png"
    → Sla op in: public/assets/maps/ccna-tileset.png

4.  Tiled openen (https://www.mapeditor.org/ — gratis)
    → New Tileset:
        Type: Based on Tileset Image
        Source: public/assets/maps/ccna-tileset.png
        Tile width: 16, Tile height: 16
        Margin: 0, Spacing: 0
        ✓ "Embed in map" aanvinken
        Opslaan als ccna-tileset.tsx in public/assets/maps/

    → New Map:
        Orientation: Orthogonal
        Tile size: 16 x 16
        Map size: 40 x 30
        Opslaan als academy.tmx in public/assets/maps/

5.  Map tekenen. Kolom 0 = tile ID 1 (hout), kolom 1 = tile ID 2 (steen), etc.
    Zie tile index in de generator pagina.

6.  Exporteren: File → Export As → JSON
    Opslaan als: public/assets/maps/academy.json

7.  npm run dev → speel met je Tiled map
