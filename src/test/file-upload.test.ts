import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { FileUploadService } from "@/lib/file-upload";
import { CleverFABConfig } from "@/types/clever-fab";

describe("FileUploadService", () => {
  let fileUploadService: FileUploadService;
  let mockConfig: CleverFABConfig;

  beforeEach(() => {
    vi.clearAllMocks();

    mockConfig = {
      title: "Test CleverFAB",
      name: "Test Bot",
      avatar: "🤖",
      model: "gemini-pro",
      llmProvider: "openai" as const,
      apiKey: "test-api-key",
      position: {
        desktop: { bottom: "2rem", right: "2rem" },
        mobile: { bottom: "2rem", right: "2rem" },
      },
      maxTokens: 1000,
      temperature: 0.7,
      enableVoiceInput: true,
      enableFileUpload: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedFileTypes: ["image/*", "application/pdf", "text/*"],
      enableAnalytics: true,
      enableMarkdown: true,
    };

    fileUploadService = new FileUploadService(mockConfig);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("constructor", () => {
    it("should initialize with config", () => {
      expect(fileUploadService).toBeInstanceOf(FileUploadService);
    });
  });

  describe("validateFile", () => {
    it("should validate valid image file", () => {
      const file = new File(["test"], "test.jpg", { type: "image/jpeg" });
      const result = fileUploadService.validateFile(file);

      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("should validate valid PDF file", () => {
      const file = new File(["test"], "document.pdf", {
        type: "application/pdf",
      });
      const result = fileUploadService.validateFile(file);

      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("should validate valid text file", () => {
      const file = new File(["test"], "readme.txt", { type: "text/plain" });
      const result = fileUploadService.validateFile(file);

      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("should reject file that exceeds max size", () => {
      const largeFile = new File(["x".repeat(11 * 1024 * 1024)], "large.txt", {
        type: "text/plain",
      });
      const result = fileUploadService.validateFile(largeFile);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("File size exceeds maximum allowed size");
    });

    it("should reject unsupported file type", () => {
      const unsupportedFile = new File(["test"], "video.mp4", {
        type: "video/mp4",
      });
      const result = fileUploadService.validateFile(unsupportedFile);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("File type .mp4 is not allowed");
    });

    it("should reject empty file", () => {
      const emptyFile = new File([], "empty.txt", { type: "text/plain" });
      const result = fileUploadService.validateFile(emptyFile);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("File is empty");
    });

    it("should handle file with no extension", () => {
      const noExtFile = new File(["test"], "file", { type: "text/plain" });
      const result = fileUploadService.validateFile(noExtFile);

      expect(result.isValid).toBe(true);
    });
  });

  describe("uploadFile", () => {
    it("should upload valid file successfully", async () => {
      const file = new File(["test content"], "test.txt", {
        type: "text/plain",
      });
      const onProgress = vi.fn();

      const result = await fileUploadService.uploadFile(file, onProgress);

      expect(result).toMatchObject({
        id: expect.any(String),
        name: "test.txt",
        type: "document",
        size: 12,
        mimeType: "text/plain",
        url: expect.stringContaining("blob:"),
      });

      expect(onProgress).toHaveBeenCalledWith(100);
    });

    it("should reject invalid file", async () => {
      const invalidFile = new File(
        ["x".repeat(11 * 1024 * 1024)],
        "large.txt",
        { type: "text/plain" }
      );

      await expect(fileUploadService.uploadFile(invalidFile)).rejects.toThrow(
        "File size exceeds maximum allowed size"
      );
    });

    it("should handle upload simulation errors", async () => {
      const file = new File(["test"], "test.txt", { type: "text/plain" });

      // Mock simulateFileUpload to throw an error
      vi.spyOn(
        fileUploadService as any,
        "simulateFileUpload"
      ).mockRejectedValue(new Error("Upload failed"));

      await expect(fileUploadService.uploadFile(file)).rejects.toThrow(
        "Failed to upload file: Upload failed"
      );
    });

    it("should call progress callback during upload", async () => {
      const file = new File(["test content"], "test.txt", {
        type: "text/plain",
      });
      const onProgress = vi.fn();

      await fileUploadService.uploadFile(file, onProgress);

      expect(onProgress).toHaveBeenCalledWith(100);
    });
  });

  describe("simulateFileUpload", () => {
    it("should simulate upload with progress", async () => {
      const file = new File(["test"], "test.txt", { type: "text/plain" });
      const onProgress = vi.fn();

      const result = await (fileUploadService as any).simulateFileUpload(
        file,
        onProgress
      );

      expect(result).toMatchObject({
        id: expect.any(String),
        name: "test.txt",
        type: "document",
        size: 4,
        mimeType: "text/plain",
        url: expect.stringContaining("blob:"),
      });
    });

    it("should handle different file types correctly", async () => {
      const imageFile = new File(["image"], "test.jpg", { type: "image/jpeg" });
      const pdfFile = new File(["pdf"], "test.pdf", {
        type: "application/pdf",
      });
      const audioFile = new File(["audio"], "test.mp3", { type: "audio/mpeg" });

      const imageResult = await (fileUploadService as any).simulateFileUpload(
        imageFile
      );
      const pdfResult = await (fileUploadService as any).simulateFileUpload(
        pdfFile
      );
      const audioResult = await (fileUploadService as any).simulateFileUpload(
        audioFile
      );

      expect(imageResult.type).toBe("image");
      expect(pdfResult.type).toBe("document");
      expect(audioResult.type).toBe("audio");
    });

    it("should generate unique IDs for each upload", async () => {
      const file1 = new File(["test1"], "test1.txt", { type: "text/plain" });
      const file2 = new File(["test2"], "test2.txt", { type: "text/plain" });

      const result1 = await (fileUploadService as any).simulateFileUpload(
        file1
      );
      const result2 = await (fileUploadService as any).simulateFileUpload(
        file2
      );

      expect(result1.id).not.toBe(result2.id);
    });
  });

  describe("file type detection", () => {
    it("should detect image files correctly", () => {
      const imageFiles = [
        new File(["test"], "test.jpg", { type: "image/jpeg" }),
        new File(["test"], "test.png", { type: "image/png" }),
        new File(["test"], "test.gif", { type: "image/gif" }),
        new File(["test"], "test.webp", { type: "image/webp" }),
      ];

      for (const file of imageFiles) {
        const result = (fileUploadService as any).isImageFile(file);
        expect(result).toBe(true);
      }
    });

    it("should detect document files correctly", () => {
      const documentFiles = [
        new File(["test"], "test.pdf", { type: "application/pdf" }),
        new File(["test"], "test.doc", { type: "application/msword" }),
        new File(["test"], "test.docx", {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }),
        new File(["test"], "test.txt", { type: "text/plain" }),
      ];

      for (const file of documentFiles) {
        const result = (fileUploadService as any).isDocumentFile(file);
        expect(result).toBe(true);
      }
    });

    it("should detect audio files correctly", () => {
      const audioFiles = [
        new File(["test"], "test.mp3", { type: "audio/mpeg" }),
        new File(["test"], "test.wav", { type: "audio/wav" }),
        new File(["test"], "test.ogg", { type: "audio/ogg" }),
      ];

      for (const file of audioFiles) {
        const result = (fileUploadService as any).isAudioFile(file);
        expect(result).toBe(true);
      }
    });

    it("should detect video files correctly", () => {
      const videoFiles = [
        new File(["test"], "test.mp4", { type: "video/mp4" }),
        new File(["test"], "test.webm", { type: "video/webm" }),
        new File(["test"], "test.avi", { type: "video/x-msvideo" }),
      ];

      for (const file of videoFiles) {
        const result = (fileUploadService as any).isVideoFile(file);
        expect(result).toBe(true);
      }
    });
  });

  describe("edge cases", () => {
    it("should handle files with no MIME type", () => {
      const file = new File(["test"], "test.txt");
      const result = fileUploadService.validateFile(file);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("File type .txt is not allowed");
    });

    it("should handle files with invalid MIME type", () => {
      const file = new File(["test"], "test.txt", { type: "invalid/type" });
      const result = fileUploadService.validateFile(file);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("File type .txt is not allowed");
    });

    it("should handle zero byte files", () => {
      const file = new File([""], "empty.txt", { type: "text/plain" });
      const result = fileUploadService.validateFile(file);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("File is empty");
    });

    it("should handle files with special characters in name", async () => {
      const file = new File(["test"], "test-file (1).txt", {
        type: "text/plain",
      });
      const result = await fileUploadService.uploadFile(file);

      expect(result.name).toBe("test-file (1).txt");
    });
  });
});
