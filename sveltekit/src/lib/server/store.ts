import type { Draft } from "#lib/types.ts";

// In-memory store for quick local runs. Use a database in production:
//   UPDATE drafts SET owner_id = $to WHERE owner_id = $from;
const globalStore = globalThis as typeof globalThis & { __anonDrafts?: Draft[] };
const drafts = (globalStore.__anonDrafts ??= []);

export function listDrafts(ownerId: string): Draft[] {
  return drafts
    .filter((draft) => draft.ownerId === ownerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createDraft(ownerId: string, title: string): Draft {
  const draft = {
    id: crypto.randomUUID(),
    ownerId,
    title: title.trim().slice(0, 140),
    createdAt: new Date().toISOString(),
  };
  drafts.push(draft);
  return draft;
}

// Safe to run twice: the second run finds no rows under fromId.
export async function moveOwner(fromId: string, toId: string): Promise<void> {
  for (const draft of drafts) {
    if (draft.ownerId === fromId) draft.ownerId = toId;
  }
}
