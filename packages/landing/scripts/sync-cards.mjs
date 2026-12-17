import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const landingDir = fileURLToPath(new URL('..', import.meta.url));
const sourceDir = path.resolve(landingDir, '../data/cards');
const targetDir = path.join(landingDir, 'public/cards');

await rm(targetDir, { recursive: true, force: true });
await mkdir(targetDir, { recursive: true });

for (const suit of ['C', 'D', 'H', 'S']) {
  await cp(path.join(sourceDir, suit), path.join(targetDir, suit), {
    recursive: true
  });
}

console.log(`synced card PNGs -> ${path.relative(process.cwd(), targetDir)}`);
