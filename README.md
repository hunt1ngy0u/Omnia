<p align="center">
  <img src="assets/header.png" alt="Omnia" width="100%">
</p>

<h1 align="center">Omnia</h1>

<p align="center">
  A cute, Pomodoro timer for Chrome, with a little bird companion.<br>
  Keeps running when you close the popup. Free, offline, and no data leaves your browser.
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white">
  <img alt="Version" src="https://img.shields.io/badge/version-0.1.0-8bc34a">
  <img alt="No build step" src="https://img.shields.io/badge/build-none-lightgrey">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-0-lightgrey">
</p>

---

## Table of contents

- [Features](#features)
- [Install](#install)
- [How a session works](#how-a-session-works)
- [Usage](#usage)
- [Settings](#settings)
- [Permissions and privacy](#permissions-and-privacy)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Development](#development)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [Support the project](#support-the-project)
- [Credits and licenses](#credits-and-licenses)

## Features

**Timer**

- One-click Focus, Short break and Long break countdowns with a circular progress ring.
- Keeps running with the popup closed, and stays accurate after sleep or a browser restart, because remaining time is always derived from the real clock.
- Phases advance automatically (Focus → break → Focus) with a notification and a sound at every change.
- Configurable durations and **1–8 rounds** per session, with a "Round n of N" stepper.
- **Reverse Pomodoro** mode: each round starts with a break, then Focus.
- **Count up** display option: shows elapsed time and fills the ring instead of emptying it.
- Reset restores the current phase; pressing Reset again returns to the session start.

**Companion and look**

- A small bird that reacts to the state: alert while focusing, happy on break, asleep when paused, neutral when idle, plus a speech bubble with short encouraging messages.
- Chunky, rounded Finch-style buttons with a pressed effect.
- Pastel theme with a colour per phase: **green** Focus, **amber** Short break, **purple** Long break.
- Light and dark themes (the first one follows your system preference).
- Animated Lucide icons, disabled automatically when your system asks for reduced motion.

**Sound and notifications**

- Seven notification sounds: crystal chime, bell, birdsong, marimba, droplet, digital, and silent. All are synthesized, with no audio files.
- Volume control, with a preview when you pick a sound or release the slider.
- Sounds also play when the popup is closed. "Silent" mutes sound only; notifications still appear.
- Notification text says which round finished or started, and has a distinct message when the whole session is complete.

**Tasks**

- A separate Tasks tab with a simple to-do list: add, edit in place, complete with an animated checkmark (tap again to undo before it disappears), and reorder by dragging or with the arrow keys.
- Up to 50 tasks of 100 characters each, stored locally.

**Languages**

- English (default), Bahasa Indonesia and Simplified Chinese (简体中文), with a flag beside each option.

**Accessibility**

- Accessible labels on buttons, visible keyboard focus, and reduced-motion support.

## Install

### From source (manual install)

1. Download or clone this repository:
   ```bash
   git clone https://github.com/hunt1ngy0u/Omnia.git
   ```
2. Open `chrome://extensions` in Chrome (or `edge://extensions` in Edge).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the project folder (the one containing `manifest.json`).
5. Pin Omnia to the toolbar and click its icon to open the timer.

No build step and no `npm install` are needed.

### Store listings

Distribution through free channels is planned: a packaged build on GitHub Releases, and Microsoft Edge Add-ons. The Chrome Web Store is optional. See the [Roadmap](#roadmap).

## How a session works

A session has **N rounds** (1–8, default 4).

**Normal order**

```
Focus 1 → Short break 1 → Focus 2 → Short break 2 → … → Focus N → Long break → (stop, back at round 1)
```

**Reverse order**

```
Short break 1 → Focus 1 → Short break 2 → Focus 2 → … → Focus N → Long break → (stop, back at Short break 1)
```

- Every transition starts the next phase automatically, except the one after the Long break: the timer stops at the session start and waits for you.
- There is no skip button and there are no phase tabs. Phases advance only through the timer.

## Usage

| Action                 | What it does                                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Start**              | Starts the current phase.                                                                                                                    |
| **Pause / Resume**     | Pauses, then resumes from the exact remaining time.                                                                                          |
| **Reset**              | Restores the current phase to its full duration. If it is already full and you are not at the session start, goes back to the session start. |
| **Rounds stepper**     | Sets the number of rounds (1–8). Only available while the timer is idle.                                                                     |
| **Reverse Pomodoro**   | Header button and Settings switch. Only changeable while idle; it restarts the session.                                                      |
| **Count up**           | Switches the display between counting down and counting up. It does not change how the timer runs.                                           |
| **Theme toggle**       | Switches light and dark mode.                                                                                                                |
| **Timer / Tasks tabs** | Switches between the timer and the to-do list. The last open tab is remembered.                                                              |

The toolbar badge shows a play symbol while running and a pause marker while paused, coloured per phase. A Ko-fi button sits in the popup header.

## Settings

| Setting        | Default           | Limits                              |
| -------------- | ----------------- | ----------------------------------- |
| Focus duration | 25 min            | 1–180 min                           |
| Short break    | 5 min             | 1–60 min                            |
| Long break     | 15 min            | 1–120 min                           |
| Rounds         | 4                 | 1–8                                 |
| Sound          | Crystal chime     | 7 options, including silent         |
| Volume         | —                 | Slider, with preview on release     |
| Language       | English           | English, Bahasa Indonesia, 简体中文 |
| Theme          | System preference | Light / dark                        |

Out-of-range durations are clamped automatically. A changed duration applies immediately when the timer is idle on that phase.

## Permissions and privacy

Omnia asks for the minimum:

| Permission      | Why                                                                         |
| --------------- | --------------------------------------------------------------------------- |
| `alarms`        | Schedules the end of each phase, so it fires even when the popup is closed. |
| `storage`       | Saves timer state, settings and tasks locally.                              |
| `notifications` | Shows an alert whenever a phase changes.                                    |
| `offscreen`     | Lets the background play the end-of-phase sound with the popup closed.      |

- No host permissions, no analytics, no accounts, no network requests by the extension's own logic.
- All settings and tasks stay in your browser (`chrome.storage.local`).
- The Ko-fi link only opens when you click it.

## Project structure

```
Omnia/
├── manifest.json              # Manifest V3, permissions, icons
├── popup.html                 # Popup markup
├── popup.css                  # Popup styles (pastel theme, light and dark)
├── popup.js                   # Popup logic: start / pause / reset, rendering
├── background.js              # Service worker: alarm handling, finish(), notifications, badge
├── offscreen.html             # Hosts audio playback when the popup is closed
├── offscreen.js               # Plays the requested sound in the offscreen document
├── sounds.js                  # Synthesized notification sounds (Web Audio)
├── i18n.js                    # Dictionaries: en, id, zh
├── icons.js                   # Inlined Lucide icons (pathLength="1" for the draw animation)
├── icons/                     # Toolbar icons (16, 48, 128 px)
├── fonts/
│   ├── NotoSansSC-subset.woff2   # Bundled font subset for Chinese
│   └── NotoSansSC-OFL.txt        # Font licence
└── LUCIDE-LICENSE.txt         # Lucide icon licence
```

## Architecture

- **`chrome.storage.local` is the single source of truth.** The popup is only a view over it and writes through user actions; `background.js` finishes phases when the `pomodoro` alarm fires.
- **Remaining time is derived, never counted.** While running, it is computed from the stored `endTime`, so it stays correct across sleep and restarts.
- **Where logic lives.** Start, pause and reset are in `popup.js`; phase transitions are in `finish()` in `background.js`. A change to phase rules (including reverse mode) usually touches both.
- **`DEFAULTS` is duplicated** in `popup.js` and `background.js`. When adding a new state key, add it to both.
- **Persisted preferences.** `lang` is stored only once the user picks a language, and `theme` only once they toggle it, so first-run defaults follow English and the system theme.
- **Sound path.** The popup plays previews directly through `sounds.js`; when a phase ends with the popup closed, the background asks `offscreen.html` to play it.

## Development

Plain HTML, CSS and JavaScript. No bundler, no dependencies.

**Run it:** load the folder unpacked at `chrome://extensions` (see [Install](#install)). After editing, click the reload icon on the extension card.

**Verify** (there is no automated test suite yet):

```bash
# Syntax check
for f in *.js; do node --check "$f"; done

# Dictionaries: same keys and placeholders in en, id and zh
node -e "const I=require('./i18n.js'); /* compare keys and placeholders against I18N.en */"
```

**Manual smoke test** in a real Chrome profile before each release:

1. Set 1-minute durations.
2. Close the popup across a phase change and confirm the notification and sound.
3. Test normal and reverse order, and count up.
4. Test tasks: add, edit, complete, undo, reorder.
5. Preview every sound.
6. Check light and dark mode, all three languages, and reduced motion.

## Contributing

Contributions are welcome. Check the [Roadmap](#roadmap) for work that is not built yet, and open an issue before starting anything large.

Ground rules:

- **Strings.** Every user-facing string, aria label and notification goes in `i18n.js` for `en`, `id` and `zh`, with identical keys and placeholders.
- **Chinese text.** The font is a subset (`fonts/NotoSansSC-subset.woff2`). Check that new Chinese characters render; the subset may need to be regenerated.
- **Icons.** Lucide, inlined in `icons.js`, with `pathLength="1"` on each shape.
- **Theme.** Keep the pastel palette: green Focus, amber Short break, purple Long break. Offer any new palette as opt-in.
- **UI changes.** Check light and dark mode, all three languages, and reduced motion.
- **Permissions** stay at `alarms`, `storage`, `notifications`, `offscreen`, and assets are bundled locally.
- **Product rules.** Phases advance only through the timer: no phase tabs and no skip button.
- **Naming.** The product name is "Omnia". Earlier working names should not appear anywhere.
- **Comments.** Code comments are written in Indonesian.

Small, focused pull requests are easiest to review. Please state anything you could not run in a real browser as untested.

## Roadmap

Still to do:

- [ ] Timer / Tasks tabs at the **top** of the popup (currently at the bottom).
- [ ] Bundle the Latin interface font. Nunito is still loaded from Google Fonts, so the popup is not fully offline yet.
- [ ] Shared transition logic for the timer lifecycle, plus a small automated test suite (round 1–N, including N = 1 and N = 8, in normal and reverse order).
- [ ] Packaged release on GitHub Releases, and a submission to Microsoft Edge Add-ons (no registration fee). The Chrome Web Store needs a one-time developer fee.

**Out of scope:** Firefox/Safari ports, cross-device sync, custom sounds, long-term statistics, a skip button, task due dates or linking tasks to rounds, per-round durations, accounts or analytics, and paid features.

## Support the project

Omnia is free. If you enjoy it, a voluntary donation on Ko-fi helps keep it growing:

**[ko-fi.com/sleepinmybed](https://ko-fi.com/sleepinmybed/goal?g=0)**

## Credits and licenses

- Icons: [Lucide](https://lucide.dev) (ISC), whose licence file (`LUCIDE-LICENSE.txt`) ships with the extension.
- Ko-fi cup logo: glyph from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0 1.0). "Ko-fi" and its logo are trademarks of their owner and are used only to link to the developer's Ko-fi page.
- Chinese font: Noto Sans SC (subset), under the SIL Open Font License 1.1 (`fonts/NotoSansSC-OFL.txt`).
- Latin font: Nunito (SIL Open Font License), currently loaded from Google Fonts, to be bundled.
- Header image made with [ShotCandy](https://shotcandy.app).

Omnia's own code is released under the [MIT License](./LICENSE). The third-party components listed above keep their own licences.
