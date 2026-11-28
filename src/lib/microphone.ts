import { MicrophoneState } from "@/types/clever-fab";

function handleRecognitionError(event: any) {
  console.error("Speech recognition error:", event.error);
}

export class MicrophoneService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private recognition: any = null;
  private isSupported: boolean;

  constructor() {
    this.isSupported = this.checkSupport();
    this.initializeSpeechRecognition();
  }

  private checkSupport(): boolean {
    const SpeechRecognition =
      (globalThis as any).SpeechRecognition ||
      (globalThis as any).webkitSpeechRecognition;

    return !!(
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === "function" &&
      SpeechRecognition &&
      typeof SpeechRecognition === "function"
    );
  }

  private initializeSpeechRecognition(): void {
    if (!this.isSupported) return;

    const SpeechRecognition =
      (globalThis as any).SpeechRecognition ||
      (globalThis as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("SpeechRecognition is not available");
      return;
    }

    this.recognition = new SpeechRecognition();

    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = "en-US";

    this.recognition.onstart = () => {
      // Speech recognition started
    };

    if (typeof this.recognition.addEventListener === "function") {
      this.recognition.addEventListener("error", handleRecognitionError);
    } else {
      Reflect.set(this.recognition, "onerror", handleRecognitionError);
    }

    this.recognition.onend = () => {
      // Speech recognition ended
    };
  }

  async requestPermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      for (const track of stream.getTracks()) track.stop();
      return true;
    } catch (error) {
      console.error("Microphone permission denied:", error);
      return false;
    }
  }

  async startListening(
    onTranscript: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void
  ): Promise<MicrophoneState> {
    if (!this.isSupported) {
      onError("Speech recognition is not supported in this browser");
      return this.getCurrentState();
    }

    const hasPermission = await this.requestPermission();
    if (!hasPermission) {
      onError("Microphone permission is required for voice input");
      return this.getCurrentState();
    }

    if (!this.recognition) {
      onError("Speech recognition is not available");
      return this.getCurrentState();
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      this.recognition.onresult = (event: any) => {
        let finalTranscript = "";
        let interimTranscript = "";

        for (
          let index = event.resultIndex;
          index < event.results.length;
          index++
        ) {
          const transcript = event.results[index][0].transcript;
          if (event.results[index].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          onTranscript(finalTranscript, true);
        } else if (interimTranscript) {
          onTranscript(interimTranscript, false);
        }
      };

      this.recognition.start();

      return {
        isListening: true,
        isPaused: false,
        isPermissionGranted: true,
        isSupported: this.isSupported,
      };
    } catch (error: any) {
      console.error("Failed to start listening:", error);
      onError(this.handleMicrophoneError(error));
      return this.getCurrentState();
    }
  }

  stopListening(): MicrophoneState {
    if (this.recognition) {
      this.recognition.stop();
    }

    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }

    return {
      isListening: false,
      isPaused: false,
      isPermissionGranted: this.stream !== null,
      isSupported: this.isSupported,
    };
  }

  pauseListening(): MicrophoneState {
    if (this.recognition) {
      this.recognition.stop();
    }

    return {
      isListening: false,
      isPaused: true,
      isPermissionGranted: this.stream !== null,
      isSupported: this.isSupported,
    };
  }

  resumeListening(
    onTranscript: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void
  ): Promise<MicrophoneState> {
    return this.startListening(onTranscript, onError);
  }

  private handleMicrophoneError(error: any): string {
    if (error.name === "NotAllowedError") {
      return "Microphone access was denied. Please allow microphone access and try again.";
    }

    if (error.name === "NotFoundError") {
      return "No microphone found. Please connect a microphone and try again.";
    }

    if (error.name === "NotReadableError") {
      return "Microphone is already in use by another application.";
    }

    if (error.name === "NetworkError") {
      return "Network error occurred. Please check your internet connection.";
    }

    return error.message || "An error occurred while accessing the microphone.";
  }

  getCurrentState(): MicrophoneState {
    return {
      isListening: this.recognition?.state === "recording",
      isPaused: this.recognition?.state === "inactive" && this.stream !== null,
      isPermissionGranted: this.stream !== null,
      isSupported: this.isSupported,
    };
  }

  cleanup(): void {
    this.stopListening();
    this.recognition = null;
  }
}
