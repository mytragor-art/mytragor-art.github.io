import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { normalizeCard } from './card-images.mjs';
import { cardById } from '../data/cards.js';
import { galleryById } from '../data/gallery.js';

const entries = new Map([...cardById, ...galleryById]);
const ids = process.argv.slice(2);
if (!ids.length || ids.some(id => !entries.has(id))) throw new Error('Informe IDs válidos das cartas a atualizar.');
const local = url => fileURLToPath(new URL(`..${url}`, import.meta.url));
for (const id of ids) {
  const card = entries.get(id);
  const source = local(card.original);
  await writeFile(local(card.image), await normalizeCard(source, { crop: card.crop }));
  await writeFile(local(card.thumbnail), await sharp(local(card.image)).resize(325, 450).webp({ quality: 72 }).toBuffer());
  await writeFile(local(card.reading), await normalizeCard(source, { crop: card.crop, width: 1300, height: 1800, quality: 84 }));
  console.log(`${card.name}: carta, miniatura e ampliação atualizadas; ilustração sem moldura preservada.`);
}