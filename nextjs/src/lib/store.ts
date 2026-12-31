export interface Draft {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
}

// In-memory store for quick local runs. Replace with Postgres/Drizzle/Prisma in production:
//   UPDATE drafts SET owner_id = $to WHERE owner_id = $from;
const globalStore = globalThis as unknown as { __anonDrafts?: Draft[] };
const drafts: Draft[] = (globalStore.__anonDrafts ??= []);

export function listDrafts(ownerId: string): Draft[] {
  return drafts
    .filter((d) => d.ownerId === ownerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createDraft(ownerId: string, title: string): Draft {
  const draft: Draft = {
    id: crypto.randomUUID(),
    ownerId,
    title: title.trim().slice(0, 140),
    createdAt: new Date().toISOString(),
  };
  drafts.push(draft);
  return draft;
}

// Idempotent ownership transfer used by both onPromote and onMerge.
export async function moveOwner(fromId: string, toId: string): Promise<void> {
  if (!fromId || !toId || fromId === toId) return;
  for (const draft of drafts) {
    if (draft.ownerId === fromId) {
      draft.ownerId = toId;
    }
  }
}
