import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const output = new URL('../media/torneios/', import.meta.url);
await mkdir(output, { recursive: true });
await sharp(fileURLToPath(new URL('../propagandas/Mytragor-Open-2026-11-28.png', import.meta.url)))
  .webp({ quality: 92, effort: 6 })
  .toFile(fileURLToPath(new URL('mytragor-open-2026-11-28.webp', output)));
