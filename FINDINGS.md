# Findings: CopilotKit docs, Mastra + React Native

Open doc defects for https://docs.copilotkit.ai/react-native/mastra, found by following each page verbatim in this harness. Page statuses and the reasons for ⚠️/❌ follow the team QA doc (Guides (React Native) table, Mastra); each is checked with the CI probe on an Android emulator (`mode=probe`).

Stack: `@copilotkit/react-native` ^1.93.2, `@copilotkit/runtime` 1.93.2, `@ag-ui/client` 1.0.9 (CI installs the latest), React Native 0.88.1 (React Native CLI), React 19.3.0, Expo ~58.0, `@babel/core` 7.29.13 (pinned, see #18) · `@mastra/core` 1.91.0, `@mastra/memory` 1.45.0, `@mastra/libsql` 1.35.1, `@ag-ui/mastra` 2.1.1, `@ai-sdk/openai` 4.0.143 · Node 24 · Android emulator (x86_64) · docs snapshot 2026-12-23.

## Dev blockers

### [State Rendering](https://docs.copilotkit.ai/react-native/mastra/generative-ui/state-rendering)

**#2** The frontend renders a researcher agent's progress (`status`, `draft`, `completed`, `total` from `agentId: "researcher"`), but the only agent the page shows is the Shared State notes agent (`sharedStateReadWriteAgent` with `set_notes`). No agent writes those keys, so the panel never leaves its idle state (team QA doc: not working).
- **Doc:** `export const sharedStateReadWriteAgent = new Agent({ id: "shared-state-read-write", ... tools: { setNotesTool } ... })`
- **Result:** the progress panel stays idle; the agent only writes `notes`.

### [Agent Read-Only Context](https://docs.copilotkit.ai/react-native/mastra/shared-state/agent-readonly)

**#3** The Mastra agent reads one context entry by description, and that description is not one the page's frontend sends. The agent therefore never sees the context and answers as if there were none (team QA doc: not working).
- **Doc (agent):** `contextItem.description === "The current user's colleagues"`
- **Doc (frontend):** `useAgentContext({ description: "The signed-in user's name and timezone", ... })` and `"The last actions the user took in the app, newest first"`
- **Result:** asked "What is my name?", the agent cannot answer from the context.

### [Headless Interrupts](https://docs.copilotkit.ai/react-native/mastra/human-in-the-loop/headless)

**#4** The page gives the React Native panel (`agentId: "interrupt-headless"`) but no Mastra backend for it, and its prose describes the LangGraph adapter's `on_interrupt` event. The suspend tool and agent are only on Pausing the Agent for Input. Team QA doc: not working. Harness: the panel verbatim, with that page's `interruptAgent` registered as `interrupt-headless`.

### [Background Tasks](https://docs.copilotkit.ai/react-native/mastra/background-tasks)

**#5** The step that shows the work, "Render the activity card in your frontend", has no code: "Write an activity renderer for the `mastra-background-task` activity type." The page gives no React Native code at all, and its "I already have an agent" link goes to the web quickstart (`/mastra/quickstart`). The adapter hides the tool pill, so without a renderer the work is invisible (team QA doc: missing code).

### [Sub-agents](https://docs.copilotkit.ai/react-native/mastra/multi-agent/subagents)

**#6** The page has no React Native frontend. "Rendering a live delegation log" ends with "On the frontend, the delegation log is a reactive render of the `delegations` slot" and no code. Its only frontend block is a web React control (`import { useAgent, useCopilotChatConfiguration } from "@copilotkit/react-core/v2"` with a `<button>`). The supervisor agent and `SubagentsAgentState` are named but never shown (team QA doc: frontend code in React). Harness: the showcase supervisor (`ADDED:`) and a stand-in `DelegationLog` screen.

## Minor notes

### [Quickstart](https://docs.copilotkit.ai/react-native/mastra) (⚠️)

- **#1** The quickstart never connects a Mastra agent: `server.ts` registers CopilotKit's built-in agent, and no React Native page shows how to serve a Mastra agent from a Node runtime. The chat works, against the built-in agent (team QA doc).

### [Render agent state in your app](https://docs.copilotkit.ai/react-native/mastra/shared-state/rendering-in-app) (⚠️)

- **#7** The agent state is rendered, but the agent does not answer according to the state that is set (team QA doc).

### [Governed Action Approval UI](https://docs.copilotkit.ai/react-native/mastra/human-in-the-loop/governed-actions) (⚠️)

- **#8** The interrupt path's only backend is LangChain / LangGraph Python (`from langgraph.types import interrupt`), not Mastra. The page is run with its `useHumanInTheLoop` path on the quickstart agent (team QA doc).

### Other pages

- **#9** Guide pages set `runtimeUrl = "http://localhost:8200/api/copilotkit"`. On the Android emulator `localhost` is the device itself; the quickstart's comment points to `10.0.2.2`.
- **#10** No React Native Mastra page gives the install command for the packages its snippets import (`@mastra/core`, `@mastra/memory`, `@mastra/libsql`, `@ag-ui/mastra`, `@ai-sdk/openai`).
- **#11** The runtime step the pages give ("Embed the agent in the runtime") is a Next.js route (`app/api/copilotkit/[[...slug]]/route.ts`) with `MastraAgent.getLocalAgents({ mastra, resourceId: "user-1" })`. The React Native quickstart's runtime is a Node `server.ts`, and no page shows the two together. Harness: `backend/server.ts` (`ADDED:`), built like the quickstart's `server.ts`.
- **#12** Frontend Tools / Components as Tools: `chart-agent.ts` is shown in two blocks, the agent first. Pasted in that order, the agent reads `SYSTEM_PROMPT` before its `const` is defined (`ReferenceError: Cannot access 'SYSTEM_PROMPT' before initialization`).
- **#13** Frontend Tools: the prose says to register the component with `useComponent`, but the page's code uses `useFrontendTool`. The agent's instructions name `render_bar_chart`, a tool this page never defines (team QA doc: backend code and prose use a different tool/hook).
- **#14** Snippets use identifiers the pages never define: `WORKING_MEMORY_DB_URL` (Shared State, State Streaming, Pausing the Agent for Input), `AgentState` (Pausing the Agent for Input), `writeNotesToWorkingMemory` (Shared State: "the demo's helper in `src/mastra/tools/working-memory.ts`", shown only on Sub-agents), and `getWeatherImpl` (Tool Call Rendering). Tool Call Rendering shows the `get_weather` tool but no agent that has it. Harness: showcase values and stand-ins (`ADDED:`).
- **#15** State Streaming opens with a banner saying "Not available on this framework yet. This framework's showcase doesn't support state streaming", then gives working Mastra steps (`updateWorkingMemory` streams `STATE_DELTA`s).
- **#16** Pausing the Agent for Input: the React Native `MeetingChat` reads the payload from `interrupt.metadata`, but the page says Mastra puts it in `interrupt.metadata.mastra.suspendPayload`, so the card shows "a call" instead of the topic. The page's `suspendPayload` example is web React (`<div>`, `<button>`).
- **#17** Programmatic Control: the `useHeadlessInterrupt` section handles LangGraph's `on_interrupt` custom event ("Resolving a LangGraph interrupt from a button"); no Mastra agent is shown on the page.
- **#18** A fresh install resolves `@babel/core` 7.29.16, which crashes replies rendered with `@copilotkit/react-native/components` (`[Worklets] Tried to synchronously call a Remote Function`); pinned to 7.29.13 in the harness (carried over from the reference harness).
- **#19** Pausing the Agent for Input, Shared State, State Streaming: some runs fail with Mastra's `A message cannot change thread or resource ownership` (`BRANCH_MUTATION_CONFLICT`, `@mastra/memory` 1.45.0); on Pausing the Agent for Input the time picker then never shows (`Failed to save the suspended tool call to memory before suspending`; 2 of 7 probe tries, 2026-12-28 and 2026-12-29). Intermittent, cause not confirmed.

## Build-only

- `colleagues-agent.ts`: `requestContext.get("ag-ui")?.context` is typed `unknown` (`TS2339: Property 'context' does not exist on type 'unknown'`).
