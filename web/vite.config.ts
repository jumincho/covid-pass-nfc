import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vitest/config';

const VECTORS = fileURLToPath(new URL('../spec/vectors/', import.meta.url));

/** Counts the shared test vectors at build time, so the page does not ship the files. */
function vectorCounts(): Plugin {
  const id = 'virtual:vector-counts';
  return {
    name: 'cv-pass-vector-counts',
    resolveId: (source) => (source === id ? `\0${id}` : null),
    load(resolved) {
      if (resolved !== `\0${id}`) return null;
      const counts: Record<string, number> = {};
      for (const file of readdirSync(VECTORS).filter((name) => name.endsWith('.json')).sort()) {
        this.addWatchFile(VECTORS + file);
        const data: unknown = JSON.parse(readFileSync(VECTORS + file, 'utf8'));
        counts[file.replace(/\.json$/, '')] = Array.isArray(data)
          ? data.length
          : Object.values(data as Record<string, unknown>).reduce<number>(
              (sum, value) => sum + (Array.isArray(value) ? value.length : 0),
              0,
            );
      }
      return `export default ${JSON.stringify(counts)};`;
    },
  };
}

export default defineConfig({
  // Relative URLs let the same build work at any GitHub Pages path.
  base: './',
  plugins: [vectorCounts()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
  server: {
    // The demo reads the app screenshots from the repository root.
    fs: { allow: ['..'] },
  },
  test: {
    include: ['test/**/*.test.ts'],
  },
});
