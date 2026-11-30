import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description: "Static tool.",
  inputSchema: z.object({}),
  execute: async () => ({ from: "static_tool" }),
});
