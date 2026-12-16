import { copyFile, cp, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(scriptDir, '..');
const repoRoot = resolve(scriptDir, '..', '..', '..', '..');
const publicDir = resolve(projectDir, 'public');

await mkdir(publicDir, { recursive: true });
await copyFile(resolve(repoRoot, 'index.html'), resolve(publicDir, 'index.html'));

for (const directory of ['css', 'js', 'fonts', 'v']) {
  await cp(resolve(repoRoot, directory), resolve(publicDir, directory), {
    recursive: true,
    force: true,
  });
}
