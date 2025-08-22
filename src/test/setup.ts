import "@testing-library/jest-dom";
import { vi } from "vitest";

// Create a proper localStorage mock that actually stores data
const createLocalStorageMock = () => {
  const store: Record<string, string> = {};

  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      for (const key of Object.keys(store)) delete store[key];
    }),
    key: vi.fn((index: number) => Object.keys(store)[index] || null),
    get length() {
      return Object.keys(store).length;
    },
  };
};

// Set up localStorage mock
Object.defineProperty(globalThis, "localStorage", {
  value: createLocalStorageMock(),
  writable: true,
});

// Mock navigator.mediaDevices with proper error handling
const mockGetUserMedia = vi.fn();
Object.defineProperty(navigator, "mediaDevices", {
  value: {
    getUserMedia: mockGetUserMedia,
  },
  writable: true,
});

// Mock SpeechRecognition
const mockSpeechRecognition = vi.fn().mockImplementation(() => ({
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
}));

Object.defineProperty(globalThis, "SpeechRecognition", {
  value: mockSpeechRecognition,
  writable: true,
});

Object.defineProperty(globalThis, "webkitSpeechRecognition", {
  value: mockSpeechRecognition,
  writable: true,
});

// Mock window.matchMedia
Object.defineProperty(globalThis, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock URL.createObjectURL and URL.revokeObjectURL
Object.defineProperty(globalThis, "URL", {
  value: {
    createObjectURL: vi.fn().mockReturnValue("blob:mock-url"),
    revokeObjectURL: vi.fn(),
  },
  writable: true,
});

// Mock document.createElement for analytics export
const originalCreateElement = document.createElement;
document.createElement = vi.fn((tagName: string) => {
  if (tagName === "a") {
    return {
      href: "",
      download: "",
      append: vi.fn(),
      click: vi.fn(),
      remove: vi.fn(),
    } as any;
  }
  return originalCreateElement.call(document, tagName);
});

// Mock console methods to reduce noise in tests
globalThis.console = {
  ...console,
  warn: vi.fn(),
  error: vi.fn(),
  log: vi.fn(),
};

// Mock fetch and Response for tests
globalThis.fetch = vi.fn();
globalThis.Response = vi.fn() as any;

// Note: Individual test files should handle their own beforeEach cleanup
