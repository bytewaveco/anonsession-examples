import type { UIMessage } from "ai";
import type { Chat } from "./types";

// In-memory store for quick local runs. Use a database in production:
//   UPDATE chats SET owner_id = $to WHERE owner_id = $from;
const globalStore = globalThis as typeof globalThis & { __anonChats?: Map<string, Chat> };
const chats: Map<string, Chat> = (globalStore.__anonChats ??= new Map());

export function getChat(id: string): Chat | undefined {
  return chats.get(id);
}

export function listChats(ownerId: string): Chat[] {
  return [...chats.values()].filter((chat) => chat.ownerId === ownerId).reverse();
}

export function createChat(id: string, ownerId: string): Chat {
  const chat: Chat = { id, ownerId, messages: [] };
  chats.set(id, chat);
  return chat;
}

// Saves by chat ID, so a reply that finishes after a claim stays with the new owner.
export function addMessage(id: string, message: UIMessage): void {
  chats.get(id)?.messages.push(message);
}

// Puts a reply under its question, so two replies at once stay in order.
export function addReply(id: string, questionId: string, reply: UIMessage): void {
  const messages = chats.get(id)?.messages;
  messages?.splice(messages.findIndex((message) => message.id === questionId) + 1, 0, reply);
}

export function countUserMessages(ownerId: string): number {
  return listChats(ownerId)
    .flatMap((chat) => chat.messages)
    .filter((message) => message.role === "user").length;
}

// Safe to run twice: the second run finds no rows under fromId.
export async function moveOwner(fromId: string, toId: string): Promise<void> {
  for (const chat of chats.values()) {
    if (chat.ownerId === fromId) chat.ownerId = toId;
  }
}
