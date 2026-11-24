/**
 * UJJWAL GUPTA — Cinematic Sliding Intro & Ambient Sound Engine
 * Features:
 * - Keyboard 'Enter' Shortcut (`[Enter]` key on keyboard or click button to enter)
 * - Mixkit / Curated Ambient Audio Player with Automatic Web Audio Fallback
 * - Split-Curtain Sliding Transitions (GSAP)
 * - Sound Toggle Controller with Audio Visualizer
 */

class AmbientSoundEngine {
  constructor() {
    this.isPlaying = false;
    this.isMuted = false;
    this.targetVolume = 0.28; // Pleasant cinematic ambient volume

    // // 1. HTML5 Audio (Supports Mixkit downloaded tracks e.g. ./audio/ambient.mp3)
    // this.audioEl = document.getElementById('ambientAudioTrack');
    // this.useHtmlAudio = false;

    // 2. Web Audio API Context (Seamless procedural fallback)
    this.audioCtx = null;
    this.masterGain = null;
    this.oscillators = [];
    this.lfo = null;

    this.initAudioToggle();
    this.setupAudioSources();
  }

  setupAudioSources() {
    if (this.audioEl) {
      this.audioEl.volume = 0;
      this.audioEl.loop = true;

      // Check if audio file can play
      this.audioEl.addEventListener('canplaythrough', () => {
        this.useHtmlAudio = true;
      });

      this.audioEl.addEventListener('error', () => {
        // Fall back to Web Audio procedural engine if local file isn't present
        this.useHtmlAudio = false;
      });
    }
  }

  // Generative Ethereal Soundscape via Web Audio API (Brian Eno / Ambient style)
  initWebAudioContext() {
    if (this.audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.audioCtx = new AudioContextClass();

    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.audioCtx.currentTime);
    this.masterGain.connect(this.audioCtx.destination);

    // Warm Low-Pass Resonant Filter
    this.filter = this.audioCtx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(450, this.audioCtx.currentTime);
    this.filter.connect(this.masterGain);

    // Slow ambient breathing LFO
    this.lfo = this.audioCtx.createOscillator();
    this.lfoGain = this.audioCtx.createGain();
    this.lfo.frequency.setValueAtTime(0.06, this.audioCtx.currentTime);
    this.lfoGain.gain.setValueAtTime(140, this.audioCtx.currentTime);
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filter.frequency);
    this.lfo.start();

    // Cinematic ambient frequencies (A-Minor / E-minor ethereal harmony)
    const freqs = [110.0, 164.81, 220.0, 246.94, 329.63, 440.0];

    freqs.forEach((freq, i) => {
      const osc = this.audioCtx.createOscillator();
      const oscGain = this.audioCtx.createGain();

      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 1.8, this.audioCtx.currentTime);

      oscGain.gain.setValueAtTime(0.14 / freqs.length, this.audioCtx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(this.filter);

      osc.start();
      this.oscillators.push(osc);
    });
  }

  start() {
    this.isPlaying = true;
    this.isMuted = false;

    // Try HTML5 Audio (Mixkit track)
    if (this.audioEl && this.audioEl.src && !this.audioEl.error) {
      const playPromise = this.audioEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.useHtmlAudio = true;
            this.fadeHtmlAudio(this.targetVolume, 2.5);
            this.updateToggleUI(true);
            return;
          })
          .catch(() => {
            // If failed, seamlessly trigger Web Audio fallback
            this.startWebAudio();
          });
      } else {
        this.startWebAudio();
      }
    } else {
      this.startWebAudio();
    }
  }

  startWebAudio() {
    this.initWebAudioContext();
    if (!this.audioCtx) return;

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    const now = this.audioCtx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.09, now + 2.5);

    this.updateToggleUI(true);
  }

  fadeHtmlAudio(targetVol, durationSec) {
    if (!this.audioEl) return;
    const startVol = this.audioEl.volume;
    const steps = 25;
    const stepTime = (durationSec * 1000) / steps;
    const volStep = (targetVol - startVol) / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      this.audioEl.volume = Math.max(0, Math.min(1, startVol + volStep * currentStep));
      if (currentStep >= steps) {
        clearInterval(interval);
      }
    }, stepTime);
  }

  toggle() {
    if (!this.isPlaying) {
      this.start();
      return;
    }

    if (this.isMuted) {
      // Unmute
      this.isMuted = false;
      if (this.useHtmlAudio && this.audioEl) {
        this.fadeHtmlAudio(this.targetVolume, 0.8);
      } else if (this.audioCtx && this.masterGain) {
        const now = this.audioCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.09, now + 0.8);
      }
      this.updateToggleUI(true);
    } else {
      // Mute
      this.isMuted = true;
      if (this.useHtmlAudio && this.audioEl) {
        this.fadeHtmlAudio(0, 0.6);
      } else if (this.audioCtx && this.masterGain) {
        const now = this.audioCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      }
      this.updateToggleUI(false);
    }
  }

  initAudioToggle() {
    const toggles = document.querySelectorAll('.audio-toggle-btn');
    toggles.forEach((btn) => {
      btn.addEventListener('click', () => this.toggle());
    });
  }

  updateToggleUI(active) {
    const labels = document.querySelectorAll('.audio-toggle-label');
    const visualizers = document.querySelectorAll('.audio-bars');

    labels.forEach((lbl) => {
      lbl.textContent = active ? 'SOUND ON' : 'SOUND MUTED';
    });

    visualizers.forEach((vis) => {
      if (active) {
        vis.classList.add('is-playing');
      } else {
        vis.classList.remove('is-playing');
      }
    });
  }
}

class SlidingIntro {
  constructor() {
    this.introScreen = document.getElementById('intro-screen');
    if (!this.introScreen) return;

    this.enterBtn = document.getElementById('introEnterBtn');
    this.skipBtn = document.getElementById('skipIntroBtn');
    this.panelLeft = document.querySelector('.intro-slide-panel.left');
    this.panelRight = document.querySelector('.intro-slide-panel.right');
    this.contentBox = document.querySelector('.intro-slider-content');
    this.hasEntered = false;

    // Instantiate ambient sound engine
    window.ambientSound = new AmbientSoundEngine();

    this.init();
  }

  init() {
    // Lock Lenis smooth scroll while on intro screen
    if (window.motionOrchestrator?.lenis) {
      window.motionOrchestrator.lenis.stop();
    }

    // Editorial Content Entrance Slide Up
    gsap.fromTo(
      this.contentBox,
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, delay: 0.2, ease: 'power3.out' }
    );

    // 1. Mouse Button Click Listener
    this.enterBtn?.addEventListener('click', () => this.slideOutAndEnter());
    this.skipBtn?.addEventListener('click', () => this.slideOutAndEnter(false));

    // 2. Keyboard 'Enter' & Space Shortcut Listener to Enter Website!
    window.addEventListener('keydown', (e) => {
      if (!this.hasEntered && (e.key === 'Enter' || e.code === 'Enter')) {
        e.preventDefault();
        this.slideOutAndEnter(true);
      }
    });
  }

  slideOutAndEnter(withAudio = true) {
    if (this.hasEntered) return;
    this.hasEntered = true;

    // Immediately let clicks pass through to the page underneath
    if (this.introScreen) {
      this.introScreen.style.pointerEvents = 'none';
    }

    // Start background soundtrack on user gesture
    if (withAudio && window.ambientSound) {
      window.ambientSound.start();
    }

    if (typeof gsap === 'undefined') {
      if (this.introScreen) this.introScreen.style.display = 'none';
      if (window.motionOrchestrator?.lenis) window.motionOrchestrator.lenis.start();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (this.introScreen) {
          this.introScreen.style.display = 'none';
        }
        // Unlock Lenis smooth scrolling
        if (window.motionOrchestrator?.lenis) {
          window.motionOrchestrator.lenis.start();
        }
      }
    });

    // Content slides up and fades out
    tl.to(this.contentBox, {
      y: -50,
      opacity: 0,
      duration: 0.6,
      ease: 'power3.in'
    })
      // Slide left & right editorial curtain panels away in opposite directions
      .to(this.panelLeft, {
        xPercent: -100,
        duration: 1.15,
        ease: 'power4.inOut'
      }, '-=0.2')
      .to(this.panelRight, {
        xPercent: 100,
        duration: 1.15,
        ease: 'power4.inOut'
      }, '<')
      .to(this.introScreen, {
        opacity: 0,
        duration: 0.3
      }, '-=0.3');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.slidingIntro = new SlidingIntro();
});
