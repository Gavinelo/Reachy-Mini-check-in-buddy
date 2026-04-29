/**
 * Voice Service
 * Handles Text-to-Speech using the Web Speech API.
 */

class VoiceService {
  private synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private voice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (this.synth) {
      // Try to find a good "robot-like" or clean voice
      const loadVoices = () => {
        const voices = this.synth!.getVoices();
        // Prefer 'Google UK English Male' or similar for a robotic but clear tone
        this.voice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) || voices[0];
      };

      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = loadVoices;
      }
      loadVoices();
    }
  }

  speak(text: string, onEnd?: () => void): void {
    if (!this.synth) return;

    // Cancel any ongoing speech
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.voice) {
      utterance.voice = this.voice;
    }

    // Tweak parameters for a slightly more "calculated" robotic feel
    utterance.pitch = 1.1; 
    utterance.rate = 0.95; 

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    utterance.onerror = (event) => {
      console.error('SpeechSynthesisUtterance error', event);
      if (onEnd) onEnd();
    };

    this.synth.speak(utterance);
  }

  cancel(): void {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

export const voiceService = new VoiceService();
