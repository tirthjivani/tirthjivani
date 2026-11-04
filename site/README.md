# Profile Wall site

T-004 on [tirthjivani.in/tools](https://tirthjivani.in/tools). The page for the wall on [my GitHub profile](https://github.com/tirthjivani): the board as it is now, and how to leave a note or make one of your own. Deployed on Vercel with `site` as the root directory.

- `scripts/prepare.mjs` runs before every dev and build. It copies the newest board from `../assets` and the notes from `../wall`, and takes the portfolio's fonts from tirthjivani.in. None of that is committed.
- `components/shell/` is the frame every tool shares with the portfolio: the logo, the music, and the panel down the right.
- `tool.config.ts` names the tool and lists its links.

Every note the Action paints is a push to this repo, so the site rebuilds with it.

```bash
npm install
npm run dev   # http://localhost:8093
```
