import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { GeminiService } from "@/lib/gemini";
import { ChatMessage } from "@/types/chatbot";

// Mock the GoogleGenerativeAI
const mockGoogleGenerativeAI = vi.fn();
const mockGetGenerativeModel = vi.fn();
const mockStartChat = vi.fn();
const mockSendMessage = vi.fn();
const mockResponse = {
  text: vi.fn().mockReturnValue("Mock response"),
  usageMetadata: {
    promptTokenCount: 10,
    candidatesTokenCount: 20,
    totalTokenCount: 30,
  },
};

vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: mockGoogleGenerativeAI,
}));

describe("GeminiService", () => {
  let geminiService: GeminiService;
  const mockApiKey = "test-api-key";

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    // Set up default mock implementation
    mockSendMessage.mockResolvedValue({
      response: mockResponse,
    });

    mockStartChat.mockReturnValue({
      sendMessage: mockSendMessage,
    });

    mockGetGenerativeModel.mockReturnValue({
      startChat: mockStartChat,
    });

    mockGoogleGenerativeAI.mockImplementation(() => ({
      getGenerativeModel: mockGetGenerativeModel,
    }));

    geminiService = new GeminiService(mockApiKey);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("constructor", () => {
    it("should create instance with valid API key", () => {
      expect(geminiService).toBeInstanceOf(GeminiService);
    });

    it("should throw error when API key is empty", () => {
      expect(() => new GeminiService("")).toThrow("Gemini API key is required");
    });

    it("should throw error when API key is not provided", () => {
      expect(() => new GeminiService("")).toThrow("Gemini API key is required");
    });
  });

  describe("sendMessage", () => {
    it("should send message and return response", async () => {
      const response = await geminiService.sendMessage("Hello");

      expect(response).toEqual({
        text: "Mock response",
        usage: {
          promptTokens: 10,
          responseTokens: 20,
          totalTokens: 30,
        },
      });
    });

    it("should handle conversation history", async () => {
      const history: ChatMessage[] = [
        {
          id: "1",
          content: "Previous message",
          role: "user",
          timestamp: new Date(),
        },
        {
          id: "2",
          content: "Previous response",
          role: "assistant",
          timestamp: new Date(),
        },
      ];

      await geminiService.sendMessage("New message", history);

      // Verify that startChat was called with the formatted history
      expect(mockStartChat).toHaveBeenCalledWith({
        history: expect.arrayContaining([
          expect.objectContaining({
            role: "user",
            parts: [{ text: "Previous message" }],
          }),
          expect.objectContaining({
            role: "model",
            parts: [{ text: "Previous response" }],
          }),
        ]),
        generationConfig: {
          maxOutputTokens: 1000,
          temperature: 0.7,
        },
      });
    });

    it("should handle API errors gracefully", async () => {
      // Mock to throw an error
      mockSendMessage.mockRejectedValue(new Error("API_KEY_INVALID"));

      await expect(geminiService.sendMessage("Hello")).rejects.toThrow(
        "Invalid API key"
      );
    });

    it("should handle quota exceeded error", async () => {
      mockSendMessage.mockRejectedValue(new Error("QUOTA_EXCEEDED"));

      await expect(geminiService.sendMessage("Hello")).rejects.toThrow(
        "API quota exceeded"
      );
    });

    it("should handle safety block error", async () => {
      mockSendMessage.mockRejectedValue(new Error("SAFETY_BLOCK"));

      await expect(geminiService.sendMessage("Hello")).rejects.toThrow(
        "Message blocked due to safety concerns"
      );
    });

    it("should handle network errors", async () => {
      const networkError = new Error("Network error");
      (networkError as any).status = 500;
      mockSendMessage.mockRejectedValue(networkError);

      await expect(geminiService.sendMessage("Hello")).rejects.toThrow(
        "Server error"
      );
    });
  });

  describe("validateApiKey", () => {
    it("should return true for valid API key", async () => {
      const isValid = await geminiService.validateApiKey(mockApiKey);
      expect(isValid).toBe(true);
    });

    it("should return false for invalid API key", async () => {
      mockSendMessage.mockRejectedValue(new Error("Invalid API key"));

      const isValid = await geminiService.validateApiKey("invalid-key");
      expect(isValid).toBe(false);
    });

    it("should handle validation errors gracefully", async () => {
      mockGoogleGenerativeAI.mockImplementation(() => {
        throw new Error("Network error");
      });

      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const isValid = await geminiService.validateApiKey("test-key");

      expect(isValid).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith(
        "API key validation failed:",
        expect.any(Error)
      );
    });
  });

  describe("formatMessagesForGemini", () => {
    it("should format messages correctly", () => {
      const messages: ChatMessage[] = [
        {
          id: "1",
          content: "User message",
          role: "user",
          timestamp: new Date(),
        },
        {
          id: "2",
          content: "Assistant response",
          role: "assistant",
          timestamp: new Date(),
        },
      ];

      // Test the formatting indirectly through sendMessage
      geminiService.sendMessage("Test", messages);

      expect(mockStartChat).toHaveBeenCalledWith({
        history: expect.arrayContaining([
          expect.objectContaining({
            role: "user",
            parts: [{ text: "User message" }],
          }),
          expect.objectContaining({
            role: "model",
            parts: [{ text: "Assistant response" }],
          }),
        ]),
        generationConfig: {
          maxOutputTokens: 1000,
          temperature: 0.7,
        },
      });
    });
  });
});
