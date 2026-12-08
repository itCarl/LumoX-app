import { defineConfig } from 'vitest/config';

// Unit tests run the headless `src/` core (and Electron-free `main/` modules such
// as the IPC validators) in a plain Node environment — no Electron, no DOM. Specs
// live under `test/`, mirroring the source layout (the same convention that keeps
// `examples/`, `cli/`, `tools/` out of `src/`).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    globals: false,
  },
});
