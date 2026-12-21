# CBI website starter

A small, static website prototype using HTML and CSS. No dependencies, build step, or external services are required. The site has seven pages (`index.html`, `about.html`, `projects.html`, `team.html`, `resources.html`, `benchmarking.html`, `opportunities.html`) that share one `style.css`. The header and footer are repeated in each file, so update them in all seven when you change navigation. The benchmarking page also uses `benchmark.css`, `benchmark.js`, `benchmark-data.js` (image paths and model descriptions) and the images in `images/benchmarking/`.

## Preview locally

Keep `index.html` and `style.css` together in the same folder. Double-click `index.html` to open it in your browser. Alternatively, from the folder, run `python -m http.server 8000` and open http://localhost:8000.

## Publish on GitHub Pages

1. Open your dedicated website repository on GitHub.
2. Upload all `.html` files, `style.css`, and optionally this README to the repository root (not inside an extra folder). Commit to `main`, or submit a pull request if the branch is protected.
3. Go to repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**. Select `main` (or your actual default branch) and `/(root)`, then click **Save**.
5. Check the **Actions** tab for deployment status. When deployment succeeds, the Pages settings display the site's URL.

Publishing requires appropriate repository permissions and organization/enterprise policy. The resulting site can be public even when the source repository is not. Confirm the intended visibility first.

## Edit the website

- `index.html`: home page with the hero and inline illustrative SVG. Other pages hold their own sections and cards.
- `style.css`: colors (see `:root`), fonts, spacing, responsive layout.
- For real photos, add an `images/` folder and use relative paths such as `images/team.jpg` with descriptive alternative text.

The sample text, names, research descriptions and graphic are placeholders. No actual institutional logos, experimental data, or team details are included. Obtain approval for public content and branding before publishing a real group site. Do not add confidential material, credentials or patient data to a public repository or published site.
