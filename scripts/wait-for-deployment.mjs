// Usage: BASE_URL=https://dev.example.com EXPECTED_SHA=<commit> node scripts/wait-for-deployment.mjs
const { BASE_URL, EXPECTED_SHA, WAIT_TIMEOUT_SECONDS = '600' } = process.env;
if (!BASE_URL || !EXPECTED_SHA) throw new Error('BASE_URL and EXPECTED_SHA are required');
const url = new URL('/api/health', BASE_URL);
const deadline = Date.now() + Number(WAIT_TIMEOUT_SECONDS) * 1000;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
while (Date.now() < deadline) {
  try {
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    if (response.ok) {
      const health = await response.json();
      if (health.status === 'ok' && health.commit === EXPECTED_SHA) {
        console.log(`Deployment ready: ${EXPECTED_SHA}`);
        process.exit(0);
      }
      console.log(`Waiting for ${EXPECTED_SHA}; currently serving ${health.commit}`);
    } else console.log(`Waiting for deployment: HTTP ${response.status}`);
  } catch (error) {
    console.log(`Waiting for deployment: ${error.message}`);
  }
  await sleep(5000);
}
throw new Error(`Deployment did not serve expected commit ${EXPECTED_SHA} before timeout`);
