// Doc: src/mastra/index.ts as Pausing the Agent for Input ("Give the Mastra instance storage") and
// Background Tasks ("Enable the BackgroundTaskManager") show it: one instance with storage and
// backgroundTasks. CHANGED: the `agents` map registers every page's agent (each page shows only its own).
import { Mastra } from "@mastra/core/mastra";
import { LibSQLStore } from "@mastra/libsql";
import {
  interruptAgent,
  backgroundAgentsAgent,
  sharedStateReadWriteAgent,
  sharedStateStreamingAgent,
  subagentsSupervisorAgent,
  toolRenderingAgent,
  assistantAgent,
} from "./agents";
import { chartAgent } from "./agents/chart-agent";
import { colleaguesContactAgent } from "./agents/colleagues-agent";

export const mastra = new Mastra({
  agents: {
    interruptAgent,
    backgroundAgentsAgent,
    sharedStateReadWriteAgent,
    sharedStateStreamingAgent,
    subagentsSupervisorAgent,
    toolRenderingAgent,
    assistantAgent,
    chartAgent,
    colleaguesContactAgent,
  },
  storage: new LibSQLStore({ id: "mastra-storage", url: ":memory:" }),
  backgroundTasks: { enabled: true },
});
