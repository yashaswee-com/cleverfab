import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { AudioManager } from "@/lib/audio";

// Mock AudioContext and related Web Audio API
const mockAudioContext = {
  createBuffer: vi.fn(),
  createBufferSource: vi.fn(),
  createGain: vi.fn(),
  sampleRate: 44_100,
  currentTime: 0,
  state: "running",
  resume: vi.fn(),
  destination: {},
};

const mockBuffer = {
  length: 44_100,
  getChannelData: vi.fn().mockReturnValue(new Float32Array(44_100)),
};

const mockSource = {
  buffer: null,
  connect: vi.fn(),
  start: vi.fn(),
};

const mockGainNode = {
  connect: vi.fn(),
  gain: {
    setValueAtTime: vi.fn(),
  },
};

describe("AudioManager", () => {
  let audioManager: AudioManager;
  let originalAudioContext: any;
  let originalWebkitAudioContext: any;

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    // Mock AudioContext
    originalAudioContext = globalThis.AudioContext;
    originalWebkitAudioContext = (globalThis as any).webkitAudioContext;

    globalThis.AudioContext = vi.fn().mockImplementation(function () {
      return mockAudioContext;
    });
    (globalThis as any).webkitAudioContext = vi
      .fn()
      .mockImplementation(function () {
        return mockAudioContext;
      });

    // Setup mock returns
    mockAudioContext.createBuffer.mockReturnValue(mockBuffer);
    mockAudioContext.createBufferSource.mockReturnValue(mockSource);
    mockAudioContext.createGain.mockReturnValue(mockGainNode);

    audioManager = new AudioManager();
  });

  afterEach(() => {
    // Restore original AudioContext
    globalThis.AudioContext = originalAudioContext;
    (globalThis as any).webkitAudioContext = originalWebkitAudioContext;
    vi.restoreAllMocks();
  });

  describe("constructor", () => {
    it("should initialize AudioContext when window is available", () => {
      expect(globalThis.AudioContext).toHaveBeenCalled();
    });

    it("should load mute state from localStorage", () => {
      localStorage.setItem("clever-fab-mute-state", "true");
      const newAudioManager = new AudioManager();
      expect(newAudioManager.getMuted()).toBe(true);
    });

    it("should handle localStorage errors gracefully", () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      // Mock localStorage to throw an error
      const getItemSpy = vi
        .spyOn(localStorage, "getItem")
        .mockImplementation(() => {
          throw new Error("Storage error");
        });

      expect(() => new AudioManager()).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to load mute state from localStorage:",
        expect.any(Error)
      );

      getItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe("generateBeep", () => {
    it("should generate audio buffer with correct parameters", () => {
      const frequency = 440;
      const duration = 0.1;

      // Access private method through any
      const result = (audioManager as any).generateBeep(frequency, duration);

      expect(mockAudioContext.createBuffer).toHaveBeenCalledWith(
        1,
        mockAudioContext.sampleRate * duration,
        mockAudioContext.sampleRate
      );
      expect(result).toBe(mockBuffer);
    });

    it("should return null when AudioContext is not available", () => {
      const audioManagerWithoutContext = new AudioManager();
      (audioManagerWithoutContext as any).audioContext = null;

      const result = (audioManagerWithoutContext as any).generateBeep(440, 0.1);
      expect(result).toBeNull();
    });
  });

  describe("playSound", () => {
    it("should play sound with correct parameters", async () => {
      await audioManager.playSound(440, 0.1, 0.5);

      expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
      expect(mockAudioContext.createGain).toHaveBeenCalled();
      expect(mockSource.connect).toHaveBeenCalledWith(mockGainNode);
      expect(mockGainNode.connect).toHaveBeenCalledWith(
        mockAudioContext.destination
      );
      expect(mockGainNode.gain.setValueAtTime).toHaveBeenCalledWith(
        0.5,
        mockAudioContext.currentTime
      );
      expect(mockSource.start).toHaveBeenCalled();
    });

    it("should not play sound when muted", async () => {
      audioManager.setMuted(true);

      await audioManager.playSound(440, 0.1, 0.5);

      expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled();
    });

    it("should not play sound when AudioContext is null", async () => {
      (audioManager as any).audioContext = null;

      await audioManager.playSound(440, 0.1, 0.5);

      expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled();
    });

    it("should resume suspended AudioContext", async () => {
      mockAudioContext.state = "suspended";

      await audioManager.playSound(440, 0.1, 0.5);

      expect(mockAudioContext.resume).toHaveBeenCalled();
    });

    it("should handle audio playback errors gracefully", async () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      mockSource.start.mockImplementation(() => {
        throw new Error("Audio playback error");
      });

      await audioManager.playSound(440, 0.1, 0.5);

      expect(consoleSpy).toHaveBeenCalledWith(
        "Audio playback failed:",
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });
  });

  describe("mute functionality", () => {
    it("should toggle mute state", () => {
      expect(audioManager.getMuted()).toBe(false);

      const result = audioManager.toggleMute();
      expect(result).toBe(true);
      expect(audioManager.getMuted()).toBe(true);

      const result2 = audioManager.toggleMute();
      expect(result2).toBe(false);
      expect(audioManager.getMuted()).toBe(false);
    });

    it("should set mute state", () => {
      audioManager.setMuted(true);
      expect(audioManager.getMuted()).toBe(true);

      audioManager.setMuted(false);
      expect(audioManager.getMuted()).toBe(false);
    });

    it("should save mute state to localStorage", () => {
      audioManager.setMuted(true);
      expect(localStorage.getItem("clever-fab-mute-state")).toBe("true");

      audioManager.setMuted(false);
      expect(localStorage.getItem("clever-fab-mute-state")).toBe("false");
    });

    it("should handle localStorage save errors gracefully", () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const setItemSpy = vi
        .spyOn(localStorage, "setItem")
        .mockImplementation(() => {
          throw new Error("Storage error");
        });

      expect(() => audioManager.setMuted(true)).not.toThrow();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to save mute state to localStorage:",
        expect.any(Error)
      );

      setItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe("predefined sound effects", () => {
    it("should play message sent sound", async () => {
      const playSoundSpy = vi.spyOn(audioManager, "playSound" as any);

      await audioManager.playMessageSent();

      expect(playSoundSpy).toHaveBeenCalledWith(800, 0.1, 0.2);
    });

    it("should play message received sound", async () => {
      const playSoundSpy = vi.spyOn(audioManager, "playSound" as any);

      await audioManager.playMessageReceived();

      expect(playSoundSpy).toHaveBeenCalledWith(600, 0.15, 0.2);
    });

    it("should play error sound", async () => {
      const playSoundSpy = vi.spyOn(audioManager, "playSound" as any);

      await audioManager.playError();

      expect(playSoundSpy).toHaveBeenCalledWith(400, 0.2, 0.3);
    });

    it("should play recording start sound", async () => {
      const playSoundSpy = vi.spyOn(audioManager, "playSound" as any);

      await audioManager.playRecordingStart();

      expect(playSoundSpy).toHaveBeenCalledWith(1000, 0.1, 0.2);
    });

    it("should play recording stop sound", async () => {
      const playSoundSpy = vi.spyOn(audioManager, "playSound" as any);

      await audioManager.playRecordingStop();

      expect(playSoundSpy).toHaveBeenCalledWith(800, 0.1, 0.2);
    });

    it("should play typing sound", async () => {
      const playSoundSpy = vi.spyOn(audioManager, "playSound" as any);

      await audioManager.playTyping();

      expect(playSoundSpy).toHaveBeenCalledWith(1200, 0.05, 0.1);
    });

    it("should play scroll sound", async () => {
      const playSoundSpy = vi.spyOn(audioManager, "playSound" as any);

      await audioManager.playScroll();

      expect(playSoundSpy).toHaveBeenCalledWith(500, 0.08, 0.15);
    });
  });

  describe("edge cases", () => {
    it("should handle missing window object", () => {
      const originalWindow = globalThis.window;
      (globalThis as any).window = undefined;

      expect(() => new AudioManager()).not.toThrow();

      (globalThis as any).window = originalWindow;
    });

    it("should use webkitAudioContext as fallback", () => {
      const originalAudioContext = globalThis.AudioContext;
      (globalThis as any).AudioContext = undefined;

      new AudioManager();

      expect((globalThis as any).webkitAudioContext).toHaveBeenCalled();

      (globalThis as any).AudioContext = originalAudioContext;
    });
  });
});
