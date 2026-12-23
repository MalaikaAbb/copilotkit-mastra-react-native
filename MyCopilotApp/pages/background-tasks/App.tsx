// ADDED: Background Tasks gives no React Native code ("Write an activity renderer for the
// mastra-background-task activity type" with no code; FINDINGS.md). The page's agent behind the
// prebuilt chat (provider and chat as in Prebuilt Components), with no activity renderer.
import { CopilotKitProvider } from "@copilotkit/react-native/headless";
import { CopilotChat } from "@copilotkit/react-native/components";

const runtimeUrl = "http://10.0.2.2:8702/background-tasks/api/copilotkit"; // CHANGED: harness runtime for this page (emulator host 10.0.2.2)

export default function App() {
  return (
    <CopilotKitProvider runtimeUrl={runtimeUrl}>
      <CopilotChat agentName="default" />
    </CopilotKitProvider>
  );
}
