import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { StorageManager } from "@/utils/storage";
import { ChatMessage } from "@/types/chatbot";

describe("StorageManager", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe("saveChatHistory", () => {
    it("should save messages to localStorage", () => {
      const messages: ChatMessage[] = [
        {
          id: "1",
          content: "Hello",
          role: "user",
          timestamp: new Date("2023-01-01T10:00:00Z"),
        },
        {
          id: "2",
          content: "Hi there!",
          role: "assistant",
          timestamp: new Date("2023-01-01T10:01:00Z"),
        },
      ];

      StorageManager.saveChatHistory(messages);

      const stored = localStorage.getItem("portfolio-chatbot-history");
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(2);
      expect(parsed[0].content).toBe("Hello");
      expect(parsed[1].content).toBe("Hi there!");
    });

    it("should handle localStorage errors gracefully", () => {
      const messages: ChatMessage[] = [
        {
          id: "1",
          content: "Test",
          role: "user",
          timestamp: new Date(),
        },
      ];

      // Mock localStorage to throw an error during the actual operation
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Mock setItem to throw an error when called with the actual key
      const setItemSpy = vi
        .spyOn(localStorage, "setItem")
        .mockImplementation((key, value) => {
          if (key === "portfolio-chatbot-history") {
            throw new Error("Storage error");
          }
          // Allow the test key to work for isAvailable check
          return;
        });

      expect(() => StorageManager.saveChatHistory(messages)).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to save chat history:",
        expect.any(Error)
      );

      setItemSpy.mockRestore();
    });
  });

  describe("loadChatHistory", () => {
    it("should load messages from localStorage", () => {
      const messages = [
        {
          id: "1",
          content: "Hello",
          role: "user",
          timestamp: "2023-01-01T10:00:00.000Z",
        },
        {
          id: "2",
          content: "Hi there!",
          role: "assistant",
          timestamp: "2023-01-01T10:01:00.000Z",
        },
      ];

      localStorage.setItem(
        "portfolio-chatbot-history",
        JSON.stringify(messages)
      );

      const loaded = StorageManager.loadChatHistory();

      expect(loaded).toHaveLength(2);
      expect(loaded[0].content).toBe("Hello");
      expect(loaded[0].timestamp).toBeInstanceOf(Date);
      expect(loaded[1].content).toBe("Hi there!");
      expect(loaded[1].timestamp).toBeInstanceOf(Date);
    });

    it("should return empty array when no history exists", () => {
      const loaded = StorageManager.loadChatHistory();
      expect(loaded).toEqual([]);
    });

    it("should handle localStorage errors gracefully", () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const getItemSpy = vi
        .spyOn(localStorage, "getItem")
        .mockImplementation(() => {
          throw new Error("Storage error");
        });

      const loaded = StorageManager.loadChatHistory();
      expect(loaded).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to load chat history:",
        expect.any(Error)
      );

      getItemSpy.mockRestore();
    });

    it("should handle invalid JSON gracefully", () => {
      localStorage.setItem("portfolio-chatbot-history", "invalid json");

      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const loaded = StorageManager.loadChatHistory();

      expect(loaded).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to load chat history:",
        expect.any(Error)
      );
    });
  });

  describe("clearChatHistory", () => {
    it("should remove chat history from localStorage", () => {
      localStorage.setItem("portfolio-chatbot-history", "test data");

      StorageManager.clearChatHistory();

      expect(localStorage.getItem("portfolio-chatbot-history")).toBeNull();
    });

    it("should handle localStorage errors gracefully", () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Mock removeItem to throw an error when called with the actual key
      const removeItemSpy = vi
        .spyOn(localStorage, "removeItem")
        .mockImplementation(key => {
          if (key === "portfolio-chatbot-history") {
            throw new Error("Storage error");
          }
          // Allow other keys to work normally
          return;
        });

      expect(() => StorageManager.clearChatHistory()).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to clear chat history:",
        expect.any(Error)
      );

      removeItemSpy.mockRestore();
    });
  });

  describe("saveConfig", () => {
    it("should save config to localStorage", () => {
      const config = {
        geminiApiKey: "test-key",
        title: "Test Chat",
        position: {
          desktop: { bottom: "2rem", right: "2rem" },
          mobile: { bottom: "1rem", right: "1rem" },
        },
      };

      StorageManager.saveConfig(config);

      const stored = localStorage.getItem("portfolio-chatbot-config");
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed.geminiApiKey).toBe("test-key");
      expect(parsed.title).toBe("Test Chat");
    });
  });

  describe("loadConfig", () => {
    it("should load config from localStorage", () => {
      const config = {
        geminiApiKey: "test-key",
        title: "Test Chat",
      };

      localStorage.setItem("portfolio-chatbot-config", JSON.stringify(config));

      const loaded = StorageManager.loadConfig();

      expect(loaded).toEqual(config);
    });

    it("should return null when no config exists", () => {
      const loaded = StorageManager.loadConfig();
      expect(loaded).toBeNull();
    });
  });

  describe("isAvailable", () => {
    it("should return true when localStorage is available", () => {
      // This test assumes localStorage is available in the test environment
      // The actual implementation is private, but we can test it indirectly
      const messages: ChatMessage[] = [
        {
          id: "1",
          content: "Test",
          role: "user",
          timestamp: new Date(),
        },
      ];

      expect(() => StorageManager.saveChatHistory(messages)).not.toThrow();
    });

    it("should handle localStorage unavailability gracefully", () => {
      // Mock localStorage to be unavailable by making setItem throw
      const setItemSpy = vi
        .spyOn(localStorage, "setItem")
        .mockImplementation(() => {
          throw new Error("localStorage not available");
        });

      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      const messages: ChatMessage[] = [
        {
          id: "1",
          content: "Test",
          role: "user",
          timestamp: new Date(),
        },
      ];

      StorageManager.saveChatHistory(messages);
      expect(consoleSpy).toHaveBeenCalledWith("localStorage is not available");

      setItemSpy.mockRestore();
    });
  });
});
