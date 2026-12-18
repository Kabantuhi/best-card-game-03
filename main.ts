// ARUS KARTU hand-in program (Node 22, standard library only).
// The game itself is the static site under game/ (index.html plus ES modules,
// no build step, no network). This program copies game/ and screenshots/ into
// the output directory and writes dossier.json there with the vendored
// make.fun library, so the judge receives the table, the hands and the score
// exactly as the screenshots show them.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps the scorer enforces: 4 screenshots of at most 256 KiB, a game tree of
// at most 993 entries / 48 MiB, paths under 1000 bytes, dossier text capped.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(root, name);
  if (!existsSync(from)) throw new Error(`ARUS KARTU: ${name}/ is missing beside main.ts`);
  cpSync(from, join(output, name), { recursive: true });
}

mkdirSync(output, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log(`ARUS KARTU handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`ARUS KARTU refused by the dossier builder: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
