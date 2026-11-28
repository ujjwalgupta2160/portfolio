/**
 * UJJWAL GUPTA — Cinematic Sliding Intro
 * Features:
 * - Keyboard 'Enter' Shortcut (`[Enter]` key on keyboard or click button to enter)
 * - Split-Curtain Sliding Transitions (GSAP)
 */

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

    this.init();
  }

  init() {
    if (window.motionOrchestrator?.lenis) {
      window.motionOrchestrator.lenis.stop();
    }

    if (typeof gsap !== 'undefined' && this.contentBox) {
      gsap.fromTo(
        this.contentBox,
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, delay: 0.15, ease: 'power3.out' }
      );
    }

    this.enterBtn?.addEventListener('click', () => this.slideOutAndEnter());
    this.skipBtn?.addEventListener('click', () => this.slideOutAndEnter());

    window.addEventListener('keydown', (e) => {
      if (!this.hasEntered && (e.key === 'Enter' || e.code === 'Enter')) {
        e.preventDefault();
        this.slideOutAndEnter();
      }
    });
  }

  slideOutAndEnter() {
    if (this.hasEntered) return;
    this.hasEntered = true;

    if (this.introScreen) {
      this.introScreen.style.pointerEvents = 'none';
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
        if (window.motionOrchestrator?.lenis) {
          window.motionOrchestrator.lenis.start();
        }
        if (typeof ScrollTrigger !== 'undefined') {
          ScrollTrigger.refresh();
        }
      }
    });

    tl.to(this.contentBox, {
      y: -50,
      opacity: 0,
      duration: 0.5,
      ease: 'power3.in'
    })
      .to(this.panelLeft, {
        xPercent: -100,
        duration: 1.0,
        ease: 'power4.inOut'
      }, '-=0.15')
      .to(this.panelRight, {
        xPercent: 100,
        duration: 1.0,
        ease: 'power4.inOut'
      }, '<')
      .to(this.introScreen, {
        opacity: 0,
        duration: 0.25
      }, '-=0.25');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.slidingIntro = new SlidingIntro();
});
