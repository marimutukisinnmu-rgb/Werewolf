> **Werewolfリポジトリ内での位置づけ**  
> このディレクトリは人狼ゲーム本体ではなく、AIチャット・Workers AI・Agents SDK・Durable Objectsの設計と実装を参照するためのサンプルです。  
> 起動するとLLM Chat Appが動きます。人狼ゲームは起動しません。リポジトリ全体の説明は [Werewolf README](../../../README.md) を参照してください。

# LLM Chat App

Cloudflare Workers AI と Agents SDK で動く、日本語のストリーミングチャットアプリです。

## 主な機能

- Workers AI のモデルに接続して、回答をストリーミング表示
- Agents SDK の `AIChatAgent` と SQLite-backed Durable Object で会話を保存
- ブラウザーごとに会話IDを保存し、再読み込み後も同じ会話を再開
- 接続・生成エラーの案内、生成停止、会話履歴の消去

## 必要な環境

- Node.js と npm
- Cloudflare アカウントと Wrangler のログイン

Workers AI のモデル呼び出しにAPIキーは不要です。使用モデルは `@cf/zai-org/glm-4.7-flash` です。Workers AIの利用枠とモデル料金が適用されます。

## 開発

```sh
npm install
npx wrangler login
npm run dev
```

`wrangler.jsonc` の `ai.remote: true` により、Vite上のWorkerコードはローカルで動き、AI推論はCloudflareのWorkers AIで実行されます。AI呼び出しはCloudflareアカウントの利用量に計上されます。Durable Objectはローカル実行なので、開発中の会話履歴はローカル環境に保存されます。

## デプロイ

Cloudflareにログインしたうえで実行します。

```sh
npm run deploy
```

Wrangler設定にはWorkers AI binding、SQLite対応Durable Object binding、および初回用の `v1` migration が含まれています。`MODEL` は `wrangler.jsonc` の `vars` で指定しています。

## 実装の場所

| ファイル | 内容 |
| --- | --- |
| `src/server.ts` | `AIChatAgent`、Workers AI provider、ストリーミング応答、Agent routing |
| `src/client.tsx` | 接続とチャット状態を表示するReact UI |
| `wrangler.jsonc` | Workers AI / Durable Object binding とSQLite migration |
| `vite.config.ts` | Cloudflare Vite Plugin |

会話履歴は Durable Object ごとに分かれ、ブラウザーの `localStorage` に保存した会話IDを使って同じ履歴へ再接続します。別のブラウザーや端末とは共有しません。
