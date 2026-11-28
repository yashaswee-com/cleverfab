// Text-to-Speech service using browser's built-in speech synthesis

// Type declarations for SpeechSynthesis APIs
interface SpeechSynthesis {
  speak(utterance: SpeechSynthesisUtterance): void;
  cancel(): void;
  pause(): void;
  resume(): void;
  getVoices(): SpeechSynthesisVoice[];
  addEventListener(type: string, listener: (event: Event) => void): void;
  removeEventListener(type: string, listener: (event: Event) => void): void;
}

interface SpeechSynthesisUtterance {
  text: string;
  rate: number;
  pitch: number;
  volume: number;
  voice: SpeechSynthesisVoice | null;
  addEventListener(type: string, listener: (event: Event) => void): void;
  removeEventListener(type: string, listener: (event: Event) => void): void;
}

interface SpeechSynthesisVoice {
  name: string;
  lang: string;
  default: boolean;
}

export class TTSService {
  private speechSynthesis: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isPlaying: boolean = false;
  private currentMessageId: string | null = null;

  constructor() {
    if (
      globalThis.window !== undefined &&
      "speechSynthesis" in globalThis.window
    ) {
      this.speechSynthesis = globalThis.window
        .speechSynthesis as unknown as SpeechSynthesis;

      // Handle speech synthesis state changes
      this.speechSynthesis.addEventListener("start", () => {
        this.isPlaying = true;
      });

      this.speechSynthesis.addEventListener("end", () => {
        this.isPlaying = false;
        this.currentUtterance = null;
        this.currentMessageId = null;
      });

      this.speechSynthesis.addEventListener("error", () => {
        this.isPlaying = false;
        this.currentUtterance = null;
        this.currentMessageId = null;
      });

      this.speechSynthesis.addEventListener("cancel", () => {
        this.isPlaying = false;
        this.currentUtterance = null;
        this.currentMessageId = null;
      });
    }
  }

  // Check if TTS is supported
  isSupported(): boolean {
    return this.speechSynthesis !== null;
  }

  // Get current playing state
  getPlayingState(): { isPlaying: boolean; currentMessageId: string | null } {
    return {
      isPlaying: this.isPlaying,
      currentMessageId: this.currentMessageId,
    };
  }

  // Speak text with message ID tracking
  speak(
    text: string,
    messageId: string,
    options?: {
      rate?: number;
      pitch?: number;
      volume?: number;
      voice?: string;
    }
  ): boolean {
    if (!this.speechSynthesis || !text.trim()) {
      return false;
    }

    // Stop any currently playing audio
    this.stop();

    // Create new utterance
    this.currentUtterance = new (globalThis as any).SpeechSynthesisUtterance(
      text
    );
    this.currentMessageId = messageId;

    // Set default options
    if (this.currentUtterance) {
      this.currentUtterance.rate = options?.rate ?? 1;
      this.currentUtterance.pitch = options?.pitch ?? 1;
      this.currentUtterance.volume = options?.volume ?? 1;
    }

    // Set voice if specified
    if (options?.voice && this.currentUtterance) {
      const voices = this.speechSynthesis.getVoices();
      const selectedVoice = voices.find(
        voice => voice.name === options.voice || voice.lang === options.voice
      );
      if (selectedVoice) {
        this.currentUtterance.voice = selectedVoice;
      }
    }

    // Handle utterance events
    if (this.currentUtterance) {
      this.currentUtterance.addEventListener?.("start", () => {
        this.isPlaying = true;
      });

      this.currentUtterance.addEventListener?.("end", () => {
        this.isPlaying = false;
        this.currentUtterance = null;
        this.currentMessageId = null;
      });

      this.currentUtterance.addEventListener?.("error", () => {
        this.isPlaying = false;
        this.currentUtterance = null;
        this.currentMessageId = null;
      });
    }

    // Start speaking
    if (this.currentUtterance) {
      this.speechSynthesis.speak(this.currentUtterance);
      return true;
    }
    return false;
  }

  // Pause current speech
  pause(): boolean {
    if (!this.speechSynthesis || !this.isPlaying) {
      return false;
    }

    this.speechSynthesis.pause();
    return true;
  }

  // Resume paused speech
  resume(): boolean {
    if (!this.speechSynthesis || this.isPlaying) {
      return false;
    }

    this.speechSynthesis.resume();
    return true;
  }

  // Stop current speech
  stop(): boolean {
    if (!this.speechSynthesis) {
      return false;
    }

    this.speechSynthesis.cancel();
    this.isPlaying = false;
    this.currentUtterance = null;
    this.currentMessageId = null;
    return true;
  }

  // Check if a specific message is currently active (playing or paused)
  isMessageActive(messageId: string): boolean {
    return this.currentMessageId === messageId;
  }

  // Toggle play/pause for a specific message
  togglePlayPause(
    text: string,
    messageId: string,
    options?: {
      rate?: number;
      pitch?: number;
      volume?: number;
      voice?: string;
    }
  ): boolean {
    // If this message is currently playing, pause it
    if (this.currentMessageId === messageId && this.isPlaying) {
      return this.pause();
    }

    // If this message is paused, resume it
    if (this.currentMessageId === messageId && !this.isPlaying) {
      return this.resume();
    }

    // If different message is playing or nothing is playing, start this message
    return this.speak(text, messageId, options);
  }

  // Get available voices
  getVoices(): SpeechSynthesisVoice[] {
    if (!this.speechSynthesis) {
      return [];
    }

    return this.speechSynthesis.getVoices();
  }

  // Load voices (needed for some browsers)
  loadVoices(): Promise<SpeechSynthesisVoice[]> {
    return new Promise(resolve => {
      if (!this.speechSynthesis) {
        resolve([]);
        return;
      }

      const voices = this.speechSynthesis.getVoices();
      if (voices.length > 0) {
        resolve(voices);
        return;
      }

      // Wait for voices to load
      const onVoicesChanged = () => {
        this.speechSynthesis?.removeEventListener(
          "voiceschanged",
          onVoicesChanged
        );
        resolve(this.speechSynthesis?.getVoices() ?? []);
      };

      this.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged);
    });
  }
}

// Create a singleton instance
export const ttsService = new TTSService();
