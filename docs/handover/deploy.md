The whole team tests on one link, https://arena-design-system.netlify.app. The site belongs to the owner's Netlify account and always shows the last build published to it. Each publish replaces what was there, so the link never changes.

## What the link serves

| Path | What it is |
| --- | --- |
| `/` | The public website: the home, then `/players`, `/owners`, `/tournaments`, `/about`, `/help`, `/privacy` and `/terms` |
| `/hub` | The hub, with a card for each surface |
| `/phone` | The players' app and the owner's phone mode (the Expo web build) |
| `/m` | The owner's web dashboard |
| `/admin` | The ARENA team's admin console |
| `/push` | The push notification prototype |
| `/design-system` | Floodlight: every token and component |
| `/s/<kind>/<id>` | The public pages behind shared links, with their share cards |
| `/coming-soon` | The coming-soon page: the loader, the headline and the waitlist |
| `/emails` | The email templates |
| `/website/…` | The website's addresses before it became the root; each redirects to its new one (the build writes the rules) |

## How a build gets there

Two scripts do the work. They run the same way on a laptop and in GitHub Actions.

1. `node scripts/build-design-site.mjs` builds everything into `apps/web/out`: the tokens, the Next.js export, the Expo web export under `/phone`, and the share images, which it draws in Chromium through Playwright.
2. `node scripts/deploy-netlify.mjs` uploads that folder to the site recorded in `scripts/netlify-site.json`. It sends only the files that changed, and the new version goes live in one step once every file is up. Because the site's id is in that file, every publish lands on the same site.

## The website went live on 23 Dec 2026

The owner approved the website at 13:19 on 23 Dec 2026 ("publish"), and the whole of `apps/web/out` has been published since, the website included. At 13:49 the same day the owner made the website the front door ("go ahead"): its pages moved from `/website/…` to the root, the hub moved to `/hub/`, every old `/website/…` address redirects to its new one, and a missing address shows the website's own 404 page (`apps/web/app/not-found.tsx`, exported as `404.html`). The photos and screens stay under `/website/photos` and `/website/screens`. Before that, each publish was built from a clean checkout with `apps/web/app/website` removed and the hub's card unlinked; nothing of that is needed now. A plain `node scripts/build-design-site.mjs` followed by `node scripts/deploy-netlify.mjs` publishes everything, and the build's last check confirms `website/index.html` is there.

## Route 1: GitHub publishes every merge to main (recommended)

`.github/workflows/deploy.yml` builds the site and publishes it whenever a change lands on `main`. The owner's token lives in GitHub's secret store, so nobody on the team sees it or needs it.

The owner sets it up once, because the token comes from their Netlify account:

1. In Netlify, open your avatar, then User settings → Applications → Personal access tokens, and choose New access token. Name it `ARENA deploy (GitHub)`, set an expiry date and copy the token. Netlify shows it only once.
2. In the GitHub repository, open Settings → Secrets and variables → Actions and choose New repository secret. Name it `NETLIFY_AUTH_TOKEN` and paste the token.
3. Open the Actions tab, choose Deploy → Run workflow and wait for the green tick. Then open the link.

From then on:

- Merging a pull request into `main` publishes it. Other branches and pull requests don't publish; CI (`ci.yml`) checks them.
- To publish without a merge (after a revert, say), run Deploy from the Actions tab. Anyone with write access to the repository can.
- If two merges land close together, the older run stops and the newer one publishes. A stopped run never goes live, so the site is never half updated.
- Until the secret exists, the workflow skips with a note, so pushing before the setup is safe.
- Netlify limits how many publishes a site takes in a day, which is why only `main` publishes and not every push.

## Route 2: publish from a laptop

For the owner, or a lead the owner trusts with a token of their own:

1. Make a token as in step 1 above: one per laptop, with an expiry date.
2. In your editor, create `~/.config/arena/netlify.env` with one line, `NETLIFY_AUTH_TOKEN=<the token>`. Keep it outside the repository, and make it private with `chmod 600 ~/.config/arena/netlify.env`. Use an editor rather than `echo`, so the token stays out of your shell history.
3. From an up-to-date `main` with no local changes (`git status` is clean), so the link shows what the team merged and not work in progress:

```bash
node scripts/build-design-site.mjs
node scripts/deploy-netlify.mjs --dir apps/web/out --name arena-design-system --env-file ~/.config/arena/netlify.env
```

## Keep the token safe

- A Netlify personal access token can act on everything in the owner's Netlify account, not only this site. Treat it like a password.
- It belongs in two places only: the GitHub secret, or an env file outside the repository. Never put it in a commit, an issue, a pull request, a chat or a message to Claude Code. Claude Code can publish by passing the env file's path; it never needs to see the token.
- Give each token one use (GitHub, or one laptop) and an expiry date, so one can be revoked without touching the others.
- When someone with a token leaves, a laptop is lost, or a token may have been seen: revoke it in Netlify (User settings → Applications), make a new one, and update the GitHub secret.

## Check a publish, and undo one

- The Actions tab shows each run and its log. Netlify's Deploys page for the site lists every publish with its time.
- If a publish breaks something, roll back at once: on the site's Deploys page, open the last good deploy and choose Publish deploy. Then fix forward with a normal pull request.
- The site is on Netlify's free plan, which adds a small Netlify badge. Leave it in place.
