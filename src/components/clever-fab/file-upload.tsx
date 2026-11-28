import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Paperclip, X, Upload, File, Image, FileText } from "lucide-react";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { Attachment } from "@/types/clever-fab";
import { cn } from "@/lib/utils";
import { audioManager } from "@/lib/audio";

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

interface CleverFABFileUploadProps {
  onAttachmentsChange: (attachments: Attachment[]) => void;
  disabled?: boolean;
}

export function CleverFABFileUpload({
  onAttachmentsChange,
  disabled,
}: CleverFABFileUploadProps) {
  const { config, uploadFile, removeAttachment, pendingAttachments } =
    useCleverFABStore();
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
        await audioManager.playMessageSent();
      } catch (error: any) {
        console.error("File upload failed:", error);
        await audioManager.playError();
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
    async (attachmentId: string) => {
      removeAttachment(attachmentId);
      onAttachmentsChange(
        pendingAttachments.filter(att => att.id !== attachmentId)
      );
      await audioManager.playError();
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
    <motion.div
      className="space-y-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* File Upload Area */}
      <motion.div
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
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        animate={isDragOver ? { scale: 1.05 } : {}}
      >
        <input
          aria-label="Upload files"
          ref={fileInputReference}
          type="file"
          multiple
          accept={config.allowedFileTypes?.join(",")}
          onChange={handleFileInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled || uploading}
        />

        <div className="flex flex-col items-center gap-2">
          <AnimatePresence mode="wait">
            {uploading ? (
              <motion.div
                key="uploading"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Upload className="h-6 w-6 text-primary" />
                </motion.div>
                <p className="text-sm text-muted-foreground">Uploading...</p>
              </motion.div>
            ) : (
              <motion.div
                key="upload-ready"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                <Paperclip className="h-6 w-6 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Upload Files</p>
                  <p className="text-sm text-muted-foreground">
                    Drag and drop files here
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Max size:{" "}
                    {formatFileSize(
                      (config.maxFileSize ?? 10) > 1024
                        ? config.maxFileSize!
                        : (config.maxFileSize ?? 10) * 1024 * 1024
                    )}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Attachments List */}
      <AnimatePresence>
        {pendingAttachments.length > 0 && (
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-xs font-medium text-muted-foreground">
              Attachments ({pendingAttachments.length})
            </p>
            <div className="space-y-1">
              {pendingAttachments.map((attachment, index) => (
                <motion.div
                  key={attachment.id}
                  className="flex items-center gap-2 p-2 bg-muted/50 rounded-md"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1, duration: 0.2 }}
                  whileHover={{ scale: 1.02 }}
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
                  <motion.button
                    aria-label={`Remove ${attachment.name}`}
                    onClick={() => handleRemoveAttachment(attachment.id)}
                    className="p-1 hover:bg-muted rounded"
                    disabled={disabled}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="h-3 w-3" />
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
