import { defineConfig } from 'tsdown';

// Builds the publishable package: ESM + CommonJS with type declarations for both.
// Inside the monorepo the apps import src/ directly (the "chordcraft-source" condition).
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  platform: 'neutral',
  target: 'es2022',
  sourcemap: true,
  clean: true,
});
