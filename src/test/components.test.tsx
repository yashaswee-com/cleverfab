/* eslint-disable @next/next/no-img-element -- The test intentionally mocks motion.img. */
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CleverFABScrollButton } from "@/components/clever-fab/scroll-button";
import { CleverFABFileUpload } from "@/components/clever-fab/file-upload";
import { CleverFABTypingIndicator } from "@/components/clever-fab/typing-indicator";
import { CleverFABAnalytics } from "@/components/clever-fab/analytics";
import { useCleverFABStore } from "@/store/clever-fab-store";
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

// Mock the clever-fab store
vi.mock("@/store/clever-fab-store", () => ({
  useCleverFABStore: vi.fn(),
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
    img: (props: any) => <img {...props} />,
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
  Bot: () => <div data-testid="bot">Bot</div>,
  User: () => <div data-testid="user">User</div>,
  BarChart3: () => <div data-testid="bar-chart">Chart</div>,
  MessageSquare: () => <div data-testid="message-square">Messages</div>,
  Mic: () => <div data-testid="mic">Mic</div>,
  Clock: () => <div data-testid="clock">Clock</div>,
  Download: () => <div data-testid="download">Download</div>,
}));

describe("CleverFABScrollButton", () => {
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

    render(<CleverFABScrollButton />);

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

    render(<CleverFABScrollButton />);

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

    render(<CleverFABScrollButton />);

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

    expect(() => render(<CleverFABScrollButton />)).not.toThrow();
  });
});

describe("CleverFABFileUpload", () => {
  const mockOnAttachmentsChange = vi.fn();
  const mockConfig = {
    enableFileUpload: true,
    maxFileSize: 10 * 1024 * 1024,
    allowedFileTypes: ["image/*", "application/pdf", "text/*"],
  };

  beforeEach(() => {
    vi.clearAllMocks();

    (useCleverFABStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: vi.fn(),
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });
  });

  it("should render file upload component when enabled", () => {
    render(
      <CleverFABFileUpload
        onAttachmentsChange={mockOnAttachmentsChange}
        disabled={false}
      />
    );

    expect(screen.getByText("Upload Files")).toBeInTheDocument();
    expect(screen.getByText("Drag and drop files here")).toBeInTheDocument();
  });

  it("should not render when file upload is disabled", () => {
    (useCleverFABStore as any).mockReturnValue({
      config: { ...mockConfig, enableFileUpload: false },
      uploadFile: vi.fn(),
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <CleverFABFileUpload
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

    (useCleverFABStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: mockUploadFile,
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <CleverFABFileUpload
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

    (useCleverFABStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: mockUploadFile,
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <CleverFABFileUpload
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

    (useCleverFABStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: mockUploadFile,
      removeAttachment: vi.fn(),
      pendingAttachments: [],
    });

    render(
      <CleverFABFileUpload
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

    (useCleverFABStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: vi.fn(),
      removeAttachment: vi.fn(),
      pendingAttachments: mockAttachments,
    });

    render(
      <CleverFABFileUpload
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

    (useCleverFABStore as any).mockReturnValue({
      config: mockConfig,
      uploadFile: vi.fn(),
      removeAttachment: mockRemoveAttachment,
      pendingAttachments: mockAttachments,
    });

    render(
      <CleverFABFileUpload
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

describe("CleverFABTypingIndicator", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (useCleverFABStore as any).mockReturnValue({
      config: {
        avatar: "🤖",
        name: "Test Bot",
      },
    });
  });

  it("should render typing indicator", () => {
    render(<CleverFABTypingIndicator />);

    expect(screen.getByAltText("Test Bot")).toBeInTheDocument();
  });

  it("should play typing sound periodically", async () => {
    vi.useFakeTimers();

    render(<CleverFABTypingIndicator />);

    vi.advanceTimersByTime(2000);

    expect(audioManager.playTyping).toHaveBeenCalled();

    vi.useRealTimers();
  });
});

describe("CleverFABAnalytics", () => {
  const mockAnalytics = {
    events: [
      {
        event: "test_event",
        timestamp: new Date(),
        data: { test: "data" },
        sessionId: "test-session",
      },
    ],
    sessionStartTime: new Date(),
    lastActivity: new Date(),
    totalMessages: 1,
    totalTokens: 0,
    averageResponseTime: 0,
    voiceMessages: 0,
    fileUploads: 0,
    sessionId: "test-session",
    startTime: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    (useCleverFABStore as any).mockReturnValue({
      analytics: mockAnalytics,
      config: {
        enableAnalytics: true,
        title: "Test CleverFAB",
        model: "gemini-pro",
      },
      trackEvent: vi.fn(),
    });
  });

  it("should render analytics when enabled and open", () => {
    render(<CleverFABAnalytics isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText("Analytics Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Details")).toBeInTheDocument();
  });

  it("should not render when disabled", () => {
    (useCleverFABStore as any).mockReturnValue({
      analytics: mockAnalytics,
      config: { enableAnalytics: false },
      trackEvent: vi.fn(),
    });

    render(<CleverFABAnalytics isOpen={true} onClose={vi.fn()} />);

    expect(screen.queryByText("Analytics")).not.toBeInTheDocument();
  });

  it("should not render when closed", () => {
    render(<CleverFABAnalytics isOpen={false} onClose={vi.fn()} />);

    expect(screen.queryByText("Analytics")).not.toBeInTheDocument();
  });

  it("should handle tab switching", () => {
    render(<CleverFABAnalytics isOpen={true} onClose={vi.fn()} />);

    const detailsTab = screen.getByText("Details");
    fireEvent.click(detailsTab);

    expect(screen.getByText("Configuration")).toBeInTheDocument();
  });

  it("should handle export functionality", () => {
    const mockTrackEvent = vi.fn();
    (useCleverFABStore as any).mockReturnValue({
      analytics: mockAnalytics,
      config: {
        enableAnalytics: true,
        title: "Test CleverFAB",
        model: "gemini-pro",
      },
      trackEvent: mockTrackEvent,
    });

    render(<CleverFABAnalytics isOpen={true} onClose={vi.fn()} />);

    const exportButton = screen.getByRole("button", {
      name: "Export analytics",
    });
    fireEvent.click(exportButton);

    expect(mockTrackEvent).toHaveBeenCalledWith("analytics_exported");
  });

  it("should handle close functionality", () => {
    const mockOnClose = vi.fn();
    render(<CleverFABAnalytics isOpen={true} onClose={mockOnClose} />);

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});
