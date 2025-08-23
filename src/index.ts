// Main CleverFAB Component
export { CleverFAB } from "./components/clever-fab/clever-fab";

// Provider Component
export { CleverFABProvider } from "./components/clever-fab/clever-fab-provider";

// Individual Components (for advanced usage)
export { CleverFABButton } from "./components/clever-fab/clever-fab-button";
export { CleverFABWindow } from "./components/clever-fab/clever-fab-window";
export { CleverFABMessages } from "./components/clever-fab/clever-fab-messages";
export { CleverFABMessage } from "./components/clever-fab/clever-fab-message";
export { CleverFABInput } from "./components/clever-fab/clever-fab-input";
export { CleverFABHeader } from "./components/clever-fab/clever-fab-header";
export { CleverFABAvatar } from "./components/clever-fab/clever-fab-avatar";
export { CleverFABTypingIndicator } from "./components/clever-fab/clever-fab-typing-indicator";
export { CleverFABScrollButton } from "./components/clever-fab/clever-fab-scroll-button";
export { CleverFABCopyButton } from "./components/clever-fab/clever-fab-copy-button";
export { CleverFABTTSButton } from "./components/clever-fab/clever-fab-tts-button";
export { CleverFABFileUpload } from "./components/clever-fab/clever-fab-file-upload";
export { CleverFABAudioVisualizer } from "./components/clever-fab/clever-fab-audio-visualizer";
export { CleverFABWelcome } from "./components/clever-fab/clever-fab-welcome";
export { CleverFABMarkdown } from "./components/clever-fab/clever-fab-markdown";
export { CleverFABAnalytics } from "./components/clever-fab/clever-fab-analytics";
export { CleverFABErrorMessage } from "./components/clever-fab/clever-fab-error-message";

// Store and Hooks
export { useCleverFABStore } from "./store/clever-fab-store";

// Types
export type {
  ChatMessage,
  Attachment,
  MessageMetadata,
  CleverFABConfig,
  AIState,
  MicrophoneState,
  CleverFABState,
  UploadProgress,
  AnalyticsData,
  CleverFABActions,
  CleverFABStore,
  GeminiResponse,
  APIError,
  UploadResponse,
  AnalyticsEvent,
} from "./types/clever-fab";

// Constants
export { DEFAULT_CONFIG, STORAGE_KEYS } from "./types/clever-fab";

// Services
export { GeminiService } from "./lib/gemini";
export type { StreamingCallback } from "./lib/gemini";
export { MicrophoneService } from "./lib/microphone";
export { AnalyticsService } from "./lib/analytics";
export { FileUploadService } from "./lib/file-upload";
export { TTSService, ttsService } from "./lib/tts";
export { StorageManager } from "./utils/storage";

// Utilities
export * from "./lib/utils";

// Legacy exports for backward compatibility
export { CleverFAB as Chatbot } from "./components/clever-fab/clever-fab";
export { CleverFABProvider as ChatbotProvider } from "./components/clever-fab/clever-fab-provider";
export { useCleverFABStore as useChatbotStore } from "./store/clever-fab-store";
