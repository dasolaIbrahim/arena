The project is on GitHub with its full history, private to the team: https://github.com/dasolaIbrahim/arena. Ask the owner for access, then either work in that repository or make your own copy of it once, and every engineer clones from there.

## Make it yours on GitHub

If you received it on GitHub, copy it into your organisation. Create a new, empty, private repository (no README, .gitignore or licence: the project has its own), then mirror the original into it:

```bash
git clone --bare https://github.com/dasolaIbrahim/arena.git
cd arena.git
git push --mirror https://github.com/<your-org>/arena.git
cd .. && rm -rf arena.git
```

If you received it as a folder, push it from inside the folder:

```bash
git remote add origin https://github.com/<your-org>/arena.git
git push -u origin main
```

Then add the engineers under the repository's Settings → Collaborators, or through your organisation's teams.

Nothing secret is in the repository. Every `.env` file is ignored by git (only the two `.env.example` files are tracked), and the deploy token for the live site lives outside the project. Keep it that way: secrets go in `.env` files or your CI's secret store, never in a commit.

## Clone it and run it

Each engineer needs Node 22 or newer. The project pins pnpm 9.15.9, and `corepack enable` installs it.

```bash
git clone https://github.com/<your-org>/arena.git
cd arena
corepack enable
pnpm install
pnpm --filter @arena/tokens build
pnpm dev:web       # the web app on http://localhost:3000
pnpm dev:mobile    # the phone app: press w for the web build, i or a for a simulator
```

Check that everything is green with `pnpm typecheck`, `pnpm test` and `pnpm lint`. The same three run in CI on every push (`.github/workflows/ci.yml`). Merges to `main` also publish the team's link (Part 4).

| Open | To see |
|---|---|
| http://localhost:8081 | The phone app (the first run shows the walkthrough) |
| http://localhost:8081/kitchen-sink | Every phone component in every state |
| http://localhost:3000/m | The owner's web dashboard |
| http://localhost:3000/admin | The Admin console |
| http://localhost:3000/design-system | Floodlight, the design system |

Add `?scenario=<name>` to any page to see a state (offline, empty, payment failed and the rest; the list is in `packages/mocks/src/scenarios.ts`).
