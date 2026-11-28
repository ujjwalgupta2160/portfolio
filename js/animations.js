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
    if (typeof Lenis === 'undefined') {
      this.lenis = null;
      return;
    }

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

    if (typeof gsap !== 'undefined') {
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        // Sync Lenis scroll with GSAP ScrollTrigger
        this.lenis.on('scroll', () => {
          ScrollTrigger.update();
        });
      }

      gsap.ticker.add((time) => {
        this.lenis.raf(time * 1000);
      });

      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        this.lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  // 2. Hero Headline Mouse Tilt & Parallax (60fps GPU-composited with quickTo)
  initHeroInteractions() {
    const heroTitle = document.getElementById('heroTitle');
    const heroSection = document.getElementById('hero');
    const titleLines = document.querySelectorAll('.hero-title-line');

    if (!heroTitle || typeof gsap === 'undefined') return;

    // Pre-allocate gsap.quickTo setters for zero-allocation 60-120fps mouse tracking
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover && titleLines.length > 0) {
      const setters = Array.from(titleLines).map((line) => ({
        speed: parseFloat(line.getAttribute('data-speed')) || 0.3,
        xTo: gsap.quickTo(line, 'x', { duration: 0.6, ease: 'power2.out' }),
        yTo: gsap.quickTo(line, 'y', { duration: 0.6, ease: 'power2.out' })
      }));

      let rafPending = false;
      let lastX = 0;
      let lastY = 0;

      window.addEventListener('mousemove', (e) => {
        if (heroSection && window.scrollY > heroSection.offsetHeight) return;
        lastX = (e.clientX / window.innerWidth - 0.5) * 2;
        lastY = (e.clientY / window.innerHeight - 0.5) * 2;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            setters.forEach(({ speed, xTo, yTo }) => {
              xTo(lastX * 24 * speed);
              yTo(lastY * 14 * speed);
            });
            rafPending = false;
          });
        }
      }, { passive: true });
    }

    // Scroll-triggered Hero Exit Parallax (GPU-only transform + opacity, no scale re-rasterization)
    gsap.to('.hero-title', {
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      },
      y: 120,
      opacity: 0.15,
      force3D: true,
      ease: 'none'
    });

    gsap.to('.hero-subheadline', {
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      },
      y: 70,
      opacity: 0.2,
      force3D: true,
      ease: 'none'
    });

    if (document.querySelector('.hero-featured-media-card')) {
      gsap.to('.hero-featured-media-card', {
        scrollTrigger: {
          trigger: '#hero',
          start: 'center top',
          end: 'bottom top',
          scrub: true
        },
        y: 50,
        opacity: 0.85,
        force3D: true,
        ease: 'none'
      });
    }
  }

  // 3. ScrollTrigger Reveals for About and Typography (play once, GPU-composited)
  initScrollTriggers() {
    if (typeof gsap === 'undefined') return;

    const revealHeadlines = document.querySelectorAll('.reveal-text');
    revealHeadlines.forEach((headline) => {
      gsap.from(headline, {
        scrollTrigger: {
          trigger: headline,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        y: 45,
        opacity: 0,
        duration: 0.85,
        force3D: true,
        ease: 'power3.out'
      });
    });

    const revealPs = document.querySelectorAll('.reveal-p');
    revealPs.forEach((p, idx) => {
      gsap.from(p, {
        scrollTrigger: {
          trigger: p,
          start: 'top 90%',
          toggleActions: 'play none none none'
        },
        y: 30,
        opacity: 0,
        duration: 0.75,
        delay: Math.min(idx * 0.1, 0.3),
        force3D: true,
        ease: 'power3.out'
      });
    });

    gsap.from('.stack-item', {
      scrollTrigger: {
        trigger: '.tech-stack-row',
        start: 'top 88%',
        toggleActions: 'play none none none'
      },
      y: 25,
      opacity: 0,
      stagger: 0.1,
      duration: 0.7,
      force3D: true,
      ease: 'power2.out'
    });

    const projectCards = document.querySelectorAll('.project-slide-card');
    projectCards.forEach((card, idx) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        delay: Math.min(idx * 0.08, 0.25),
        force3D: true,
        ease: 'power3.out'
      });
    });

    gsap.from('.contact-huge-title', {
      scrollTrigger: {
        trigger: '.contact-section',
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      y: 60,
      opacity: 0,
      duration: 0.9,
      force3D: true,
      ease: 'power4.out'
    });

    gsap.from('.contact-box-card', {
      scrollTrigger: {
        trigger: '.contact-box-container',
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      y: 45,
      opacity: 0,
      duration: 0.85,
      force3D: true,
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

    if (!achievementsWrapper || typeof gsap === 'undefined') return;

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
          if (this.lenis) {
            this.lenis.scrollTo(targetEl, {
              offset: 0,
              duration: 1.6,
              easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            });
          } else {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }

          // Close mobile menu if open
          const mobileMenu = document.getElementById('mobileMenu');
          const menuToggle = document.getElementById('menuToggle');
          if (mobileMenu?.classList.contains('is-active')) {
            mobileMenu.classList.remove('is-active');
            menuToggle?.setAttribute('aria-expanded', 'false');
          }
        }
      });
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.motionOrchestrator = new MotionOrchestrator();
});
