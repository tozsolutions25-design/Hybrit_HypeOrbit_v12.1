import assert from "node:assert/strict";
import test from "node:test";
import { canUseRealRender, renderModeForClaim } from "../src/lib/ho/workerPolicy";

test("simulation remains an explicit mode", () => {
  assert.equal(renderModeForClaim("DRAFT_LOWRES", false), "simulated");
  assert.equal(renderModeForClaim("GPU", false), "simulated");
});

test("real mode supports only the implemented media stages", () => {
  assert.equal(canUseRealRender("DRAFT_LOWRES"), true);
  assert.equal(canUseRealRender("FINAL_HIGHRES"), true);
  assert.equal(renderModeForClaim("DRAFT_LOWRES", true), "real");
  assert.equal(renderModeForClaim("FINAL_HIGHRES", true), "real");
});

test("unsupported real stages fail closed instead of becoming simulated output", () => {
  for (const stage of ["GPU", "TEXT", "UNKNOWN", ""]) {
    assert.equal(canUseRealRender(stage), false);
    assert.equal(renderModeForClaim(stage, true), "unsupported");
  }
});
