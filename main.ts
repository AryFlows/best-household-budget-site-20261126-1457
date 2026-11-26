// Frost Budget — main.ts: hands the entry in. Copies app/ and screenshots/ from
// this repository into the output directory and writes dossier.json with
// buildDossier from vendor/makefun-frontend.ts. Node 22, standard library only.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyEntryTree() {
  const indexHtml = join(repoRoot, "app", "index.html");
  if (!existsSync(indexHtml)) {
    throw new Error("Frost Budget: app/index.html is missing, cannot hand in the entry");
  }
  mkdirSync(outputDir, { recursive: true });
  const appOut = join(outputDir, "app");
  const shotsOut = join(outputDir, "screenshots");
  rmSync(appOut, { recursive: true, force: true });
  rmSync(shotsOut, { recursive: true, force: true });
  cpSync(join(repoRoot, "app"), appOut, { recursive: true });
  if (existsSync(join(repoRoot, "screenshots"))) {
    cpSync(join(repoRoot, "screenshots"), shotsOut, { recursive: true });
  }
}

function writeEntryDossier() {
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 3, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
}

copyEntryTree();
writeEntryDossier();
