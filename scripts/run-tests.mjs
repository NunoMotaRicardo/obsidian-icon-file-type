import esbuild from 'esbuild';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const testsDir = resolve('tests');
const entryPoints = readdirSync(testsDir)
  .filter(f => f.endsWith('.test.ts'))
  .map(f => join(testsDir, f));

if (entryPoints.length === 0) {
  console.error('No test files found in tests/');
  process.exit(1);
}

const outDir = mkdtempSync(join(tmpdir(), 'ift-tests-'));

try {
  await esbuild.build({
    entryPoints,
    outdir: outDir,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    external: ['obsidian', 'node:*'],
    outExtension: { '.js': '.mjs' },
  });

  const builtFiles = readdirSync(outDir)
    .filter(f => f.endsWith('.mjs'))
    .map(f => join(outDir, f));

  const res = spawnSync(process.execPath, ['--test', ...builtFiles], {
    stdio: 'inherit',
  });

  process.exit(res.status ?? 1);
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
