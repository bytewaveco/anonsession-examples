"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useRef, useState, type FormEvent } from "react";

interface Props {
  id: string;
  initialMessages: UIMessage[];
  disabled: boolean;
  getHeaders: () => Promise<Record<string, string>>;
  onSaved: () => void;
}

export function ChatPanel({ id, initialMessages, disabled, getHeaders, onSaved }: Props) {
  const [input, setInput] = useState("");
  // useChat keeps its first transport, so read the latest callbacks through a ref.
  const latest = useRef({ getHeaders, onSaved });
  useEffect(() => {
    latest.current = { getHeaders, onSaved };
  });

  const [transport] = useState(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        headers: () => latest.current.getHeaders(),
        // The server loads the history, so send only the new text.
        prepareSendMessagesRequest: ({ id, messages }) => ({
          body: {
            id,
            text: messages
              .at(-1)
              ?.parts.map((part) => (part.type === "text" ? part.text : ""))
              .join(""),
          },
        }),
      }),
  );
  const { messages, sendMessage, status, error } = useChat({
    id,
    messages: initialMessages,
    transport,
    onFinish: () => latest.current.onSaved(),
  });
  const busy = disabled || status === "submitted" || status === "streaming";

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || busy) return;
    void sendMessage({ text: input });
    setInput("");
  }

  return (
    <>
      {messages.map((message) => (
        <p key={message.id} data-role={message.role}>
          <strong>{message.role === "user" ? "You" : "Assistant"}: </strong>
          {message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")}
        </p>
      ))}
      {error && <p role="alert">{error.message}</p>}
      <form onSubmit={submit}>
        <input
          aria-label="Message"
          placeholder="Ask something"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          required
        />
        <button disabled={busy}>Send</button>
      </form>
    </>
  );
}
