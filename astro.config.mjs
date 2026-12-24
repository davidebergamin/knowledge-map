import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { pose } from './strumenti/pose.mjs';

export default defineConfig({
  trailingSlash: 'always', devToolbar: { enabled: false },
  integrations: [{ name: 'pose', hooks: { 'astro:build:done': ({ dir }) => pose(fileURLToPath(dir)) } }],
});
