// Gera as imagens da seção "Primeiras criações" (início do site) em assets/img/origem-NN-<largura>.webp
//
//   cd scripts && node otimizar-origem.mjs "<pasta com as fotos originais>"
//
// Todas saem em preto e branco. Nunca amplia: fotos pequenas saem só na largura original.

import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) { console.error('Uso: node otimizar-origem.mjs "<pasta com as fotos originais>"'); process.exit(1); }
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'img');

const FOTOS = [
  'primeira-criação/Editorial JONASxJONAS.jpeg',
  'primeira-criação/Editorial JONASxJONAS 2.jpeg',
  'primeira-criação/1686762387737.jpg.jpeg',
  'primeira-criação/1686762696399.jpg.jpeg',
];
const LARGURAS = [800, 1400];

for (const [i, f] of FOTOS.entries()) {
  const meta = await sharp(path.join(SRC, f)).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info);
  const ws = LARGURAS.filter((w) => w < meta.width);
  ws.push(Math.min(meta.width, LARGURAS[LARGURAS.length - 1]));
  for (const w of [...new Set(ws)]) {
    const info = await sharp(path.join(SRC, f)).rotate().grayscale().resize({ width: w, withoutEnlargement: true }).webp({ quality: w > 800 ? 76 : 74, effort: 5 }).toFile(path.join(OUT, `origem-${String(i + 1).padStart(2, '0')}-${w}.webp`));
    console.log(`origem-${String(i + 1).padStart(2, '0')}-${w}.webp  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} KB`);
  }
}
