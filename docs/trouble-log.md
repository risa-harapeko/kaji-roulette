# つまずきの記録

## 2026-12-07 Vitest がインストールできない
- 起きたこと：`npm install -D vitest` が ERESOLVE で失敗した。
- 原因：create-next-app が入れた `@types/node@^20` が、Vitest 5 の求める `^22 || >=24` に合わなかった。
- 直し方：`@types/node` を `^24` に上げてからインストールした。

## 2026-12-07 tsc で `LayoutProps` が見つからない
- 起きたこと：`npx tsc --noEmit` で `Cannot find name 'LayoutProps'` が出た。
- 原因：`LayoutProps` などの型は `.next/types` に生成されるが、`.next` が無い状態で実行した。
- 直し方：先に `npm run build`（または `npm run dev`）を一度実行してから型チェックする。

## 2026-12-08 Vitest の設定ファイルについての警告
- 起きたこと：`npm test` で「ESM syntax in a file loaded as CommonJS (vitest.config.ts)」という警告が出た。
- 原因：package.json に `"type": "module"` が無いため、`.ts` の設定ファイルが CommonJS 扱いになる（将来の Vite では使えなくなる）。
- 直し方：設定ファイルの名前を `vitest.config.mts` に変えた。

## 2026-12-08 確認用サーバーが止まらずに残った
- 起きたこと：`npm run start` を裏で実行して停止しても、ポート3100が応答し続けた。
- 原因：停止されたのは npm 側だけで、子プロセスの `next start` が残った（Windows）。
- 直し方：`Get-NetTCPConnection -LocalPort 3100` でプロセスIDを調べ、`Stop-Process` で止めた。

## 2026-12-08 公開URLがVercelのログイン画面になる
- 起きたこと：デプロイは成功したが、共有したURLを開くとログインを求められた。
- 原因：本番の公開ドメインが割り当てられておらず、デプロイごとのURL（本人だけ閲覧可）しか無かった。
- 直し方：Vercelの「Domains」で `futari-kaji-roulette.vercel.app` を追加し、Production につないだ。

## 2026-12-08 スキップしても演出が止まらない
- 起きたこと：保存に失敗した状態で「スキップ」を押しても、演出が続いた。
- 原因：経過時間を書き換えて飛ばしていたが、動いたままのタイマーがすぐ上書きした。
- 直し方：「スキップした」を別の状態にして、タイマーも止めるようにした。
