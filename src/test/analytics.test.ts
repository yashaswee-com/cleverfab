import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import type { MockedFunction } from "vitest";
import { AnalyticsService } from "@/lib/analytics";
import { AnalyticsEvent } from "@/types/clever-fab";

describe("AnalyticsService", () => {
  let analyticsService: AnalyticsService;
  let originalFetch: any;

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    // Mock fetch
    originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn();

    analyticsService = new AnalyticsService();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe("constructor", () => {
    it("should initialize with unique session ID", () => {
      expect(analyticsService).toBeInstanceOf(AnalyticsService);
    });

    it("should generate different session IDs for different instances", () => {
      const service1 = new AnalyticsService();
      const service2 = new AnalyticsService();

      expect(service1.getSessionId()).not.toBe(service2.getSessionId());
    });

    it("should load existing events from localStorage", () => {
      const existingEvents: AnalyticsEvent[] = [
        {
          event: "test_event",
          timestamp: new Date(),
          data: { test: "data" },
          sessionId: "test-session",
        },
      ];

      localStorage.setItem(
        "clever-fab-analytics",
        JSON.stringify(existingEvents)
      );

      const newService = new AnalyticsService();
      const analytics = newService.getAnalytics();

      expect(analytics.events).toHaveLength(1);
      expect(analytics.events[0].event).toBe("test_event");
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

      expect(() => new AnalyticsService()).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to load analytics:",
        expect.any(Error)
      );

      getItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe("trackEvent", () => {
    it("should track event with basic data", () => {
      analyticsService.trackEvent("test_event");

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events).toHaveLength(1);
      expect(analytics.events[0].event).toBe("test_event");
      expect(analytics.events[0].sessionId).toBe(
        analyticsService.getSessionId()
      );
      expect(analytics.events[0].timestamp).toBeInstanceOf(Date);
    });

    it("should track event with additional data", () => {
      const eventData = { userId: "123", action: "click" };
      analyticsService.trackEvent("button_click", eventData);

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events[0].data).toEqual(eventData);
    });

    it("should save events to localStorage", () => {
      analyticsService.trackEvent("test_event");

      const stored = localStorage.getItem("clever-fab-analytics");
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(1);
      expect(parsed[0].event).toBe("test_event");
    });

    it("should send events to external analytics", () => {
      const mockFetch = globalThis.fetch as MockedFunction<typeof fetch>;
      mockFetch.mockResolvedValue({ ok: true } as Response);

      analyticsService.trackEvent("test_event");

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/analytics"),
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
          }),
        })
      );
    });

    it("should handle external analytics errors gracefully", () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const mockFetch = globalThis.fetch as MockedFunction<typeof fetch>;
      mockFetch.mockRejectedValue(new Error("Network error"));

      expect(() => analyticsService.trackEvent("test_event")).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to send analytics:",
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });
  });

  describe("trackFileUpload", () => {
    it("should track file upload with correct data", () => {
      analyticsService.trackFileUpload("image/jpeg", 1024 * 1024);

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events).toHaveLength(1);
      expect(analytics.events[0].event).toBe("file_upload");
      expect(analytics.events[0].data).toEqual({
        fileType: "image/jpeg",
        fileSize: 1024 * 1024,
      });
    });

    it("should track multiple file uploads", () => {
      analyticsService.trackFileUpload("image/jpeg", 1024 * 1024);
      analyticsService.trackFileUpload("application/pdf", 2048 * 1024);

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events).toHaveLength(2);
      expect(analytics.events[0].data.fileType).toBe("image/jpeg");
      expect(analytics.events[1].data.fileType).toBe("application/pdf");
    });
  });

  describe("trackMessage", () => {
    it("should track user message", () => {
      analyticsService.trackMessage("user", "Hello", 5);

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events).toHaveLength(1);
      expect(analytics.events[0].event).toBe("message_sent");
      expect(analytics.events[0].data).toEqual({
        role: "user",
        content: "Hello",
        tokens: 5,
      });
    });

    it("should track assistant message", () => {
      analyticsService.trackMessage("assistant", "Hi there!", 8);

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events[0].event).toBe("message_received");
      expect(analytics.events[0].data.role).toBe("assistant");
    });
  });

  describe("trackVoiceInput", () => {
    it("should track voice input start", () => {
      analyticsService.trackVoiceInput("start");

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events[0].event).toBe("voice_input_start");
    });

    it("should track voice input stop", () => {
      analyticsService.trackVoiceInput("stop");

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events[0].event).toBe("voice_input_stop");
    });

    it("should track voice input error", () => {
      analyticsService.trackVoiceInput("error", "No microphone access");

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events[0].event).toBe("voice_input_error");
      expect(analytics.events[0].data.error).toBe("No microphone access");
    });
  });

  describe("getAnalytics", () => {
    it("should return analytics with correct structure", () => {
      analyticsService.trackEvent("test_event");

      const analytics = analyticsService.getAnalytics();

      expect(analytics).toMatchObject({
        events: expect.arrayContaining([
          expect.objectContaining({
            event: "test_event",
            timestamp: expect.any(Date),
            sessionId: expect.any(String),
          }),
        ]),
        sessionId: expect.any(String),
        startTime: expect.any(Date),
      });
    });

    it("should return empty analytics when no events", () => {
      const analytics = analyticsService.getAnalytics();

      expect(analytics.events).toHaveLength(0);
      expect(analytics.sessionId).toBe(analyticsService.getSessionId());
    });
  });

  describe("clearAnalytics", () => {
    it("should clear all events", () => {
      analyticsService.trackEvent("test_event");
      analyticsService.trackEvent("another_event");

      expect(analyticsService.getAnalytics().events).toHaveLength(2);

      analyticsService.clearAnalytics();

      expect(analyticsService.getAnalytics().events).toHaveLength(0);
    });

    it("should clear localStorage", () => {
      analyticsService.trackEvent("test_event");
      expect(localStorage.getItem("clever-fab-analytics")).toBeTruthy();

      analyticsService.clearAnalytics();
      expect(localStorage.getItem("clever-fab-analytics")).toBeNull();
    });
  });

  describe("exportAnalytics", () => {
    it("should export analytics as JSON", () => {
      analyticsService.trackEvent("test_event", { data: "value" });

      const exported = analyticsService.exportAnalytics();

      expect(exported).toMatchObject({
        events: expect.arrayContaining([
          expect.objectContaining({
            event: "test_event",
            data: { data: "value" },
          }),
        ]),
        sessionId: expect.any(String),
        startTime: expect.any(String),
        exportTime: expect.any(String),
      });
    });

    it("should include export timestamp", () => {
      const exported = analyticsService.exportAnalytics();
      const parsed = JSON.parse(exported);

      expect(parsed.exportTime).toBeDefined();
      expect(new Date(parsed.exportTime)).toBeInstanceOf(Date);
    });
  });

  describe("saveEvents", () => {
    it("should save events to localStorage", () => {
      analyticsService.trackEvent("test_event");

      const stored = localStorage.getItem("clever-fab-analytics");
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(1);
    });

    it("should handle localStorage save errors gracefully", () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const setItemSpy = vi
        .spyOn(localStorage, "setItem")
        .mockImplementation(() => {
          throw new Error("Storage error");
        });

      expect(() => analyticsService.trackEvent("test_event")).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to save analytics:",
        expect.any(Error)
      );

      setItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe("sendToExternalAnalytics", () => {
    it("should send event to external endpoint", async () => {
      const mockFetch = globalThis.fetch as MockedFunction<typeof fetch>;
      mockFetch.mockResolvedValue({ ok: true } as Response);

      analyticsService.trackEvent("test_event");

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/analytics"),
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining("test_event"),
        })
      );
    });

    it("should handle network errors gracefully", () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const mockFetch = globalThis.fetch as MockedFunction<typeof fetch>;
      mockFetch.mockRejectedValue(new Error("Network error"));

      expect(() => analyticsService.trackEvent("test_event")).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to send analytics:",
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });

    it("should handle non-ok responses", () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const mockFetch = globalThis.fetch as MockedFunction<typeof fetch>;
      mockFetch.mockResolvedValue({ ok: false, status: 500 } as Response);

      expect(() => analyticsService.trackEvent("test_event")).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith("Analytics request failed:", 500);

      consoleSpy.mockRestore();
    });
  });

  describe("edge cases", () => {
    it("should handle large number of events", () => {
      for (let i = 0; i < 1000; i++) {
        analyticsService.trackEvent(`event_${i}`);
      }

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events).toHaveLength(1000);
    });

    it("should handle events with complex data", () => {
      const complexData = {
        nested: {
          object: {
            with: ["arrays", "and", "values"],
            number: 42,
            boolean: true,
            null: null,
          },
        },
        array: [1, 2, 3, { nested: "value" }],
      };

      analyticsService.trackEvent("complex_event", complexData);

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events[0].data).toEqual(complexData);
    });

    it("should handle events with special characters", () => {
      analyticsService.trackEvent("event_with_special_chars", {
        message: "Hello, world! 🚀",
        url: "https://example.com/path?param=value&other=123",
      });

      const analytics = analyticsService.getAnalytics();
      expect(analytics.events[0].data.message).toBe("Hello, world! 🚀");
    });
  });
});
