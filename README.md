# Werewolf

AIとプレイヤーが参加する人狼ゲームの開発リポジトリです。

## 開発状況

現在の `main` ブランチには、**人狼ゲーム本体はまだ含まれていません**。
リポジトリ内の `llm-chat-app/llm-chat-app/` は、今後のAIプレイヤーや会話処理を実装するときのために置いている **設計・実装参考用のサンプル** です。

そのため、現時点でリポジトリのルートから `npm install` / `npm run dev` を実行しても、人狼ゲームは起動しません。

## AI実装の参考サンプルを起動する

必要なもの:

- Node.js / npm
- Cloudflare アカウント
- Wrangler のログイン

PowerShell またはターミナルで実行します。

```powershell
git clone https://github.com/marimutukisinnmu-rgb/Werewolf.git
cd Werewolf/llm-chat-app/llm-chat-app
npm install
npx wrangler login
npm run dev
```

これは **LLM Chat App** を起動する手順です。人狼ゲームではありません。
Workers AI を利用するため、Cloudflare 側の利用枠・料金が適用されます。

## 参考実装

`llm-chat-app/llm-chat-app/` には、次の構成を使ったチャットアプリがあります。

- React 19 / Vite
- Cloudflare Workers
- Workers AI
- Agents SDK
- SQLite-backed Durable Objects

人狼ゲームへの応用を検討する際は、特に次の設計を参考にします。

- Durable Objects によるルーム単位の状態管理
- Workers AI によるAIの推理・発言生成
- WebSocketを使ったリアルタイム同期への発展
- ゲームの公開情報と、各プレイヤーだけが知る秘密情報の分離

参考サンプルの詳しい説明は [LLM Chat App README](llm-chat-app/llm-chat-app/README.md) を参照してください。

## プレイヤー向け起動方法について

ゲーム本体を追加したら、利用者がリポジトリのルートで次のように実行できる構成に整える予定です。

```powershell
git clone https://github.com/marimutukisinnmu-rgb/Werewolf.git
cd Werewolf
npm install
npm run dev
```

ゲーム本体の導入に必要な環境変数や設定ができた場合は、このREADMEに追記します。
