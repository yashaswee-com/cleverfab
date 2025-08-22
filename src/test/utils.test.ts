import { describe, it, expect, beforeEach } from "vitest";
import {
  cn,
  formatTime,
  formatDate,
  isToday,
  isYesterday,
  getRelativeTime,
  debounce,
  throttle,
  generateId,
  isValidApiKey,
  truncateText,
  sanitizeInput,
} from "@/lib/utils";

describe("Utility Functions", () => {
  describe("cn", () => {
    it("should merge class names correctly", () => {
      expect(cn("class1", "class2")).toBe("class1 class2");
    });

    it("should handle conditional classes", () => {
      expect(cn("base", true && "conditional", false && "hidden")).toBe(
        "base conditional"
      );
    });

    it("should handle arrays and objects", () => {
      expect(cn(["class1", "class2"], { class3: true, class4: false })).toBe(
        "class1 class2 class3"
      );
    });

    it("should deduplicate classes", () => {
      expect(cn("class1", "class1", "class2")).toBe("class1 class2");
    });
  });

  describe("formatTime", () => {
    it("should format time correctly", () => {
      const date = new Date("2023-01-01T14:30:00");
      expect(formatTime(date)).toMatch(/^\d{1,2}:\d{2} (AM|PM)$/);
    });

    it("should handle different times", () => {
      const morning = new Date("2023-01-01T09:15:00");
      const evening = new Date("2023-01-01T21:45:00");

      expect(formatTime(morning)).toMatch(/^\d{1,2}:\d{2} AM$/);
      expect(formatTime(evening)).toMatch(/^\d{1,2}:\d{2} PM$/);
    });
  });

  describe("formatDate", () => {
    it("should format date correctly", () => {
      const date = new Date("2023-01-15");
      expect(formatDate(date)).toBe("Jan 15, 2023");
    });

    it("should handle different dates", () => {
      const date1 = new Date("2023-12-25");
      const date2 = new Date("2024-03-08");

      expect(formatDate(date1)).toBe("Dec 25, 2023");
      expect(formatDate(date2)).toBe("Mar 8, 2024");
    });
  });

  describe("isToday", () => {
    it("should return true for today", () => {
      const today = new Date();
      expect(isToday(today)).toBe(true);
    });

    it("should return false for other dates", () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isToday(yesterday)).toBe(false);
    });
  });

  describe("isYesterday", () => {
    it("should return true for yesterday", () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isYesterday(yesterday)).toBe(true);
    });

    it("should return false for other dates", () => {
      const today = new Date();
      expect(isYesterday(today)).toBe(false);
    });
  });

  describe("getRelativeTime", () => {
    it("should return time for today", () => {
      const today = new Date();
      const result = getRelativeTime(today);
      expect(result).toMatch(/^\d{1,2}:\d{2} (AM|PM)$/);
    });

    it('should return "Yesterday" for yesterday', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(getRelativeTime(yesterday)).toBe("Yesterday");
    });

    it("should return formatted date for older dates", () => {
      const oldDate = new Date("2023-01-15");
      expect(getRelativeTime(oldDate)).toBe("Jan 15, 2023");
    });
  });

  describe("debounce", () => {
    it("should debounce function calls", async () => {
      let callCount = 0;
      const debouncedFunction = debounce(() => {
        callCount++;
      }, 100);

      debouncedFunction();
      debouncedFunction();
      debouncedFunction();

      expect(callCount).toBe(0);

      // Wait for debounce delay
      await new Promise(resolve => setTimeout(resolve, 150));
      expect(callCount).toBe(1);
    });

    it("should pass arguments correctly", async () => {
      let lastArguments: any[] = [];
      const debouncedFunction = debounce((...arguments_: any[]) => {
        lastArguments = arguments_;
      }, 100);

      debouncedFunction("arg1", "arg2");

      await new Promise(resolve => setTimeout(resolve, 150));
      expect(lastArguments).toEqual(["arg1", "arg2"]);
    });
  });

  describe("throttle", () => {
    it("should throttle function calls", async () => {
      let callCount = 0;
      const throttledFunction = throttle(() => {
        callCount++;
      }, 100);

      throttledFunction();
      throttledFunction();
      throttledFunction();

      expect(callCount).toBe(1);

      // Wait for throttle period
      await new Promise(resolve => setTimeout(resolve, 150));
      throttledFunction();
      expect(callCount).toBe(2);
    });
  });

  describe("generateId", () => {
    it("should generate unique IDs", () => {
      const id1 = generateId();
      const id2 = generateId();

      expect(id1).toBeDefined();
      expect(id2).toBeDefined();
      expect(id1).not.toBe(id2);
      expect(typeof id1).toBe("string");
      expect(id1.length).toBeGreaterThan(0);
    });
  });

  describe("isValidApiKey", () => {
    it("should return true for valid API keys", () => {
      expect(isValidApiKey("valid-key")).toBe(true);
      expect(isValidApiKey("another-valid-key-123")).toBe(true);
    });

    it("should return false for invalid API keys", () => {
      expect(isValidApiKey("")).toBe(false);
      expect(isValidApiKey("   ")).toBe(false);
      expect(isValidApiKey(null as any)).toBe(false);
      expect(isValidApiKey(undefined as any)).toBe(false);
    });
  });

  describe("truncateText", () => {
    it("should truncate long text", () => {
      const longText = "This is a very long text that should be truncated";
      const truncated = truncateText(longText, 20);

      expect(truncated.length).toBeLessThanOrEqual(23); // 20 + '...'
      expect(truncated).toMatch(/...$/);
    });

    it("should not truncate short text", () => {
      const shortText = "Short text";
      const result = truncateText(shortText, 20);

      expect(result).toBe(shortText);
      expect(result).not.toMatch(/...$/);
    });

    it("should handle exact length", () => {
      const text = "Exactly twenty chars";
      const result = truncateText(text, 20);

      expect(result).toBe(text);
    });
  });

  describe("sanitizeInput", () => {
    it("should remove HTML tags", () => {
      expect(sanitizeInput('<script>alert("xss")</script>')).toBe(
        'scriptalert("xss")/script'
      );
      expect(sanitizeInput("<div>Hello</div>")).toBe("divHello/div");
    });

    it("should trim whitespace", () => {
      expect(sanitizeInput("  hello world  ")).toBe("hello world");
    });

    it("should handle empty input", () => {
      expect(sanitizeInput("")).toBe("");
      expect(sanitizeInput("   ")).toBe("");
    });

    it("should handle special characters", () => {
      expect(sanitizeInput("Hello & World")).toBe("Hello & World");
      expect(sanitizeInput('Test "quotes"')).toBe('Test "quotes"');
    });
  });
});
