import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";

// Runs one test. The pass code arrives on stdin and is printed only if the test finishes.
const makeChild = (appDirExpr: string) => `
const input = JSON.parse(require("fs").readFileSync(0, "utf8"));
const assert = require("assert");
const path = require("path");
const inspect = require("util").inspect;
const write = process.stdout.write.bind(process.stdout), exit = process.exit.bind(process);
const appDir = ${appDirExpr};
const Fn = (async () => {}).constructor;
new Fn("assert", "load", input.code)(assert, (n) => require(path.join(appDir, n))).then(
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

const makeHarness = (useTempDir: boolean) => {
  const child = makeChild(useTempDir ? "process.env.MENDLOOP_APP_DIR" : '"/tmp/app"');
  const setupDir = useTempDir
    ? `const appDir = fs.mkdtempSync(path.join(os.tmpdir(), "mendloop-"));`
    : `const appDir = "/tmp/app";`;
  return `
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const input = JSON.parse(fs.readFileSync(0, "utf8"));
${setupDir}
for (const [name, text] of Object.entries(input.files)) {
  const file = path.join(appDir, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
const env = { ...process.env, MENDLOOP_APP_DIR: appDir };
const node = (args, extra) => cp.spawnSync(process.execPath, args, { encoding: "utf8", timeout: 3000, env, ...extra });
try {
  if (input.run) {
    const r = node([path.join(appDir, input.run)]);
    const output = (r.stdout || "") + (r.stderr || "") + (r.error ? " Stopped: time or output limit." : "");
    console.log(JSON.stringify({ output: output.slice(0, 5000) }));
  } else {
    console.log(JSON.stringify({ results: input.tests.map((code) => {
      const nonce = crypto.randomUUID();
      const r = node(["-e", ${JSON.stringify(child)}], { input: JSON.stringify({ code, nonce }) });
      const passed = r.status === 0 && r.stdout.endsWith(nonce);
      let details = null;
      if (!passed && !r.error && r.stderr) {
        try { details = JSON.parse(r.stderr); } catch {}
      }
      const error = passed ? "" : r.error ? "Time or output limit reached." : (details?.message || r.stderr || "The test did not finish.").slice(0, 500);
      return { passed, error, expected: details?.expected, actual: details?.actual };
    }) }));
  }
} finally {
  ${useTempDir ? `try { fs.rmSync(appDir, { recursive: true, force: true }); } catch {}` : ""}
}
`;
};

const DOCKER_HARNESS = makeHarness(false);
const REMOTE_HARNESS = makeHarness(true);

type Payload = { files: Record<string, string>; tests?: string[]; run?: string };

async function runOnlineCompiler<T>(payload: Payload): Promise<T> {
  const apiKey = process.env.ONLINECOMPILER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ONLINECOMPILER_API_KEY is missing in your environment variables.");
  }
  const url = process.env.ONLINECOMPILER_URL || "https://api.onlinecompiler.io/api/run-code-sync/";
  const compiler = process.env.ONLINECOMPILER_COMPILER || "nodejs-24";
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify({
        compiler,
        code: REMOTE_HARNESS,
        input: JSON.stringify(payload),
      }),
    });
  } catch {
    throw new Error("Could not reach the code runner service. Please try again.");
  }
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("The code runner rejected your ONLINECOMPILER_API_KEY.");
    }
    if (response.status === 429) {
      throw new Error("The code runner is busy. Please wait a moment and try again.");
    }
    throw new Error(`The code runner failed (error ${response.status}).`);
  }
  const data = (await response.json()) as { output?: string; error?: string; exit_code?: number };
  const stdout = data?.output?.trim() ?? "";
  if (!stdout) {
    const err = data?.error?.trim();
    throw new Error(err ? `Sandbox error: ${err.slice(0, 300)}` : "The code runner returned no output.");
  }
  try {
    return JSON.parse(stdout) as T;
  } catch {
    throw new Error("The code runner returned an invalid response.");
  }
}

function runDocker<T>(payload: Payload): Promise<T> {
  const name = `mendloop-${randomUUID()}`;
  const args = ["run", "--rm", "-i", "--pull", "never", "--name", name,
    "--network", "none", "--memory", "256m", "--memory-swap", "256m", "--cpus", "1", "--pids-limit", "64",
    "--read-only", "--tmpfs", "/tmp:size=16m", "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
    "--user", "65534:65534", "node:22-alpine", "node", "-e", DOCKER_HARNESS];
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

export function sandbox<T>(payload: Payload): Promise<T> {
  const mode = process.env.RUNNER_MODE?.toLowerCase();
  if (mode === "onlinecompiler" || (!mode && process.env.ONLINECOMPILER_API_KEY)) {
    return runOnlineCompiler<T>(payload);
  }
  return runDocker<T>(payload);
}
