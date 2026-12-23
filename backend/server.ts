// ADDED: Copilot Runtime for the guide pages that show a Mastra agent (port 8702). No React Native page
// shows a runtime server for its Mastra agent. The pages' own runtime step is
// `new CopilotRuntime({ agents: MastraAgent.getLocalAgents({ mastra, resourceId: "user-1" }) })`
// ("Embed the agent in the runtime": shared state and streaming work only through getLocalAgents),
// served like the quickstart's server.ts (createCopilotNodeListener, cors: true).
// One runtime per page, mounted at /<page-id>/api/copilotkit, with the page's Mastra agent under the
// id that page's screen uses (mostly "default").
import "dotenv/config";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { MastraAgent } from "@ag-ui/mastra";
import { CopilotRuntime } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { mastra } from "./src/mastra";

const local = MastraAgent.getLocalAgents({ mastra, resourceId: "user-1" });

// page id -> { agent id the screen uses: key in the Mastra `agents` map }
const PAGES: Record<string, Record<string, string>> = {
  "frontend-tools": { default: "chartAgent" },
  "tool-based": { default: "chartAgent" },
  "tool-rendering": { default: "toolRenderingAgent" },
  // State Rendering shows only the shared-state agent (set_notes); its chat uses agentName="researcher".
  "state-rendering": { default: "sharedStateReadWriteAgent", researcher: "sharedStateReadWriteAgent" },
  "shared-state": { default: "sharedStateReadWriteAgent" },
  "state-streaming": { default: "sharedStateStreamingAgent" },
  "agent-readonly": { default: "colleaguesContactAgent" },
  "human-in-the-loop": { default: "assistantAgent" },
  "use-interrupt": { "gen-ui-interrupt": "interruptAgent" },
  "headless-interrupts": { "interrupt-headless": "interruptAgent" },
  "background-tasks": { default: "backgroundAgentsAgent" },
  subagents: { default: "subagentsSupervisorAgent" },
  "programmatic-control": { default: "assistantAgent" },
};

type Listener = (req: IncomingMessage, res: ServerResponse) => unknown;
const listeners: [string, Listener][] = Object.entries(PAGES).map(([page, ids]) => {
  const agents = Object.fromEntries(Object.entries(ids).map(([id, key]) => [id, local[key]]));
  const runtime = new CopilotRuntime({ agents });
  return [`/${page}/`, createCopilotNodeListener({ runtime, basePath: `/${page}/api/copilotkit`, cors: true }) as Listener];
});

const port = Number(process.env.PORT ?? 8702);
createServer((req, res) => {
  const hit = listeners.find(([prefix]) => (req.url ?? "").startsWith(prefix));
  if (hit) return hit[1](req, res);
  res.writeHead(req.url === "/" ? 200 : 404, { "content-type": "text/plain" });
  res.end(req.url === "/" ? "page runtimes: " + Object.keys(PAGES).join(", ") : "not found");
}).listen(port, () => console.log(`page runtimes listening at http://localhost:${port}/<page>/api/copilotkit`));
