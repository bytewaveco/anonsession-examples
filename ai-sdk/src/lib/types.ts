import type { UIMessage } from "ai";

export interface Account {
  provider: string;
  userId: string;
}

export interface Actor {
  kind: "anonymous" | "authenticated";
  principalId: string;
}

export interface Chat {
  id: string;
  ownerId: string;
  messages: UIMessage[];
}
