// Converts the source photos in assets-src/ into web-ready WebP files in public/images/.
// Run with: node scripts/optimize-images.mjs
import sharp from 'sharp';
import { readdir, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = (p) => path.join(root, 'assets-src', p);
const out = (p) => path.join(root, 'public', 'images', p);

async function convertDir(dir, { sizes = [1600, 800], quality = 78 } = {}) {
  const inDir = src(dir);
  if (!existsSync(inDir)) return;
  await mkdir(out(dir), { recursive: true });
  for (const file of await readdir(inDir, { withFileTypes: true })) {
    if (file.isDirectory()) {
      await convertDir(path.join(dir, file.name), { sizes, quality });
      continue;
    }
    if (!/\.(jpe?g|png)$/i.test(file.name)) continue;
    if (/-original\.|-cut\./.test(file.name)) continue;
    const base = file.name.replace(/\.(jpe?g|png)$/i, '');
    const input = path.join(inDir, file.name);
    for (const [i, w] of sizes.entries()) {
      const suffix = i === 0 ? '' : `-${w}`;
      await sharp(input)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality })
        .toFile(path.join(out(dir), `${base}${suffix}.webp`));
    }
    console.log('✓', path.join(dir, base));
  }
}

await convertDir('project');
await convertDir('team', { sizes: [1200, 600], quality: 84 });
await convertDir('screens', { sizes: [1600, 800], quality: 82 });

// Brand SVGs are served as-is.
await mkdir(path.join(root, 'public', 'brand'), { recursive: true });
for (const f of await readdir(path.join(root, 'brand'))) {
  if (f.endsWith('.svg')) await copyFile(path.join(root, 'brand', f), path.join(root, 'public', 'brand', f));
}
console.log('done');
