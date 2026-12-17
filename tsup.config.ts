import { defineConfig } from 'tsup';
import pkg from './package.json';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  target: 'node18',
  define: { __VERSION__: JSON.stringify(pkg.version) },
  outExtension: ({ format }) => ({ js: format === 'esm' ? '.mjs' : '.js' }),
});
