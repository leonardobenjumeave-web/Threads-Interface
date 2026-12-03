# Atlas Thread Planner

A browser-based planner for all 10 Thread mechanics in Path of Exile 1: Covens of Umbra. The data reflects patch 3.30.0e and covers map tiers 1–16.

Adjust Thread counts to see guaranteed breakpoints, eligible random effects, and map-tier and Thread requirements. The Strand XP preset uses 6 Breach, 1 Abyss, and 1 Legion. Your last setup is saved in your browser. The planner links to its data sources in **Rules & sources**.

## Run locally

Open `index.html` in a browser. To serve the site over HTTP, run `python -m http.server 8000` from the project folder and open <http://localhost:8000>.

## Publish with GitHub Pages

1. Extract the ZIP and commit its contents to your repository’s `main` branch with `index.html` at the repository root.
2. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main**, choose **/ (root)**, and click **Save**. The published URL appears in Pages settings after deployment.

All JavaScript, images, and fonts are included. No build step is required.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Files

- `index.html` and `styles.css` define the interface.
- `planner.js` handles Thread counts and browser storage.
- `thread-data.js` contains effect data, gates, and source links.
- `art/` contains the original generated header artwork.
- `fonts/` contains Instrument Sans and Cormorant Garamond with their SIL Open Font Licenses.

This is an unofficial Path of Exile planner.
