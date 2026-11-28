import { beforeEach, describe, expect, it, vi } from "vitest";
import { DemoChatTransport, HttpChatTransport } from "@/lib/chat-transport";

describe("chat transports", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns local demo responses without network access", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const response = await new DemoChatTransport().send("Hello", []);

    expect(response.text).toContain("preview mode");
    expect(response.metadata?.model).toBe("clever-fab-demo");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("sends conversation history to an HTTP endpoint", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        text: "Connected",
        metadata: { model: "test-model" },
      }),
    } as Response);

    const response = await new HttpChatTransport("/api/chat").send("Hello", []);

    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/chat",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ message: "Hello", conversationHistory: [] }),
      })
    );
    expect(response.text).toBe("Connected");
  });

  it("preserves endpoint error codes for the UI", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({
        error: "Rate limited",
        code: "RATE_LIMITED",
      }),
    } as Response);

    await expect(
      new HttpChatTransport("/api/chat").send("Hello", [])
    ).rejects.toMatchObject({
      message: "Rate limited",
      code: "RATE_LIMITED",
      status: 429,
    });
  });

  it("streams endpoint text and completion metadata in chunks", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        text: "A complete response",
        metadata: { model: "test-model" },
      }),
    } as Response);
    const chunks: string[] = [];
    const onComplete = vi.fn();
    const onError = vi.fn();

    await new HttpChatTransport("/api/chat").stream("Hello", [], {
      onChunk: chunk => chunks.push(chunk),
      onComplete,
      onError,
    });

    expect(chunks.join("")).toBe("A complete response");
    expect(onComplete).toHaveBeenCalledWith(
      "A complete response",
      expect.objectContaining({ model: "test-model" })
    );
    expect(onError).not.toHaveBeenCalled();
  });
});
