import assert from "node:assert/strict";
import test from "node:test";
import { sandbox } from "./runner.ts";

test("does not execute a custom util.inspect function on assertion values", async () => {
  const marker = "CUSTOM_INSPECT_RAN";
  const code = `
    const custom = Symbol.for("nodejs.util.inspect.custom");
    const actual = {
      [custom]() {
        process.stderr.write(${JSON.stringify(marker)});
        return "custom";
      }
    };
    const error = new Error("failed");
    error.actual = actual;
    throw error;
  `;

  const { results } = await sandbox({ files: {}, tests: [code] });
  assert.equal(results[0].passed, false);
  assert.ok(!results[0].error.includes(marker));
  assert.ok(!results[0].actual?.includes(marker));
});
