// Builds the whole website into dist/:
//   /            the landing page
//   /app/        the web app (from ../web, override with APP_DIR)
//   /downloads/  desktop installers, when they have been built with `bun run tauri build`
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const appDir = resolve(root, process.env.APP_DIR ?? '../web');
const run = (cmd, cwd, env = {}) => execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });

if (!existsSync(resolve(appDir, 'package.json'))) {
  console.error(`App not found at ${appDir}. Set APP_DIR to the apps/web folder.`);
  process.exit(1);
}

/** The newest file in a bundle folder that matches, or null. */
function findInstaller(folder, pattern) {
  const dir = resolve(appDir, 'src-tauri/target/release/bundle', folder);
  if (!existsSync(dir)) return null;
  const file = readdirSync(dir).find((name) => pattern.test(name));
  return file ? resolve(dir, file) : null;
}

// Installers get stable names, so the download links never change between versions.
const installers = [
  { env: 'VITE_DOWNLOAD_WINDOWS', file: findInstaller('nsis', /-setup\.exe$/), name: 'ChordCraft-windows-x64-setup.exe' },
  { env: 'VITE_DOWNLOAD_MAC', file: findInstaller('dmg', /\.dmg$/), name: 'ChordCraft-macos.dmg' },
];
const linkEnv = {};
for (const i of installers) if (i.file && !process.env[i.env]) linkEnv[i.env] = `/downloads/${i.name}`;

console.log('\n1/4  Landing page');
run('bun run build', root, linkEnv);

console.log('\n2/4  Web app');
run('bun run build', appDir);

console.log('\n3/4  Putting the app in dist/app');
const appTarget = resolve(root, 'dist/app');
rmSync(appTarget, { recursive: true, force: true });
cpSync(resolve(appDir, 'dist'), appTarget, { recursive: true });

console.log('\n4/4  Installers');
const downloads = resolve(root, 'dist/downloads');
for (const i of installers) {
  if (!linkEnv[i.env]) {
    console.log(`  ${i.name}: ${process.env[i.env] ? 'linked from .env' : 'not built, shows "Coming soon"'}`);
    continue;
  }
  mkdirSync(downloads, { recursive: true });
  cpSync(i.file, resolve(downloads, i.name));
  console.log(`  ${i.name}: copied`);
}

console.log('\nDone. Upload the dist/ folder. Preview it with: bun run preview');
