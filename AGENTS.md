# Project guidelines

Read [the design guide](docs/DESIGN.md) before changing the UI, writing site copy or preparing mockups. It explains the principles behind the site's visual style, interactions and voice.

## Content

- Keep the site owner's name out of Markdown files, including headings and URLs.
- The site owner is a full-stack software engineer with a preference for backend work and a focus on applied AI in production, including RAG, document processing and computer vision. Keep the title “software engineer, applied AI”.
- Distributed systems are a future interest. Avoid claiming current expertise.
- Preserve the bio and reading update unless asked to revise them. Exact copy lives in the source files.
- The résumé omits recent Simplicity Group work. Ask for missing facts. Keep draft writing, experience details and example project models in the preview until reviewed.

## Working in this repo

- Run `npm run dev` for Vite. The main site is at `/`. Experiments in `preview/` have a separate entry point at `/preview/`.
- Use the preview as the visual reference. Check `/preview/#/writing`, `/preview/#/projects/asyncio-vs-threads` and `/preview/#/projects/vector-chunker` for the archive and interactive examples.
- Use React, TypeScript and Tailwind. Keep one component per concept under `src/components/`. Routes live in `src/App.tsx`. Compose the homepage in `src/components/Home.tsx`.
- Reuse the theme in `src/index.css`. The medium and bold weights are deliberately lighter than Tailwind defaults.
- Prefer local React state. Keep code comments concise, at most two lines.
- Start new project pages from `src/content/projects/_template.md`.
- Check changes with `npx tsc -p preview --noEmit` and `npm run build`. The production container runs with `docker compose up -d --build`.
