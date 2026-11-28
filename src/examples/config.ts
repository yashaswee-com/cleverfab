export const config = {
  llmProvider: "google" as const,
  chatEndpoint: "/api/clever-fab",
  model: "gemini-2.0-flash",
  title: "CleverFAB",
  subtitle: "Try the live product preview",
  welcomeMessage:
    "Welcome to CleverFAB. Ask how to integrate a chat assistant into a product, or send any message to test the interface.",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  theme: "auto" as const,
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },
};
