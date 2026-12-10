// サイト内リンクは必ずこれを通す(/ge2027/ などの公開パスを自動で付ける)
// 例: url('works/') → /ge2027/works/
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path = '') {
  return `${base}/${path.replace(/^\//, '')}`;
}
