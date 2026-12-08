// Global typing for `window.lumox`. The API type is derived from the object
// preload.ts exposes, which is typed against the IPC contract
// (main/ipc-contract.ts) — renderer code imports DTO types from main/dto.ts and
// the services directly.

import type { LumoxApi } from '../preload';

declare global {
  interface Window {
    lumox: LumoxApi;
  }
}

export {};
