// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Writes the raster images of the site from the logo's drawings (public/brand/, made by
// brand/src/build_koloq_logo.py), converted, nothing redrawn: public/mark.webp,
// public/favicon.png and the sharing image public/card.png (1200 x 630).
//   node scripts/icons.mjs [<brand-dir>] [<out-dir>]
import sharp from 'sharp';

const [brand = 'public/brand', out = 'public'] = process.argv.slice(2);
const at = (svg, size) => sharp(`${brand}/${svg}`, { density: 300 }).resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
await at('koloq_mark.svg', 96).webp({ quality: 90 }).toFile(`${out}/mark.webp`);
await at('koloq_favicon.svg', 64).png().toFile(`${out}/favicon.png`);
await sharp(`${brand}/koloq_card_dark.svg`, { density: 150 }).resize(1200, 630).png().toFile(`${out}/card.png`);
