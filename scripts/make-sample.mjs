// ダミーの作品データを作る: pnpm sample  (件数を変えるなら pnpm sample 50)
import { writeFileSync } from 'node:fs';
import { GENRES } from '../src/config/works.mjs';

const count = Number(process.argv[2] ?? 70);
const studios = ['Aスタジオ', 'Bスタジオ', 'Cスタジオ', 'Dスタジオ', 'Eスタジオ'];

const works = Array.from({ length: count }, (_, i) => {
  const n = i + 1;
  return {
    id: String(n),
    title: `作品タイトル ${n}`,
    studio: studios[i % studios.length],
    genre: GENRES[i % GENRES.length],
    image: '',
    description: `作品${n}の概要説明のダミーテキストです。\n改行も入ります。`.repeat(n % 3 + 1),
  };
});

writeFileSync('src/data/works.sample.json', JSON.stringify(works, null, 2) + '\n');
console.log(`ダミーデータを ${count} 件作りました → src/data/works.sample.json`);
