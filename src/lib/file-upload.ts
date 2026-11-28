import {
  Attachment,
  UploadResponse,
  CleverFABConfig,
} from "@/types/clever-fab";

export class FileUploadService {
  private config: CleverFABConfig;

  constructor(config: CleverFABConfig) {
    this.config = config;
  }

  validateFile(file: File): { isValid: boolean; error?: string } {
    if (file.size === 0) {
      return { isValid: false, error: "File is empty" };
    }

    const maxSize = this.getMaxFileSizeBytes();
    if (file.size > maxSize) {
      return {
        isValid: false,
        error: `File size exceeds maximum allowed size of ${this.formatFileSize(maxSize)}`,
      };
    }

    // Check file type
    const allowedTypes = this.config.allowedFileTypes || [];
    const fileExtension = `.${file.name.split(".").pop()?.toLowerCase()}`;

    const isAllowed = allowedTypes.some(type => {
      if (type.endsWith("/*")) {
        return file.type.startsWith(type.slice(0, -1));
      }
      return type.startsWith(".")
        ? type.toLowerCase() === fileExtension
        : type === file.type;
    });

    if (allowedTypes.length > 0 && !isAllowed) {
      return {
        isValid: false,
        error: `File type ${fileExtension} is not allowed. Allowed types: ${allowedTypes.join(", ")}`,
      };
    }

    // Check if image upload is enabled for images
    if (this.isImageFile(file) && this.config.enableImageUpload === false) {
      return {
        isValid: false,
        error: "Image upload is not enabled",
      };
    }

    // Check if document upload is enabled for documents
    if (
      this.isDocumentFile(file) &&
      this.config.enableDocumentUpload === false
    ) {
      return {
        isValid: false,
        error: "Document upload is not enabled",
      };
    }

    return { isValid: true };
  }

  private isImageFile(file: File): boolean {
    return file.type.startsWith("image/");
  }

  private isDocumentFile(file: File): boolean {
    return (
      file.type.startsWith("application/") ||
      file.type.startsWith("text/") ||
      file.name.endsWith(".pdf") ||
      file.name.endsWith(".doc") ||
      file.name.endsWith(".docx")
    );
  }

  private isAudioFile(file: File): boolean {
    return file.type.startsWith("audio/");
  }

  private isVideoFile(file: File): boolean {
    return file.type.startsWith("video/");
  }

  private getMaxFileSizeBytes(): number {
    const configured = this.config.maxFileSize || 10;
    return configured > 1024 ? configured : configured * 1024 * 1024;
  }

  async uploadFile(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<Attachment> {
    const validation = this.validateFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    try {
      // For demo purposes, we'll simulate file upload
      // In a real implementation, you would upload to your server or cloud storage
      const attachment = await this.simulateFileUpload(file, onProgress);

      // If RAG is enabled and this is a document file, process it for RAG
      if (this.config.enableRAG && this.isDocumentFile(file)) {
        try {
          // Import the store dynamically to avoid circular dependencies
          const { useCleverFABStore } = await import(
            "@/store/clever-fab-store"
          );
          const store = useCleverFABStore.getState();

          if (store.ragService && store.ragService.isReady()) {
            await store.processDocument(file);
          }
        } catch (ragError) {
          console.warn("Failed to process document for RAG:", ragError);
          // Don't throw here, just log the warning
        }
      }

      return attachment;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to upload file: ${message}`);
    }
  }

  private async simulateFileUpload(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<Attachment> {
    return new Promise(resolve => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);

          // Simulate successful upload
          const attachment: Attachment = {
            id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
            name: file.name,
            type: this.getFileType(file),
            url:
              (typeof URL.createObjectURL === "function" &&
                URL.createObjectURL(file)) ||
              `blob:${file.name}`,
            size: file.size,
            mimeType: file.type,
          };

          resolve(attachment);
        }

        onProgress?.(progress);
      }, 100);
    });
  }

  private getFileType(file: File): "image" | "document" | "audio" | "video" {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type.startsWith("audio/")) return "audio";
    return "document";
  }

  async uploadToServer(
    file: File,
    endpoint: string,
    onProgress?: (progress: number) => void
  ): Promise<UploadResponse> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append("file", file);

      xhr.upload.addEventListener("progress", event => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100;
          onProgress?.(progress);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          try {
            const response: UploadResponse = JSON.parse(xhr.responseText);
            resolve(response);
          } catch {
            reject(new Error("Invalid response format"));
          }
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });

      xhr.addEventListener("error", () => {
        reject(new Error("Upload failed"));
      });

      xhr.open("POST", endpoint);
      xhr.send(formData);
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const index = Math.floor(Math.log(bytes) / Math.log(k));

    return (
      Number.parseFloat((bytes / Math.pow(k, index)).toFixed(2)) +
      " " +
      sizes[index]
    );
  }

  getFileIcon(fileType: string): string {
    switch (fileType) {
      case "image": {
        return "🖼️";
      }
      case "document": {
        return "📄";
      }
      case "audio": {
        return "🎵";
      }
      case "video": {
        return "🎥";
      }
      default: {
        return "📎";
      }
    }
  }

  async compressImage(file: File, maxWidth: number = 800): Promise<File> {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) {
        resolve(file);
        return;
      }

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      const img = new Image();

      img.addEventListener("load", () => {
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;

        context?.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          blob => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              reject(new Error("Failed to compress image"));
            }
          },
          file.type,
          0.8
        );
      });

      img.addEventListener("error", () =>
        reject(new Error("Failed to load image"))
      );
      img.src = URL.createObjectURL(file);
    });
  }
}
