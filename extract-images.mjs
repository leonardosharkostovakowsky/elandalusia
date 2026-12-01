import fs from 'node:fs';
import path from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

const pdfPath = path.resolve('SOAL FBS 2 Tahun 2025_2.pdf');
const outDir = path.resolve('public/images/questions');
fs.mkdirSync(outDir, { recursive: true });

// Seluruh halaman bergambar dari PDF (Hal. 1-27: FBS 2 & HIS)
const targetPages = [
  { page: 1, filename: 'fbs2-hal1-giardia.png' },
  { page: 4, filename: 'fbs2-hal4-resep-cito.png' },
  { page: 9, filename: 'fbs2-hal9-parasit-darah.png' },
  { page: 11, filename: 'fbs2-hal11-limfadenitis-tb.png' },
  { page: 14, filename: 'his-hal14-hilum-lienis.png' },
  { page: 15, filename: 'his-hal15-eliptosit.png' },
  { page: 17, filename: 'his-hal17-cisterna-chyli.png' },
  { page: 18, filename: 'his-hal18-megakariosit.png' },
  { page: 20, filename: 'his-hal20-sendi-sellaris.png' },
];

const data = new Uint8Array(fs.readFileSync(pdfPath));
const pdf = await pdfjsLib.getDocument({ data }).promise;

for (const item of targetPages) {
  const page = await pdf.getPage(item.page);
  const viewport = page.getViewport({ scale: 2.0 });
  const canvas = createCanvas(viewport.width, viewport.height);
  const ctx = canvas.getContext('2d');

  await page.render({ canvasContext: ctx, viewport }).promise;
  fs.writeFileSync(path.join(outDir, item.filename), canvas.toBuffer('image/png'));
  console.log(`Tersimpan: /images/questions/${item.filename}`);
}