# Personal Website (GitHub Pages)

A fast, zero-build personal website built with plain HTML, CSS, and JavaScript, ready to host on GitHub Pages.

## Files

- `index.html` — Semantic page structure (Hero, About, Projects, Experience, Contact)
- `styles.css` — Modern dark developer theme and responsive layout
- `script.js` — Mobile nav toggle, active section highlighting, copy-email button
- `.nojekyll` — Tells GitHub Pages to serve files directly without Jekyll

## Customize

1. Open `index.html` and replace the placeholder name (`Alex Mercer`), bio, projects, experience, email (`alex@example.com`), and social links (`username`).
2. Adjust colors or fonts in `styles.css` under `:root`.

## Preview Locally

You can open `index.html` directly in your browser, or run a quick local server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a new repository on GitHub named `<your-username>.github.io` (for a user site) or any repo name (for a project site).
2. Initialize Git and push this folder:

   ```powershell
   git init
   git add .
   git commit -m "Initial personal website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. On GitHub, go to **Settings → Pages**:
   - **Source**: Deploy from a branch
   - **Branch**: `main` / `/ (root)`
   - Click **Save**. Your site will be live in ~1 minute.
