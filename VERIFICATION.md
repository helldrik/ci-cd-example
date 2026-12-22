# Local verification

Checked December 22, 2026 using Node.js 24.24.0 and the dependency versions locked in `package-lock.json` (Next.js 16.5.3, React 19.3.1, Playwright 1.66.1).

| Check | Result |
| --- | --- |
| `npm run test:unit` | 5 passed |
| `npm run build` | Passed; standalone output generated, including a dynamic `/api/health` route |
| Standalone production server | Homepage and health endpoint responded successfully |
| `npm run test:e2e` | 3 passed in Chromium, including both smoke tests and quantity limits |
| Deployment wait script | Accepted exact running commit and correctly failed on a mismatched commit |
| `npm ci --dry-run --ignore-scripts --offline` | Passed; manifest and lockfile agree |
| Workflow YAML | Both files parsed successfully |

The local environment blocked Playwright's browser CDN download, so browser tests were actually executed using a separately installed Chromium headless shell via the optional `CHROMIUM_EXECUTABLE` override. That temporary browser installation is not included in this repository; normal installations use Playwright's standard browser download.

Docker was unavailable in the test environment. The Dockerfile was reviewed but the actual container build and run have not been executed here. The release PR workflow contains a Docker build and runtime HTTP check to validate it on GitHub Actions. Live GitHub branch protection, Actions execution and a Coolify deployment also require your own repository and configured environments; these have not been set up or verified remotely.
