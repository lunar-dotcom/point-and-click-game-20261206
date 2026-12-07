// Salt & Signal — hand-in program (v3: 9 painted scenes, 6 NPCs, 3 endings,
// plus a hint system, a fast-travel map and an achievements tracker).
// Copies the static game and its screenshots into the output directory and
// writes the dossier the judge reads, using the kit's own library so the
// grader's byte-for-byte comparison holds.

import { chmodSync, cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The grader's /output is a root-owned mount point this program may write
// inside but never remove, rename or recreate, and it starts empty — so
// clear only its entries, never the directory itself (rmSync on it is
// EACCES there and the run exits 1).
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

for (const part of ['game', 'screenshots']) {
  cpSync(join(repoRoot, part), join(outputDir, part), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

// cpSync carries the repository's read-only modes (files 0444, directories
// 0555) into the output; the grader reads what is left there as another
// user and requires files 0644 and directories 0755, so normalize every
// entry this program handed in (never outputDir itself: it is not ours).
const normalizeModes = (dir: string): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(path, 0o755);
      normalizeModes(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
};
normalizeModes(outputDir);

console.log('Salt & Signal v3 handed in: 9 scenes, 68 hotspots, 6 NPCs, 17 items, 3 endings, hint system, fast-travel map, 15 achievements; game + screenshots copied, dossier.json written.');
