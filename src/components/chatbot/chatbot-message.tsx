"use client";

import { ChatMessage } from "@/types/chatbot";
import { getRelativeTime, cn } from "@/lib/utils";
import { Mic, File, Image, FileText, ExternalLink } from "lucide-react";

interface ChatbotMessageProperties {
  message: ChatMessage;
}

export function ChatbotMessage({ message }: ChatbotMessageProperties) {
  const isUser = message.role === "user";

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

  const renderAttachments = () => {
    if (!message.attachments || message.attachments.length === 0) return null;

    return (
      <div className="space-y-2 mt-2">
        {message.attachments.map(attachment => (
          <div
            key={attachment.id}
            className="flex items-center gap-2 p-2 bg-muted/30 rounded-md"
          >
            {getFileIcon(attachment.type)}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{attachment.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(attachment.size)}
              </p>
            </div>
            <a
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1 hover:bg-muted rounded"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ))}
      </div>
    );
  };

  const renderMetadata = () => {
    if (!message.metadata || !isUser) return null;

    return (
      <div className="text-xs text-muted-foreground mt-1 space-y-1">
        {message.metadata.processingTime && (
          <p>Response time: {message.metadata.processingTime}ms</p>
        )}
        {message.metadata.tokens && (
          <p>Tokens used: {message.metadata.tokens}</p>
        )}
        {message.metadata.model && <p>Model: {message.metadata.model}</p>}
      </div>
    );
  };

  return (
    <div className={cn("chatbot-message", isUser ? "user" : "assistant")}>
      <div className="chatbot-message-content">
        <div className="flex items-start gap-2">
          {message.isVoice && <Mic className="h-3 w-3 mt-0.5 flex-shrink-0" />}
          <div className="flex-1">
            <p className="whitespace-pre-wrap">{message.content}</p>
            {renderAttachments()}
            {renderMetadata()}
            <p className="chatbot-message-time">
              {getRelativeTime(message.timestamp)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
