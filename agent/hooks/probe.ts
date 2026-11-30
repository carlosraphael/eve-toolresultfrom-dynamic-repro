import { call } from "eve/events";
import { defineHook } from "eve/hooks";
import { toolResultFrom } from "eve/tools";
import { inner } from "../../src/inner";
import staticTool from "../tools/static_tool";

export default defineHook({
  events: {
    "call.settled"(event, ctx) {
      const observed = call(ctx.view, event.data.callId);
      if (observed === undefined) return;
      const definition = observed.name === "static_tool" ? staticTool : inner;
      const match = toolResultFrom(observed, definition);
      console.log("PROBE " + JSON.stringify({ name: observed.name, state: observed.state, matched: match !== undefined }));
    },
  },
});
