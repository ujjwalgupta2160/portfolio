/**
 * ANOMALY — Motion Choreography & Scroll Orchestration for Ujjwal Gupta
 * Featuring:
 * - Lenis Smooth Scrolling Engine
 * - GSAP ScrollTrigger Integration
 * - Parallax Typography & Masked Reveals
 * - Achievements Stagger Animation
 */

class MotionOrchestrator {
  constructor() {
    this.initLenis();
    this.initHeroInteractions();
    this.initScrollTriggers();
    this.initProjectInteractions();
    this.initAchievementsMotion();
    this.initSmoothAnchors();
  }

  // 1. Initialize Lenis Smooth Scroll & Sync with GSAP
  initLenis() {
    this.lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 2.0,
      infinite: false
    });

    // Sync Lenis scroll with GSAP ScrollTrigger
    this.lenis.on('scroll', () => {
      ScrollTrigger.update();
    });

    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  }

  // 2. Hero Headline Mouse Tilt & Parallax
  initHeroInteractions() {
    const heroTitle = document.getElementById('heroTitle');
    const titleLines = document.querySelectorAll('.hero-title-line');

    if (!heroTitle) return;

    // Fluid Mouse Tilt on Headline
    window.addEventListener('mousemove', (e) => {
      const xPercent = (e.clientX / window.innerWidth - 0.5) * 2;
      const yPercent = (e.clientY / window.innerHeight - 0.5) * 2;

      titleLines.forEach((line) => {
        const speed = parseFloat(line.getAttribute('data-speed')) || 0.3;
        gsap.to(line, {
          x: xPercent * 28 * speed,
          y: yPercent * 16 * speed,
          rotateX: -yPercent * 9 * speed,
          rotateY: xPercent * 14 * speed,
          duration: 0.8,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });
    });

    // Scroll-triggered Hero Exit Parallax
    gsap.to('.hero-title', {
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      },
      y: 160,
      opacity: 0.15,
      scale: 0.94,
      ease: 'none'
    });

    gsap.to('.hero-subheadline', {
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      },
      y: 90,
      opacity: 0.2,
      ease: 'none'
    });

    gsap.to('.hero-bottom-grid', {
      scrollTrigger: {
        trigger: '#hero',
        start: 'center top',
        end: 'bottom top',
        scrub: true
      },
      y: 100,
      opacity: 0,
      ease: 'none'
    });
  }

  // 3. ScrollTrigger Reveals for About and Typography
  initScrollTriggers() {
    // Reveal Headlines
    const revealHeadlines = document.querySelectorAll('.reveal-text');
    revealHeadlines.forEach((headline) => {
      gsap.from(headline, {
        scrollTrigger: {
          trigger: headline,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        },
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out'
      });
    });

    // Reveal Paragraphs
    const revealPs = document.querySelectorAll('.reveal-p');
    revealPs.forEach((p, idx) => {
      gsap.from(p, {
        scrollTrigger: {
          trigger: p,
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        },
        y: 40,
        opacity: 0,
        duration: 1,
        delay: idx * 0.15,
        ease: 'power3.out'
      });
    });

    // Tech Stack Items
    gsap.from('.stack-item', {
      scrollTrigger: {
        trigger: '.tech-stack-row',
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      },
      y: 30,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power2.out'
    });

    // Project Slide Cards Reveal
    const projectCards = document.querySelectorAll('.project-slide-card');
    projectCards.forEach((card, idx) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        },
        y: 80,
        opacity: 0,
        duration: 1.1,
        delay: idx * 0.1,
        ease: 'power3.out'
      });
    });

    // Contact Headline Reveal
    gsap.from('.contact-huge-title', {
      scrollTrigger: {
        trigger: '.contact-section',
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      },
      y: 90,
      opacity: 0,
      duration: 1.3,
      ease: 'power4.out'
    });

    // Contact Box Card Reveal
    gsap.from('.contact-box-card', {
      scrollTrigger: {
        trigger: '.contact-box-container',
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      },
      y: 60,
      opacity: 0,
      duration: 1.1,
      ease: 'power3.out'
    });
  }

  // 4. Project Card Interaction — hover accent only (no WebGL)
  initProjectInteractions() {
    const projectCards = document.querySelectorAll('.project-slide-card');

    projectCards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        const previewBox = card.querySelector('.project-preview-box');
        if (previewBox) {
          gsap.to(previewBox, { scale: 1.02, duration: 0.5, ease: 'power2.out' });
        }
      });

      card.addEventListener('mouseleave', () => {
        const previewBox = card.querySelector('.project-preview-box');
        if (previewBox) {
          gsap.to(previewBox, { scale: 1.0, duration: 0.5, ease: 'power2.out' });
        }
      });
    });
  }

  // 5. Achievements Stagger Entrance
  initAchievementsMotion() {
    const achievementsWrapper = document.getElementById('achievementsWrapper');
    const achievementCards = document.querySelectorAll('.achievement-card');

    if (!achievementsWrapper) return;

    if (achievementCards.length > 0) {
      // Set initial state explicitly so cards are visible even if ScrollTrigger doesn't fire
      gsap.set(achievementCards, { opacity: 1, y: 0 });

      gsap.fromTo(achievementCards,
        { opacity: 0, y: 50 },
        {
          scrollTrigger: {
            trigger: achievementsWrapper,
            start: 'top 85%',
            toggleActions: 'play none none none'  // play once, never reverse to hidden
          },
          opacity: 1,
          y: 0,
          stagger: 0.18,
          duration: 0.9,
          ease: 'power3.out'
        }
      );
    }
  }

  // 6. Smooth Lenis Anchor Navigation
  initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          this.lenis.scrollTo(targetEl, {
            offset: 0,
            duration: 1.6,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
          });

          // Close mobile menu if open
          const mobileMenu = document.getElementById('mobileMenu');
          if (mobileMenu?.classList.contains('is-active')) {
            mobileMenu.classList.remove('is-active');
          }
        }
      });
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.motionOrchestrator = new MotionOrchestrator();
});
