/* ==========================================================================
   MICROPHONE AUDIO DETECTOR FOR CANDLE BLOWING
   Listens for blowing frequency and amplitude spikes
   ========================================================================== */

class MicrophoneBlowDetector {
  constructor() {
    this.audioCtx = null;
    this.analyser = null;
    this.microphone = null;
    this.isListening = false;
    this.onBlowCallback = null;
    this.animationFrame = null;
    this.blowThreshold = 45; // Audio sensitivity threshold
  }

  async startListening(onBlowCallback) {
    this.onBlowCallback = onBlowCallback;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioCtx();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.3;

      this.microphone = this.audioCtx.createMediaStreamSource(stream);
      this.microphone.connect(this.analyser);

      this.isListening = true;
      this.detectBlow();
      return true;
    } catch (err) {
      console.warn("Microphone access denied or unsupported:", err);
      return false;
    }
  }

  detectBlow() {
    if (!this.isListening) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    // Calculate volume across low/mid frequencies typical of wind blowing
    let sum = 0;
    const lowBins = Math.floor(dataArray.length * 0.4);
    for (let i = 0; i < lowBins; i++) {
      sum += dataArray[i];
    }
    const average = sum / lowBins;

    if (average > this.blowThreshold) {
      if (this.onBlowCallback) {
        this.onBlowCallback();
      }
      this.stop();
      return;
    }

    this.animationFrame = requestAnimationFrame(() => this.detectBlow());
  }

  stop() {
    this.isListening = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    if (this.microphone && this.microphone.mediaStream) {
      this.microphone.mediaStream.getTracks().forEach(track => track.stop());
    }
    if (this.audioCtx) {
      this.audioCtx.close();
    }
  }
}

export const blowDetector = new MicrophoneBlowDetector();
