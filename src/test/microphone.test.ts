import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MicrophoneService } from "@/lib/microphone";

// Mock navigator.mediaDevices
const mockGetUserMedia = vi.fn();
const mockStream = {
  getTracks: vi.fn().mockReturnValue([{ stop: vi.fn() }]),
};

// Ensure navigator.mediaDevices is properly mocked
Object.defineProperty(navigator, "mediaDevices", {
  value: {
    getUserMedia: mockGetUserMedia,
  },
  writable: true,
});

// Mock SpeechRecognition with addEventListener method
const mockSpeechRecognition = vi.fn(function () {
  return {
    continuous: false,
    interimResults: false,
    lang: "",
    onstart: vi.fn(),
    onerror: vi.fn(),
    onend: vi.fn(),
    onresult: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    state: "inactive",
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
});

Object.defineProperty(globalThis, "SpeechRecognition", {
  value: mockSpeechRecognition,
  writable: true,
});

Object.defineProperty(globalThis, "webkitSpeechRecognition", {
  value: mockSpeechRecognition,
  writable: true,
});

describe("MicrophoneService", () => {
  let microphoneService: MicrophoneService;

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset localStorage
    localStorage.clear();
    microphoneService = new MicrophoneService();
  });

  afterEach(() => {
    if (microphoneService) {
      microphoneService.cleanup();
    }
  });

  describe("constructor", () => {
    it("should create instance and check support", () => {
      expect(microphoneService).toBeInstanceOf(MicrophoneService);
    });

    it("should initialize speech recognition when supported", () => {
      expect(mockSpeechRecognition).toHaveBeenCalled();
    });
  });

  describe("checkSupport", () => {
    it("should return true when all APIs are available", () => {
      // This is a private method, but we can test it indirectly
      const state = microphoneService.getCurrentState();
      expect(state.isSupported).toBe(true);
    });

    it("should return false when mediaDevices is not available", () => {
      const originalMediaDevices = navigator.mediaDevices;
      Object.defineProperty(navigator, "mediaDevices", {
        value: undefined,
        writable: true,
      });

      const newService = new MicrophoneService();
      const state = newService.getCurrentState();
      expect(state.isSupported).toBe(false);

      // Restore
      Object.defineProperty(navigator, "mediaDevices", {
        value: originalMediaDevices,
        writable: true,
      });
    });

    it("should return false when SpeechRecognition is not available", () => {
      const originalSpeechRecognition = (globalThis as any).SpeechRecognition;
      const originalWebkitSpeechRecognition = (globalThis as any)
        .webkitSpeechRecognition;

      // Temporarily set to undefined to make the 'in' check fail
      (globalThis as any).SpeechRecognition = undefined;
      (globalThis as any).webkitSpeechRecognition = undefined;

      const newService = new MicrophoneService();
      const state = newService.getCurrentState();
      expect(state.isSupported).toBe(false);

      // Restore
      (globalThis as any).SpeechRecognition = originalSpeechRecognition;
      (globalThis as any).webkitSpeechRecognition =
        originalWebkitSpeechRecognition;
    });
  });

  describe("requestPermission", () => {
    it("should return true when permission is granted", async () => {
      mockGetUserMedia.mockResolvedValue(mockStream);

      const hasPermission = await microphoneService.requestPermission();
      expect(hasPermission).toBe(true);
      expect(mockGetUserMedia).toHaveBeenCalledWith({ audio: true });
    });

    it("should return false when permission is denied", async () => {
      const permissionError = new Error("Permission denied");
      (permissionError as any).name = "NotAllowedError";
      mockGetUserMedia.mockRejectedValue(permissionError);

      const hasPermission = await microphoneService.requestPermission();
      expect(hasPermission).toBe(false);
    });

    it("should handle other errors gracefully", async () => {
      const error = new Error("Microphone not found");
      (error as any).name = "NotFoundError";
      mockGetUserMedia.mockRejectedValue(error);

      const hasPermission = await microphoneService.requestPermission();
      expect(hasPermission).toBe(false);
    });
  });

  describe("startListening", () => {
    it("should start listening when supported and permission granted", async () => {
      mockGetUserMedia.mockResolvedValue(mockStream);
      const mockRecognition = mockSpeechRecognition.mock.results[0]?.value;

      const onTranscript = vi.fn();
      const onError = vi.fn();

      const state = await microphoneService.startListening(
        onTranscript,
        onError
      );

      expect(state.isListening).toBe(true);
      expect(state.isPermissionGranted).toBe(true);
      if (mockRecognition) {
        expect(mockRecognition.start).toHaveBeenCalled();
      }
    });

    it("should call onError when not supported", async () => {
      const originalSpeechRecognition = (globalThis as any).SpeechRecognition;
      const originalWebkitSpeechRecognition = (globalThis as any)
        .webkitSpeechRecognition;

      // Temporarily set to undefined to make the 'in' check fail
      (globalThis as any).SpeechRecognition = undefined;
      (globalThis as any).webkitSpeechRecognition = undefined;

      const newService = new MicrophoneService();
      const onTranscript = vi.fn();
      const onError = vi.fn();

      const state = await newService.startListening(onTranscript, onError);

      expect(state.isListening).toBe(false);
      expect(onError).toHaveBeenCalledWith(
        "Speech recognition is not supported in this browser"
      );

      // Restore
      (globalThis as any).SpeechRecognition = originalSpeechRecognition;
      (globalThis as any).webkitSpeechRecognition =
        originalWebkitSpeechRecognition;
    });

    it("should call onError when permission denied", async () => {
      const permissionError = new Error("Permission denied");
      (permissionError as any).name = "NotAllowedError";
      mockGetUserMedia.mockRejectedValue(permissionError);

      const onTranscript = vi.fn();
      const onError = vi.fn();

      const state = await microphoneService.startListening(
        onTranscript,
        onError
      );

      expect(state.isListening).toBe(false);
      expect(onError).toHaveBeenCalledWith(
        "Microphone permission is required for voice input"
      );
    });

    it("should handle microphone errors", async () => {
      // Ensure the service has a recognition object
      const serviceWithRecognition = new MicrophoneService();

      // First call to requestPermission should succeed
      mockGetUserMedia.mockResolvedValueOnce(mockStream);
      // Second call in startListening should fail
      const error = new Error("Microphone not found");
      (error as any).name = "NotFoundError";
      mockGetUserMedia.mockRejectedValueOnce(error);

      const onTranscript = vi.fn();
      const onError = vi.fn();

      const state = await serviceWithRecognition.startListening(
        onTranscript,
        onError
      );

      expect(state.isListening).toBe(false);
      expect(onError).toHaveBeenCalledWith(
        "No microphone found. Please connect a microphone and try again."
      );
    });

    it("should handle network errors", async () => {
      // Ensure the service has a recognition object
      const serviceWithRecognition = new MicrophoneService();

      // First call to requestPermission should succeed
      mockGetUserMedia.mockResolvedValueOnce(mockStream);
      // Second call in startListening should fail
      const error = new Error("Network error");
      (error as any).name = "NetworkError";
      mockGetUserMedia.mockRejectedValueOnce(error);

      const onTranscript = vi.fn();
      const onError = vi.fn();

      const state = await serviceWithRecognition.startListening(
        onTranscript,
        onError
      );

      expect(state.isListening).toBe(false);
      expect(onError).toHaveBeenCalledWith(
        "Network error occurred. Please check your internet connection."
      );
    });
  });

  describe("stopListening", () => {
    it("should stop listening and clean up", async () => {
      mockGetUserMedia.mockResolvedValue(mockStream);
      const mockRecognition = mockSpeechRecognition.mock.results[0]?.value;

      // Start listening first
      await microphoneService.startListening(vi.fn(), vi.fn());

      const state = microphoneService.stopListening();

      expect(state.isListening).toBe(false);
      expect(state.isPaused).toBe(false);
      if (mockRecognition) {
        expect(mockRecognition.stop).toHaveBeenCalled();
      }
    });
  });

  describe("pauseListening", () => {
    it("should pause listening", async () => {
      mockGetUserMedia.mockResolvedValue(mockStream);
      const mockRecognition = mockSpeechRecognition.mock.results[0]?.value;

      // Start listening first
      await microphoneService.startListening(vi.fn(), vi.fn());

      const state = microphoneService.pauseListening();

      expect(state.isListening).toBe(false);
      expect(state.isPaused).toBe(true);
      if (mockRecognition) {
        expect(mockRecognition.stop).toHaveBeenCalled();
      }
    });
  });

  describe("resumeListening", () => {
    it("should resume listening", async () => {
      // Mock both calls to getUserMedia (for requestPermission and startListening)
      mockGetUserMedia.mockResolvedValue(mockStream);
      mockGetUserMedia.mockResolvedValue(mockStream);

      const mockRecognition = mockSpeechRecognition.mock.results[0]?.value;

      const onTranscript = vi.fn();
      const onError = vi.fn();

      const state = await microphoneService.resumeListening(
        onTranscript,
        onError
      );

      expect(state.isListening).toBe(true);
      if (mockRecognition) {
        expect(mockRecognition.start).toHaveBeenCalled();
      }
    });
  });

  describe("getCurrentState", () => {
    it("should return current microphone state", () => {
      const state = microphoneService.getCurrentState();

      expect(state).toEqual({
        isListening: false,
        isPaused: false,
        isPermissionGranted: false,
        isSupported: true,
      });
    });
  });

  describe("cleanup", () => {
    it("should clean up resources", () => {
      expect(() => microphoneService.cleanup()).not.toThrow();
    });
  });

  describe("handleMicrophoneError", () => {
    it("should handle NotAllowedError", async () => {
      // Ensure the service has a recognition object
      const serviceWithRecognition = new MicrophoneService();

      // First call to requestPermission should succeed
      mockGetUserMedia.mockResolvedValueOnce(mockStream);
      // Second call in startListening should fail
      const error = new Error("Permission denied");
      (error as any).name = "NotAllowedError";
      mockGetUserMedia.mockRejectedValueOnce(error);

      const onTranscript = vi.fn();
      const onError = vi.fn();

      await serviceWithRecognition.startListening(onTranscript, onError);

      expect(onError).toHaveBeenCalledWith(
        "Microphone access was denied. Please allow microphone access and try again."
      );
    });

    it("should handle NotFoundError", async () => {
      // Ensure the service has a recognition object
      const serviceWithRecognition = new MicrophoneService();

      // First call to requestPermission should succeed
      mockGetUserMedia.mockResolvedValueOnce(mockStream);
      // Second call in startListening should fail
      const error = new Error("Microphone not found");
      (error as any).name = "NotFoundError";
      mockGetUserMedia.mockRejectedValueOnce(error);

      const onTranscript = vi.fn();
      const onError = vi.fn();

      await serviceWithRecognition.startListening(onTranscript, onError);

      expect(onError).toHaveBeenCalledWith(
        "No microphone found. Please connect a microphone and try again."
      );
    });

    it("should handle NotReadableError", async () => {
      // Ensure the service has a recognition object
      const serviceWithRecognition = new MicrophoneService();

      // First call to requestPermission should succeed
      mockGetUserMedia.mockResolvedValueOnce(mockStream);
      // Second call in startListening should fail
      const error = new Error("Microphone in use");
      (error as any).name = "NotReadableError";
      mockGetUserMedia.mockRejectedValueOnce(error);

      const onTranscript = vi.fn();
      const onError = vi.fn();

      await serviceWithRecognition.startListening(onTranscript, onError);

      expect(onError).toHaveBeenCalledWith(
        "Microphone is already in use by another application."
      );
    });

    it("should handle NetworkError", async () => {
      // Ensure the service has a recognition object
      const serviceWithRecognition = new MicrophoneService();

      // First call to requestPermission should succeed
      mockGetUserMedia.mockResolvedValueOnce(mockStream);
      // Second call in startListening should fail
      const error = new Error("Network error");
      (error as any).name = "NetworkError";
      mockGetUserMedia.mockRejectedValueOnce(error);

      const onTranscript = vi.fn();
      const onError = vi.fn();

      await serviceWithRecognition.startListening(onTranscript, onError);

      expect(onError).toHaveBeenCalledWith(
        "Network error occurred. Please check your internet connection."
      );
    });
  });
});
