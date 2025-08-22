"use client";

import { useState, useRef, useCallback } from "react";
import { Paperclip, X, Upload, File, Image, FileText } from "lucide-react";
import { useChatbotStore } from "@/store/chatbot-store";
import { Attachment } from "@/types/chatbot";
import { cn } from "@/lib/utils";

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(k));
  return (
    Number.parseFloat((bytes / Math.pow(k, index)).toFixed(2)) +
    " " +
    sizes[index]
  );
};

interface ChatbotFileUploadProperties {
  onAttachmentsChange: (attachments: Attachment[]) => void;
  disabled?: boolean;
}

export function ChatbotFileUpload({
  onAttachmentsChange,
  disabled,
}: ChatbotFileUploadProperties) {
  const { config, uploadFile, removeAttachment, pendingAttachments } =
    useChatbotStore();
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputReference = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;

      setUploading(true);
      const newAttachments: Attachment[] = [];

      try {
        // eslint-disable-next-line unicorn/prefer-spread
        for (const file of Array.from(files)) {
          const attachment = await uploadFile(file);
          newAttachments.push(attachment);
        }

        onAttachmentsChange([...pendingAttachments, ...newAttachments]);
      } catch (error: any) {
        console.error("File upload failed:", error);
        // You could show a toast notification here
      } finally {
        setUploading(false);
      }
    },
    [uploadFile, pendingAttachments, onAttachmentsChange]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFileSelect(e.dataTransfer.files);
    },
    [handleFileSelect]
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFileSelect(e.target.files);
      // Reset input value to allow selecting the same file again
      if (fileInputReference.current) {
        fileInputReference.current.value = "";
      }
    },
    [handleFileSelect]
  );

  const handleRemoveAttachment = useCallback(
    (attachmentId: string) => {
      removeAttachment(attachmentId);
      onAttachmentsChange(
        pendingAttachments.filter(att => att.id !== attachmentId)
      );
    },
    [removeAttachment, pendingAttachments, onAttachmentsChange]
  );

  const getFileIcon = (type: string) => {
    switch (type) {
      case "image": {
        return <Image className="h-4 w-4" />;
      }
      case "document": {
        return <FileText className="h-4 w-4" />;
      }
      case "audio": {
        return <File className="h-4 w-4" />;
      }
      case "video": {
        return <File className="h-4 w-4" />;
      }
      default: {
        return <File className="h-4 w-4" />;
      }
    }
  };

  if (!config.enableFileUpload) {
    return null;
  }

  return (
    <div className="space-y-2">
      {/* File Upload Area */}
      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-4 text-center transition-colors",
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputReference}
          type="file"
          multiple
          accept={config.allowedFileTypes?.join(",")}
          onChange={handleFileInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled || uploading}
        />

        <div className="flex flex-col items-center gap-2">
          {uploading ? (
            <>
              <Upload className="h-6 w-6 animate-pulse text-primary" />
              <p className="text-sm text-muted-foreground">Uploading...</p>
            </>
          ) : (
            <>
              <Paperclip className="h-6 w-6 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">
                  Drop files here or click to upload
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Max size: {config.maxFileSize}MB
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Attachments List */}
      {pendingAttachments.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Attachments ({pendingAttachments.length})
          </p>
          <div className="space-y-1">
            {pendingAttachments.map(attachment => (
              <div
                key={attachment.id}
                className="flex items-center gap-2 p-2 bg-muted/50 rounded-md"
              >
                {getFileIcon(attachment.type)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {attachment.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(attachment.size)}
                  </p>
                </div>
                <button
                  onClick={() => handleRemoveAttachment(attachment.id)}
                  className="p-1 hover:bg-muted rounded"
                  disabled={disabled}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
