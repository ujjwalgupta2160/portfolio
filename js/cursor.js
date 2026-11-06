/**
 * ANOMALY — Reactive Mouse Cursor & Magnetic Spring Physics
 * Inspired by Lusion:
 * - Fluid dual-stage cursor (Center Dot + Outer Trailing Ring)
 * - True Magnetic Spring Pull on Interactive Elements
 * - Contextual States (Link Hover, Project Viewport, Button Pull)
 */

class ReactiveCursor {
  constructor() {
    this.cursorEl = document.getElementById('cursor');
    this.dot = this.cursorEl?.querySelector('.cursor-dot');
    this.ring = this.cursorEl?.querySelector('.cursor-ring');
    this.label = this.cursorEl?.querySelector('.cursor-label');

    if (!this.cursorEl) return;

    // Mouse Coordinates
    this.pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.ringPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    // Physics parameters
    this.ringSpeed = 0.14;
    this.isMagnetic = false;
    this.magneticTarget = null;
    this.magneticRect = null;

    this.init();
  }

  init() {
    // Track Mouse
    window.addEventListener('mousemove', (e) => {
      this.target.x = e.clientX;
      this.target.y = e.clientY;
    });

    // Hover Listeners for Interactive Targets
    this.setupHoverTargets();

    // Start RAF Loop
    this.render();
  }

  setupHoverTargets() {
    // 1. Magnetic Elements
    const magneticElements = document.querySelectorAll('.magnetic-target');
    magneticElements.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        this.isMagnetic = true;
        this.magneticTarget = el;
        this.magneticRect = el.getBoundingClientRect();
        document.body.classList.add('is-hovering');
      });

      el.addEventListener('mousemove', (e) => {
        if (!this.magneticTarget) return;
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (e.clientX - centerX) * 0.35;
        const deltaY = (e.clientY - centerY) * 0.35;

        // Pull the element towards the cursor
        gsap.to(el, {
          x: deltaX,
          y: deltaY,
          duration: 0.3,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      el.addEventListener('mouseleave', () => {
        this.isMagnetic = false;
        this.magneticTarget = null;
        this.magneticRect = null;
        document.body.classList.remove('is-hovering');

        // Spring back to origin
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: 'elastic.out(1, 0.4)',
          overwrite: 'auto'
        });
      });
    });

    // 2. Project Card Titles (Changes Cursor to "EXPLORE" pill)
    const projectCards = document.querySelectorAll('.project-slide-card, .project-card');
    projectCards.forEach((card) => {
      const customText = card.querySelector('.project-title')?.getAttribute('data-cursor-text') || 'EXPLORE';

      card.addEventListener('mouseenter', () => {
        document.body.classList.add('is-viewing-project');
        if (this.label) this.label.textContent = customText;
      });

      card.addEventListener('mouseleave', () => {
        document.body.classList.remove('is-viewing-project');
      });
    });

    // 3. General Links & Buttons
    const genericLinks = document.querySelectorAll('a:not(.magnetic-target), button:not(.magnetic-target)');
    genericLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => document.body.classList.add('is-hovering'));
      link.addEventListener('mouseleave', () => document.body.classList.remove('is-hovering'));
    });

    // 4. Form Text Inputs (Fade cursor to allow native text editing)
    const textInputs = document.querySelectorAll('input, textarea');
    textInputs.forEach((input) => {
      input.addEventListener('mouseenter', () => {
        if (this.cursorEl) this.cursorEl.style.opacity = '0';
      });
      input.addEventListener('mouseleave', () => {
        if (this.cursorEl) this.cursorEl.style.opacity = '1';
      });
    });
  }

  render() {
    requestAnimationFrame(() => this.render());

    // Dot follows target directly
    this.pos.x += (this.target.x - this.pos.x) * 0.5;
    this.pos.y += (this.target.y - this.pos.y) * 0.5;

    // Outer ring follows with fluid damping
    let targetRingX = this.target.x;
    let targetRingY = this.target.y;

    // If locked onto a magnetic target, snap ring towards target center
    if (this.isMagnetic && this.magneticTarget) {
      const rect = this.magneticTarget.getBoundingClientRect();
      targetRingX = rect.left + rect.width / 2;
      targetRingY = rect.top + rect.height / 2;
    }

    this.ringPos.x += (targetRingX - this.ringPos.x) * this.ringSpeed;
    this.ringPos.y += (targetRingY - this.ringPos.y) * this.ringSpeed;

    // Apply Transforms
    if (this.cursorEl) {
      this.cursorEl.style.transform = `translate3d(${this.pos.x}px, ${this.pos.y}px, 0)`;
    }

    if (this.ring) {
      const offsetX = this.ringPos.x - this.pos.x;
      const offsetY = this.ringPos.y - this.pos.y;
      this.ring.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.reactiveCursor = new ReactiveCursor();
});

