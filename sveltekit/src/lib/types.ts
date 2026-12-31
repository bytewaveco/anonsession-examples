export interface Draft {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
}

export interface Account {
  provider: string;
  userId: string;
}

export interface Actor {
  kind: "anonymous" | "authenticated";
  principalId: string;
}
