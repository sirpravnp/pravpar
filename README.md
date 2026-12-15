# pravpar
Personal site: essays and projects. Static, built with a tiny Node script and deployed by GitHub Actions to GitHub Pages.

## Editing in the browser
Go to **https://pravpar.com/admin/** and choose *Sign In Using Access Token*. Use a fine-grained GitHub token limited to this repository with **Contents: Read and write** (create one at https://github.com/settings/personal-access-tokens/new). The token is kept in your browser only.

- **Essays**: write, edit or delete essays (Markdown). A level-2 heading called “References” styles the list after it as citations.
- **Home page**: bio, research, projects, and the Scholar/GitHub links.

Saving commits straight to `main`; the site redeploys in about a minute.

## Editing the files
- Bio, research, projects, links: `content/site.yml`
- Essays: `content/essays/<slug>.md` with `title`, `date` (YYYY-MM-DD) and optional `summary` front matter
- Layout and styles: `src/*.html`, `style.css`; editor setup: `admin/config.yml`
- Preview locally: `npm install && npm run build`, then serve `dist/`
