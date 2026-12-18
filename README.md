# KANA — Kanban Board

A cozy, pixel-art Kanban board with a little Japanese town that comes alive as you finish your tasks. Free, open source, works offline, and ships as a native desktop app for **Windows** and **Linux** (plus an installable web app for macOS and mobile).

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0e0f1c)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Tauri](https://img.shields.io/badge/Tauri-2-FFC131?style=flat-square&logo=tauri&logoColor=0e0f1c)
[![Release](https://img.shields.io/github/v/release/DebL0g/KANA-Kanban-Board?style=flat-square&color=ff9a4d&label=release)](https://github.com/DebL0g/KANA-Kanban-Board/releases/latest)
![License](https://img.shields.io/badge/code-MIT-6fd08c?style=flat-square)

**▶ Open the web app:** https://debl0g.github.io/KANA-Kanban-Board/  
**⬇ Download desktop app (Windows / Linux):** https://github.com/DebL0g/KANA-Kanban-Board/releases/latest

---

## Screenshots

### Yoru (night)
![KANA board in the Yoru theme](docs/screenshots/board-yoru.webp)

### Washi (paper, light)
![KANA board in the Washi theme](docs/screenshots/board-washi.webp)

<table>
  <tr>
    <td><img src="docs/screenshots/board-matcha.webp" alt="KANA board in the Matcha theme"></td>
    <td width="30%"><img src="docs/screenshots/mobile.webp" alt="KANA on a narrow phone-sized screen"></td>
  </tr>
  <tr>
    <td align="center">Matcha</td>
    <td align="center">Phone layout (Yuuhi)</td>
  </tr>
</table>

---

## Features

### Board-first layout & pixel town
- **Tasks front and centre:** a slim header, a one-line toolbar, and three columns that scroll independently so your tasks are visible immediately with no page scrolling.
- **Collapsible Japanese pixel town:** sits in a side panel alongside your board — featuring Mt. Fuji, a river and arched bridge, a vermilion pagoda, a sakura tree, and a street stall. Every task you finish this week lights a paper lantern; windows glow, sakura blooms, a cat drops by, and at 7 tasks fireworks launch over the pagoda. It resets quietly every Monday, with no points, levels or streaks to keep up.
- **Feels alive:** springy micro-interactions throughout: buttons squash when pressed and toggles squash and stretch, the main buttons are gently magnetic, selection pills glide between options, menus and windows grow out of whatever opened them, a dragged card tilts with your speed, and images hand off smoothly from a shimmering skeleton. Everything calms down if your system asks for reduced motion.
- **Pixel art around the UI:** a sakura branch and swaying lanterns on the header, kawara roof tiles over each column, falling petals, and a rooftop skyline along the bottom edge.

### Planning
- **Due dates** with *Today / Tomorrow / overdue* labels, plus quick buttons for Today, Tomorrow and Next week.
- **Priority** (Urgent, High, Medium, Low), shown as a coloured edge on each card.
- **Repeating tasks:** mark a task *daily* or *weekly*, and finishing it puts a fresh copy back in To Do with the next due date.
- **Checklists:** tick steps straight on the card, or edit them in the task window.
- **Week so far:** tasks finished per day, plus counts of what's due today, overdue and open. Click a count to filter to those tasks.
- **Views and filters:** All, Today, Overdue and Next 7 days, plus a compact Filters popover for category, priority, search and sorting.

### Board
- **Drag and drop** between columns (with mouse, touch or keyboard), or use the ← → and **Done** buttons on each card.
- **Undo delete:** drop a card on the trash zone or delete it in the task window, then hit *Undo* on the toast.
- **Unsaved changes warning** before a task window closes.
- **Studio:** pick the header banner and each column's banner from the art collection, and switch between 4 themes: **Yoru** (夜), **Matcha** (抹茶), **Yuuhi** (夕陽) and **Washi** (和紙).
- **Your data stays with you.** Everything is saved locally on your device, and you can export or import a JSON backup from the Studio. Boards from the older Quest Board version are converted automatically.

---

## Get the app

Click **Get the app** in the KANA header (or download directly from [Releases](https://github.com/DebL0g/KANA-Kanban-Board/releases/latest)) to get a standalone desktop window with full offline support.

### Desktop downloads — [KANA v3.2.0](https://github.com/DebL0g/KANA-Kanban-Board/releases/tag/v3.2.0)

| Platform | Direct download | Size | Notes |
| --- | --- | --- | --- |
| **Windows 10 / 11** | [KANA_3.2.0_x64-setup.exe](https://github.com/DebL0g/KANA-Kanban-Board/releases/download/v3.2.0/KANA_3.2.0_x64-setup.exe) | 4.2 MB | Recommended Windows installer. Not code-signed (hobby project); if SmartScreen shows *"Windows protected your PC"*, click **More info → Run anyway**. |
| **Windows (MSI)** | [KANA_3.2.0_x64_en-US.msi](https://github.com/DebL0g/KANA-Kanban-Board/releases/download/v3.2.0/KANA_3.2.0_x64_en-US.msi) | 4.6 MB | Standard MSI package for managed PCs. |
| **Linux (any distro)** | [KANA_3.2.0_amd64.AppImage](https://github.com/DebL0g/KANA-Kanban-Board/releases/download/v3.2.0/KANA_3.2.0_amd64.AppImage) | 79.5 MB | Run `chmod +x KANA_3.2.0_amd64.AppImage` and launch it. |
| **Debian / Ubuntu** | [KANA_3.2.0_amd64.deb](https://github.com/DebL0g/KANA-Kanban-Board/releases/download/v3.2.0/KANA_3.2.0_amd64.deb) | 4.6 MB | Install with `sudo apt install ./KANA_3.2.0_amd64.deb`. |
| **Fedora / openSUSE** | [KANA-3.2.0-1.x86_64.rpm](https://github.com/DebL0g/KANA-Kanban-Board/releases/download/v3.2.0/KANA-3.2.0-1.x86_64.rpm) | 4.6 MB | Install with `sudo dnf install ./KANA-3.2.0-1.x86_64.rpm`. |

See all versions and release notes on the [GitHub Releases page](https://github.com/DebL0g/KANA-Kanban-Board/releases).

### Or install from your browser (PWA)

| Platform | How |
| --- | --- |
| **Windows / Linux / macOS** (Chrome, Edge, Brave) | Open https://debl0g.github.io/KANA-Kanban-Board/ and click **Get the app → Install in one click**, or the install icon in the address bar. |
| **Android** (Chrome) | Menu ⋮ → **Install app** / **Add to Home screen**. |
| **iPhone / iPad** (Safari) | Share → **Add to Home Screen**. |

Your tasks are stored locally per app/browser, so use **Studio → Export / Import** to move your board between the website and the desktop app.

---

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `N` | New task |
| `/` | Jump to search |
| `Ctrl` + `Enter` | Save the open task |
| `Esc` | Close the open window |
| `Space`, then arrow keys | Pick up a focused card and move it |

---

## Run it locally

Requires [Node.js](https://nodejs.org/) 20 or newer (and [Rust](https://rustup.rs/) if you want to build the Tauri desktop app locally).

```bash
git clone https://github.com/DebL0g/KANA-Kanban-Board.git
cd KANA-Kanban-Board
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run build        # production web build in dist/
npm run preview      # serve the build locally
npm run assets       # convert new art in public/art to WebP and regenerate icons
npm run desktop:dev  # run inside a Tauri desktop window (requires Rust)
npm run desktop:build
```

To add your own banner art, put a `.jpg` or `.png` in `public/art/`, run `npm run assets`, then add it to `src/data/art.ts` and the `ArtId` type in `src/types.ts`.

### Automated deployments & releases

- **Web app:** every push to `main` builds and publishes to GitHub Pages via `.github/workflows/deploy.yml`.
- **Desktop installers:** pushing a version tag like `v3.1.0` (or triggering `.github/workflows/release.yml` manually) builds Windows and Linux installers with Tauri and publishes them to GitHub Releases.

---

## Project structure

```text
├── .github/workflows/
│   ├── deploy.yml                 # Build + publish web app to GitHub Pages
│   └── release.yml                # Build Windows & Linux Tauri installers on v* tags
├── public/
│   ├── art/                       # Banner art (WebP) + thumbs/ for the pickers
│   ├── favicon.svg                # Pixel lantern icon
│   └── pwa-*.png, maskable-*.png  # PWA icons
├── scripts/build-assets.mjs       # Image → WebP conversion and icon generation
├── src-tauri/                     # Tauri v2 desktop wrapper, icons, and config
└── src/
    ├── components/
    │   ├── pixel/                 # Pixel art: sprites, Japanese town scene, roof tiles, skyline
    │   ├── Header.tsx             # Slim banner, title, theme switcher, Get the app button
    │   ├── TownPanel.tsx          # Collapsible side panel: pixel town + "week so far" stats
    │   ├── Toolbar.tsx            # Single-row search, views, Filters popover, sort, sidebar toggle
    │   ├── KanbanColumn.tsx       # Independently scrolling droppable column with quick-add
    │   ├── TaskCard.tsx           # Sortable card
    │   ├── TaskModal.tsx          # Task editor
    │   ├── StudioModal.tsx        # Banners, themes, backup
    │   ├── GetAppModal.tsx        # OS-aware desktop downloads + browser install fallback
    │   └── Modal.tsx, Toasts.tsx, TrashDropZone.tsx
    ├── data/                      # Art catalogue, themes, columns, priorities, starter tasks
    ├── store.ts                   # Board reducer, saved-data checks, migration
    ├── utils/                     # Dates, sound effects, install prompt
    └── App.tsx
```

---

## Credits & artwork disclaimer

- **Non-commercial:** KANA is a free passion project with no commercial intent. Nothing in it is sold or monetised, and no money is made from any of the artwork or characters below.
- **Artwork:** I do **not** own any of the illustrations in `public/art/` or the banners shown in the screenshots above. They were made by human artists and collected from **Pinterest** and **X (Twitter)** for personal, non-commercial use only. No AI-generated art is used. All rights belong to their original artists and copyright holders. Credits visible on the posts they were saved from include **@_LYNUNE**, **852話 / hakoniwa (@8co28)**, **@wooupp** and **ｽｼｻﾞﾜ** (Instagram). Many of the images were reposted on Pinterest without a traceable source.
- **Characters:** Hatsune Miku belongs to **Crypton Future Media, Inc.** *Frieren: Beyond Journey's End* belongs to **Kanehito Yamada, Tsukasa Abe and Shogakukan**. Other characters belong to their respective creators and rights holders.
- **Pixel art & icon:** the pixel town, lanterns, sakura, roof tiles, skyline and app icon were drawn for this project and are covered by the MIT License along with the code.
- **Fonts:** DotGothic16, Silkscreen and Plus Jakarta Sans are used under the SIL Open Font License. Icons are from [Lucide](https://lucide.dev) (ISC License).
- **Credit or removal:** if you are the artist or rights holder of any image in this repository, or know who made it, and would like attribution added or your artwork removed, please [open an issue](https://github.com/DebL0g/KANA-Kanban-Board/issues) and it will be updated or taken down promptly.

---

## License

The **source code** and the original pixel art are released under the [MIT License](LICENSE). The MIT License does **not** cover the third-party illustrations in `public/art/`; see the disclaimer above.
