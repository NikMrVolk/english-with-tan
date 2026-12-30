import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = mkdtempSync(join(tmpdir(), "english-force-session-test-"));
const tsc = join(root, "node_modules", ".bin", "tsc");

mkdirSync(outDir, { recursive: true });

const compile = spawnSync(
  tsc,
  [
    "--outDir",
    outDir,
    "--rootDir",
    root,
    "--module",
    "commonjs",
    "--moduleResolution",
    "node",
    "--target",
    "es2020",
    "--esModuleInterop",
    "--strict",
    "--skipLibCheck",
    "--declaration",
    "false",
    "--noEmit",
    "false",
    join(root, "lib", "check-answer.ts"),
    join(root, "lib", "session-queue.ts"),
    join(root, "lib", "session.test.ts"),
  ],
  { cwd: root, stdio: "inherit" },
);

if (compile.status !== 0) {
  rmSync(outDir, { recursive: true, force: true });
  process.exit(compile.status ?? 1);
}

const tests = spawnSync(
  process.execPath,
  ["--test", join(outDir, "lib", "session.test.js")],
  { cwd: root, stdio: "inherit" },
);

rmSync(outDir, { recursive: true, force: true });
process.exit(tests.status ?? 1);
