import { defineTool } from "eve/tools";
import { z } from "zod";

// The tool object that agent/tools/dyn_tool.ts returns from defineDynamic.
export const inner = defineTool({
  description: "Dynamic tool.",
  inputSchema: z.object({}),
  execute: async () => ({ from: "dyn_tool" }),
});
