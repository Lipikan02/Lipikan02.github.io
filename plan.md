# Terminal Portfolio — Implementation Plan

## Concept

Replace the current multi-page portfolio with a single-page app (SPA). The entire site becomes one
pure-black page with a floating, draggable, resizable mock terminal window. All navigation and
content is rendered inside the terminal via typed commands. A canvas of slow-drifting ASCII star
characters lives behind the terminal.

**Why SPA over multi-page:** Keeping the terminal state alive across page navigations is impossible
with separate HTML files. A SPA means `cd projects` is instantaneous, the terminal remembers its
position/size, and the boot sequence only runs once. More authentic, less complexity overall.

---

## File Structure

```
index.html       ← sole HTML file; page shell + canvas mount + terminal mount
style.css        ← full rewrite; black bg, terminal window, drag/resize, mobile
stars.js         ← background ASCII star canvas animation
terminal.js      ← terminal core: boot, input, output, drag, resize, scroll
commands.js      ← all command implementations (ls, cd, whoami, neofetch, …)
content.js       ← all portfolio content as structured JS data (migrated from HTML)
ascii.js         ← pre-generated ASCII photo string + neofetch layout data
```

Old files that can be deleted after migration:
`resume.html`, `projects.html`, `hobbies.html`, `contact.html`, `script.js`

---

## Visual Design

### Page background
- Color: `#000000` pure black
- Canvas of slowly drifting ASCII characters (`*`, `.`, `+`, `·`) at ~18% opacity
- Character color: dim terminal green `rgba(74, 246, 38, 0.18)`
- No mouse interaction — purely decorative, very subtle

### Terminal window
- macOS-style floating window, centered on load
- **Title bar:** three dots left (red `#ff5f57`, yellow `#febc2e`, green `#28c840`),
  title `inaki@portfolio — zsh` centered
- **Body background:** `#0d0d0d`
- Rounded corners `8px`, subtle box shadow
- Default size: `720 × 480 px`
- Min size: `420 × 300 px`
- Draggable by title bar
- Resizable by dragging any edge or corner (custom JS — not CSS `resize`)

### Color palette (inside terminal)

| Element               | Color                        |
|-----------------------|------------------------------|
| Background            | `#0d0d0d`                    |
| Default text          | `#f0f0f0`                    |
| Prompt path           | `#4af626` (green)            |
| Prompt `$`            | `#f0f0f0`                    |
| Typed command         | `#f0f0f0`                    |
| Output headers        | `#00d9ff` (cyan)             |
| Directories in `ls`   | bold `#4af626`               |
| Clickable links       | `#7da1f1` (blue, underline)  |
| Error messages        | `#ff5f57` (red)              |
| Dim / comment text    | `#555555`                    |
| Cursor                | blinking green block `▋`     |

### Font
Google Fonts: `JetBrains Mono` (weights 400, 700).
Fallback: `'Courier New', monospace`.

---

## Terminal Mechanics

### Prompt format
```
inaki@portfolio:~/projects$ _
```
Path updates when you `cd` into a section.

### Input
- Single `<input type="text">` pinned to the bottom of the terminal body
- Clicking anywhere in the terminal body focuses the input
- **Up/down arrow keys:** cycle through command history (internal array, not a public command)
- **Tab:** autocomplete to the nearest matching command or section name
- **Enter:** execute

### Output area
- Scrollable `<div>` above the input line
- Each executed command prints the prompt + command typed, then output below it
- Auto-scrolls to bottom on new output
- `clear` empties the output div

### Boot sequence (on page load)
```
Last login: Mon Apr  7 12:00:00 2026 on ttys000

██╗███╗   ██╗ █████╗ ██╗  ██╗██╗
██║████╗  ██║██╔══██╗██║ ██╔╝██║
██║██╔██╗ ██║███████║█████╔╝ ██║
██║██║╚██╗██║██╔══██║██╔═██╗ ██║
██║██║ ╚████║██║  ██║██║  ██╗██║
╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝

Welcome to Iñaki Palacios' portfolio.
Type 'help' to see available commands.

inaki@portfolio:~$
```
After a 1.2 s delay, auto-type `ls` so first-time visitors immediately see what's available.

---

## Commands

| Command          | Behavior                                                                 |
|------------------|--------------------------------------------------------------------------|
| `ls`             | List virtual sections: `home/  resume/  projects/  hobbies/  contact/`  |
| `cd <section>`   | Render that section's content; update prompt path                        |
| `cd ..`          | Return to `~` (home view)                                                |
| `pwd`            | Print current path, e.g. `/home/projects`                                |
| `whoami`         | Print name + tagline                                                     |
| `neofetch`       | ASCII photo + system info card side-by-side                              |
| `help`           | All commands with one-line descriptions                                  |
| `clear`          | Wipe terminal output                                                     |
| `wget cv`        | Triggers browser download of `InakiCV.pdf`                               |
| `open linkedin`  | Opens LinkedIn in new tab                                                |
| `open instagram` | Opens Instagram in new tab                                               |
| `man <cmd>`      | Detailed help for a specific command                                     |
| *(unknown)*      | `command not found: <input>` printed in red                              |

---

## Section Content (`cd` renders these)

### `cd home`
- ASCII art of photo (same as in `neofetch`)
- About paragraph (from current `index.html` about-strip)

### `cd resume`
- Education (CU Boulder CS, Applied Management Pamplona)
- Work experience timeline
- Skills (languages, tools)
- Relevant coursework

### `cd projects`
Each project as a formatted terminal block:
```
[Threaded Resolver]  C · Systems · Concurrency
Multi-threaded DNS resolver written in C. Uses a shared bounded buffer for
producer-consumer thread communication, with semaphore and mutex discipline only.
```

### `cd hobbies`
Each hobby with name + description, same content as current `hobbies.html`.

### `cd contact`
```
Email      → lucpalacios@colorado.edu (or whatever is current)
LinkedIn   → open linkedin
Instagram  → open instagram
CV         → wget cv
```

---

## neofetch Layout

```
  [ASCII PHOTO]    inaki@portfolio
  [           ]    ───────────────
  [           ]    OS:         Portfolio v1.0
  [           ]    Host:       Luc Iñaki Palacios
  [           ]    University: CU Boulder — CS (Dec 2026)
  [           ]    Minor:      International Affairs
  [           ]    Location:   Boulder, CO
  [           ]    Languages:  Python · C · Solidity · JS · TS
  [           ]    Interests:  Blockchain · AI · Web3
  [           ]    Hobbies:    FPV · Soccer · Snowboarding · MTG
  [           ]
  [           ]    ████ ████ ████ ████ ████ ████ ████ ████
```

Color blocks at the bottom are 8 ANSI-style color swatches rendered as colored `<span>` elements.

---

## ASCII Photo — How to Generate

Install `jp2a` (macOS):
```bash
brew install jp2a
```

Run from the project root:
```bash
jp2a --width=42 --chars=' .:-=+*#%@' --output=ascii_photo.txt me3.jpg
```

Open `ascii_photo.txt`, copy the full contents, then paste into `ascii.js`:
```js
// ascii.js
export const ASCII_PHOTO = `
[paste output here — keep backticks and leading newline]
`;
```

The `--width=42` keeps it proportional for the `neofetch` side-by-side layout.
Adjust `--width` up or down if the face doesn't look right.

---

## Background Stars Canvas

**File:** `stars.js`

- Full-viewport `<canvas>` behind the terminal (`z-index: 0`)
- ~180 characters placed at random positions, each assigned one of `['*', '.', '+', '·']`
- Each star has a slow random velocity: `dx` and `dy` both in range `[-0.15, 0.15]` px/frame
- Color: `rgba(74, 246, 38, 0.18)` — very dim, does not compete with terminal
- Font: `10px JetBrains Mono` (match terminal font)
- Wraps at viewport edges
- Reseeds on `window.resize`
- `requestAnimationFrame` loop, no Three.js dependency

---

## Mobile Behavior

- Terminal is `100vw × 100dvh`, no drag, no resize
- Title bar is visible but dots are decorative (no close/minimize behavior)
- Input line at bottom triggers native keyboard on tap
- Font size: `13px` (vs `14px` desktop)
- Boot sequence and all commands work identically
- Stars canvas still renders but particle count reduced to 80

---

## Implementation Checklist

### Setup
- [ ] Create new `index.html` shell (canvas + terminal mount point, no old nav/header)
- [ ] Create `style.css` (full rewrite — black bg, terminal window styles, drag handles, mobile)
- [ ] Add `JetBrains Mono` Google Fonts link

### Content migration
- [ ] Create `content.js` — migrate all text from `resume.html`, `projects.html`,
      `hobbies.html`, `contact.html`, `index.html` into structured JS objects
- [ ] Generate ASCII photo with `jp2a`, paste into `ascii.js`

### Stars
- [ ] Build `stars.js` — full-viewport canvas, drift animation, resize handler

### Terminal core
- [ ] Build `terminal.js`:
  - [ ] Mount terminal window DOM (title bar, output area, input line)
  - [ ] Drag logic (mousedown on title bar → mousemove → mouseup)
  - [ ] Resize logic (8 hit zones: 4 edges + 4 corners, custom JS)
  - [ ] Input event handling (Enter, ArrowUp/Down, Tab)
  - [ ] Internal command history array (arrow-key cycling)
  - [ ] Tab autocomplete
  - [ ] `printLine(text, className)` — core output helper
  - [ ] `printPrompt()` — prints current prompt line
  - [ ] Auto-scroll on output
  - [ ] Boot sequence + delayed `ls` auto-type
  - [ ] Click-anywhere-to-focus-input

### Commands
- [ ] Build `commands.js`:
  - [ ] `ls`
  - [ ] `cd` (with section rendering from `content.js`)
  - [ ] `cd ..`
  - [ ] `pwd`
  - [ ] `whoami`
  - [ ] `neofetch` (ASCII photo + info grid from `ascii.js`)
  - [ ] `help`
  - [ ] `clear`
  - [ ] `wget cv`
  - [ ] `open linkedin` / `open instagram`
  - [ ] `man <cmd>`
  - [ ] Unknown command handler

### QA
- [ ] All commands work and print correctly
- [ ] Drag stays within viewport bounds
- [ ] Resize respects min-size and stays in viewport
- [ ] `wget cv` downloads the PDF
- [ ] External links open in new tab
- [ ] Mobile: full-screen, keyboard pops up on tap, no drag/resize
- [ ] Boot sequence + auto-type on fresh load
- [ ] Arrow-key history cycling works
- [ ] Tab autocomplete works
- [ ] Cross-browser: Chrome, Firefox, Safari

### Cleanup
- [ ] Delete `resume.html`, `projects.html`, `hobbies.html`, `contact.html`, `script.js`
- [ ] Remove old Google Fonts (Space Grotesk, Inter) — replace with JetBrains Mono only
- [ ] Confirm GitHub Pages deploys correctly from `index.html`
