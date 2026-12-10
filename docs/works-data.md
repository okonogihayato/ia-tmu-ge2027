# 作品データの仕組み

## ファイルの役割

| ファイル | 役割 |
| --- | --- |
| `src/config/works.mjs` | スプレッドシートの列とサイトの項目の対応表、提出済の判定、ジャンル一覧 |
| `src/content.config.ts` | 作品データの型(項目と必須/任意) |
| `src/data/works.sample.json` | ダミーデータ(GitHubに上げてよい) |
| `src/data/works.json` | 本物のデータ(GitHubに上げない。あればこちらが優先される) |
| `scripts/import-csv.mjs` | スプレッドシートのCSV → `works.json` に変換 |
| `scripts/make-sample.mjs` | ダミーデータを作り直す |

## 本物のデータを取り込む

1. スプレッドシートで「ファイル → ダウンロード → カンマ区切り形式(.csv)」
2. ダウンロードしたファイルを `local/works.csv` という名前で置く
3. `pnpm import-works`
4. `pnpm dev` で確認

警告が出たら、スプレッドシート側を直してから1からやり直す。
ダミーに戻すときは `src/data/works.json` を削除する。

## 列が変わったとき

- **見出しの名前が変わった** → `src/config/works.mjs` の `header` を直す
- **列が増えた** → `src/config/works.mjs` に1行足し、`src/content.config.ts` の schema に同じ名前の項目を足す
- **列が消えた** → `src/config/works.mjs` から消す(消し忘れても空欄扱いで止まらない)
- **非公開の列** → 何もしない(対応表に書いていない列は取り込まれない)

## まだ実装していないこと

- 画像(Googleドライブ)のダウンロードと圧縮
- スプレッドシートからの自動取得(今はCSVを手動でダウンロード)
