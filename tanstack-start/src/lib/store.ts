export interface Draft {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
}

const globalStore = globalThis as unknown as { __tsStartDrafts?: Draft[] };
const drafts: Draft[] = (globalStore.__tsStartDrafts ??= []);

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

export async function moveOwner(fromId: string, toId: string): Promise<void> {
  if (!fromId || !toId || fromId === toId) return;
  for (const d of drafts) {
    if (d.ownerId === fromId) d.ownerId = toId;
  }
}
