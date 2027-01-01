import {
  consumeStream,
  convertToModelMessages,
  createUIMessageStreamResponse,
  generateId,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { getAnonServer } from "@/lib/anon";
import { getSignedInAccount } from "@/lib/auth";
import { addMessage, addReply, countUserMessages, createChat, getChat } from "@/lib/store";

const MODEL = "anthropic/claude-sonnet-5.6";
const GUEST_MESSAGE_LIMIT = 5;

export async function POST(request: Request) {
  // Accept only the new text. The server owns the rest of the conversation.
  const body = (await request.json().catch(() => null)) as { id?: unknown; text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (typeof body?.id !== "string" || !/^[\w-]{8,64}$/.test(body.id) || !text || text.length > 4000) {
    return new Response("Send a chat id and up to 4,000 characters of text", { status: 400 });
  }

  // Find the owner after reading the body, so a claim can't finish in between.
  const actor = await getAnonServer().resolve(request, await getSignedInAccount());
  if (!actor) return new Response("Unauthorized", { status: 401 });

  const existing = getChat(body.id);
  if (existing && existing.ownerId !== actor.principalId) {
    return new Response("Chat not found", { status: 404 });
  }
  if (actor.kind === "anonymous" && countUserMessages(actor.principalId) >= GUEST_MESSAGE_LIMIT) {
    return new Response("Sign in to keep chatting. Your conversation comes with you.", {
      status: 403,
    });
  }

  const chat = existing ?? createChat(body.id, actor.principalId);
  const message: UIMessage = { id: generateId(), role: "user", parts: [{ type: "text", text }] };
  addMessage(chat.id, message);
  const messages = [...chat.messages];

  const result = streamText({
    model: MODEL,
    instructions: "You are a helpful assistant. Keep answers short.",
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 2000,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      generateMessageId: generateId,
      onEnd: ({ responseMessage }) => {
        // A failed request ends with an empty reply. Don't save it.
        if (responseMessage.parts.some((part) => part.type === "text" && part.text)) {
          addReply(chat.id, message.id, responseMessage);
        }
      },
    }),
    // Finish and save the reply even if the browser disconnects.
    consumeSseStream: consumeStream,
  });
}
