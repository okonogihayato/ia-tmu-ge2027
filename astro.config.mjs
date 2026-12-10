// @ts-check
import { defineConfig } from 'astro/config';

// Vercel(プレビュー)ではルート直下、それ以外(本番ビルド)は /ge2027/ 配下に出力する
const isVercel = !!process.env.VERCEL;

export default defineConfig({
  site: 'https://industrial-art.sd.tmu.ac.jp',
  base: isVercel ? '/' : '/ge2027',
  outDir: isVercel ? './dist' : './out',
  trailingSlash: 'always',
});
