# KANA — Kanban Board

A cozy, pixel-art Kanban board with a little Japanese town that comes alive as you finish your tasks. Free, open source, works offline, and installs as an app on Windows, Linux, macOS and Android.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0e0f1c)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-ff9a4d?style=flat-square)
![License](https://img.shields.io/badge/code-MIT-6fd08c?style=flat-square)

**▶ Open the app:** https://debl0g.github.io/Kanban-Board/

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
    <td align="center">Phone layout</td>
  </tr>
</table>

---

## Features

### The pixel town
- **A street that lights up with your week.** Every task you finish this week lights a paper lantern. Windows glow, the sakura tree blooms, a cat drops by, and when all 7 lanterns are lit there are fireworks over the pagoda. It goes quiet again every Monday, with no points, levels or streaks to keep up.
- **Pixel art around the whole UI:** a sakura branch and swaying lanterns on the header, kawara roof tiles over each column, falling petals, and a rooftop skyline along the bottom of the page.

### Planning
- **Due dates** with *Today / Tomorrow / overdue* labels, plus quick buttons for Today, Tomorrow and Next week.
- **Priority** (Urgent, High, Medium, Low), shown as a coloured edge on each card.
- **Repeating tasks:** mark a task *daily* or *weekly*, and finishing it puts a fresh copy back in To Do with the next due date.
- **Checklists:** tick steps straight on the card, or edit them in the task window.
- **Week so far:** tasks finished per day, plus counts of what's due today, overdue and open. Click a count to filter to those tasks.
- **Views and filters:** All, Today, Overdue and Next 7 days, plus category, priority, search and sorting.

### Board
- **Drag and drop** between columns (with mouse, touch or keyboard), or use the ← → and **Done** buttons on each card.
- **Undo delete:** drop a card on the trash zone or delete it in the task window, then hit *Undo* on the toast.
- **Unsaved changes warning** before a task window closes.
- **Studio:** pick the header banner and each column's banner from the art collection, and switch between 4 themes: **Yoru** (夜), **Matcha** (抹茶), **Yuuhi** (夕陽) and **Washi** (和紙).
- **Your data stays with you.** Everything is saved in your browser, and you can export or import a JSON backup from the Studio. Boards from the older Quest Board version are converted automatically.

---

## Install it as an app

KANA is a Progressive Web App, so it installs straight from the browser with no store or installer, gets its own window and icon, and works offline.

| Platform | How |
| --- | --- |
| **Windows / Linux / macOS** (Chrome, Edge, Brave, Chromium) | Open the [app link](https://debl0g.github.io/Kanban-Board/), then click **Install** in the KANA header, or the install icon at the right of the address bar. |
| **Android** (Chrome) | Menu ⋮ → **Install app** / **Add to Home screen**. |
| **iPhone / iPad** (Safari) | Share → **Add to Home Screen**. |

Desktop Firefox may not offer an install option, but KANA works fine in a normal tab. Your tasks live in the browser you installed it from, so use **Studio → Export** to move them to another browser or device.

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

Requires [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/DebL0g/Kanban-Board.git
cd Kanban-Board
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # production build in dist/
npm run preview    # serve the build (the install prompt also works on localhost)
npm run assets     # convert new art in public/art to WebP and regenerate the app icons
```

To add your own banner art, put a `.jpg` or `.png` in `public/art/`, run `npm run assets`, then add it to `src/data/art.ts` and the `ArtId` type in `src/types.ts`.

### Deploying

Every push to `main` builds the app and publishes it to GitHub Pages using `.github/workflows/deploy.yml`. To turn this on in a fork, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

---

## Project structure

```text
├── .github/workflows/deploy.yml   # Build + publish to GitHub Pages
├── public/
│   ├── art/                       # Banner art (WebP) + thumbs/ for the pickers
│   ├── favicon.svg                # Pixel lantern icon
│   └── pwa-*.png, maskable-*.png  # App icons for installing
├── scripts/build-assets.mjs       # Image → WebP conversion and icon generation
└── src/
    ├── components/
    │   ├── pixel/                 # Pixel art: sprites, the town scene, roof tiles, skyline
    │   ├── Header.tsx             # Banner, title, theme switcher, install button
    │   ├── TownPanel.tsx          # Pixel town + "week so far" stats
    │   ├── Toolbar.tsx            # Search, views, filters, sort
    │   ├── KanbanColumn.tsx       # Droppable column with quick-add
    │   ├── TaskCard.tsx           # Sortable card
    │   ├── TaskModal.tsx          # Task editor
    │   ├── StudioModal.tsx        # Banners, themes, backup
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
- **Credit or removal:** if you are the artist or rights holder of any image in this repository, or know who made it, and would like attribution added or your artwork removed, please [open an issue](https://github.com/DebL0g/Kanban-Board/issues) and it will be updated or taken down promptly.

---

## License

The **source code** and the original pixel art are released under the [MIT License](LICENSE). The MIT License does **not** cover the third-party illustrations in `public/art/`; see the disclaimer above.
