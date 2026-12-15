import { avgLatency } from "./service_buggy.mjs";
const cases = [[[10, 20, 30], 20], [[5], 5], [[], 0]];
let fail = 0;
for (const [input, expected] of cases) {
  const got = avgLatency(input);
  const ok = Math.abs(got - expected) < 1e-9;
  console.log((ok ? "PASS" : "FAIL") + " avgLatency(" + JSON.stringify(input) + ") = " + got + " beklenen " + expected);
  if (!ok) fail++;
}
process.exit(fail ? 1 : 0);
