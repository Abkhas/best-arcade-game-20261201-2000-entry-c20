// VOID MIRROR — main.ts: the grader entrypoint, written by hand for this entry.
// What it does, in order: it finds game/ and screenshots/ beside this file,
// copies both into the output directory (fresh, so a stale run never leaks
// into a new one), then asks the kit's buildDossier to summarise that output
// directory and writes the dossier bytes straight to dossier.json — the bytes
// themselves, never re-encoded, so the file on disk is exactly what the kit
// produced. Files are written 0644 and chmodded 0644, because a masked mode
// once made a dossier unreadable to the grader's nobody user.
//
// The grader runs this with cwd `/` as `node /bot/main.ts`, so nothing here
// may lean on the working directory: every path comes from import.meta.url.
// The output directory is MAKEFUN_OUTPUT_DIR outside the grader, /output in it.
import { cpSync, mkdirSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

// The bounty caps, exactly as the brief states them.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyFresh(name) {
  const from = join(here, name);
  const to = join(out, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(out, { recursive: true });
copyFresh('game');
copyFresh('screenshots');

const dossier = buildDossier(out, CAPS);
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier, { mode: 0o644 });
chmodSync(dossierPath, 0o644);
