import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { TTSService } from "../lib/tts";

// Mock SpeechSynthesis
const mockSpeechSynthesis = {
  speak: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  cancel: vi.fn(),
  getVoices: vi.fn(() => []),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  onvoiceschanged: null,
  paused: false,
  pending: false,
  speaking: false,
  dispatchEvent: vi.fn(),
} as any;

const mockUtterance = {
  text: "",
  rate: 1,
  pitch: 1,
  volume: 1,
  voice: null,
  onstart: null as (() => void) | null,
  onend: null as (() => void) | null,
  onerror: null as (() => void) | null,
};

// Mock SpeechSynthesisUtterance constructor
const MockSpeechSynthesisUtterance = vi.fn(function () {
  return mockUtterance;
});

describe("TTSService", () => {
  let ttsService: TTSService;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();

    // Mock global objects
    (globalThis as any).window = {
      ...globalThis.window,
      speechSynthesis: mockSpeechSynthesis,
    };

    globalThis.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance as any;

    // Create new service instance
    ttsService = new TTSService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("isSupported", () => {
    it("should return true when speechSynthesis is available", () => {
      expect(ttsService.isSupported()).toBe(true);
    });

    it("should return false when speechSynthesis is not available", () => {
      // Remove speechSynthesis from window
      delete (globalThis.window as any).speechSynthesis;
      const newService = new TTSService();
      expect(newService.isSupported()).toBe(false);
    });
  });

  describe("speak", () => {
    it("should call speechSynthesis.speak with correct parameters", () => {
      const text = "Hello world";
      const messageId = "test-message";

      ttsService.speak(text, messageId);

      expect(MockSpeechSynthesisUtterance).toHaveBeenCalledWith(text);
      expect(mockSpeechSynthesis.speak).toHaveBeenCalledWith(mockUtterance);
    });

    it("should set utterance properties correctly", () => {
      const text = "Hello world";
      const messageId = "test-message";
      const options = {
        rate: 0.8,
        pitch: 1.2,
        volume: 0.9,
      };

      ttsService.speak(text, messageId, options);

      expect(mockUtterance.rate).toBe(0.8);
      expect(mockUtterance.pitch).toBe(1.2);
      expect(mockUtterance.volume).toBe(0.9);
    });

    it("should return false for empty text", () => {
      const result = ttsService.speak("", "test-message");
      expect(result).toBe(false);
    });

    it("should return false when speechSynthesis is not supported", () => {
      delete (globalThis.window as any).speechSynthesis;
      const newService = new TTSService();
      const result = newService.speak("Hello", "test-message");
      expect(result).toBe(false);
    });
  });

  describe("stop", () => {
    it("should call speechSynthesis.cancel", () => {
      ttsService.stop();
      expect(mockSpeechSynthesis.cancel).toHaveBeenCalled();
    });

    it("should return true when successful", () => {
      const result = ttsService.stop();
      expect(result).toBe(true);
    });
  });

  describe("pause", () => {
    it("should call speechSynthesis.pause", () => {
      // Mock isPlaying state
      Object.defineProperty(ttsService, "isPlaying", {
        value: true,
        writable: true,
      });

      ttsService.pause();
      expect(mockSpeechSynthesis.pause).toHaveBeenCalled();
    });

    it("should return false when not playing", () => {
      const result = ttsService.pause();
      expect(result).toBe(false);
    });
  });

  describe("resume", () => {
    it("should call speechSynthesis.resume", () => {
      // Mock isPlaying state to false (paused)
      Object.defineProperty(ttsService, "isPlaying", {
        value: false,
        writable: true,
      });

      ttsService.resume();
      expect(mockSpeechSynthesis.resume).toHaveBeenCalled();
    });

    it("should return false when already playing", () => {
      // Mock isPlaying state to true
      Object.defineProperty(ttsService, "isPlaying", {
        value: true,
        writable: true,
      });

      const result = ttsService.resume();
      expect(result).toBe(false);
    });
  });

  describe("togglePlayPause", () => {
    it("should pause when currently playing the same message", () => {
      // Mock current state
      Object.defineProperty(ttsService, "isPlaying", {
        value: true,
        writable: true,
      });
      Object.defineProperty(ttsService, "currentMessageId", {
        value: "test-message",
        writable: true,
      });

      const result = ttsService.togglePlayPause("Hello", "test-message");
      expect(result).toBe(true);
      expect(mockSpeechSynthesis.pause).toHaveBeenCalled();
    });

    it("should resume when paused for the same message", () => {
      // Mock current state
      Object.defineProperty(ttsService, "isPlaying", {
        value: false,
        writable: true,
      });
      Object.defineProperty(ttsService, "currentMessageId", {
        value: "test-message",
        writable: true,
      });

      const result = ttsService.togglePlayPause("Hello", "test-message");
      expect(result).toBe(true);
      expect(mockSpeechSynthesis.resume).toHaveBeenCalled();
    });

    it("should start new speech for different message", () => {
      const result = ttsService.togglePlayPause("Hello", "new-message");
      expect(result).toBe(true);
      expect(MockSpeechSynthesisUtterance).toHaveBeenCalledWith("Hello");
      expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
    });
  });

  describe("getPlayingState", () => {
    it("should return current playing state", () => {
      // Mock current state
      Object.defineProperty(ttsService, "isPlaying", {
        value: true,
        writable: true,
      });
      Object.defineProperty(ttsService, "currentMessageId", {
        value: "test-message",
        writable: true,
      });

      const state = ttsService.getPlayingState();
      expect(state).toEqual({
        isPlaying: true,
        currentMessageId: "test-message",
      });
    });
  });

  describe("getVoices", () => {
    it("should return voices from speechSynthesis", () => {
      const mockVoices = [
        { name: "Voice 1", lang: "en-US" },
        { name: "Voice 2", lang: "en-GB" },
      ];
      mockSpeechSynthesis.getVoices.mockReturnValue(mockVoices as any);

      const voices = ttsService.getVoices();
      expect(voices).toEqual(mockVoices);
    });

    it("should return empty array when speechSynthesis is not supported", () => {
      delete (globalThis.window as any).speechSynthesis;
      const newService = new TTSService();
      const voices = newService.getVoices();
      expect(voices).toEqual([]);
    });
  });
});
