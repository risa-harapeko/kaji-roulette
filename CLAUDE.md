# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## プロジェクト概要

「ふたりの家事ルーレット」：共働き夫婦が、今日の家事をルーレット演出で2人に公平に割り振るWebアプリ（MVP開発中）。
要件の正本は `requirements.md`。設計・実装では要件ID（FR-xx）を引いて進める。現在は空のプロジェクト（画面・機能は未実装）。

## コマンド

```bash
npm run dev                          # 開発サーバー http://localhost:3000
npm run build                        # 本番ビルド（.next/types の型定義もここで生成される）
npm run lint                         # ESLint
npx tsc --noEmit                     # 型チェック（先に build か dev を一度実行しておくこと。LayoutProps などの型は .next/types に生成される）
npm test                             # Vitest を1回実行
npm run test:watch                   # Vitest ウォッチ
npx vitest run path/to/file.test.ts  # 1ファイルだけ実行
npx vitest run -t "テスト名"          # 名前で絞り込み
```

## 技術スタックと制約

- Next.js 16（App Router）＋ React 19 ＋ TypeScript。インポートは `@/`（リポジトリのルート起点、`src/` なし）。
- Tailwind CSS v4（`app/globals.css` の `@import "tailwindcss"` のみ。tailwind.config は無い）。
- Vitest：`vitest.config.mts` で `**/*.test.ts` を node 環境で実行。
- サーバー・DB・外部API・ログインは使わない。データは localStorage のみ。公開先は Vercel。
- アニメーションは外部ライブラリを使わず、CSSと標準のJavaScriptで書く。`prefers-reduced-motion` が有効なら演出を簡略化する（FR-06）。

## アーキテクチャの方針（要件第6〜8章より）

- **割り振りロジック（第6章）**：画面から独立した純粋な関数にする。2〜12件の家事を、両者が1件以上になる全組み合わせ（最大 2^12）で調べ、合計ポイント差が最小の組み合わせ群からランダムに1つ選ぶ。ランダム性はテストで差し替えられる形にする。第6.3節の例をテストケースにする。
- **保存処理（第7章）**：localStorage の読み書きは1つのモジュールにまとめ、画面から直接 `localStorage` を呼ばない。キーは `kaji-roulette:` を頭に付ける。将来（v2.0）`TodayResult` を日付ごとの配列にできる形にしておく。localStorage が使えない場合は画面に表示する（FR-04）。
- **日付**：`TodayResult.date` は端末のローカル日付（`YYYY-MM-DD`）。日付が変わったら今日の結果だけをリセットし、家事リストと名前は残す（FR-11）。
- `Assignment` は割り振り時点の家事名・ポイントをコピーして持つ（後で家事を編集しても結果は変わらない）。
- localStorage を使う画面はクライアントコンポーネントになる。SSR時に `window` が無いことに注意する。

## 開発ルール（要件第11章）

- UIの文言はすべて日本語で書く。
- 割り振りロジックを変更したら、必ず単体テストを実行する。
- 実装の前に、必ずPlan Modeで設計を示し、確認を受ける。
- 要件にないページや機能（v1.0／v2.0の機能を含む）は勝手に足さない。MVPのページは `/`・`/chores`・`/roulette`・`/today` のみ。
- スマホ縦画面を最優先にする。押せる部分は44px以上。色だけに頼らず文字や形でも区別する。ユーザー入力はReactの通常のテキスト表示で出し、`dangerouslySetInnerHTML` は使わない。
- 作業中にエラーやつまずきがあったら、`docs/trouble-log.md` に、日付・起きたこと・原因・直し方を、短く追記する。
