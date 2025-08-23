import {
  AnalyticsData,
  AnalyticsEvent,
  STORAGE_KEYS,
} from "@/types/clever-fab";

export class AnalyticsService {
  private sessionId: string;
  private events: AnalyticsEvent[] = [];
  private startTime: Date;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.startTime = new Date();
    this.loadEvents();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  }

  getSessionId(): string {
    return this.sessionId;
  }

  private loadEvents(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ANALYTICS);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.events =
          parsed.events?.map((event: any) => ({
            ...event,
            timestamp: new Date(event.timestamp),
          })) || [];
      }
    } catch (error) {
      console.error("Failed to load analytics:", error);
      this.events = [];
    }
  }

  private saveEvents(): void {
    try {
      const data = {
        sessionId: this.sessionId,
        events: this.events,
        lastUpdated: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(data));
    } catch (error) {
      console.error("Failed to save analytics:", error);
    }
  }

  trackEvent(event: string, data?: any): void {
    const analyticsEvent: AnalyticsEvent = {
      event,
      timestamp: new Date(),
      data,
      sessionId: this.sessionId,
    };

    this.events.push(analyticsEvent);
    this.saveEvents();

    // Send to external analytics if configured
    this.sendToExternalAnalytics(analyticsEvent);
  }

  private async sendToExternalAnalytics(event: AnalyticsEvent): Promise<void> {
    // This would be implemented to send data to external analytics services
    // For now, we just log it
    if (process.env.NODE_ENV === "development") {
      console.log("Analytics Event:", event);
    }
  }

  getAnalytics(): AnalyticsData & {
    events: AnalyticsEvent[];
    sessionId: string;
  } {
    const now = new Date();
    const messageEvents = this.events.filter(e => e.event === "message_sent");
    const voiceEvents = this.events.filter(e => e.event === "voice_message");
    const fileEvents = this.events.filter(e => e.event === "file_upload");

    const responseTimeEvents = this.events
      .filter(e => e.event === "ai_response")
      .map(e => e.data?.processingTime || 0);

    const totalTokens = this.events
      .filter(e => e.event === "ai_response")
      .reduce((sum, e) => sum + (e.data?.tokens || 0), 0);

    return {
      totalMessages: messageEvents.length,
      totalTokens,
      averageResponseTime:
        responseTimeEvents.length > 0
          ? responseTimeEvents.reduce((sum, time) => sum + time, 0) /
            responseTimeEvents.length
          : 0,
      voiceMessages: voiceEvents.length,
      fileUploads: fileEvents.length,
      sessionStartTime: this.startTime,
      lastActivity: now,
      events: this.events,
      sessionId: this.sessionId,
    };
  }

  trackMessageSent(isVoice: boolean = false, attachments?: any[]): void {
    this.trackEvent("message_sent", {
      isVoice,
      hasAttachments: attachments && attachments.length > 0,
      attachmentCount: attachments?.length || 0,
    });
  }

  trackMessage(role: string, content: string, tokens?: number): void {
    this.trackEvent(role === "user" ? "message_sent" : "message_received", {
      role,
      content,
      tokens,
    });
  }

  trackVoiceInput(action: string, error?: string): void {
    this.trackEvent(`voice_input_${action}`, {
      action,
      error,
    });
  }

  trackAIResponse(processingTime: number, tokens: number, model: string): void {
    this.trackEvent("ai_response", {
      processingTime,
      tokens,
      model,
    });
  }

  trackFileUpload(fileType: string, fileSize: number): void {
    this.trackEvent("file_upload", {
      fileType,
      fileSize,
    });
  }

  trackError(error: string, context?: string): void {
    this.trackEvent("error", {
      error,
      context,
    });
  }

  trackSessionStart(): void {
    this.trackEvent("session_start", {
      userAgent: navigator.userAgent,
      screenSize: `${window.screen.width}x${window.screen.height}`,
    });
  }

  trackSessionEnd(): void {
    this.trackEvent("session_end", {
      duration: Date.now() - this.startTime.getTime(),
    });
  }

  clearAnalytics(): void {
    this.events = [];
    localStorage.removeItem(STORAGE_KEYS.ANALYTICS);
  }

  exportAnalytics(): string {
    return JSON.stringify(
      {
        sessionId: this.sessionId,
        analytics: this.getAnalytics(),
        events: this.events,
        exportTime: new Date().toISOString(),
      },
      null,
      2
    );
  }
}
