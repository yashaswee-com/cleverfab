export interface ChatMessage {
  id: string;
  content: string;
  role: "user" | "assistant" | "error";
  timestamp: Date;
  isVoice?: boolean;
  attachments?: Attachment[];
  metadata?: MessageMetadata;
  errorCode?: string;
  errorTitle?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: "image" | "document" | "audio" | "video";
  url: string;
  size: number;
  mimeType: string;
}

export interface MessageMetadata {
  tokens?: number;
  processingTime?: number;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface CleverFABConfig {
  // API Configuration
  geminiApiKey: string;
  apiEndpoint?: string;

  // UI Configuration
  position: {
    desktop: {
      bottom: string;
      right: string;
    };
    mobile: {
      bottom: string;
      right: string;
    };
  };

  // Chatbot Settings
  title?: string;
  subtitle?: string;
  placeholder?: string;
  welcomeMessage?: string;
  name?: string;
  avatar?: string;

  // Features
  enableVoiceInput?: boolean;
  enableConversationHistory?: boolean;
  maxHistoryLength?: number;
  enableFileUpload?: boolean;
  enableRichFormatting?: boolean;
  enableMarkdown?: boolean;
  enableAnalytics?: boolean;

  // AI Configuration
  customPrompt?: string;
  systemMessage?: string;
  temperature?: number;
  maxTokens?: number;
  model?: string;

  // File Upload Settings
  maxFileSize?: number; // in MB
  allowedFileTypes?: string[];
  enableImageUpload?: boolean;
  enableDocumentUpload?: boolean;

  // Styling
  theme?: "light" | "dark" | "auto";
  primaryColor?: string;
  accentColor?: string;
  borderRadius?: string;
  fontSize?: string;

  // Analytics
  enableUsageTracking?: boolean;
  analyticsEndpoint?: string;
}

export type AIState = "idle" | "thinking" | "error" | "retry" | "success";

export interface MicrophoneState {
  isListening: boolean;
  isPaused: boolean;
  isPermissionGranted: boolean;
  isSupported: boolean;
}

export interface CleverFABState {
  messages: ChatMessage[];
  aiState: AIState;
  microphoneState: MicrophoneState;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  uploadProgress: UploadProgress[];
  analytics: AnalyticsData;
}

export interface UploadProgress {
  id: string;
  fileName: string;
  progress: number;
  status: "uploading" | "processing" | "completed" | "error";
  error?: string;
}

export interface AnalyticsData {
  totalMessages: number;
  totalTokens: number;
  averageResponseTime: number;
  voiceMessages: number;
  fileUploads: number;
  sessionStartTime: Date;
  lastActivity: Date;
}

export interface CleverFABActions {
  // Message actions
  sendMessage: (
    content: string,
    isVoice?: boolean,
    attachments?: Attachment[]
  ) => Promise<void>;
  sendMessageStreaming: (
    content: string,
    isVoice?: boolean,
    attachments?: Attachment[]
  ) => Promise<void>;
  clearConversation: () => void;

  // UI actions
  toggleChat: () => void;
  openChat: () => void;
  closeChat: () => void;

  // Voice actions
  startListening: () => Promise<void>;
  stopListening: () => void;
  pauseListening: () => void;
  resumeListening: () => void;

  // File upload actions
  uploadFile: (
    file: File,
    onProgress?: (progress: number) => void
  ) => Promise<Attachment>;
  removeAttachment: (attachmentId: string) => void;

  // Error handling
  retryLastMessage: () => Promise<void>;
  clearError: () => void;

  // Configuration
  initialize: (config?: Partial<CleverFABConfig>) => void;
  updateConfig: (config: Partial<CleverFABConfig>) => void;

  // Analytics
  trackEvent: (event: string, data?: any) => void;
  getAnalytics: () => AnalyticsData;
}

export interface CleverFABStore extends CleverFABState, CleverFABActions {}

// API Response types
export interface GeminiResponse {
  text: string;
  usage?: {
    promptTokens: number;
    responseTokens: number;
    totalTokens: number;
  };
  metadata?: MessageMetadata;
}

export interface APIError {
  message: string;
  code?: string;
  status?: number;
}

// File upload types
export interface UploadResponse {
  id: string;
  url: string;
  name: string;
  size: number;
  mimeType: string;
}

// Analytics types
export interface AnalyticsEvent {
  event: string;
  timestamp: Date;
  data?: any;
  sessionId: string;
}

// Local Storage keys
export const STORAGE_KEYS = {
  CHAT_HISTORY: "clever-fab-history",
  CONFIG: "clever-fab-config",
  ANALYTICS: "clever-fab-analytics",
} as const;

// Default configuration
export const DEFAULT_CONFIG: CleverFABConfig = {
  geminiApiKey: "",
  position: {
    desktop: {
      bottom: "2rem",
      right: "2rem",
    },
    mobile: {
      bottom: "1rem",
      right: "1rem",
    },
  },
  title: "Chat with me",
  subtitle: "Ask me anything about my work",
  placeholder: "Type your message...",
  welcomeMessage:
    "Hello! I'm here to help. What would you like to know about my work?",
  name: "AI Assistant",
  avatar: "",
  enableVoiceInput: true,
  enableConversationHistory: true,
  maxHistoryLength: 50,
  enableFileUpload: true,
  enableRichFormatting: true,
  enableMarkdown: true,
  enableAnalytics: false,
  customPrompt: "",
  systemMessage:
    "You are a helpful AI assistant for a portfolio website. Be friendly, professional, and concise in your responses.",
  temperature: 0.7,
  maxTokens: 1000,
  model: "gemini-2.0-flash",
  maxFileSize: 10, // 10MB
  allowedFileTypes: [
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".pdf",
    ".doc",
    ".docx",
    ".txt",
  ],
  enableImageUpload: true,
  enableDocumentUpload: true,
  theme: "auto",
  primaryColor: "#3b82f6",
  accentColor: "#1d4ed8",
  borderRadius: "0.5rem",
  fontSize: "14px",
  enableUsageTracking: false,
  analyticsEndpoint: "",
};
