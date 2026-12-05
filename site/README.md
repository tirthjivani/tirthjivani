# Profile Wall site

T-004 of [my tools](https://tirthjivani.in/tools), at [profile-wall.tirthjivani.in](https://profile-wall.tirthjivani.in) (tirthjivani.in/tools/profile-wall sends people here). The page for the wall on [my GitHub profile](https://github.com/tirthjivani): the board as it is now, and how to leave a note or make one of your own. Deployed on Vercel with `site` as the root directory.

The site is one page (`app/page.tsx`): a light landing page in the house style of holdall.tirthjivani.in and pokey.tirthjivani.in, built from `components/landing/`. `/docs`, the doc page it had before, redirects there (`next.config.ts`).

- `scripts/prepare.mjs` runs before every dev and build. It copies the newest boards (dark and light) from `../assets` and the notes from `../wall`, and takes the portfolio's fonts from tirthjivani.in. None of that is committed.
- `content/profile-wall.json` holds some of the page's words; `tool.config.ts` is its number, name, line and address.

Every note the Action paints is a push to this repo, so the site rebuilds with it.

```bash
npm install
npm run dev   # http://localhost:8093
```
