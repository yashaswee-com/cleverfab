import { useEffect } from "react";
import { motion } from "framer-motion";
import { ChatMessage } from "@/types/clever-fab";
import { getRelativeTime, cn } from "@/lib/utils";
import { Mic, File, Image, FileText, ExternalLink } from "lucide-react";
import { audioManager } from "@/lib/audio";
import { CleverFABAvatar } from "./clever-fab-avatar";
import { CleverFABMarkdown } from "./clever-fab-markdown";
import { CleverFABCopyButton } from "./clever-fab-copy-button";
import { CleverFABTTSButton } from "./clever-fab-tts-button";
import { CleverFABErrorMessage } from "./clever-fab-error-message";
import { useCleverFABStore } from "@/store/clever-fab-store";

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

interface CleverFABMessageProperties {
  message: ChatMessage;
}

export function CleverFABMessage({ message }: CleverFABMessageProperties) {
  const { config, getWidget, customComponents, customMessages } =
    useCleverFABStore();
  const isUser = message.role === "user";
  const isError = message.role === "error";
  const isCustom = message.role === "custom";
  const hasWidget = message.widget && !isUser;

  // Play sound effect when message appears
  useEffect(() => {
    const playMessageSound = async () => {
      if (isError) return; // Don't play sound for error messages
      await (isUser
        ? audioManager.playMessageSent()
        : audioManager.playMessageReceived());
    };

    // Small delay to ensure the message is rendered
    const timer = setTimeout(playMessageSound, 100);
    return () => clearTimeout(timer);
  }, [isUser, isError]);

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

  // Render widget if present
  const renderWidget = () => {
    if (!hasWidget) return null;

    const widget = getWidget(message.widget!);
    if (!widget) return null;

    return (
      <motion.div
        className="mt-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        {widget}
      </motion.div>
    );
  };

  // Render custom message if it's a custom type
  const renderCustomMessage = () => {
    if (!isCustom || !message.customType) return null;

    const CustomMessageComponent = customMessages?.[message.customType];
    if (!CustomMessageComponent) return null;

    return (
      <motion.div
        className="mt-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        <CustomMessageComponent
          message={message}
          config={config}
          {...message.widgetProps}
        />
      </motion.div>
    );
  };

  // Render error message
  if (isError) {
    return (
      <CleverFABErrorMessage
        error={message.content}
        errorCode={message.errorCode}
        errorTitle={message.errorTitle}
      />
    );
  }

  // Use custom components if provided
  const CustomUserMessage = customComponents?.userChatMessage;
  const CustomBotMessage = customComponents?.botChatMessage;

  if (isUser && CustomUserMessage) {
    return (
      <CustomUserMessage
        message={message}
        config={config}
        renderAttachments={renderAttachments}
        renderMetadata={renderMetadata}
      />
    );
  }

  if (!isUser && CustomBotMessage) {
    return (
      <CustomBotMessage
        message={message}
        config={config}
        renderAttachments={renderAttachments}
        renderMetadata={renderMetadata}
        renderWidget={renderWidget}
        renderCustomMessage={renderCustomMessage}
      />
    );
  }

  return (
    <motion.div
      className={cn("clever-fab-message", isUser ? "user" : "assistant")}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.3,
        ease: "easeOut",
        type: "spring",
        stiffness: 100,
        damping: 15,
      }}
      whileHover={{ scale: 1.02 }}
      layout
    >
      <motion.div
        className="clever-fab-message-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.2 }}
      >
        <div className="flex items-start gap-3">
          <CleverFABAvatar
            avatar={isUser ? undefined : config.avatar}
            name={isUser ? undefined : config.name}
            role={message.role}
            size="sm"
            className={isUser ? "order-2" : ""}
          />
          <div className="flex items-start gap-2 flex-1">
            {message.isVoice && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                <Mic className="h-3 w-3 mt-0.5 flex-shrink-0" />
              </motion.div>
            )}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  {config.enableMarkdown && !isCustom ? (
                    <CleverFABMarkdown
                      content={message.content}
                      className="text-sm"
                    />
                  ) : (
                    <motion.p
                      className="whitespace-pre-wrap text-sm"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.15, duration: 0.3 }}
                    >
                      {message.content}
                    </motion.p>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 mt-1">
                  <CleverFABTTSButton
                    content={message.content}
                    messageId={message.id}
                    className="flex-shrink-0"
                  />
                  <CleverFABCopyButton
                    content={message.content}
                    className="flex-shrink-0"
                  />
                </div>
              </div>
              {renderAttachments()}
              {renderMetadata()}
              {renderWidget()}
              {renderCustomMessage()}
              <motion.p
                className="clever-fab-message-time"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.2 }}
              >
                {getRelativeTime(message.timestamp)}
              </motion.p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
