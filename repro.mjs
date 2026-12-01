// Starts `eve dev`, sends one message (the mock model calls static_tool and dyn_tool once), prints
// whether toolResultFrom matched each settled call in the call.settled hook, then stops the server.
import { spawn } from "node:child_process";
import { Client } from "eve/client";

// eve start can keep running (and spinning) after SIGTERM once it has served a run: escalate to
// SIGKILL, and kill every server group this script started when it exits, even on error or Ctrl-C.
const groups = new Set();
const track = (p) => (groups.add(p.pid), p);
const stopGroup = (pid) => {
  try { process.kill(-pid, "SIGTERM"); } catch {}
  setTimeout(() => { try { process.kill(-pid, "SIGKILL"); } catch {} }, 3000).unref();
};
process.on("exit", () => { for (const g of groups) try { process.kill(-g, "SIGKILL"); } catch {} });
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => process.exit(130));

const port = process.env.PORT ?? "3417";
const baseUrl = `http://127.0.0.1:${port}`;
const server = track(spawn("npx", ["eve", "dev", "--no-ui", "--port", port], { stdio: ["ignore", "pipe", "pipe"], detached: true }));
const probes = [];
let log = "";
const onData = (chunk) => {
  log += chunk;
  for (const line of String(chunk).split("\n")) if (line.includes("PROBE ")) probes.push(JSON.parse(line.slice(line.indexOf("PROBE ") + 6)));
};
server.stdout.on("data", onData);
server.stderr.on("data", onData);
const stop = () => { try { stopGroup(server.pid); } catch {} };

try {
  for (let i = 0; ; i++) {
    try { await fetch(baseUrl); break; } catch { if (i > 120) throw new Error("eve dev did not start:\n" + log); }
    await new Promise((r) => setTimeout(r, 500));
  }
  const { delivery } = await new Client({ baseUrl }).sessions.create({ message: "go" });
  for await (const _ of delivery.stream());
  await delivery.result();
  await new Promise((r) => setTimeout(r, 1000));
  if (probes.length < 2) throw new Error("expected 2 PROBE lines, got " + probes.length + ":\n" + log);
  for (const p of probes) console.log(`${p.name} (${p.state}): toolResultFrom ${p.matched ? "matched" : "returned undefined"}`);
} finally {
  stop();
}
