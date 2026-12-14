import { defineConfig } from 'vitest/config';

// Config própria: evita herdar o vite.config.ts do frontend na raiz.
export default defineConfig({ test: { include: ['test/**/*.spec.ts'] } });
