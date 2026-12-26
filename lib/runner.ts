import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";

// Runs one test. The pass code arrives on stdin and is printed only if the test finishes.
const CHILD = `
const input = JSON.parse(require("fs").readFileSync(0, "utf8"));
const assert = require("assert");
const inspect = require("util").inspect;
const write = process.stdout.write.bind(process.stdout), exit = process.exit.bind(process);
const Fn = (async () => {}).constructor;
new Fn("assert", "load", input.code)(assert, (n) => require("/tmp/app/" + n)).then(
  () => write(input.nonce, () => exit(0)),
  (e) => {
    const own = (key) => e && Object.prototype.hasOwnProperty.call(e, key);
    const format = (value) => {
      try {
        return inspect(value, {
          customInspect: false,
          getters: false,
          depth: 4,
          maxArrayLength: 50,
          maxStringLength: 1000,
          breakLength: 80,
        }).slice(0, 3000);
      }
      catch { return "[Unable to format value]"; }
    };
    process.stderr.write(JSON.stringify({
      message: String((e && e.message) || e).slice(0, 500),
      expected: own("expected") ? format(e.expected) : undefined,
      actual: own("actual") ? format(e.actual) : undefined,
    }), () => exit(1));
  });
`;

// Runs inside the container.
const HARNESS = `
const fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const input = JSON.parse(fs.readFileSync(0, "utf8"));
for (const [name, text] of Object.entries(input.files)) {
  const file = path.join("/tmp/app", name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
const node = (args, extra) => cp.spawnSync("node", args, { encoding: "utf8", timeout: 3000, ...extra });
if (input.run) {
  const r = node([path.join("/tmp/app", input.run)]);
  const output = (r.stdout || "") + (r.stderr || "") + (r.error ? " Stopped: time or output limit." : "");
  console.log(JSON.stringify({ output: output.slice(0, 5000) }));
} else {
  console.log(JSON.stringify({ results: input.tests.map((code) => {
    const nonce = crypto.randomUUID();
    const r = node(["-e", ${JSON.stringify(CHILD)}], { input: JSON.stringify({ code, nonce }) });
    const passed = r.status === 0 && r.stdout.endsWith(nonce);
    let details = null;
    if (!passed && !r.error && r.stderr) {
      try { details = JSON.parse(r.stderr); } catch {}
    }
    const error = passed ? "" : r.error ? "Time or output limit reached." : (details?.message || r.stderr || "The test did not finish.").slice(0, 500);
    return { passed, error, expected: details?.expected, actual: details?.actual };
  }) }));
}
`;

type Payload = { files: Record<string, string>; tests?: string[]; run?: string };

export function sandbox<T>(payload: Payload): Promise<T> {
  const name = `mendloop-${randomUUID()}`;
  const args = ["run", "--rm", "-i", "--pull", "never", "--name", name,
    "--network", "none", "--memory", "256m", "--memory-swap", "256m", "--cpus", "1", "--pids-limit", "64",
    "--read-only", "--tmpfs", "/tmp:size=16m", "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
    "--user", "65534:65534", "node:22-alpine", "node", "-e", HARNESS];
  return new Promise((resolve, reject) => {
    const fail = () => {
      execFile("docker", ["rm", "-f", name], () => {});
      reject(new Error("The sandbox failed. Check that Docker Desktop is running."));
    };
    const child = execFile("docker", args, { timeout: 45_000, maxBuffer: 1_000_000 }, (err, stdout) => {
      if (err) return fail();
      try { resolve(JSON.parse(stdout) as T); } catch { fail(); }
    });
    child.stdin?.on("error", () => {});
    child.stdin?.end(JSON.stringify(payload));
  });
}
