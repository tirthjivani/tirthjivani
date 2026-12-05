# Profile Wall site

T-004 of [my tools](https://tirthjivani.in/tools), at [profile-wall.tirthjivani.in](https://profile-wall.tirthjivani.in) (tirthjivani.in/tools/profile-wall sends people here). The page for the wall on [my GitHub profile](https://github.com/tirthjivani): the board as it is now, and how to leave a note or make one of your own. Deployed on Vercel with `site` as the root directory.

The home (`/`, `app/page.tsx`) is a light landing page in the house style of holdall.tirthjivani.in and pokey.tirthjivani.in, built from `components/landing/` (the shared kit), quiet. The docs at `/docs` (`app/docs/page.tsx`) are the portfolio's tool page, with its navbar, theme switch, music and click sound.

- `scripts/prepare.mjs` runs before every dev and build. It copies the newest boards (dark and light) from `../assets` and the notes from `../wall`, and takes the portfolio's fonts from tirthjivani.in. None of that is committed.
- `content/profile-wall.json` is the page's words; `tool.config.ts` is its number, name, line and address.
- `components/shell/` is the portfolio's frame for a tool's page: its navbar (logo and tabs back to tirthjivani.in, the theme and sound toggles), the music player, and the panel's pieces.

Every note the Action paints is a push to this repo, so the site rebuilds with it.

```bash
npm install
npm run dev   # http://localhost:8093
```
