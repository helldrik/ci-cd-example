import { cp } from 'node:fs/promises';
import { spawn } from 'node:child_process';
await cp('public', '.next/standalone/public', { recursive: true });
await cp('.next/static', '.next/standalone/.next/static', { recursive: true });
const child = spawn(process.execPath, ['server.js'], {
  cwd: '.next/standalone', stdio: 'inherit', env: { ...process.env, HOSTNAME: process.env.HOSTNAME_OVERRIDE || '127.0.0.1', PORT: process.env.PORT || '3000' },
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', (code) => process.exit(code ?? 1));
