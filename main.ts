// Program penyerahan entry Anggaran Rumah (Node 22, pustaka standar saja).
//
// Situsnya adalah file statis di app/ — dibuka lewat app/index.html,
// modul ES, CSS, tanpa build step, tanpa permintaan jaringan saat jalan.
// Program ini menyerahkan situs itu: menyalin app/ dan screenshots/ dari
// sebelah file ini ke /output, lalu menulis /output/dossier.json, ringkasan
// yang dibaca juri (screenshot, file dan byte first load, dan sumber),
// memakai library make.fun yang sudah di-vendor.
//
// vendor/makefun-frontend.ts harus dibiarkan apa adanya: scorer membangun
// ulang dossier.json dengan salinannya sendiri dan membandingkan byte
// demi byte.
//
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas scorer (lihat gate.json): hanya text_max_bytes yang membentuk byte;
// sisanya menolak entry yang memang ditolak scorer (lebih dari 4 screenshot
// atau satu di atas 256 KiB; app/ lebih dari 993 file dan direktori atau
// 16 MiB — app/ dihitung bersama batas 1000 entri /output itu sendiri,
// beserta screenshots/ dan dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
