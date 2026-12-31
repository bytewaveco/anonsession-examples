/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ANONSESSION_PK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
