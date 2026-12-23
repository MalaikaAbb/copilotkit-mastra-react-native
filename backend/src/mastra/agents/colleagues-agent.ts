// Doc: shared-state/agent-readonly (react-native/mastra), src/mastra/agents/colleagues-agent.ts, verbatim.
import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

export const colleaguesContactAgent = new Agent({
  id: "colleague-agent",
  name: "Colleagues contact Agent",
  model: openai("gpt-6-luna"),
  // Read the context that CopilotKit put on the request context
  instructions: ({ requestContext }) => {
    const aguiContext = requestContext.get("ag-ui")?.context;
    const colleaguesContextItem = aguiContext?.find(
      (contextItem) => contextItem.description === "The current user's colleagues",
    );

    // The value is already a JSON string, so parse it instead of stringifying it
    const colleagues = colleaguesContextItem ? JSON.parse(colleaguesContextItem.value) : [];
    const colleagueList = colleagues.map((c) => `${c.name} (${c.role})`).join(", ");

    return `You are a helpful assistant that can help emailing colleagues.
The user's colleagues are: ${colleagueList}`;
  },
});
