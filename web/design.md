# Cansic Design System (`design.md`)

> Rebranded and revamped from BitChord (GPLv3).  
> Direction derived from `unslop` + `design-taste-frontend`.

## 1. Design Direction

- **Product:** Cansic — a focused web music player that connects YouTube Music, Spotify playlists, synced lyrics, and Discord presence through your own browser.
- **Character:** Tactile, calm, studio-grade.
- **World:** Hi-fi audio hardware and mastering studio — warm anodized graphite, crisp amber-coral indicators, hairline dividers, and unhurried whitespace.
- **Moments:**
  1. The floating **Studio Transport Dock** (`PlayerBar` + `Lcd`) anchored at the bottom of the canvas.
  2. The **Full-Screen Player** with dynamic artwork mesh and word-synced lyrics.
- **Signature Detail:** The **C + Headset** monogram and warm studio amber accent (`#D95326` light / `#F47B4E` dark), reserved strictly for active playback, current navigation, and primary actions.

---

## 2. Color Tokens

### Light Theme (Warm Studio Paper)
| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Page background | `--pageBG` | `#F8F7F4` | Main scrollable canvas |
| Card / Surface | `--opaqueShelfBG` | `#FFFFFF` | Cards, shelves, grouped settings |
| Raised surface | `--genericJoeColor` | `#EFECE6` | Hover states, inputs, segmented controls |
| Sidebar / Chrome | `--glassMaterialBackground` | `rgba(248, 247, 244, 0.88)` | Sidebar, top bar, transport dock |
| Hairline border | `--labelDivider` | `rgba(23, 22, 20, 0.09)` | 1px dividers and card outlines |
| Primary text | `--systemPrimary` | `#171614` | Headings, track titles, active labels |
| Secondary text | `--systemSecondary` | `#57534E` | Artist names, nav section headers |
| Muted text | `--systemTertiary` | `#78716C` | Timestamps, meta, shortcut keycaps |
| Brand accent | `--keyColor` | `#D95326` | Active nav icon, progress fill, toggles |
| Accent fill | `--keyColorBG` | `#C8461B` | Primary CTA buttons (4.5:1+ with white) |

### Dark Theme (Anodized Graphite)
| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Page background | `--pageBG` | `#121213` | Main scrollable canvas |
| Card / Surface | `--opaqueShelfBG` | `#1A1A1C` | Cards, shelves, grouped settings |
| Raised surface | `--genericJoeColor` | `#232326` | Hover states, inputs, segmented controls |
| Sidebar / Chrome | `--glassMaterialBackground` | `rgba(22, 22, 24, 0.88)` | Sidebar, top bar, transport dock |
| Hairline border | `--labelDivider` | `rgba(255, 255, 255, 0.09)` | 1px dividers and card outlines |
| Primary text | `--systemPrimary` | `#F2F0EC` | Headings, track titles, active labels |
| Secondary text | `--systemSecondary` | `#A8A29E` | Artist names, nav section headers |
| Muted text | `--systemTertiary` | `#78716C` | Timestamps, meta, shortcut keycaps |
| Brand accent | `--keyColor` | `#F47B4E` | Active nav icon, progress fill, toggles |
| Accent fill | `--keyColorBG` | `#D95326` | Primary CTA buttons (4.5:1+ with white) |

---

## 3. Typography

- **Interface Family:** `'DM Sans', system-ui, -apple-system, sans-serif`
- **Weights:** `400` (regular), `500` (medium), `600` (semibold). Avoid heavy `700–900` weights; hierarchy comes from size and color contrast.
- **Figures & Meta:** `font-variant-numeric: tabular-nums` on all timestamps, queue counts, and audio stats.
- **Case:** Sentence case across navigation, section headers, and buttons (no all-caps tracked labels).

---

## 4. Spacing & Radii (4px Grid)

- **Spacing Scale:** `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`
- **Sidebar Width:** `260px` desktop, drawer on `< 484px`
- **Radius Scale:**
  - Controls / badges / keycaps: `6px`
  - Nav items / inputs / track rows: `8px`
  - Cards / grouped settings: `12px`
  - Floating transport dock: `16px`
  - Nested radius rule: `inner = outer - padding` (minimum `4px`)

---

## 5. Logo Specification (`C + Headset`)

- **Concept:** A geometric open **C** letterform integrated with an over-ear **headset** headband arc and dual earcup capsules.
- **Construction:** Flat vector geometry, crisp rounded caps, zero gradients or glows. Scales cleanly from `16×16` browser favicon to `1024×1024` app icon.
- **Files:**
  - `web/app/src/assets/logo-mark.svg` — Monochrome `currentColor` mark for UI chrome.
  - `web/app/public/favicon.svg` — `1024×1024` Cansic icon on `#141416` with `#F47B4E` mark.
