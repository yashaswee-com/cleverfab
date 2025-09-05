export const config = {
  llmProvider: "google" as const,
  apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  model: "gemini-2.0-flash",
  title: "CleverFAB Agentic Ai Test",
  subtitle:
    "This Example Configuration is to test the agentic ai capabilities of CleverFAB using LangGraph",
  welcomeMessage:
    "Hello! This is a test of our CleverFAB component in a Next.js project.",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  theme: "auto" as const,
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },

  agentConfig: {
    agentPath: "agents/agent.ts",
    agentName: "Tavily Search Agent",
    systemMessage:
      "You are a helpful AI assistant with access to web search capabilities. Use the search tool when you need current information.",
    temperature: 0.7,
    maxTokens: 1000,
    enableStreaming: true,
  },
};
