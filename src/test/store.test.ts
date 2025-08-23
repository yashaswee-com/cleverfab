import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { ChatMessage, Attachment, CleverFABConfig } from "@/types/clever-fab";

// Mock the services
vi.mock("@/lib/gemini", () => ({
  GeminiService: vi.fn().mockImplementation(() => ({
    generateResponse: vi.fn().mockResolvedValue("Mock response"),
  })),
}));

vi.mock("@/lib/microphone", () => ({
  MicrophoneService: vi.fn().mockImplementation(() => ({
    startListening: vi.fn(),
    stopListening: vi.fn(),
    getCurrentState: vi.fn().mockReturnValue({
      isListening: false,
      isSupported: true,
      transcript: "",
    }),
    cleanup: vi.fn(),
  })),
}));

vi.mock("@/lib/file-upload", () => ({
  FileUploadService: vi.fn().mockImplementation(() => ({
    uploadFile: vi.fn().mockResolvedValue({
      id: "1",
      name: "test.txt",
      type: "document",
      url: "blob:test",
      size: 100,
      mimeType: "text/plain",
    }),
    validateFile: vi.fn().mockReturnValue({ isValid: true }),
  })),
}));

vi.mock("@/lib/analytics", () => ({
  AnalyticsService: vi.fn().mockImplementation(() => ({
    trackEvent: vi.fn(),
    trackFileUpload: vi.fn(),
    trackMessage: vi.fn(),
    trackVoiceInput: vi.fn(),
    getAnalytics: vi.fn().mockReturnValue({
      events: [],
      sessionId: "test-session",
      startTime: new Date(),
    }),
    clearAnalytics: vi.fn(),
    exportAnalytics: vi.fn(),
  })),
}));

describe("CleverFABStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("initialization", () => {
    it("should initialize with default config", () => {
      const store = useCleverFABStore.getState();

      expect(store.messages).toEqual([]);
      expect(store.config.title).toBe("Chat with me");
      expect(store.config.enableFileUpload).toBe(true);
      expect(store.config.enableAnalytics).toBe(true);
    });

    it("should initialize with custom config", () => {
      const customConfig: Partial<CleverFABConfig> = {
        title: "Custom Bot",
        name: "Custom",
        enableFileUpload: false,
        enableAnalytics: false,
      };

      useCleverFABStore.getState().initialize(customConfig);
      const store = useCleverFABStore.getState();

      expect(store.config.title).toBe("Custom Bot");
      expect(store.config.name).toBe("Custom");
      expect(store.config.enableFileUpload).toBe(false);
      expect(store.config.enableAnalytics).toBe(false);
    });
  });

  describe("message management", () => {
    it("should add user message", async () => {
      const store = useCleverFABStore.getState();

      await store.sendMessage("Hello", false);

      expect(store.messages).toHaveLength(1);
      expect(store.messages[0].role).toBe("user");
      expect(store.messages[0].content).toBe("Hello");
    });

    it("should add assistant message", async () => {
      const store = useCleverFABStore.getState();

      await store.sendMessage("Hello", false);

      expect(store.messages).toHaveLength(2);
      expect(store.messages[1].role).toBe("assistant");
      expect(store.messages[1].content).toBe("Mock response");
    });

    it("should handle message with attachments", async () => {
      const store = useCleverFABStore.getState();
      const attachments: Attachment[] = [
        {
          id: "1",
          name: "test.txt",
          type: "document",
          url: "blob:test",
          size: 100,
          mimeType: "text/plain",
        },
      ];

      await store.sendMessage("Check this file", false, attachments);

      expect(store.messages[0].attachments).toEqual(attachments);
    });

    it("should handle voice messages", async () => {
      const store = useCleverFABStore.getState();

      await store.sendMessage("Voice message", true);

      expect(store.messages[0].isVoice).toBe(true);
    });

    it("should clear messages", () => {
      const store = useCleverFABStore.getState();

      // Add some messages first
      store.sendMessage("Hello", false);
      store.clearMessages();

      expect(store.messages).toHaveLength(0);
    });
  });

  describe("file upload", () => {
    it("should upload file successfully", async () => {
      const store = useCleverFABStore.getState();
      const file = new File(["test content"], "test.txt", {
        type: "text/plain",
      });

      const result = await store.uploadFile(file);

      expect(result).toMatchObject({
        id: "1",
        name: "test.txt",
        type: "document",
        size: 100,
        mimeType: "text/plain",
      });
    });

    it("should handle upload progress", async () => {
      const store = useCleverFABStore.getState();
      const file = new File(["test content"], "test.txt", {
        type: "text/plain",
      });
      const onProgress = vi.fn();

      await store.uploadFile(file, onProgress);

      expect(onProgress).toHaveBeenCalledWith(100);
    });

    it("should track file upload analytics", async () => {
      const store = useCleverFABStore.getState();
      const file = new File(["test content"], "test.txt", {
        type: "text/plain",
      });

      await store.uploadFile(file);

      expect(store.analyticsService?.trackFileUpload).toHaveBeenCalledWith(
        "text/plain",
        12
      );
    });

    it("should handle upload errors", async () => {
      const store = useCleverFABStore.getState();
      const file = new File(["test content"], "test.txt", {
        type: "text/plain",
      });

      // Mock uploadFile to throw an error
      if (store.fileUploadService?.uploadFile) {
        vi.mocked(store.fileUploadService.uploadFile).mockRejectedValue(
          new Error("Upload failed")
        );
      }

      await expect(store.uploadFile(file)).rejects.toThrow(
        "Upload failed: Upload failed"
      );
    });

    it("should remove attachment", () => {
      const store = useCleverFABStore.getState();

      // Add a pending attachment
      store.pendingAttachments = [
        {
          id: "1",
          name: "test.txt",
          type: "document",
          url: "blob:test",
          size: 100,
          mimeType: "text/plain",
        },
      ];

      store.removeAttachment("1");

      expect(store.pendingAttachments).toHaveLength(0);
    });
  });

  describe("voice input", () => {
    it("should start listening", async () => {
      const store = useCleverFABStore.getState();

      await store.startListening();

      expect(store.microphoneService?.startListening).toHaveBeenCalled();
      expect(store.analyticsService?.trackVoiceInput).toHaveBeenCalledWith(
        "start"
      );
    });

    it("should stop listening", async () => {
      const store = useCleverFABStore.getState();

      await store.stopListening();

      expect(store.microphoneService?.stopListening).toHaveBeenCalled();
      expect(store.analyticsService?.trackVoiceInput).toHaveBeenCalledWith(
        "stop"
      );
    });

    it("should get microphone state", () => {
      const store = useCleverFABStore.getState();

      const state = store.microphoneState;

      expect(state).toMatchObject({
        isListening: false,
        isSupported: true,
        transcript: "",
      });
    });
  });

  describe("analytics", () => {
    it("should track events", () => {
      const store = useCleverFABStore.getState();

      store.trackEvent("test_event", { data: "value" });

      expect(store.analyticsService?.trackEvent).toHaveBeenCalledWith(
        "test_event",
        { data: "value" }
      );
    });

    it("should get analytics", () => {
      const store = useCleverFABStore.getState();

      const analytics = store.getAnalytics();

      expect(analytics).toMatchObject({
        events: [],
        sessionId: "test-session",
        startTime: expect.any(Date),
      });
    });

    it("should clear analytics", () => {
      const store = useCleverFABStore.getState();

      store.clearAnalytics();

      expect(store.analyticsService?.clearAnalytics).toHaveBeenCalled();
    });
  });

  describe("configuration", () => {
    it("should update config", () => {
      const store = useCleverFABStore.getState();

      store.updateConfig({
        title: "Updated Bot",
        enableFileUpload: false,
      });

      expect(store.config.title).toBe("Updated Bot");
      expect(store.config.enableFileUpload).toBe(false);
    });

    it("should reset config", () => {
      const store = useCleverFABStore.getState();

      // Change config first
      store.updateConfig({ title: "Changed Bot" });
      expect(store.config.title).toBe("Changed Bot");

      // Reset
      store.resetConfig();
      expect(store.config.title).toBe("Chat with me");
    });
  });

  describe("loading states", () => {
    it("should set loading state", () => {
      const store = useCleverFABStore.getState();

      store.setLoading(true);
      expect(store.isLoading).toBe(true);

      store.setLoading(false);
      expect(store.isLoading).toBe(false);
    });

    it("should handle error state", () => {
      const store = useCleverFABStore.getState();

      store.setError("Test error");
      expect(store.error).toBe("Test error");

      store.clearError();
      expect(store.error).toBe(null);
    });
  });

  describe("persistence", () => {
    it("should persist messages to localStorage", async () => {
      const store = useCleverFABStore.getState();

      await store.sendMessage("Test message", false);

      const stored = localStorage.getItem("clever-fab-storage");
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.messages).toHaveLength(2); // user + assistant
    });

    it("should load messages from localStorage", () => {
      const messages: ChatMessage[] = [
        {
          id: "1",
          content: "Hello",
          role: "user",
          timestamp: new Date(),
        },
      ];

      localStorage.setItem(
        "clever-fab-storage",
        JSON.stringify({
          state: { messages, config: {} },
          version: 0,
        })
      );

      // Create new store instance
      const store = useCleverFABStore.getState();

      expect(store.messages).toHaveLength(1);
      expect(store.messages[0].content).toBe("Hello");
    });
  });

  describe("edge cases", () => {
    it("should handle missing services gracefully", () => {
      const store = useCleverFABStore.getState();

      // Mock services to be null
      store.fileUploadService = null;
      store.analyticsService = null;

      expect(() => store.trackEvent("test")).not.toThrow();
      expect(() => store.getAnalytics()).not.toThrow();
    });

    it("should handle concurrent operations", async () => {
      const store = useCleverFABStore.getState();

      const promises = [
        store.sendMessage("Message 1", false),
        store.sendMessage("Message 2", false),
        store.sendMessage("Message 3", false),
      ];

      await Promise.all(promises);

      expect(store.messages).toHaveLength(6); // 3 user + 3 assistant
    });

    it("should handle large messages", async () => {
      const store = useCleverFABStore.getState();
      const largeMessage = "x".repeat(10_000);

      await store.sendMessage(largeMessage, false);

      expect(store.messages[0].content).toBe(largeMessage);
    });

    it("should handle special characters in messages", async () => {
      const store = useCleverFABStore.getState();
      const specialMessage = "Hello, world! 🚀\nNew line\tTab";

      await store.sendMessage(specialMessage, false);

      expect(store.messages[0].content).toBe(specialMessage);
    });
  });
});
