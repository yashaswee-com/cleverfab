import React, { useState } from "react";
import { motion } from "framer-motion";
import { Database, FileText, Settings, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCleverFABStore } from "@/store/clever-fab-store";

interface CleverFABRAGToggleProperties {
  className?: string;
}

export function CleverFABRAGToggle({
  className,
}: CleverFABRAGToggleProperties) {
  const { config, ragState, toggleRAG } = useCleverFABStore();
  const [showConfig, setShowConfig] = useState(false);

  // Don't render if RAG is not configured
  if (!config.enableRAG || !config.ragConfig) {
    return null;
  }

  const handleToggle = () => {
    toggleRAG();
  };

  const handleConfigToggle = () => {
    setShowConfig(!showConfig);
  };

  return (
    <div className={cn("clever-fab-rag-toggle", className)}>
      {/* RAG Toggle Button */}
      <motion.button
        onClick={handleToggle}
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
          "border border-border/50 hover:border-border",
          "bg-background/80 backdrop-blur-sm hover:bg-background/90",
          "shadow-sm hover:shadow-md",
          ragState.isEnabled
            ? "text-green-600 border-green-200 bg-green-50/50 hover:bg-green-50/80"
            : "text-muted-foreground hover:text-foreground"
        )}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        title={
          ragState.isEnabled
            ? "RAG Enabled - Click to disable"
            : "RAG Disabled - Click to enable"
        }
      >
        <Database
          className={cn(
            "h-4 w-4 transition-colors",
            ragState.isEnabled ? "text-green-600" : "text-muted-foreground"
          )}
        />
        <span className="hidden sm:inline">
          {ragState.isEnabled ? "RAG On" : "RAG Off"}
        </span>

        {/* Status indicator */}
        <div
          className={cn(
            "h-2 w-2 rounded-full transition-colors",
            ragState.isEnabled ? "bg-green-500" : "bg-gray-300"
          )}
        />
      </motion.button>

      {/* RAG Status Info */}
      {ragState.isEnabled && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-xs text-muted-foreground"
        >
          <FileText className="h-3 w-3" />
          <span>{ragState.documentsCount} docs</span>
          {ragState.isProcessing && (
            <motion.div
              className="h-2 w-2 rounded-full bg-blue-500"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
            />
          )}
        </motion.div>
      )}

      {/* Configuration Panel */}
      {showConfig && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="absolute top-full right-0 mt-2 w-80 p-4 bg-background border border-border rounded-lg shadow-lg z-50"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">RAG Configuration</h3>
            <button
              onClick={handleConfigToggle}
              className="p-1 hover:bg-muted rounded"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {/* Vector Store Info */}
            <div>
              <label className="font-medium text-muted-foreground">
                Vector Store
              </label>
              <div className="mt-1 p-2 bg-muted/50 rounded text-xs">
                {config.ragConfig?.vectorStore.type.toUpperCase()}
                {config.ragConfig?.vectorStore.type === "chroma" && (
                  <div className="mt-1 text-muted-foreground">
                    Collection:{" "}
                    {
                      config.ragConfig?.vectorStore.config.chroma
                        ?.collectionName
                    }
                  </div>
                )}
              </div>
            </div>

            {/* Embeddings Info */}
            <div>
              <label className="font-medium text-muted-foreground">
                Embeddings
              </label>
              <div className="mt-1 p-2 bg-muted/50 rounded text-xs">
                {config.ragConfig?.embeddings.provider.toUpperCase()}
                {config.ragConfig?.embeddings.model && (
                  <div className="mt-1 text-muted-foreground">
                    Model: {config.ragConfig?.embeddings.model}
                  </div>
                )}
              </div>
            </div>

            {/* Document Processing Info */}
            <div>
              <label className="font-medium text-muted-foreground">
                Document Processing
              </label>
              <div className="mt-1 p-2 bg-muted/50 rounded text-xs">
                <div>
                  Chunk Size: {config.ragConfig?.documentProcessing.chunkSize}
                </div>
                <div>
                  Overlap: {config.ragConfig?.documentProcessing.chunkOverlap}
                </div>
                <div>
                  Splitter: {config.ragConfig?.documentProcessing.splitter}
                </div>
              </div>
            </div>

            {/* Retrieval Info */}
            <div>
              <label className="font-medium text-muted-foreground">
                Retrieval
              </label>
              <div className="mt-1 p-2 bg-muted/50 rounded text-xs">
                <div>Documents: {config.ragConfig?.retrieval.k}</div>
                <div>Search: {config.ragConfig?.retrieval.searchType}</div>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="font-medium text-muted-foreground">
                Status
              </label>
              <div className="mt-1 p-2 bg-muted/50 rounded text-xs">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "h-2 w-2 rounded-full",
                      ragState.vectorStoreReady ? "bg-green-500" : "bg-red-500"
                    )}
                  />
                  {ragState.vectorStoreReady ? "Ready" : "Not Ready"}
                </div>
                {ragState.documentsCount > 0 && (
                  <div className="mt-1">
                    Documents: {ragState.documentsCount}
                  </div>
                )}
                {ragState.lastProcessedDocument && (
                  <div className="mt-1 text-muted-foreground">
                    Last: {ragState.lastProcessedDocument}
                  </div>
                )}
              </div>
            </div>

            {/* Error Display */}
            {ragState.error && (
              <div>
                <label className="font-medium text-red-600">Error</label>
                <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                  {ragState.error}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Config Button */}
      <motion.button
        onClick={handleConfigToggle}
        className={cn(
          "p-2 rounded-lg transition-all duration-200",
          "border border-border/50 hover:border-border",
          "bg-background/80 backdrop-blur-sm hover:bg-background/90",
          "shadow-sm hover:shadow-md",
          showConfig
            ? "text-primary"
            : "text-muted-foreground hover:text-foreground"
        )}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        title="RAG Configuration"
      >
        <Settings className="h-4 w-4" />
      </motion.button>
    </div>
  );
}
