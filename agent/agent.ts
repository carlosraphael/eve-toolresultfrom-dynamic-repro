import { defineAgent } from "eve";
import { mockModel } from "eve/evals";

// No provider calls: call both tools once, then reply.
export default defineAgent({
  model: mockModel({
    respond: ({ toolResults }) =>
      toolResults.length === 0
        ? { toolCalls: [{ name: "static_tool", input: {} }, { name: "dyn_tool", input: {} }] }
        : "done",
  }),
});
