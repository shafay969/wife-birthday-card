/* ==========================================================================
   MAIN APPLICATION CONTROLLER
   Manages Multi-Stage Navigation, GSAP Animations, Canvas Confetti, and Interactions
   ========================================================================== */

import { Scene3D } from './scene3d.js';
import { soundEngine } from './audio.js';
import { blowDetector } from './mic.js';
import confetti from 'canvas-confetti';
import { gsap } from 'gsap';

class AppController {
  constructor() {
    this.scene3d = null;
    this.currentStep = 1;
    this.memoryIndex = 0;
    this.totalMemories = 3;

    this.init();
  }

  init() {
    // 1. Initialize 3D Scene
    this.scene3d = new Scene3D('webgl-canvas');

    // 2. Bind DOM Elements & Events
    this.bindEvents();
  }

  bindEvents() {
    // Audio Toggle
    const audioBtn = document.getElementById('audio-toggle-btn');
    const audioIcon = document.getElementById('audio-icon');
    audioBtn.addEventListener('click', () => {
      const isPlaying = soundEngine.toggleMusic();
      audioIcon.textContent = isPlaying ? '🔊' : '🎵';
      audioBtn.querySelector('.audio-label').textContent = isPlaying ? 'Sound Off' : 'Sound On';
    });

    // Step Dots Navigation
    document.querySelectorAll('.step-dot').forEach(dot => {
      dot.addEventListener('click', (e) => {
        const stepNum = parseInt(e.target.dataset.step);
        this.goToStage(stepNum);
      });
    });

    // Stage 1: Break Wax Seal
    const breakSealBtn = document.getElementById('break-seal-btn');
    breakSealBtn.addEventListener('click', () => {
      soundEngine.playSealBreak();
      
      // Animate Seal Breaking
      gsap.to(breakSealBtn, { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 });
      
      setTimeout(() => {
        this.triggerGoldConfetti();
        this.goToStage(2);
      }, 500);
    });

    // Stage 2: Microphone Blow Button
    const micBtn = document.getElementById('mic-blow-btn');
    const micText = document.getElementById('mic-btn-text');
    micBtn.addEventListener('click', async () => {
      micText.textContent = "Listening for blow...";
      const listening = await blowDetector.startListening(() => {
        this.handleCandleExtinguished();
      });
      if (!listening) {
        micText.textContent = "Mic access denied (Use Tap Below)";
      }
    });

    // Stage 2: Tap Blow Button
    const tapBlowBtn = document.getElementById('tap-blow-btn');
    tapBlowBtn.addEventListener('click', () => {
      this.handleCandleExtinguished();
    });

    // Stage 2: Go to Stage 3 (Memories)
    document.getElementById('goto-stage-3-btn').addEventListener('click', () => {
      this.goToStage(3);
    });

    // Stage 3: Polaroid Deck Controls
    document.getElementById('prev-memory-btn').addEventListener('click', () => {
      this.navigateMemory(-1);
    });

    document.getElementById('next-memory-btn').addEventListener('click', () => {
      this.navigateMemory(1);
    });

    document.getElementById('goto-stage-4-btn').addEventListener('click', () => {
      this.goToStage(4);
    });

    // Stage 4: Launch Fireworks Button
    document.getElementById('fireworks-trigger-btn').addEventListener('click', () => {
      this.launchFireworksShow();
    });

    // Stage 4: Restart Experience Button
    document.getElementById('restart-experience-btn').addEventListener('click', () => {
      this.goToStage(1);
    });
  }

  /* ------------------------------------------------------------------------
     Multi-Page Stage Navigation Logic
     ------------------------------------------------------------------------ */
  goToStage(stageNum) {
    if (stageNum === this.currentStep) return;

    // 1. Hide Current Stage View
    const currentView = document.getElementById(`stage-${this.currentStep}`);
    const nextView = document.getElementById(`stage-${stageNum}`);

    if (currentView) {
      currentView.classList.remove('active');
    }

    // 2. Update Navigation Dots
    document.querySelectorAll('.step-dot').forEach(dot => {
      const step = parseInt(dot.dataset.step);
      if (step === stageNum) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // 3. Show Next Stage View
    if (nextView) {
      setTimeout(() => {
        nextView.classList.add('active');
      }, 300);
    }

    this.currentStep = stageNum;

    // 4. Update 3D WebGL Scene Stage Position
    this.scene3d.setStage(stageNum);

    // Auto-trigger fireworks on Stage 4 entry
    if (stageNum === 4) {
      setTimeout(() => {
        this.launchFireworksShow();
      }, 600);
    }
  }

  /* ------------------------------------------------------------------------
     Candle Extinguish Celebration Trigger
     ------------------------------------------------------------------------ */
  handleCandleExtinguished() {
    soundEngine.playCandleBlow();
    this.scene3d.extinguishCandles();

    // Update Status UI
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.getElementById('status-text');
    statusDot.className = 'status-dot extinguished';
    statusText.textContent = 'Candles Extinguished! ✨';

    // Show Celebration Banner & Sound Fanfare
    setTimeout(() => {
      soundEngine.playCelebrationFanfare();
      document.getElementById('cake-celebration-msg').classList.remove('hidden');
      this.triggerFireworksBurst();
    }, 600);
  }

  /* ------------------------------------------------------------------------
     Stage 3: Memory Polaroid Navigation
     ------------------------------------------------------------------------ */
  navigateMemory(direction) {
    const cards = document.querySelectorAll('.polaroid-card');
    cards[this.memoryIndex].classList.remove('active');

    this.memoryIndex = (this.memoryIndex + direction + this.totalMemories) % this.totalMemories;

    cards[this.memoryIndex].classList.add('active');
    document.getElementById('memory-counter').textContent = `${this.memoryIndex + 1} / ${this.totalMemories}`;
  }

  /* ------------------------------------------------------------------------
     Confetti & Fireworks Particle Triggers
     ------------------------------------------------------------------------ */
  triggerGoldConfetti() {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#F9E79F', '#FFFFFF', '#C2185B']
    });
  }

  triggerFireworksBurst() {
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.4 },
      colors: ['#D4AF37', '#FF5722', '#1B4D3E', '#F4D03F']
    });
  }

  launchFireworksShow() {
    soundEngine.playFireworkBurst();
    this.triggerFireworksBurst();

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        this.scene3d.triggerFireworksBurst();
        confetti({
          particleCount: 50,
          angle: 60 + Math.random() * 60,
          spread: 55,
          origin: { x: Math.random(), y: Math.random() * 0.5 },
          colors: ['#D4AF37', '#F9E79F', '#C2185B', '#FFFFFF']
        });
      }, i * 350);
    }
  }
}

// Initialize Application when DOM ready
window.addEventListener('DOMContentLoaded', () => {
  new AppController();
});
