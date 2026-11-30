# toolResultFrom and defineDynamic tools

Minimal reproduction for eve 1.6.0: `toolResultFrom` returns `undefined` for a call to a tool
returned by `defineDynamic`, even when given the exact tool object the dynamic function returned. A
static tool matches in the same hook. Created with `npx eve@1.6.0 init` and trimmed to what the repro needs; the model is `mockModel`, so
no provider credentials are needed.

```bash
npm install
npm run repro
```

Output on eve 1.6.0:

```text
static_tool (completed): toolResultFrom matched
dyn_tool (completed): toolResultFrom returned undefined
```

Files that matter:

- `agent/tools/static_tool.ts`: a static `defineTool`.
- `agent/tools/dyn_tool.ts`: `defineDynamic(async () => inner)`.
- `src/inner.ts`: the `defineTool` object the dynamic function returns.
- `agent/hooks/probe.ts`: a `call.settled` hook that calls `toolResultFrom(call(ctx.view, callId), definition)`.
- `agent/agent.ts`: a `mockModel` that calls both tools once.
- `repro.mjs`: starts `eve dev --no-ui`, sends one message, prints the hook's result, stops.
