import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "@/types/clever-fab";
import { useCleverFABStore } from "@/store/clever-fab-store";

describe("CleverFAB store", () => {
  beforeEach(() => {
    localStorage.clear();
    useCleverFABStore.setState({
      messages: [],
      aiState: "idle",
      isOpen: false,
      isLoading: false,
      error: null,
      config: DEFAULT_CONFIG,
      llmService: null,
      microphoneService: null,
      analyticsService: null,
      fileUploadService: null,
      pendingAttachments: [],
      uploadProgress: [],
    });
  });

  it("starts with the documented defaults", () => {
    const state = useCleverFABStore.getState();
    expect(state.config.title).toBe("Chat with me");
    expect(state.config.chatEndpoint).toBe("/api/clever-fab");
    expect(state.config.enableAnalytics).toBe(false);
  });

  it("initializes the demo transport without an API key", async () => {
    await useCleverFABStore.getState().initialize({
      demoMode: true,
      title: "Preview",
    });

    const state = useCleverFABStore.getState();
    expect(state.config.title).toBe("Preview");
    expect(state.llmService).not.toBeNull();
    expect(state.fileUploadService).not.toBeNull();
  });

  it("sends a message and receives a demo response", async () => {
    const store = useCleverFABStore.getState();
    await store.initialize({ demoMode: true });
    await useCleverFABStore.getState().sendMessage("Hello");

    const messages = useCleverFABStore.getState().messages;
    expect(messages).toHaveLength(2);
    expect(messages[0]).toMatchObject({ role: "user", content: "Hello" });
    expect(messages[1].role).toBe("assistant");
    expect(messages[1].content).toContain("preview mode");
  });

  it("streams a demo response into the conversation", async () => {
    const store = useCleverFABStore.getState();
    await store.initialize({ demoMode: true });
    await useCleverFABStore
      .getState()
      .sendMessageStreaming("How do I integrate?");

    const messages = useCleverFABStore.getState().messages;
    expect(messages).toHaveLength(2);
    expect(messages[1].content).toContain("CleverFAB is running");
  });

  it("toggles and clears the conversation", async () => {
    const store = useCleverFABStore.getState();
    store.toggleChat();
    expect(useCleverFABStore.getState().isOpen).toBe(true);

    await useCleverFABStore.getState().initialize({ demoMode: true });
    await useCleverFABStore.getState().sendMessage("Hello");
    useCleverFABStore.getState().clearConversation();

    expect(useCleverFABStore.getState().messages).toEqual([]);
  });

  it("creates local attachments", async () => {
    await useCleverFABStore.getState().initialize({ demoMode: true });
    const file = new File(["hello"], "hello.txt", { type: "text/plain" });
    const attachment = await useCleverFABStore.getState().uploadFile(file);

    expect(attachment).toMatchObject({
      name: "hello.txt",
      type: "document",
      size: 5,
    });
  });

  it("updates and resets display configuration without persisting secrets", async () => {
    const store = useCleverFABStore.getState();
    await store.initialize({ demoMode: true });
    await useCleverFABStore.getState().updateConfig({
      title: "Updated title",
      apiKey: "must-not-persist",
    });

    expect(useCleverFABStore.getState().config.title).toBe("Updated title");
    expect(
      localStorage.getItem("clever-fab-config")?.includes("must-not-persist")
    ).toBe(false);

    useCleverFABStore.getState().resetConfig();
    expect(useCleverFABStore.getState().config).toEqual(DEFAULT_CONFIG);
  });

  it("sets and clears explicit UI errors", () => {
    const store = useCleverFABStore.getState();
    store.setError("Test error");
    expect(useCleverFABStore.getState().error).toBe("Test error");

    store.clearError();
    expect(useCleverFABStore.getState().error).toBeNull();
  });

  it("surfaces messages when the chat is not initialized", async () => {
    await useCleverFABStore.getState().initialize({
      chatEndpoint: undefined,
      demoMode: false,
      apiKey: undefined,
    });
    await useCleverFABStore.getState().sendMessage("Hello");

    expect(useCleverFABStore.getState().messages.at(-1)).toMatchObject({
      role: "error",
      errorCode: "SERVICE_NOT_INITIALIZED",
    });
  });
});
