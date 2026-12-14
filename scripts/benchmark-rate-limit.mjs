// npm run bench:rate-limit [-- path/to/baseline.ts]
// To compare revisions, use a copy of src/lib/request-rate-limit.ts from git show.
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";

import { allowRequest } from "../src/lib/request-rate-limit.ts";

const baseline = process.argv[2]
  ? (await import(pathToFileURL(process.argv[2]).href)).allowRequest
  : undefined;

// One fixed lead window: ten passes over all clients, then one blocked pass.
// Use synthetic time so even a slow machine sees exactly the same decisions.
const limit = 10;
const windowMs = 10 * 60_000;
const samples = 9;
const minChecksPerSample = 10_000;

function measure(check, keys, windows) {
  let mismatches = 0;
  const start = performance.now();
  for (let i = 0; i < windows; i++) {
    const store = new Map();
    let now = 0;
    for (let pass = 0; pass <= limit; pass++) {
      for (const key of keys) {
        const allowed = check({ store, key, limit, windowMs, now });
        if (allowed !== (pass < limit)) mismatches++;
        now++;
      }
    }
  }
  const elapsed = performance.now() - start;
  assert.equal(mismatches, 0);
  return elapsed / windows;
}

function median(times) {
  return times.toSorted((a, b) => a - b)[Math.floor(times.length / 2)];
}

const results = [32, 199, 200, 1_000, 2_000].map((clients) => {
  const keys = Array.from({ length: clients }, (_, i) => `client-${i}`);
  const requests = clients * (limit + 1);
  const windows = Math.ceil(minChecksPerSample / requests);
  const before = [];
  const after = [];
  // Alternate execution order; discard the first pair as a warm-up.
  for (let i = 0; i <= samples; i++) {
    if (baseline && i % 2 === 0) before.push(measure(baseline, keys, windows));
    after.push(measure(allowRequest, keys, windows));
    if (baseline && i % 2 === 1) before.push(measure(baseline, keys, windows));
  }
  const ms = median(after.slice(1));
  const baseMs = baseline ? median(before.slice(1)) : undefined;
  return {
    clients,
    requests,
    ...(baseline && { baselineMs: baseMs.toFixed(3) }),
    medianMs: ms.toFixed(3),
    usPerRequest: ((ms * 1_000) / requests).toFixed(3),
    ...(baseline && { speedup: `${(baseMs / ms).toFixed(1)}x` }),
  };
});

console.table(results);
