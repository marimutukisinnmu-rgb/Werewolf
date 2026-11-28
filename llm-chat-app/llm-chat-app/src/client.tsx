import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { useAgent } from "agents/react";
import { useAgentChat } from "@cloudflare/ai-chat/react";
import "./styles.css";

function Chat() {
  const [connected, setConnected] = useState(false);
  const [turnFailed, setTurnFailed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // インスタンス名 = 会話の単位。localStorage に保存してリロードしても同じ会話に戻る
  const [sessionId] = useState(() => {
    const saved = localStorage.getItem("chat-session-id");
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem("chat-session-id", id);
    return id;
  });

  const agent = useAgent({
    agent: "ChatAgent",
    name: sessionId,
    onOpen: () => setConnected(true),
    onClose: () => setConnected(false),
  });

  const {
    messages,
    sendMessage,
    status,
    error,
    clearError,
    clearHistory,
    stop,
    isRecovering,
  } = useAgentChat({
    agent,
    onTurnEnd: ({ outcome }) => setTurnFailed(outcome === "error"),
  });

  const [input, setInput] = useState("");
  const isStreaming = status === "streaming" || status === "submitted";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isStreaming) return;
    setTurnFailed(false);
    clearError();
    sendMessage({ text });
    setInput("");
  };

  const clearConversation = () => {
    if (isStreaming) stop();
    clearHistory();
    clearError();
    setTurnFailed(false);
  };

  const showError = Boolean(error) || turnFailed || Boolean(agent.connectionError);

  return (
    <div className="app">
      <header>
        <h1>LLM Chat App</h1>
        <span className={`connection ${connected ? "connected" : ""}`} role="status">
          <span className="dot" />
          {connected ? "接続中" : "接続を待っています"}
        </span>
        <button
          className="text-button"
          type="button"
          onClick={clearConversation}
          disabled={isStreaming}
        >
          履歴を消去
        </button>
      </header>

      <main>
        {messages.length === 0 && (
          <p className="empty">メッセージを送って会話を始めましょう。</p>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`bubble ${message.role}`}>
            {message.parts.map((part, i) =>
              part.type === "text" ? <p key={i}>{part.text}</p> : null,
            )}
          </div>
        ))}

        {isStreaming && (
          <div className="bubble assistant pending" role="status" aria-live="polite">
            {isRecovering ? "応答を再開しています…" : "考えています…"}
          </div>
        )}
        {showError && (
          <p className="error" role="alert">
            AIの応答に失敗しました。接続やWorkers AIの設定を確認して、もう一度お試しください。
          </p>
        )}
        <div ref={messagesEndRef} />
      </main>

      <form onSubmit={submit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="メッセージ"
          placeholder={connected ? "メッセージを入力…" : "接続中…"}
          disabled={!connected}
        />
        {isStreaming ? (
          <button className="stop-button" type="button" onClick={stop}>
            停止
          </button>
        ) : (
          <button type="submit" disabled={!connected || !input.trim()}>
            送信
          </button>
        )}
      </form>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Chat />);
