import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ChatbotScrollButton } from "@/components/chatbot/chatbot-scroll-button";
import { ChatbotFileUpload } from "@/components/chatbot/chatbot-file-upload";
import { ChatbotTypingIndicator } from "@/components/chatbot/chatbot-typing-indicator";
import { ChatbotAnalytics } from "@/components/chatbot/chatbot-analytics";
import { useChatbotStore } from "@/store/chatbot-store";
import { audioManager } from "@/lib/audio";

// Mock the audio manager
vi.mock("@/lib/audio", () => ({
  audioManager: {
    playScroll: vi.fn(),
    playMessageSent: vi.fn(),
    playError: vi.fn(),
    playTyping: vi.fn(),
  },
}));

// Mock the chatbot store
vi.mock("@/store/chatbot-store", () => ({
  useChatbotStore: vi.fn(),
}));

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    button: ({ children, onClick, ...props }: any) => (
      <button onClick={onClick} {...props}>
        {children}
      </button>
    ),
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <div>{children}</div>,
}));

// Mock lucide-react icons
vi.mock("lucide-react", () => ({
  ChevronDown: () => <div data-testid="chevron-down">↓</div>,
  Paperclip: () => <div data-testid="paperclip">📎</div>,
  X: () => <div data-testid="x">✕</div>,
  Upload: () => <div data-testid="upload">📤</div>,
  File: () => <div data-testid="file">📄</div>,
  Image: () => <div data-testid="image">🖼️</div>,
  FileText: () => <div data-testid="file-text">📝</div>,
  ExternalLink: () => <div data-testid="external-link">🔗</div>,
}));

describe("ChatbotScrollButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock document.querySelector
    const mockContainer = {
      scrollTo: vi.fn(),
      scrollTop: 0,
      scrollHeight: 1000,
      clientHeight: 500,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    vi.spyOn(document, "querySelector").mockReturnValue(mockContainer as any);

    // Mock window.addEventListener
    vi.spyOn(globalThis, "addEventListener").mockImplementation(() => {});
    vi.spyOn(globalThis, "removeEventListener").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should render scroll button when scrolled up", () => {
    const mockContainer = {
      scrollTo: vi.fn(),
      scrollTop: 0,
      scrollHeight: 1000,
      clientHeight: 500,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    vi.spyOn(document, "querySelector").mockReturnValue(mockContainer as any);

    render(<ChatbotScrollButton />);

    expect(screen.getByLabelText("Scroll to bottom")).toBeInTheDocument();
  });

  it("should not render scroll button when at bottom", () => {
    const mockContainer = {
      scrollTo: vi.fn(),
      scrollTop: 500,
      scrollHeight: 1000,
      clientHeight: 500,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    vi.spyOn(document, "querySelector").mockReturnValue(mockContainer as any);

    render(<ChatbotScrollButton />);

    expect(screen.queryByLabelText("Scroll to bottom")).not.toBeInTheDocument();
  });

  it("should scroll to bottom and play sound when clicked", async () => {
    const mockContainer = {
      scrollTo: vi.fn(),
      scrollTop: 0,
      scrollHeight: 1000,
      clientHeight: 500,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    vi.spyOn(document, "querySelector").mockReturnValue(mockContainer as any);

    render(<ChatbotScrollButton />);

    const button = screen.getByLabelText("Scroll to bottom");
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockContainer.scrollTo).toHaveBeenCalledWith({
        top: 1000,
        behavior: "smooth",
      });
      expect(audioManager.playScroll).toHaveBeenCalled();
    });
  });

  it("should handle missing container gracefully", () => {
    vi.spyOn(document, "querySelector").mockReturnValue(null);

    expect(() => render(<ChatbotScrollButton />)).not.toThrow();
  });
});

describe("ChatbotFileUpload", () => {
  const mockOnAttachmentsChange = vi.fn();
  const mockConfig = {
    enableFileUpload: true,
    maxFileSize: 10 * 1024 * 1024,
    allowedFileTypes: ["image/*", "application/pdf", "text/*"],
  };

  beforeEach(() => {
    vi.clearAllMocks();

    (useChatbotStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: vi.fn(),
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });
  });

  it("should render file upload component when enabled", () => {
    render(
      <ChatbotFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    expect(screen.getByText("Upload Files")).toBeInTheDocument();
    expect(screen.getByText("Drag and drop files here")).toBeInTheDocument();
  });

  it("should not render when file upload is disabled", () => {
    (useChatbotStore as any).mockReturnValue({
      config: { ...mockConfig, enableFileUpload: false },
      uploadFile: vi.fn(),
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <ChatbotFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    expect(screen.queryByText("Upload Files")).not.toBeInTheDocument();
  });

  it("should handle file selection", async () => {
    const mockUploadFile = vi.fn().mockResolvedValue({
      id: "1",
      name: "test.txt",
      type: "document",
      url: "blob:test",
      size: 100,
      mimeType: "text/plain",
    });

    (useChatbotStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: mockUploadFile,
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <ChatbotFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    const fileInput = screen.getByLabelText("Upload files");
    const file = new File(["test content"], "test.txt", { type: "text/plain" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockUploadFile).toHaveBeenCalledWith(file);
      expect(mockOnAttachmentsChange).toHaveBeenCalled();
      expect(audioManager.playMessageSent).toHaveBeenCalled();
    });
  });

  it("should handle drag and drop", async () => {
    const mockUploadFile = vi.fn().mockResolvedValue({
      id: "1",
      name: "test.txt",
      type: "document",
      url: "blob:test",
      size: 100,
      mimeType: "text/plain",
    });

    (useChatbotStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: mockUploadFile,
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <ChatbotFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    const dropZone = screen.getByText("Drag and drop files here");
    const file = new File(["test content"], "test.txt", { type: "text/plain" });

    fireEvent.dragOver(dropZone);
    fireEvent.drop(dropZone, { dataTransfer: { files: [file] } });

    await waitFor(() => {
      expect(mockUploadFile).toHaveBeenCalledWith(file);
    });
  });

  it("should handle upload errors", async () => {
    const mockUploadFile = vi
      .fn()
      .mockRejectedValue(new Error("Upload failed"));

    (useChatbotStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: mockUploadFile,
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <ChatbotFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    const fileInput = screen.getByLabelText("Upload files");
    const file = new File(["test content"], "test.txt", { type: "text/plain" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(audioManager.playError).toHaveBeenCalled();
    });
  });

  it("should display pending attachments", () => {
    const mockAttachments = [
      {
        id: "1",
        name: "test.txt",
        type: "document" as const,
        url: "blob:test",
        size: 100,
        mimeType: "text/plain",
      },
    ];

    (useChatbotStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: vi.fn(),
      removeAttachment: vi.fn(),
      pendingAttachments: mockAttachments,
    });

    render(
      <ChatbotFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    expect(screen.getByText("test.txt")).toBeInTheDocument();
  });

  it("should handle attachment removal", () => {
    const mockRemoveAttachment = vi.fn();
    const mockAttachments = [
      {
        id: "1",
        name: "test.txt",
        type: "document" as const,
        url: "blob:test",
        size: 100,
        mimeType: "text/plain",
      },
    ];

    (useChatbotStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: vi.fn(),
      removeAttachment: mockRemoveAttachment,
      pendingAttachments: mockAttachments,
    });

    render(
      <ChatbotFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    const removeButton = screen.getByRole("button", { name: /remove/i });
    fireEvent.click(removeButton);

    expect(mockRemoveAttachment).toHaveBeenCalledWith("1");
    expect(audioManager.playError).toHaveBeenCalled();
  });
});

describe("ChatbotTypingIndicator", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (useChatbotStore as any).mockReturnValue({
      config: {
        avatar: "🤖",
        name: "Test Bot",
      },
    });
  });

  it("should render typing indicator", () => {
    render(<ChatbotTypingIndicator />);

    expect(screen.getByText("🤖")).toBeInTheDocument();
  });

  it("should play typing sound periodically", async () => {
    vi.useFakeTimers();

    render(<ChatbotTypingIndicator />);

    vi.advanceTimersByTime(2000);

    expect(audioManager.playTyping).toHaveBeenCalled();

    vi.useRealTimers();
  });
});

describe("ChatbotAnalytics", () => {
  const mockAnalytics = {
    events: [
      {
        event: "test_event",
        timestamp: new Date(),
        data: { test: "data" },
        sessionId: "test-session",
      },
    ],
    sessionId: "test-session",
    startTime: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    (useChatbotStore as any).mockReturnValue({
      analytics: mockAnalytics,
      config: {
        enableAnalytics: true,
        title: "Test Chatbot",
        model: "gemini-pro",
      },
      trackEvent: vi.fn(),
    });
  });

  it("should render analytics when enabled and open", () => {
    render(<ChatbotAnalytics isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText("Analytics")).toBeInTheDocument();
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Details")).toBeInTheDocument();
  });

  it("should not render when disabled", () => {
    (useChatbotStore as any).mockReturnValue({
      analytics: mockAnalytics,
      config: { ...mockAnalytics.config, enableAnalytics: false },
      trackEvent: vi.fn(),
    });

    render(<ChatbotAnalytics isOpen={true} onClose={vi.fn()} />);

    expect(screen.queryByText("Analytics")).not.toBeInTheDocument();
  });

  it("should not render when closed", () => {
    render(<ChatbotAnalytics isOpen={false} onClose={vi.fn()} />);

    expect(screen.queryByText("Analytics")).not.toBeInTheDocument();
  });

  it("should handle tab switching", () => {
    render(<ChatbotAnalytics isOpen={true} onClose={vi.fn()} />);

    const detailsTab = screen.getByText("Details");
    fireEvent.click(detailsTab);

    expect(screen.getByText("Event Details")).toBeInTheDocument();
  });

  it("should handle export functionality", () => {
    const mockTrackEvent = vi.fn();
    (useChatbotStore as any).mockReturnValue({
      analytics: mockAnalytics,
      config: {
        enableAnalytics: true,
        title: "Test Chatbot",
        model: "gemini-pro",
      },
      trackEvent: mockTrackEvent,
    });

    render(<ChatbotAnalytics isOpen={true} onClose={vi.fn()} />);

    const exportButton = screen.getByText("Export");
    fireEvent.click(exportButton);

    expect(mockTrackEvent).toHaveBeenCalledWith("analytics_exported");
  });

  it("should handle close functionality", () => {
    const mockOnClose = vi.fn();
    render(<ChatbotAnalytics isOpen={true} onClose={mockOnClose} />);

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});
