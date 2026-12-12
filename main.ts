// Lanternfall hand-in program (Node 22, standard library only).
//
// The entry is the static browser game in game/ plus the screenshots in
// screenshots/. This program copies both into the output directory (the
// grader's /output, or $MAKEFUN_OUTPUT_DIR when run locally) and writes
// dossier.json there using the kit library in vendor/. It reads nothing
// else, touches no network, and is deterministic: two runs over the same
// repository produce byte-identical output.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces; buildDossier refuses anything beyond them,
// so a local run fails loudly instead of handing in an invalid entry.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Lanternfall: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Lanternfall: dossier refused — ${err.message}`);
    console.error('Fix the named file (screenshot count/size, game/ size) and run again.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
