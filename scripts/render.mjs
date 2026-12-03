import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const DEFAULT_OUTPUT_FILENAME = 'cinematic-engine-2.5d.mp4';

/**
 * Carrega variáveis de um arquivo .env local sem sobrescrever variáveis
 * já definidas no ambiente atual do shell/CI.
 */
function loadDotEnv(envPath) {
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function sanitizeOutputFilename(raw, fallback = DEFAULT_OUTPUT_FILENAME) {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  const baseName = trimmed.split(/[\\/]/).pop()?.replace(/[^a-zA-Z0-9._-]/g, '-');
  if (!baseName) return fallback;
  return baseName.toLowerCase().endsWith('.mp4') ? baseName : `${baseName}.mp4`;
}

const cwd = process.cwd();
loadDotEnv(path.join(cwd, '.env'));

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const positionalArgs = args.filter((a) => !a.startsWith('--'));
const compositionId = positionalArgs[0] || 'CinematicEngine25D';

const filename = sanitizeOutputFilename(
  process.env.REMOTION_APP_OUTPUT_FILENAME,
  DEFAULT_OUTPUT_FILENAME
);
const outputRelativePath = `out/${filename}`;
const outputDir = path.join(cwd, 'out');

if (!isDryRun) {
  mkdirSync(outputDir, { recursive: true });
}

const renderArgs = ['remotion', 'render', 'src/index.ts', compositionId, outputRelativePath];

if (isDryRun) {
  console.log(`DRY_RUN: npx ${renderArgs.join(' ')}`);
  process.exit(0);
}

console.log(`[Render] Composition: ${compositionId} -> ${outputRelativePath}`);
const result = spawnSync('npx', renderArgs, {
  cwd,
  stdio: 'inherit',
  shell: true,
  env: process.env,
});

process.exit(result.status ?? 1);
