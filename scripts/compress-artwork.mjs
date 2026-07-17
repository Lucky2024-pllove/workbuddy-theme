#!/usr/bin/env node
// Compress theme artwork PNGs in place
import { createRequire } from "node:module";
import { existsSync, readdirSync, statSync, renameSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire("C:/Users/35791/.workbuddy/binaries/node/workspace/");
const sharp = require("sharp");

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const assetsRoot = path.join(projectRoot, "assets");

function findPngs(dir, result = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findPngs(full, result);
    else if (entry.name.toLowerCase().endsWith(".png")) result.push(full);
  }
  return result;
}

const pngs = findPngs(assetsRoot);
console.log(`Found ${pngs.length} PNG file(s) to compress.\n`);

let totalBefore = 0;
let totalAfter = 0;

for (const file of pngs) {
  const before = statSync(file).size;
  const tmp = file + ".tmp";
  // Convert to WebP for dramatic size reduction
  await sharp(file)
    .webp({ quality: 85, effort: 6 })
    .toFile(tmp);
  const after = statSync(tmp).size;
  const ratio = ((1 - after / before) * 100).toFixed(1);
  const relPath = path.relative(projectRoot, file);
  console.log(`  ${relPath}`);
  console.log(`    ${(before / 1024).toFixed(1)} KB  ->  ${(after / 1024).toFixed(1)} KB  (${ratio}% smaller)`);
  // Save as .webp
  const webpPath = file.replace(/\.png$/i, ".webp");
  renameSync(tmp, webpPath);
  // Only delete the original PNG if the webp path is different
  if (webpPath !== file && existsSync(file)) {
    try { renameSync(file, file + ".bak"); unlinkSync(file + ".bak"); } catch { /* keep png */ }
  }
  totalBefore += before;
  totalAfter += after;
}

console.log(`\nTotal: ${(totalBefore / 1024).toFixed(1)} KB  ->  ${(totalAfter / 1024).toFixed(1)} KB  (${((1 - totalAfter / totalBefore) * 100).toFixed(1)}% smaller)`);
