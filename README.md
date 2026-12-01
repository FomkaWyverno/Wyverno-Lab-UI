# Wyverno Lab UI

[![Українська](https://img.shields.io/badge/lang-Українська-blue.svg)](./README.uk.md)

Web user interface for the **Wyverno Lab Desktop** audio processing application.

Designed for displaying, analyzing, and interactively working with audio tracks and neural network processing settings, rendered inside a **PyWebView** container.

---

## Key UI Features

- **Audio Waveform Visualization:** Interactive waveform rendering and track navigation powered by **WaveSurfer.js**.
- **Reactive Interface:** Built with **React 19** and **Vite** for responsive state updates without lag.
- **File System Access API:** Direct interaction with local files via browser File System Access APIs (`@types/wicg-file-system-access`).
- **Styling & Icons:** **SASS/SCSS** for flexible theme customization and SVG-as-component imports via `vite-plugin-svgr`.
- **Strict Typing & Linting:** Full **TypeScript 5.9** support and **ESLint 9** (`typescript-eslint`, React hooks/refresh rules) for code quality.

---

## Tech Stack

- **Framework:** `React` (`19.2`)
- **Audio Visualization:** `wavesurfer.js` (`7.12`) — waveform rendering and audio playback interaction
- **Language:** `TypeScript` (`5.9`)
- **Styling:** `SASS/SCSS` (`sass` `1.98`)

### Build System & Tooling
- **Bundler:** `Vite` (`8.0`)
- **Plugins:**
  - `@vitejs/plugin-react`
  - `vite-plugin-svgr` (import SVGs as React components)
  - `vite-plugin-webfont-dl` (local font downloading/bundling)
- **Linter:** `ESLint` `9` + `typescript-eslint`

---

## Application Preview

![Web application preview example #1](./assets/preview-app-1.png)
In this screenshot, the app is launched in standalone mode, so the `Save` button is not shown.

![Web application preview example #2](./assets/preview-app-2.png)
The app is launched via **REAPER** integration. Clicking `Save` automatically sends the processed file back to the DAW workflow.

---

## Development & Build

1. Install dependencies:
```bash
npm install
```

2. Run in development mode:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

4. Lint or preview production build:
```bash
npm run lint
npm run preview
```