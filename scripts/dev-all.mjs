import { spawn } from 'node:child_process';

const procs = [
  spawn('node', ['server/index.mjs'], { stdio: 'inherit', env: process.env }),
  spawn('npx', ['vite', '--host', '0.0.0.0'], { stdio: 'inherit', env: process.env }),
];

const shutdown = () => {
  for (const p of procs) p.kill('SIGTERM');
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
