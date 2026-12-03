# Chart_pro — Live Server preview

`index.html` + `preview.jsx` render `index.tsx` in a normal browser without a
build step. Open this folder in VS Code and click **Go Live**, or right-click
`index.html` → **Open with Live Server**.

- `preview.jsx` is an adapted copy of `index.tsx`.
- The bottom navigation is adapted from `Bar/index_bar.tsx`; its missing SVG/PNG
  icons are replaced with inline icons.
- The “Calmwave overview” card now renders the Chart.js vertical bar sample
  (data is static in `makeChartData`; change it there).
- The week strip and the shifted chart/date/schedule offsets come from the newer
  Figma export in `../the-pasted-layer/page-1/iphone-17-1-10-120.html`.
  The strip highlights Tuesday 4, exactly as in that export, while the dark date
  bar still reads “Thursday, 05 Jan, 2024” (the two source files disagree).
- The palette is softened toward `#f5a89a`: warm blush cards, apricot schedule,
  a muted cocoa date bar with rounded top corners, and terracotta nav accents.
  The original export colours (lavender, yellow, indigo) were replaced in
  `preview.jsx` and in the CSS variables in `index.html`.
- `Box`, `MapPointWave`, the five student avatars and the video icon are
  placeholders because those files are not in this folder.
- `.vscode/settings.json` makes Live Server open **Brave** on macOS.
- Edit `preview.jsx` (not `index.tsx`) while previewing; Live Server reloads
  the page when the file is saved.

For a real React + TypeScript + Tailwind build (so `index.tsx` itself can be
edited and hot-reloaded), use Vite instead of Live Server.
