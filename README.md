# Chameleon Thermophile

A self-contained HTML5 canvas adventure through a chromatic jungle. Collect ember energy, match pigments to thermophile networks, avoid predators and hazards, and open the auxiliary gates.

## Run locally

Open `index.html` in a modern browser. For a local web server, run:

```powershell
py -m http.server 8000
```

Then visit `http://localhost:8000`.

## Controls

- **Move:** A/D or Left/Right arrows
- **Jump:** Space or Up arrow
- **Change pigment:** C
- **Retry after a win or game over:** R, or use the on-screen retry button
- **Touch:** Use the movement and jump buttons on screen

Level progress is saved in browser storage and unlocks habitats in order. Audio is synthesized with the Web Audio API; no audio files or build step are required.

## Deploy with GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes the static game whenever changes are pushed to `main`.

1. Push this project to a GitHub repository.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Push to `main`, or manually run **Deploy to GitHub Pages** from the repository’s Actions tab.
4. Open the published URL shown in the workflow run or the Pages settings.

The workflow uploads only the runtime files (`index.html`, `style.css`, `game.js`, and `favicon.svg`).
