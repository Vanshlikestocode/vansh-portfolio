# Vansh Dave's portfolio

Next.js 16, TypeScript, Tailwind 4 and one hand-written WebGL2 canvas. See `DESIGN.md` for the idea.

```bash
npm install
npm run dev
npm run build
npm run lint
```

- `data/projects.ts`: every project and every figure on the site.
- `data/scenes.ts`: the sculpture and colours of each scene. `data/play.ts`: the games.
- `components/story/`: the bead canvas and its shapes. `components/play/` and `components/work/`: home and project page scenes.
- `public/work/beads/`: one still per sculpture, used in the project wall and link previews. Add one for each new project.
- `NEXT_PUBLIC_SITE_URL` sets the canonical URL; Vercel fills it in by itself.
