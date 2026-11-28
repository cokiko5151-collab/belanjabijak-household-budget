// BelanjaBijak hand-in script (Node 22, standard library only, erasable TypeScript)
// Copies the app/ and screenshots/ directories to the output directory (MAKEFUN_OUTPUT_DIR or /output),
// writes dossier.json with the vendored make.fun library, and prints a manifest of what was handed in.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---- Create output directory ----
mkdirSync(outputDir, { recursive: true });

// ---- Copy app/ ----
const appSrc = join(repoRoot, 'app');
const appDest = join(outputDir, 'app');
cpSync(appSrc, appDest, { recursive: true });

// ---- Copy screenshots/ (may be empty) ----
const shotsSrc = join(repoRoot, 'screenshots');
const shotsDest = join(outputDir, 'screenshots');
mkdirSync(shotsDest, { recursive: true });
if (existsSync(shotsSrc)) {
  const shotFiles = readdirSync(shotsSrc);
  if (shotFiles.length > 0) {
    cpSync(shotsSrc, shotsDest, { recursive: true });
  }
}

// ---- Build and write dossier.json ----
const capsFromGate = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const dossierBytes = buildDossier(outputDir, capsFromGate);
writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);

// ---- Manifest: log what was handed in ----
function walkDir(dir: string, prefix: string = ''): { path: string; size: number }[] {
  const results: { path: string; size: number }[] = [];
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkDir(full, rel));
    } else {
      results.push({ path: rel, size: statSync(full).size });
    }
  }
  return results;
}

console.log('\n╔══════════════════════════════════════════════════╗');
console.log('║        BelanjaBijak — Hand-in Manifest           ║');
console.log('╚══════════════════════════════════════════════════╝\n');

const appFiles = walkDir(appDest);
const totalAppBytes = appFiles.reduce((s, f) => s + f.size, 0);

console.log(`📁 Output directory: ${outputDir}`);
console.log(`📄 App files: ${appFiles.length} (${(totalAppBytes / 1024).toFixed(1)} KiB total)\n`);

// Group by extension
const byExt: Record<string, { count: number; bytes: number }> = {};
for (const f of appFiles) {
  const ext = extname(f.path) || '(none)';
  if (!byExt[ext]) byExt[ext] = { count: 0, bytes: 0 };
  byExt[ext].count++;
  byExt[ext].bytes += f.size;
}

console.log('  File breakdown:');
for (const [ext, info] of Object.entries(byExt).sort((a, b) => b[1].bytes - a[1].bytes)) {
  console.log(`    ${ext.padEnd(8)} ${String(info.count).padStart(3)} file(s)  ${(info.bytes / 1024).toFixed(1).padStart(8)} KiB`);
}

console.log('\n  Files:');
for (const f of appFiles) {
  console.log(`    app/${f.path.padEnd(30)} ${(f.size / 1024).toFixed(1).padStart(7)} KiB`);
}

// Screenshots
const shotFiles = existsSync(shotsDest) ? readdirSync(shotsDest) : [];
console.log(`\n📸 Screenshots: ${shotFiles.length} file(s)`);
for (const sf of shotFiles) {
  const sz = statSync(join(shotsDest, sf)).size;
  console.log(`    screenshots/${sf}  (${(sz / 1024).toFixed(1)} KiB)`);
}

// Dossier info
const dossierSize = statSync(join(outputDir, 'dossier.json')).size;
console.log(`\n📋 dossier.json: ${(dossierSize / 1024).toFixed(1)} KiB`);
console.log('\n✅ Hand-in complete!\n');
