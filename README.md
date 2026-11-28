# Werewolf

20人村の人狼ゲームです。プレイヤー1人とCPU19人で遊べます。CPUはCloudflare Workers AIを使って、個別の視点から会議・投票・夜の能力行動を判断します。

## 必要な環境

- Node.js 20以上
- npm
- Cloudflareアカウント（Workers AIを使う場合）

## ローカル開発

PowerShellでリポジトリのルートを開き、次を実行します。

```powershell
npm install
npx wrangler login
npm run dev
```

表示されたローカルURLをブラウザーで開くとゲームが起動します。Workers AIのbindingはリモート実行に設定しているため、Cloudflareへのログインが必要です。APIキーをHTMLへ埋め込む必要はありません。

## ビルド・デプロイ

```powershell
npm run build
npm run deploy
```

## AIの仕組み

- モデル: `@cf/zai-org/glm-4.7-flash`
- AI呼び出し: Cloudflare Workerのサーバー側からWorkers AI bindingを利用
- CPUの会議発言、投票、夜の能力判断をAIが個別に生成
- CPUごとに役職・陣営・仲間・本人だけの情報・判断メモを分けて送信
- 他の生存者の非公開役職は、そのCPUに見えないようにする
- AIに接続できない場合は、ゲームが止まらないよう簡易ロジックへフォールバック

Workers AIの呼び出しはCloudflareアカウントの利用枠・料金の対象です。実際の利用条件はCloudflare側の表示を確認してください。

## ファイル構成

| ファイル | 役割 |
| --- | --- |
| `public/werewolf_20players_longgame_fixed.html` | 20人村のゲーム画面と進行（配信用の静的ファイル） |
| `src/server.ts` | AI API、入力検証、モデル応答の検証 |
| `wrangler.jsonc` | Workers AI bindingと静的アセット設定 |
| `vite.config.ts` | Vite / Cloudflare Vite Plugin |
| `index.html` | ルートURLからゲーム画面への入口 |

## AI設計サンプル

`llm-chat-app/llm-chat-app/` は、Workers AI・Agents SDK・Durable Objectsを使ったチャットアプリの設計参考用サンプルです。現在のゲームAIは、ゲームの各行動を個別に処理するWorker APIとして実装しています。

詳しい参考実装は [LLM Chat App README](llm-chat-app/llm-chat-app/README.md) を参照してください。
