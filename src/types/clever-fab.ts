export interface ChatMessage {
  id: string;
  content: string;
  role: "user" | "assistant" | "error" | "custom";
  timestamp: Date;
  isVoice?: boolean;
  attachments?: Attachment[];
  metadata?: MessageMetadata;
  errorCode?: string;
  errorTitle?: string;
  widget?: string;
  widgetProps?: Record<string, any>;
  delay?: number;
  withAvatar?: boolean;
  customType?: string;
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
  llmProvider:
    | "openai"
    | "anthropic"
    | "groq"
    | "mistral"
    | "ollama"
    | "google";
  apiKey: string;
  apiEndpoint?: string;
  model?: string;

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

  // Widget System Configuration
  widgets?: Widget[];
  customComponents?: CustomComponents;
  customStyles?: CustomStyles;
  customMessages?: CustomMessages;
  state?: Record<string, any>;
  initialMessages?: ChatMessage[];
}

// Widget System Types
export interface Widget {
  widgetName: string;
  widgetFunc: (props: WidgetProps) => React.ReactElement;
  props?: Record<string, any>;
  mapStateToProps?: string[];
}

export interface WidgetProps {
  scrollIntoView: () => void;
  setState: (stateUpdater: (prevState: any) => any) => void;
  actionProvider: any;
  actions: any;
  state: any;
  payload?: any;
  [key: string]: any;
}

export interface CustomComponents {
  header?: (props?: any) => React.ReactElement;
  botAvatar?: (props?: any) => React.ReactElement;
  botChatMessage?: (props?: any) => React.ReactElement;
  userAvatar?: (props?: any) => React.ReactElement;
  userChatMessage?: (props?: any) => React.ReactElement;
}

export interface CustomStyles {
  botMessageBox?: {
    backgroundColor?: string;
    color?: string;
    borderRadius?: string;
    padding?: string;
    margin?: string;
  };
  chatButton?: {
    backgroundColor?: string;
    color?: string;
    borderRadius?: string;
    padding?: string;
  };
  userMessageBox?: {
    backgroundColor?: string;
    color?: string;
    borderRadius?: string;
    padding?: string;
    margin?: string;
  };
  header?: {
    backgroundColor?: string;
    color?: string;
    padding?: string;
  };
}

export interface CustomMessages {
  [key: string]: (props: any) => React.ReactElement;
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
export interface LLMResponse {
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
  llmProvider: "openai",
  apiKey: "",
  model: "gpt-3.5-turbo",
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
