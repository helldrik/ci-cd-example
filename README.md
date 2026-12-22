# Ship It — CI/CD with Next.js, GitHub Actions, Docker and Coolify

A small, runnable example to accompany the CI/CD tutorial. The app is a mock shopping cart with quantity controls, shipping logic, automated tests, and an API endpoint that reports its deployed Git commit. It never accepts payments or stores customer data.

## 1. Run it locally

Requirements: Node.js 24 LTS, npm, Git. Docker and Coolify are needed only for the deployment sections.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. Change the quantity, watch the total update, and see free shipping kick in at $50.

Run the checks:

```bash
npm run test:unit                  # fast tests of the cart calculation
npm run build                      # production build
npx playwright install chromium   # one-time browser setup
npm run test:e2e                   # all browser tests, against the production build
npm run test:smoke                 # only the critical browser tests
```

On Linux, if browser system dependencies are missing, use `npx playwright install --with-deps chromium`. The browser tests start the standalone production server on port 3100 and stop it automatically. Set `BASE_URL` to test an existing deployment instead. For example, on macOS/Linux:

```bash
BASE_URL=https://dev.example.com npm run test:smoke
```

The local production build can also be started manually:

```bash
npm run build
npm run start
```

## 2. A small-team release workflow

```text
feature/cart-improvement  ── PR + unit tests + review ──▶ dev
                                                         │
                                                         ▼
                                                 Coolify DEV deploy
                                                 + smoke tests
                                                         │
                                                         │ release PR
                                                         │ unit + regression
                                                         │ + Docker check + approval
                                                         ▼
                                                        main
                                                         │
                                                         ▼
                                                 Coolify PROD deploy
                                                 + smoke tests
```

| Event | Automatic action | Who decides? |
| --- | --- | --- |
| PR into `dev` | Unit tests and production build | Developer or reviewer approves |
| Merge into `dev` | Coolify deploys; GitHub waits for the matching SHA, then runs smoke tests | Developer follows up on failures |
| PR from `dev` into `main` | Unit tests, build, full Playwright suite on the PR merge candidate, Docker build and container check | Release approver |
| Merge into `main` | Coolify deploys; GitHub waits for the matching SHA, then runs smoke tests | Team responds to failures |

**Important:** post-deployment checks report failures; they cannot prevent a merge that already happened. Release testing runs against the PR's combined code before merging. Require the release checks and an up-to-date branch on `main`; re-run them if the PR changes. No tests write to a live customer database. For larger projects, use isolated preview/staging environments with separate test data and consider promoting the same immutable image.

## 3. Put it in a new GitHub repository

This folder is standalone source code, not an already-published repository. Create a new empty GitHub repository under your own account, initially private if you prefer. You can review it and decide whether to make it public later. From the extracted folder:

```bash
git init -b main
git add .
git commit -m "Initial CI/CD demo"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
git switch -c dev
git push -u origin dev
```

The post-deployment workflow will report a configuration failure on the initial pushes until the Coolify environments and repository variables in step 5 exist. This is intentional: it must never claim a deploy passed without checking one. Temporarily disable that workflow from the Actions tab while you set up Coolify if desired, then re-enable it and make a new push to each branch.

In GitHub, add branch rulesets (**Settings → Rules → Rulesets**; use branch protection if your plan provides it instead). Required checks must run at least once before you can reliably select them by name.

- `dev`: require pull requests, at least one reviewer where available, and the `Unit tests and build` check.
- `main`: require pull requests, at least one reviewer, `Unit tests and build`, and `Release regression`. Require up-to-date branches before merging. Ensure release approvals are assigned to the appropriate person/team. GitHub plan and repository visibility determine which rules are available.
- Optional Copilot review: enable it for PRs separately if your plan supports it. Human reviewers still own the merge decision; the workflow does not claim to enforce Copilot review.
- Do not require the post-deployment smoke job as a pre-merge status check; it runs after a push, not on a PR.

For a solo demo repo, requiring another reviewer can block you from merging your own PR. Leave that setting off while learning. In a team, enable it before relying on the workflow.

## 4. Docker: run exactly what will be deployed

```bash
docker build -t cicd-demo .
docker run --rm -p 3000:3000 -e SOURCE_COMMIT=local cicd-demo
```

Open <http://localhost:3000> and <http://localhost:3000/api/health>. `Dockerfile` installs locked dependencies, runs the unit tests, builds the app and copies only the standalone runtime and static assets into the final image. The final process runs as the non-root `node` user and listens on internal port 3000. No database or application secrets are needed.

To test the running image (from a second terminal):

```bash
BASE_URL=http://localhost:3000 npm run test:e2e
```

## 5. Deploy with Coolify

Use a Coolify installation you control and a connected deployment server. This example does not provision servers or include credentials. Coolify UI labels can differ by version.

Create a project named `cicd-demo` with two environments, `dev` and `production`. Add the same GitHub repository as an application in both (a GitHub App is a convenient way to authorize a private repository and set up automatic deployment).

| Setting | Dev application | Production application |
| --- | --- | --- |
| Branch | `dev` | `main` |
| Build strategy / build pack | Dockerfile | Dockerfile |
| Base directory | `/` (repo root) | `/` (repo root) |
| Dockerfile location | `/Dockerfile` | `/Dockerfile` |
| Exposed internal port | `3000` | `3000` |
| Domain | `https://dev.example.com` | `https://app.example.com` |
| Automatic deploy | Deploy on push | Deploy on push |

Replace the example domains with your own and configure DNS and HTTPS. For public access the proxy must be able to reach the container. A GitHub App enables automatic deploy on push; with other Git sources, configure the GitHub webhook according to Coolify's documentation. Avoid configuring both a GitHub Actions deployment trigger and Coolify's automatic deploy webhook for the same application, as that can create duplicate deployments.

1. Save each application and click **Deploy** for the first deployment.
2. Verify each public URL loads. Check `/api/health`: it should return `{"status":"ok","commit":"<full Git SHA>"}`. Coolify currently supplies `SOURCE_COMMIT` at runtime for Git-based applications. If your version does not, verify its built-in variables before enabling the smoke workflow; do not hardcode a SHA. The response is uncached and dynamically evaluated.
3. Set Coolify's health check to path `/api/health` and port `3000` if needed (the Dockerfile also defines a health check).
4. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add two repository variables: `DEV_URL` and `PROD_URL`, using the actual HTTPS base URLs, no trailing path. They must be reachable from the GitHub-hosted runner.
5. Optionally add a repository Actions secret named `DISCORD_WEBHOOK` for a channel webhook you control. Without it, smoke failures still show in Actions, but no Discord notification is sent. Never put webhook URLs or private credentials in tracked files.

The `post-deploy.yml` job does not need a Coolify API token. It polls the deployed app until `/api/health` reports the exact merge/push commit (up to 10 minutes), runs the two smoke tests, confirms the reported SHA again, and saves an HTML report. Pushes to the same branch may cancel superseded Actions runs. This checks the latest rollout; it is not a distributed lock and cannot guarantee a stable version during the entire test window. If deploying to a private network, use a trusted self-hosted runner with network access instead of exposing your dev app purely for tests.

## 6. Try an end-to-end change

```bash
git switch dev
git pull
git switch -c feature/change-shipping
```

Change `SHIPPING_PRICE` in `lib/cart.mjs` (for example 499 → 399 cents). Update the expected results in the unit and Playwright tests. Run `npm run test:unit`, `npm run build` and `npm run test:e2e` locally. Commit, push, and open a PR into `dev`:

```bash
git add lib tests
git commit -m "Adjust shipping price"
git push -u origin feature/change-shipping
```

Leave one expectation unchanged first to see the CI failure, then fix it. After CI and review pass, merge the PR. Confirm Coolify deploys `dev`, verify its SHA and smoke test run in GitHub Actions, then open a release PR from `dev` to `main`. Once regression and approval are green, merge and watch the production smoke test.

For an urgent production fix, branch from `main`, open a PR back to `main`, then merge the fix back into `dev` so it is included in future releases. A fast-forward or merge strategy depends on your team's branch rules.

If a post-deployment smoke test fails, inspect the report under **Actions → failed run → Artifacts**, check the Coolify deployment log and fix forward or perform a deliberate rollback to the last known-good deployment. Post-deployment tests alone do not automatically roll back an app.

## Files to explore

```text
app/                        Next.js App Router UI and health endpoint
lib/cart.mjs                Pure business logic (integer cents)
tests/unit/cart.test.mjs    Unit tests (built-in Node test runner)
tests/e2e/cart.spec.mjs     Playwright regression + smoke tests
.github/workflows/ci.yml    Pull request checks and release regression
.github/workflows/post-deploy.yml  Verify dev/prod deployments
scripts/                    Start standalone output; wait for deployed SHA
Dockerfile                  Multi-stage Next.js container
playwright.config.mjs       Local or deployed browser tests
```

## Official documentation

- [Next.js: Deployment](https://nextjs.org/docs/app/getting-started/deploying) and [standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [GitHub Actions: Building and testing Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [Playwright: Continuous Integration](https://playwright.dev/docs/ci)
- [Coolify: Dockerfile deployments](https://coolify.io/docs/applications/builds/dockerfile), [GitHub automatic deployments](https://coolify.io/docs/applications/sources/github/auto-deploy), [SOURCE_COMMIT availability](https://coolify.io/docs/applications/configuration/advanced)

This is a neutral teaching example. It does not contain proprietary application code, infrastructure credentials, or real customer data.
