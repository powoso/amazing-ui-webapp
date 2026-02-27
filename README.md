# LumenFlow Web App

LumenFlow is a polished, responsive single-page web app focused on practical productivity with a premium visual experience.
It combines a fast capture workflow, live project board filtering, keyboard-first command actions, and flow analytics.

## Highlights

- Distinctive visual direction (custom typography, layered gradients, animated organic shapes)
- Mobile-first responsive layout for phone, tablet, and desktop
- Quick Composer form to add items instantly
- Interactive board with search + status + priority filters
- Click-to-cycle task status (`To Do -> In Progress -> Done`)
- Command menu (`Cmd/Ctrl + K`) with shortcuts for common workflows
- Local persistence via `localStorage`
- Accessible semantics (`aria-live`, dialog attributes, labeled controls)

## Tech Stack

- HTML5
- CSS3 (custom properties, keyframe animation, responsive grids)
- Vanilla JavaScript (no framework dependencies)

## Run Locally

1. Open a terminal in this directory.
2. Start a static server:

```bash
python3 -m http.server 8080
```

3. Open [http://localhost:8080](http://localhost:8080).

You can also open `index.html` directly in a browser, but a local server is recommended.

## Project Structure

```text
amazing-ui-webapp/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## UX Notes

- Default sample cards are included on first load to demonstrate interactions.
- All created updates are saved in browser storage.
- If the board is empty or no filters match, a clear empty-state message appears.

## GitHub Deployment (Static)

You can deploy this app quickly with GitHub Pages:

1. Push this repo to GitHub.
2. In repository settings, open `Pages`.
3. Select `Deploy from a branch`.
4. Choose `main` branch and `/ (root)`.
5. Save. GitHub Pages will publish the site.
