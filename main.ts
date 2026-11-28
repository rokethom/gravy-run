// main.ts — the hand-in for Gravy Run. Gravy Run is a browser game: game/ is the whole thing, plain
// static files with no build step, and screenshots/ holds four pictures of it playing. This program
// copies both into the output directory the grader gives it and writes dossier.json beside them with
// the kit's buildDossier, which is the summary the judge reads.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader MAKEFUN_OUTPUT_DIR is unset and the answer is /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps for this competition: the dossier text, at most four screenshots of 256 KiB,
// and 993 entries under game/ in at most 48 MiB. buildDossier refuses anything over them, and this
// program then exits non-zero rather than handing in a half entry.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDeliverable(name: 'game' | 'screenshots'): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing from the repository root`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyDeliverable('game');
  copyDeliverable('screenshots');

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outputDir, CAPS);
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }

  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`main.ts: handed in game/ and screenshots/, dossier.json is ${dossier.byteLength} bytes`);
}

main();
