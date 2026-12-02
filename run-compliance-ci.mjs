import { spawnSync } from 'node:child_process';
import process from 'node:process';

const runs = Number(process.env.COMPLIANCE_BENCHMARK_RUNS ?? 5);
const maxP95Ms = Number(process.env.COMPLIANCE_MAX_P95_MS ?? 1000);

if (!Number.isInteger(runs) || runs < 1) {
  console.error('COMPLIANCE_BENCHMARK_RUNS must be a positive integer.');
  process.exit(2);
}

const durations = [];
for (let run = 1; run <= runs; run += 1) {
  const started = process.hrtime.bigint();
  const result = spawnSync(process.execPath, ['--test', 'tests/compliance-reporting.test.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, CI: '1' },
    encoding: 'utf8',
  });
  const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
  durations.push(durationMs);

  if (result.status !== 0) {
    process.stderr.write(result.stdout ?? '');
    process.stderr.write(result.stderr ?? '');
    console.error(`CI compliance suite failed on run ${run}.`);
    process.exit(result.status ?? 1);
  }
}

const sorted = [...durations].sort((a, b) => a - b);
const percentile = (fraction) => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1)];
const average = durations.reduce((sum, value) => sum + value, 0) / durations.length;
const summary = {
  ci: true,
  suite: 'tests/compliance-reporting.test.mjs',
  runs,
  averageMs: Number(average.toFixed(2)),
  p95Ms: Number(percentile(0.95).toFixed(2)),
  minMs: Number(sorted[0].toFixed(2)),
  maxMs: Number(sorted.at(-1).toFixed(2)),
  maxP95Ms,
};

console.log(JSON.stringify(summary, null, 2));
if (percentile(0.95) > maxP95Ms) {
  console.error(`CI performance budget exceeded: p95 ${summary.p95Ms}ms > ${maxP95Ms}ms.`);
  process.exit(1);
}
