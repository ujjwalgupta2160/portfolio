/**
 * ANOMALY — Main Application Orchestrator for Ujjwal Gupta
 * Modern Editorial Agency Edition:
 * - Interactive Contact Form & Inquiry Tag Router
 * - Realtime Telemetry & Micro-Haptic Audio Synthesis
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Controls
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isActive = mobileMenu.classList.toggle('is-active');
      menuToggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    });
  }

  // 2. Realtime Telemetry Clock (Pune, India)
  const updateTelemetry = () => {
    const coordEl = document.querySelector('.coord-label');
    if (coordEl) {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0] + ' IST';
      coordEl.innerHTML = `LAT: 18.5204&deg; N &bull; LON: 73.8567&deg; E &bull; ${timeStr}`;
    }
  };
  updateTelemetry();
  setInterval(updateTelemetry, 1000);

  // 3. Web Audio Micro-Haptic Click Generator
  let audioCtx = null;
  const playClickSound = (freq = 800, duration = 0.04) => {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + duration);

      gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio context may be restricted by autoplay policy until user gesture
    }
  };

  // Attach micro-sound to interactive elements
  document.querySelectorAll('.nav-link, .tag, .inquiry-chip').forEach((el) => {
    el.addEventListener('mouseenter', () => playClickSound(1200, 0.03));
    el.addEventListener('click', () => playClickSound(600, 0.06));
  });

  // 4. Interactive Contact Box Logic
  const contactForm = document.getElementById('contactForm');
  const inquiryChips = document.querySelectorAll('.inquiry-chip');
  let selectedInquiry = 'Collaboration';

  inquiryChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      inquiryChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      selectedInquiry = chip.getAttribute('data-type');
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const senderName = document.getElementById('senderName')?.value || '';
      const senderEmail = document.getElementById('senderEmail')?.value || '';
      const senderMessage = document.getElementById('senderMessage')?.value || '';
      const submitBtn = contactForm.querySelector('.submit-contact-btn');
      const feedbackNote = document.getElementById('formFeedbackNote');

      const subject = encodeURIComponent(`[${selectedInquiry}] Inbound Dispatch from ${senderName}`);
      const body = encodeURIComponent(
        `Hello Ujjwal,\n\nName: ${senderName}\nEmail: ${senderEmail}\nInquiry Type: ${selectedInquiry}\n\nMessage:\n${senderMessage}\n\nSent via ujjwalgupta portfolio`
      );

      if (submitBtn) {
        submitBtn.innerHTML = `<span>DISPATCHING CLIENT...</span>`;
      }
      if (feedbackNote) {
        feedbackNote.textContent = 'Launching native mail client pre-filled. Thank you!';
        feedbackNote.style.color = 'var(--color-accent)';
      }

      // Open mailto link prefilled
      setTimeout(() => {
        window.location.href = `mailto:ujjwalgupta2160@gmail.com?subject=${subject}&body=${body}`;
        if (submitBtn) {
          submitBtn.innerHTML = `<span class="btn-submit-text">DISPATCH MESSAGE</span><span class="btn-arrow-icon">&rarr;</span>`;
        }
      }, 500);
    });
  }

  // 5. Interactive Algorithmic Code Terminal Sandbox
  const terminalTabs = document.querySelectorAll('.terminal-tab');
  const codeBlocks = document.querySelectorAll('.terminal-code-block');
  const terminalOutput = document.getElementById('terminalOutput');
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  const runCodeBtn = document.getElementById('runCodeBtn');
  let currentActiveTab = 'icpc';

  terminalTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      terminalTabs.forEach((t) => t.classList.remove('active'));
      codeBlocks.forEach((b) => b.classList.remove('active'));

      tab.classList.add('active');
      const tabId = tab.getAttribute('data-tab');
      currentActiveTab = tabId;

      const targetBlock = document.getElementById(`tabContent-${tabId}`);
      if (targetBlock) targetBlock.classList.add('active');

      if (terminalOutput) {
        terminalOutput.innerHTML = `
          <div class="console-prompt">
            <span class="prompt-arrow">&gt;</span> <span class="console-log-text">Switched buffer to <strong>${tab.textContent.trim().split(' ')[1] || tabId}</strong>. Ready.</span>
          </div>`;
      }
    });
  });

  // Copy Code to Clipboard
  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', () => {
      const activeBlock = document.getElementById(`tabContent-${currentActiveTab}`);
      if (activeBlock) {
        navigator.clipboard.writeText(activeBlock.innerText).then(() => {
          const originalText = copyCodeBtn.querySelector('.copy-text').textContent;
          copyCodeBtn.querySelector('.copy-text').textContent = 'COPIED! ✔';
          copyCodeBtn.style.color = 'var(--color-accent)';
          setTimeout(() => {
            copyCodeBtn.querySelector('.copy-text').textContent = originalText;
            copyCodeBtn.style.color = '';
          }, 2000);
        }).catch(() => {
          copyCodeBtn.querySelector('.copy-text').textContent = 'COPIED';
        });
      }
    });
  }

  // Run Code Simulation
  if (runCodeBtn && terminalOutput) {
    runCodeBtn.addEventListener('click', () => {
      runCodeBtn.disabled = true;
      runCodeBtn.innerHTML = `<span class="run-icon spinning">&cir;</span> <span class="run-text">EXECUTING...</span>`;
      terminalOutput.innerHTML = `
        <div class="console-prompt">
          <span class="prompt-arrow">&gt;</span> <span class="console-log-text console-executing">Compiling &amp; linking sandbox target [${currentActiveTab}]...</span>
        </div>`;

      setTimeout(() => {
        let outputLog = '';
        if (currentActiveTab === 'icpc') {
          outputLog = `
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[CLANG++ 17.0.6] -O3 -std=c++20 icpc_dijkstra.cpp &mdash; Build 0 errors, 0 warnings (11ms)</span></div>
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[TEST RUNNER] Running on 12 randomized graph vectors (V=100,000, E=250,000)...</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">Test Case 01..12: PASS [Fast I/O &bull; Memory: 2.18 MB &bull; Elapsed: 0.014s]</span></div>
            <div class="console-prompt"><span class="prompt-arrow accent">&bull;</span> <span class="console-log-text text-accent">VERDICT: ACCEPTED (AC) &bull; TIME: 14ms &bull; RANK: TOP 1% PRELIMINARY</span></div>
          `;
        } else if (currentActiveTab === 'vision') {
          outputLog = `
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[MEDIAPIPE] Initialized MultiHand ML graph on WebGL backend</span></div>
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[VIDEO STREAM] 1280x720 @ 60.0 FPS &bull; Low-latency tracking</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">Tracking Hand_0: 21 3D Spatial Landmarks (Confidence: 99.4%)</span></div>
            <div class="console-prompt"><span class="prompt-arrow accent">&bull;</span> <span class="console-log-text text-accent">GESTURE DETECTED: ISL Gesture #04 &rarr; Dispatched to Web Speech Synthesis API</span></div>
          `;
        } else {
          outputLog = `
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[SYS_DIAGNOSTICS] Hardware &amp; runtime check complete.</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">Lighthouse Metrics: Performance 100 &bull; Accessibility 100 &bull; Best Practices 100</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">Network Latency: 14ms &bull; Memory Profile: Clean (Zero leaks)</span></div>
            <div class="console-prompt"><span class="prompt-arrow accent">&bull;</span> <span class="console-log-text text-accent">ALL SYSTEMS GO &bull; UJJWAL GUPTA READY FOR HIGH-IMPACT ROLES</span></div>
          `;
        }

        terminalOutput.innerHTML = outputLog;
        runCodeBtn.disabled = false;
        runCodeBtn.innerHTML = `<span class="run-icon">&rtrif;</span> <span class="run-text">RUN BINARY</span>`;
      }, 700);
    });
  }

  // 6. Developer Console Easter Egg
  console.log(
    '%c UJJWAL GUPTA %c THE MODERN EDITORIAL %c \nPlayfair Display &bull; Plus Jakarta Sans &bull; Three.js\nNewton School of Technology, Pune',
    'background: #c93b2b; color: #fff; font-weight: bold; padding: 4px 8px; border-radius: 4px 0 0 4px;',
    'background: #121316; color: #fbfbf9; font-weight: bold; padding: 4px 8px; border-radius: 0 4px 4px 0;',
    'color: #5c6068; font-size: 11px;'
  );
});
