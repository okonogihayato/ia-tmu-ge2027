import { getCollection } from 'astro:content';

// 展示番号順(1, 2, 10 の順になるよう数字として比較)に並べた作品一覧
export async function getWorks() {
  const works = await getCollection('works');
  return works.sort((a, b) => a.id.localeCompare(b.id, 'ja', { numeric: true }));
}
