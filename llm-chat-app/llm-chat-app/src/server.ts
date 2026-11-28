import { AIChatAgent, type OnChatMessageOptions } from "@cloudflare/ai-chat";
import { routeAgentRequest } from "agents";
import {
  createAI,
  type CloudflareLanguageModelId,
} from "agents/models/ai-sdk";
import {
  convertToModelMessages,
  streamText,
  type GenerateTextOnFinishCallback,
  type ToolSet,
} from "ai";

const DEFAULT_MODEL: CloudflareLanguageModelId = "@cf/zai-org/glm-4.7-flash";

/**
 * チャットエージェント本体。
 * - メッセージは Durable Object の SQLite に自動保存される
 * - ストリーミングは WebSocket 経由で自動的に再開可能
 */
export class ChatAgent extends AIChatAgent<Env> {
  // SQLite に保持するメッセージ数の上限（LLM に渡す量とは独立）
  maxPersistedMessages = 200;

  async onChatMessage(
    _onFinish: GenerateTextOnFinishCallback<ToolSet>,
    options?: OnChatMessageOptions,
  ) {
    const ai = createAI({ binding: this.env.AI });
    const model = this.env.MODEL ?? DEFAULT_MODEL;

    const result = streamText({
      // Wrangler vars are plain strings; the value must be a Cloudflare model ID.
      model: ai(model as CloudflareLanguageModelId),
      abortSignal: options?.abortSignal,
      system:
        "あなたは親切で簡潔なアシスタントです。ユーザーの言語に合わせて回答してください。",
      messages: await convertToModelMessages(this.messages),
    });

    return result.toUIMessageStreamResponse();
  }
}

export default {
  async fetch(request: Request, env: Env) {
    // /agents/chat-agent/:instance へのリクエストをエージェントにルーティング
    const response = await routeAgentRequest(request, env);
    if (response) return response;
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
