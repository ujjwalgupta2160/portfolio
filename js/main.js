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
  const activeTabEl = document.querySelector('.terminal-tab.active');
  let currentActiveTab = activeTabEl ? activeTabEl.getAttribute('data-tab') : 'python';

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
        const cleanParts = tab.textContent.replace(/\s+/g, ' ').trim().split(' ');
        const fileName = cleanParts[1] || tabId;
        terminalOutput.innerHTML = `
          <div class="console-prompt">
            <span class="prompt-arrow">&gt;</span> <span class="console-log-text">Switched buffer to <strong>${fileName}</strong>. Ready.</span>
          </div>`;
      }
    });
  });

  // Copy Code to Clipboard (with file:// fallback)
  if (copyCodeBtn) {
    const showCopiedState = () => {
      const copyTextEl = copyCodeBtn.querySelector('.copy-text');
      if (!copyTextEl) return;
      const originalText = copyTextEl.textContent;
      copyTextEl.textContent = 'COPIED! ✔';
      copyCodeBtn.style.color = 'var(--color-accent)';
      setTimeout(() => {
        copyTextEl.textContent = originalText;
        copyCodeBtn.style.color = '';
      }, 2000);
    };

    copyCodeBtn.addEventListener('click', () => {
      const activeBlock = document.getElementById(`tabContent-${currentActiveTab}`);
      if (!activeBlock) return;
      const text = activeBlock.innerText;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(showCopiedState).catch(() => {
          fallbackCopy(text);
          showCopiedState();
        });
      } else {
        fallbackCopy(text);
        showCopiedState();
      }
    });
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      // ignore
    }
    document.body.removeChild(ta);
  }

  // Run Code Simulation
  if (runCodeBtn && terminalOutput) {
    runCodeBtn.addEventListener('click', () => {
      runCodeBtn.disabled = true;
      runCodeBtn.innerHTML = `<span class="run-icon spinning">&cir;</span> <span class="run-text">EXECUTING...</span>`;
      terminalOutput.innerHTML = `
        <div class="console-prompt">
          <span class="prompt-arrow">&gt;</span> <span class="console-log-text console-executing">Executing sandbox target [${currentActiveTab}]...</span>
        </div>`;

      setTimeout(() => {
        let outputLog = '';
        if (currentActiveTab === 'python') {
          outputLog = `
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[PYTHON 3.12] python3 model_pipeline.py --stream webcam_feed --models mediapipe_vision speech_synthesizer</span></div>
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[CORE] Initializing pipeline on stream: webcam_feed</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">[INFERENCE] mediapipe_vision -&gt; Gesture #04 (ISL) (conf: 99.4%, 9.8ms)</span></div>
            <div class="console-prompt"><span class="prompt-arrow accent">&bull;</span> <span class="console-log-text text-accent">[CLI] Dispatched result to Web Speech &amp; terminal interfaces successfully.</span></div>
          `;
        } else if (currentActiveTab === 'icpc') {
          outputLog = `
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[CLANG++ 17.0.6] -O3 -std=c++20 icpc_dijkstra.cpp &mdash; Build 0 errors, 0 warnings (11ms)</span></div>
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[TEST RUNNER] Running on 12 randomized graph vectors (V=100,000, E=250,000)...</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">Test Case 01..12: PASS [Fast I/O &bull; Memory: 2.18 MB &bull; Elapsed: 0.014s]</span></div>
            <div class="console-prompt"><span class="prompt-arrow accent">&bull;</span> <span class="console-log-text text-accent">VERDICT: ACCEPTED (AC) &bull; TIME: 14ms &bull; RANK: TOP 1% PRELIMINARY</span></div>
          `;
        } else {
          outputLog = `
            <div class="console-prompt"><span class="prompt-arrow">&gt;</span> <span class="console-log-text">[CLI TOOLKIT] bash cli_tools.sh &mdash; NST Pune Environment Diagnostics</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">PRIMARY: Python 3.12 | SECONDARY: C++20 | WEB: HTML5 &bull; CSS3 &bull; JS</span></div>
            <div class="console-prompt"><span class="prompt-arrow success">&check;</span> <span class="console-log-text text-success">MODELS: MediaPipe Hands &bull; Foundation LLMs &bull; Speech APIs</span></div>
            <div class="console-prompt"><span class="prompt-arrow accent">&bull;</span> <span class="console-log-text text-accent">STATUS: HEALTHY &bull; 60 FPS NOMINAL &bull; READY FOR COLLABORATION</span></div>
          `;
        }

        terminalOutput.innerHTML = outputLog;
        runCodeBtn.disabled = false;
        runCodeBtn.innerHTML = `<span class="run-icon">&rtrif;</span> <span class="run-text">RUN BINARY</span>`;
      }, 450);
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
