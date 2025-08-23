import { describe, it, expect, vi, beforeEach } from "vitest";
import { GeminiService, StreamingCallback } from "../lib/gemini";

// Mock the GoogleGenerativeAI
vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: vi.fn().mockReturnValue({
      startChat: vi.fn().mockReturnValue({
        sendMessage: vi.fn().mockResolvedValue({
          response: {
            text: () => "Mock response",
            usageMetadata: {
              promptTokenCount: 10,
              candidatesTokenCount: 20,
              totalTokenCount: 30,
            },
          },
        }),
        sendMessageStream: vi.fn().mockResolvedValue({
          stream: (async function* () {
            yield { text: () => "Hello " };
            yield { text: () => "world" };
            yield { text: () => "!" };
          })(),
          response: {
            usageMetadata: {
              promptTokenCount: 10,
              candidatesTokenCount: 20,
              totalTokenCount: 30,
            },
          },
        }),
      }),
    }),
  })),
}));

describe("GeminiService Streaming", () => {
  let geminiService: GeminiService;

  beforeEach(() => {
    geminiService = new GeminiService("test-api-key");
  });

  describe("sendMessageStreaming", () => {
    it("should stream response chunks correctly", async () => {
      const chunks: string[] = [];
      const callback: StreamingCallback = {
        onChunk: (chunk: string) => {
          chunks.push(chunk);
        },
        onComplete: vi.fn(),
        onError: vi.fn(),
      };

      await geminiService.sendMessageStreaming("Hello", [], callback);

      expect(chunks).toEqual(["Hello ", "world", "!"]);
      expect(callback.onComplete).toHaveBeenCalledWith(
        "Hello world!",
        expect.any(Object)
      );
      expect(callback.onError).not.toHaveBeenCalled();
    });

    it("should handle errors correctly", async () => {
      // Mock an error
      const mockError = new Error("API Error");
      const mockModel = {
        startChat: vi.fn().mockReturnValue({
          sendMessageStream: vi.fn().mockRejectedValue(mockError),
        }),
      };

      vi.mocked(geminiService["model"]).mockReturnValue(mockModel as any);

      const callback: StreamingCallback = {
        onChunk: vi.fn(),
        onComplete: vi.fn(),
        onError: vi.fn(),
      };

      await geminiService.sendMessageStreaming("Hello", [], callback);

      expect(callback.onError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.any(String),
        })
      );
      expect(callback.onComplete).not.toHaveBeenCalled();
    });

    it("should handle empty chunks", async () => {
      const mockModel = {
        startChat: vi.fn().mockReturnValue({
          sendMessageStream: vi.fn().mockResolvedValue({
            stream: (async function* () {
              yield { text: () => "" };
              yield { text: () => "Hello" };
              yield { text: () => "" };
              yield { text: () => " world" };
            })(),
            response: {
              usageMetadata: {
                promptTokenCount: 10,
                candidatesTokenCount: 20,
                totalTokenCount: 30,
              },
            },
          }),
        }),
      };

      vi.mocked(geminiService["model"]).mockReturnValue(mockModel as any);

      const chunks: string[] = [];
      const callback: StreamingCallback = {
        onChunk: (chunk: string) => {
          if (chunk) chunks.push(chunk);
        },
        onComplete: vi.fn(),
        onError: vi.fn(),
      };

      await geminiService.sendMessageStreaming("Hello", [], callback);

      expect(chunks).toEqual(["Hello", " world"]);
      expect(callback.onComplete).toHaveBeenCalledWith(
        "Hello world",
        expect.any(Object)
      );
    });
  });
});
