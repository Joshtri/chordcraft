// Lets an account open /admin (the user count page).
//   bun run make-admin you@example.com            the live database
//   bun run make-admin you@example.com --local    the local test database
//   add --remove to take admin away again
import { execSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const email = args.find((a) => !a.startsWith('--'))?.trim().toLowerCase();
const where = args.includes('--local') ? '--local' : '--remote';
const value = args.includes('--remove') ? 0 : 1;

if (!email || !/^[^\s@']+@[^\s@']+\.[^\s@']+$/.test(email)) {
  console.error('Usage: bun run make-admin you@example.com [--local] [--remove]');
  process.exit(1);
}

const sql = `UPDATE users SET is_admin = ${value} WHERE email = '${email}'; SELECT email, is_admin FROM users WHERE email = '${email}';`;
// passed as a file: Windows shells mangle quotes in a long --command
const dir = mkdtempSync(join(tmpdir(), 'chordcraft-'));
const file = join(dir, 'admin.sql');
writeFileSync(file, sql);
let out;
try {
  out = execSync(`bunx wrangler d1 execute chordcraft-db ${where} --json --file "${file}"`, {
    cwd: new URL('..', import.meta.url),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
const rows = JSON.parse(out).at(-1)?.results ?? [];
if (!rows.length) {
  console.error(`No account uses ${email}. Sign up in the app first, then run this again.`);
  process.exit(1);
}
console.log(value ? `${email} can now open /admin.` : `${email} is no longer an admin.`);
