import { existsSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

// 本物のデータ(works.json)があればそれを、なければダミー(works.sample.json)を使う
// works.json は学生の情報を含むので .gitignore で除外している
const REAL = 'src/data/works.json';
const SAMPLE = 'src/data/works.sample.json';
const dataFile = existsSync(REAL) ? REAL : SAMPLE;

const works = defineCollection({
  loader: file(dataFile),
  // 列を増やしたら src/config/works.mjs と合わせてここにも追加する
  schema: z.object({
    title: z.string(),
    studio: z.string().default(''),
    genre: z.string().default(''),
    image: z.string().default(''),
    description: z.string().default(''),
  }),
});

export const collections = { works };
