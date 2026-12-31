import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { fmt, test, typescript } from '@k8o/oxc-config';
import { defineConfig } from 'vite-plus';

// vp pack inlines no stylesheet (neither `?raw` nor `with { type: 'text' }`),
// and the tests run the sources with plain node, where a `define` has no
// value. So the stylesheet is copied into a module here: every vp command
// loads this file before it packs, tests or type-checks.
const uiTokensCss = readFileSync(
  createRequire(import.meta.url).resolve('@k8ordo/ui/tokens.css'),
  'utf8',
);
writeFileSync(
  new URL('src/ui-tokens.generated.ts', import.meta.url),
  `export const uiTokensCss = ${JSON.stringify(uiTokensCss)};\n`,
);

export default defineConfig({
  fmt: {
    ...fmt,
    // pnpm owns CHANGELOG.md and .changeset/ (ledger.yaml etc.), so keep our formatting rules off them
    ignorePatterns: ['CHANGELOG.md', '.changeset'],
  },
  lint: {
    extends: [typescript],
    ignorePatterns: ['CHANGELOG.md', '.changeset'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    overrides: [
      {
        files: ['tests/**/*.test.ts'],
        plugins: [...(test.plugins ?? [])],
        rules: test.rules ?? {},
      },
      {
        // The CLI legitimately writes progress to the terminal.
        files: ['src/cli.ts'],
        rules: {
          'no-console': 'off',
        },
      },
    ],
  },
  // A function, because vp pack reads a literal `pack` without running this
  // file, and the module above would not be written.
  pack: () => ({
    entry: { cli: 'src/cli.ts' },
    format: 'esm',
    dts: false,
    outDir: 'dist',
    platform: 'node',
    clean: true,
  }),
  test: {
    include: ['tests/**/*.test.ts'],
  },
  staged: {
    '*.{js,ts,cjs,mjs,jsx,tsx,json,jsonc}': 'vp check --fix',
  },
});
