// スプレッドシートから書き出したCSVを、サイト用のJSONに変換する
//   1. スプレッドシートで「ファイル → ダウンロード → カンマ区切り形式(.csv)」
//   2. ダウンロードしたファイルを local/works.csv に置く
//   3. pnpm import-works   (別の場所なら pnpm import-works パス/ファイル.csv)
// 出力: src/data/works.json(.gitignore 済み。GitHubには上がらない)
import { readFileSync, writeFileSync } from 'node:fs';
import { SHEET_COLUMNS, SUBMITTED_COLUMN, GENRES } from '../src/config/works.mjs';

const input = process.argv[2] ?? 'local/works.csv';
const OUTPUT = 'src/data/works.json';

// --- CSV を2次元配列にする(セル内の改行・カンマ・"" に対応)---
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^﻿/, ''); // BOM除去
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const [header, ...body] = parseCsv(readFileSync(input, 'utf8'));
const headers = header.map((h) => h.trim());
const warnings = [];

// 見出しの位置を調べる
const columns = SHEET_COLUMNS.map((col) => {
  const index = headers.indexOf(col.header);
  if (index === -1) warnings.push(`列「${col.header}」がCSVに見つかりません(空欄として扱います)`);
  return { ...col, index };
});
const submittedIndex = SUBMITTED_COLUMN ? headers.indexOf(SUBMITTED_COLUMN.header) : -1;
if (SUBMITTED_COLUMN && submittedIndex === -1) {
  warnings.push(`列「${SUBMITTED_COLUMN.header}」が見つからないため、全行を取り込みます`);
}

const works = [];
const seen = new Set();
let skipped = 0;

body.forEach((cells, r) => {
  const line = r + 2; // スプレッドシート上の行番号
  if (cells.every((c) => !c.trim())) return; // 空行

  if (submittedIndex !== -1 && !SUBMITTED_COLUMN.values.includes(cells[submittedIndex]?.trim())) {
    skipped++;
    return;
  }

  const work = {};
  for (const col of columns) work[col.key] = col.index === -1 ? '' : (cells[col.index] ?? '').trim();

  const missing = columns.filter((c) => c.required && !work[c.key]).map((c) => c.header);
  if (missing.length) {
    warnings.push(`${line}行目: ${missing.join('・')} が空欄のため取り込みません`);
    return;
  }
  // URLに使うので、展示番号の空白や / を - にする
  work.id = work.id.replace(/[\s/\\?#]+/g, '-');
  if (seen.has(work.id)) {
    warnings.push(`${line}行目: 展示番号「${work.id}」が重複しているため取り込みません`);
    return;
  }
  seen.add(work.id);
  if (work.genre && !GENRES.includes(work.genre)) {
    warnings.push(`${line}行目: ジャンル「${work.genre}」は src/config/works.mjs の GENRES にありません`);
  }
  works.push(work);
});

writeFileSync(OUTPUT, JSON.stringify(works, null, 2) + '\n');
console.log(`${works.length} 件を取り込みました → ${OUTPUT}`);
if (skipped) console.log(`未提出のため ${skipped} 件をスキップしました`);
if (warnings.length) console.warn('\n⚠ 確認してください\n' + warnings.map((w) => '  - ' + w).join('\n'));
