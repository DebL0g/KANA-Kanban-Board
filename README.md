# KANA // Quest Board

A sleek, gamified anime-aesthetic Kanban board built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **@dnd-kit** — designed for snappy, zero-lag daily task tracking.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0b0e14)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-34d399?style=flat-square)

---

## Screenshots

### Main Quest Board (Obsidian Cyan)
![KANA Quest Board — Obsidian Cyan](docs/screenshots/board-obsidian.png)

### Art & Banner Studio
![KANA Art & Banner Studio](docs/screenshots/art-studio.png)

### Sumi Paper (Light Monochrome Theme)
![KANA Quest Board — Sumi Paper](docs/screenshots/board-sumi.png)

---

## Features

### Gamified Productivity
- **RPG Rank & XP Progression** — Clear quests to earn XP and Shards, climb rank tiers (*Initiate* → *Mythic*), and maintain your daily streak.
- **Quest Ranks (`C` / `B` / `A` / `S`)** — Assign Easy, Normal, Epic, or Boss difficulty to scale XP rewards (`+25` to `+200 XP`).
- **Focus Timer** — Built-in `15m` / `25m` / `45m` countdown timer that awards **+40 XP & +20 Shards** per completed session.
- **Daily Bounties** — Auto-tracked daily challenges (*Clear 2 Quests*, *Finish 1 Focus Run*, *Clear an A/S Quest*) with claimable XP bonuses.
- **Lightweight Audio & Visual Feedback** — Synthesized Web Audio chimes (toggleable) and short GPU-accelerated completion bursts.

### Custom Art & Themes
- **Art & Banner Studio** — 35 curated illustrations (including 2K widescreen banners) selectable for your **Header Banner**, individual **Column Banners**, **Avatar**, and optional **Card Covers**.
- **Quick Banner Carousel** — Cycle widescreen header banners directly from the top-right header controls.
- **4 Built-in Themes** — Switch anytime between **Obsidian Cyan**, **Crimson Ink**, **Jade Myth**, and **Sumi Paper** (light monochrome).

### Fast Kanban Workflow
- **Drag & Drop + One-Click Move** — Smoothly reorder cards or move across *Quest Log*, *In Progress*, and *Cleared*, use `←` / `→` quick-move arrows, or drop onto the slide-up trash zone to delete.
- **Quest Details & Sub-Steps** — Click any card to edit notes, category tags, rank, mini-checklists, and cover art.
- **Search, Filter & Sort** — Instant search, tag/rank filtering, board completion percentage, and sorting (`Manual`, `Rank S→C`, `Newest`).
- **Local Persistence & JSON Backup** — Auto-saves to `localStorage` with one-click **Export / Import JSON** backup inside Art & Banners.

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `N` | Open **New Quest** modal |
| `/` | Focus the search bar |
| `Esc` | Close active modal |

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v20+

### Installation & Local Development

```bash
git clone https://github.com/DebL0g/Kanban-Board.git
cd Kanban-Board
npm install
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
├── public/
│   ├── art/                       # Curated banner, avatar, and card artworks
│   └── favicon.svg                # Custom SVG browser icon
├── src/
│   ├── components/
│   │   ├── CompanionModal.tsx     # Art & Banner Studio + Theme & JSON Backup
│   │   ├── FocusAndBountiesBar.tsx# Focus Timer + Daily Bounties strip
│   │   ├── KanbanColumn.tsx       # Droppable column with illustrated banner
│   │   ├── PlayerHud.tsx          # Hero banner, XP bar, stats, quick controls
│   │   ├── QuestCardItem.tsx      # Sortable quest card with quick-move & checklist
│   │   ├── QuestModal.tsx         # Quest editor modal
│   │   ├── SparkleBurst.tsx       # Lightweight completion particle effect
│   │   └── TrashDropZone.tsx      # Slide-up drag-to-delete zone
│   ├── data/
│   │   └── artAndThemes.ts        # Art catalog, themes, ranks, bounties, starter quests
│   ├── utils/
│   │   ├── game.ts                # Level/XP math & localStorage persistence
│   │   └── sound.ts               # Web Audio API sound effects
│   ├── App.tsx                    # Main board state, DnD, filters, shortcuts
│   ├── index.css                  # Tailwind CSS & lightweight animations
│   ├── main.tsx                   # React entry point
│   └── types.ts                   # TypeScript interfaces
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## License

This project is open source and available under the [MIT License](LICENSE).
