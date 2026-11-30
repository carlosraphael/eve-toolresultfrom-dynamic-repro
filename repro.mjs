// Starts `eve dev`, sends one message (the mock model calls static_tool and dyn_tool once), prints
// whether toolResultFrom matched each settled call in the call.settled hook, then stops the server.
import { spawn } from "node:child_process";
import { Client } from "eve/client";

const port = process.env.PORT ?? "3417";
const baseUrl = `http://127.0.0.1:${port}`;
const server = spawn("npx", ["eve", "dev", "--no-ui", "--port", port], { stdio: ["ignore", "pipe", "pipe"], detached: true });
const probes = [];
let log = "";
const onData = (chunk) => {
  log += chunk;
  for (const line of String(chunk).split("\n")) if (line.includes("PROBE ")) probes.push(JSON.parse(line.slice(line.indexOf("PROBE ") + 6)));
};
server.stdout.on("data", onData);
server.stderr.on("data", onData);
const stop = () => { try { process.kill(-server.pid, "SIGTERM"); } catch {} };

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
