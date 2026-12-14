# Manuel Kreitmair — Applied Geoinformatics E-Portfolio

A minimalist black-and-white static HTML/CSS/JS portfolio featuring a slowly spinning 3D orthographic globe surrounded by six gently floating, interconnected navigation nodes.

## Structure

- `index.html` — Interactive spinning globe & floating hexagonal node constellation
- `master-thesis.html` — Master-Thesis page
- `drawings.html` — Drawings gallery page
- `work.html` — Work & experience timeline
- `bachelor-thesis.html` — Bachelor Thesis page
- `info.html` — Bio, skills & contact details
- `uni-projects.html` — University projects showcase
- `css/style.css` — Shared minimalist black-and-white styles
- `js/world-data.js` — Self-contained Natural Earth 1:110m landmass polygons (public domain)
- `js/globe.js` — Self-contained 3D orthographic globe & floating node animation (no external dependencies)
- `.nojekyll` — Disables Jekyll processing on GitHub Pages

## Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `e-portfolio` or `<your-username>.github.io`).
2. Push the contents of the `E-Portfolio` folder to the `main` branch:
   ```bash
   cd E-Portfolio
   git init
   git add .
   git commit -m "Initial E-Portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
5. Your site will be live shortly at `https://<your-username>.github.io/<your-repo>/` (or `https://<your-username>.github.io/`).
