// Audio utilities for micro-interactions

// Web Audio API type declarations
declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}

// Import TTS service for conflict management
import { ttsService } from "./tts";

export class AudioManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private isMuted: boolean = false;

  constructor() {
    const AudioContextConstructor =
      globalThis.AudioContext || (globalThis as any).webkitAudioContext;
    if (globalThis.window !== undefined && AudioContextConstructor) {
      this.audioContext = new AudioContextConstructor();

      // Load mute state from localStorage
      try {
        const savedMuteState = localStorage.getItem("clever-fab-mute-state");
        this.isMuted = savedMuteState === "true";
      } catch (error) {
        console.warn("Failed to load mute state from localStorage:", error);
      }
    }
  }

  // Generate a simple beep sound
  private generateBeep(frequency: number, duration: number): AudioBuffer {
    if (!this.audioContext) return null as any;

    const buffer = this.audioContext.createBuffer(
      1,
      this.audioContext.sampleRate * duration,
      this.audioContext.sampleRate
    );
    const output = buffer.getChannelData(0);
    if (!output) return buffer;

    for (let i = 0; i < buffer.length; i++) {
      output[i] = Math.sin(
        (2 * Math.PI * frequency * i) / this.audioContext.sampleRate
      );
    }

    return buffer;
  }

  // Play a sound
  async playSound(frequency: number, duration: number, volume: number = 0.3) {
    if (!this.audioContext || this.isMuted) return;

    try {
      // Stop any playing TTS to avoid conflicts
      ttsService.stop();

      // Resume audio context if suspended
      if (this.audioContext.state === "suspended") {
        await this.audioContext.resume();
      }

      const buffer = this.generateBeep(frequency, duration);
      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();

      source.buffer = buffer;
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);

      source.start();
    } catch (error) {
      console.warn("Audio playback failed:", error);
    }
  }

  // Mute/unmute functionality
  toggleMute() {
    this.isMuted = !this.isMuted;
    this.saveMuteState();
    return this.isMuted;
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    this.saveMuteState();
  }

  getMuted() {
    return this.isMuted;
  }

  private saveMuteState() {
    if (globalThis.window !== undefined) {
      try {
        localStorage.setItem("clever-fab-mute-state", this.isMuted.toString());
      } catch (error) {
        console.warn("Failed to save mute state to localStorage:", error);
      }
    }
  }

  // Predefined sound effects
  async playMessageSent() {
    await this.playSound(800, 0.1, 0.2);
  }

  async playMessageReceived() {
    await this.playSound(600, 0.15, 0.2);
  }

  async playError() {
    await this.playSound(400, 0.2, 0.3);
  }

  async playRecordingStart() {
    await this.playSound(1000, 0.1, 0.2);
  }

  async playRecordingStop() {
    await this.playSound(800, 0.1, 0.2);
  }

  async playTyping() {
    await this.playSound(1200, 0.05, 0.1);
  }

  async playScroll() {
    await this.playSound(500, 0.08, 0.15);
  }
}

// Create a singleton instance
export const audioManager = new AudioManager();
