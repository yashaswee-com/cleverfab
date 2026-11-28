import { useState } from "react";
import {
  BarChart3,
  MessageSquare,
  Mic,
  FileText,
  Clock,
  Download,
} from "lucide-react";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { cn } from "@/lib/utils";

const formatTime = (date: Date) => {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

interface CleverFABAnalyticsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CleverFABAnalytics({
  isOpen,
  onClose,
}: CleverFABAnalyticsProps) {
  const { analytics, config, trackEvent } = useCleverFABStore();
  const [activeTab, setActiveTab] = useState<"overview" | "details">(
    "overview"
  );

  if (!isOpen || !config.enableAnalytics) {
    return null;
  }

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const exportAnalytics = () => {
    const data = {
      analytics,
      exportTime: new Date().toISOString(),
      config: {
        title: config.title,
        model: config.model,
      },
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clever-fab-analytics-${new Date().toISOString().split("T")[0]}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    trackEvent("analytics_exported");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Analytics Dashboard</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportAnalytics}
              aria-label="Export analytics"
              className="p-2 hover:bg-muted rounded-md"
              title="Export analytics"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              aria-label="Close analytics"
              className="p-2 hover:bg-muted rounded-md"
              title="Close"
            >
              ×
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab("overview")}
            className={cn(
              "flex-1 p-3 text-sm font-medium transition-colors",
              activeTab === "overview"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("details")}
            className={cn(
              "flex-1 p-3 text-sm font-medium transition-colors",
              activeTab === "details"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Details
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {activeTab === "overview" ? (
            <div className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <MessageSquare className="h-6 w-6 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">
                    {analytics.totalMessages}
                  </p>
                  <p className="text-xs text-muted-foreground">Messages</p>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <Mic className="h-6 w-6 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">
                    {analytics.voiceMessages}
                  </p>
                  <p className="text-xs text-muted-foreground">Voice</p>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <FileText className="h-6 w-6 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{analytics.fileUploads}</p>
                  <p className="text-xs text-muted-foreground">Files</p>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <Clock className="h-6 w-6 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">
                    {Math.round(analytics.averageResponseTime)}ms
                  </p>
                  <p className="text-xs text-muted-foreground">Avg Response</p>
                </div>
              </div>

              {/* Session Info */}
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-semibold mb-3">Session Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Session Start</p>
                    <p className="font-medium">
                      {formatTime(analytics.sessionStartTime)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Last Activity</p>
                    <p className="font-medium">
                      {formatTime(analytics.lastActivity)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Session Duration</p>
                    <p className="font-medium">
                      {formatDuration(
                        analytics.lastActivity.getTime() -
                          analytics.sessionStartTime.getTime()
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Total Tokens</p>
                    <p className="font-medium">
                      {analytics.totalTokens.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-semibold mb-3">Configuration</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Model</p>
                    <p className="font-medium">
                      {config.model || "gpt-3.5-turbo"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Temperature</p>
                    <p className="font-medium">{config.temperature || 0.7}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Max Tokens</p>
                    <p className="font-medium">{config.maxTokens || 1000}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Voice Input</p>
                    <p className="font-medium">
                      {config.enableVoiceInput ? "Enabled" : "Disabled"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">File Upload</p>
                    <p className="font-medium">
                      {config.enableFileUpload ? "Enabled" : "Disabled"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">History</p>
                    <p className="font-medium">
                      {config.enableConversationHistory
                        ? "Enabled"
                        : "Disabled"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-semibold mb-3">Usage Statistics</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Messages per session</span>
                    <span className="font-medium">
                      {analytics.totalMessages}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Voice messages</span>
                    <span className="font-medium">
                      {analytics.voiceMessages}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>File uploads</span>
                    <span className="font-medium">{analytics.fileUploads}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average response time</span>
                    <span className="font-medium">
                      {Math.round(analytics.averageResponseTime)}ms
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total tokens used</span>
                    <span className="font-medium">
                      {analytics.totalTokens.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
