import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnalyticsService } from "@/lib/analytics";

describe("AnalyticsService", () => {
  let service: AnalyticsService;

  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    service = new AnalyticsService();
  });

  it("generates a unique session id", () => {
    expect(new AnalyticsService().getSessionId()).not.toBe(
      service.getSessionId()
    );
  });

  it("loads previously persisted events", () => {
    localStorage.setItem(
      "clever-fab-analytics",
      JSON.stringify([
        {
          event: "test_event",
          timestamp: new Date().toISOString(),
          sessionId: "previous-session",
        },
      ])
    );

    const restored = new AnalyticsService().getAnalytics();
    expect(restored.events).toHaveLength(1);
    expect(restored.events[0].timestamp).toBeInstanceOf(Date);
  });

  it("tracks and persists event data", () => {
    service.trackEvent("button_click", { button: "launch" });

    const analytics = service.getAnalytics();
    expect(analytics.events[0]).toMatchObject({
      event: "button_click",
      data: { button: "launch" },
      sessionId: service.getSessionId(),
    });
    expect(
      JSON.parse(localStorage.getItem("clever-fab-analytics")!)
    ).toHaveLength(1);
  });

  it("calculates message, token, response, voice, and upload totals", () => {
    service.trackMessageSent(true);
    service.trackAIResponse(250, 12, "test-model");
    service.trackFileUpload("text/plain", 24);
    service.trackVoiceInput("start");

    expect(service.getAnalytics()).toMatchObject({
      totalMessages: 1,
      totalTokens: 12,
      averageResponseTime: 250,
      fileUploads: 1,
    });
  });

  it("tracks typed messages with role-specific event names", () => {
    service.trackMessage("user", "Hello", 2);
    service.trackMessage("assistant", "Hi", 1);

    expect(service.getAnalytics().events.map(event => event.event)).toEqual([
      "message_sent",
      "message_received",
    ]);
  });

  it("tracks voice errors with their reason", () => {
    service.trackVoiceInput("error", "Permission denied");
    expect(service.getAnalytics().events[0].data?.error).toBe(
      "Permission denied"
    );
  });

  it("tracks file uploads and application errors", () => {
    service.trackFileUpload("application/pdf", 1024);
    service.trackError("Failed", "send_message");

    expect(service.getAnalytics().events).toHaveLength(2);
    expect(service.getAnalytics().events[1].data?.context).toBe("send_message");
  });

  it("handles storage read errors", () => {
    const getItem = vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(() => new AnalyticsService()).not.toThrow();
    expect(consoleError).toHaveBeenCalledWith(
      "Failed to load analytics:",
      expect.any(Error)
    );
    getItem.mockRestore();
    consoleError.mockRestore();
  });

  it("handles storage write errors", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const setItem = vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(() => service.trackEvent("test")).not.toThrow();
    expect(consoleError).toHaveBeenCalledWith(
      "Failed to save analytics:",
      expect.any(Error)
    );
    setItem.mockRestore();
    consoleError.mockRestore();
  });

  it("clears events and persisted state", () => {
    service.trackEvent("test");
    service.clearAnalytics();

    expect(service.getAnalytics().events).toEqual([]);
    expect(localStorage.getItem("clever-fab-analytics")).toBeNull();
  });

  it("exports serializable analytics", () => {
    service.trackEvent("test");
    const exported = JSON.parse(service.exportAnalytics());

    expect(exported.sessionId).toBe(service.getSessionId());
    expect(exported.events).toHaveLength(1);
    expect(exported.exportTime).toBeTypeOf("string");
  });
});
