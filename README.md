# Ujjwal Gupta — The Modern Editorial Portfolio

A high-end agency editorial personal portfolio engineered with fluid WebGL graphics, GPU-accelerated shaders, and physics-based interactions heavily inspired by **[by-kin.com](https://by-kin.com)**, **[lusion.co](https://lusion.co)**, and luxury editorial design studios.

---

## 🌾 Tactile Texture & Grain (Inspired by by-kin.com)

- **Tactile Architectural Paper Noise**: An ultra-fine procedural fractal noise overlay (`mix-blend-mode: multiply`) applied across the entire viewport.
- **Physical Materiality**: Replicates the physical tactile quality of architectural paper, concrete, and fine print, breaking digital banding and adding analog depth.
- **Organic Micro-Jitter Animation**: Runs an 8-step kinetic film stock jitter (`@keyframes kinGrainJitter`) to give the page a subtle, living texture, with automatic respect for `prefers-reduced-motion`.

---

## 🚪 Cinematic Sliding Intro & Ambient Sound Engine

- **Keyboard & Button Entry**:
  - Press the **`[Enter ↵]` key** on your keyboard or click the magnetic **"ENTER THE FOLIO &rarr;"** button to enter.
  - Features an intuitive key indicator badge (`[ ENTER ↵ ]`) and a **"SKIP INTRO &rarr;"** bypass button.
  - Triggers dual editorial split-curtains that slide out left and right in opposite directions (`power4.inOut`).

- **Cinematic Ambient Background Audio (Mixkit & Web Audio Engine)**:
  - **Mixkit Integration**: Pre-configured to play curated ambient cinematic tracks (e.g. from [mixkit.co](https://mixkit.co/free-stock-music/ambient/)). Place your downloaded ambient track as `./audio/ambient.mp3`.
  - **Zero-Failure Fallback**: If an audio file is absent or blocked by CORS/network policies, the site automatically activates a lush, procedural multi-harmonic ambient soundscape synthesized via the native **Web Audio API** (warm low-frequency pad + fifth harmonics + slow breathing LFO filter modulation).
  - **Equalizer Controls**: Interactive sound player toggle pill in the intro screen and the global site header (`SOUND ON / SOUND MUTED`) with animated audio wave bars.

---

## 🏆 Notable Achievements & Milestones with Dynamic Background

The Notable Achievements & Milestones section features a dedicated **dynamic computational background animation**:
- **Real-Time Algorithmic Graph Canvas**: Floating nodes computing and dynamically drawing Euclidean distance edges in real-time, representing ICPC graph algorithms and computational geometry.
- **Mouse Proximity Repulsion**: Moving the mouse over the achievements section repels and dynamically re-wires the node network.
- **3D WebGL Matrix Transmutation**: Scrolling into the section signals the Three.js scene to transmute the 3D core into an algorithmic crystalline wireframe mode (`#0F4C81` Prussian Blue).
- **Corner Vector Ornaments**: Interactive graph topology and radial coordinate ornaments on the ICPC and National Entrances cards.

---

## 🏛️ The Modern Editorial Design System (Light Theme)

| Ratio | Role | Palette & Hex | Implementation |
|---|---|---|---|
| **60%** | **Dominant Base** | Warm Alabaster / Ivory (`#FBFBF9`, `#FFFFFF`) | WebGL canvas clearing, spacious editorial margins, card surfaces |
| **30%** | **Secondary Structure** | Deep Charcoal Noir (`#121316`) & Warm Slate (`#5C6068`) | High-contrast typography, hairline borders, wireframe geometry |
| **10%** | **Accent Catalyst** | Refined Venetian Crimson (`#C93B2B`) | Interactive cursor dot, magnetic buttons, highlight accents, hover states |

### ✒️ High-End Agency Typography Pairing

- **Headings**: **`Playfair Display`** — High-contrast luxury serif with deliberate italicized accent words (*Gupta*, *Creative*, *Algorithmic*, *Achievements*, *Sign Language*, *Conversation*) for an expensive, designer touch.
- **Body & Interface**: **`Plus Jakarta Sans`** — Geometric sans-serif balancing the serif with clean legibility across screens.
- **Telemetry & Technical**: **`JetBrains Mono`** — Monospace precision for engineering tags and coordinates.

---

## ⚡ Portfolio Content & Architecture

1. **Hero Section**:
   - Massive editorial headline: **Ujjwal *Gupta*.** with real-time 3D tilt and mouse distortion.
   - Sub-headline: ***Creative* Developer & *Algorithmic* Problem Solver**.
   - Pearlescent 3D WebGL core on a warm ivory canvas with subtle orbiting particles.

2. **About & Journey (Asymmetric Editorial Layout)**:
   - First-year CS student at **Newton School of Technology, Pune**, currently in an intense exploratory phase.
   - Active open-source enthusiast and **Hacktoberfest** contributor learning through community code reviews.

3. **Notable Achievements**:
   - **ICPC Competitor Card**: $O(N \log N)$ C++ algorithmic problem-solving in the preliminary round.
   - **Top Tier Aspirant Card**: Qualification of premier National Engineering Entrances (**JEE Main**, **COMEDK**, **VITEEE**).

4. **Featured Projects**:
   - **Uni-Sign — *Sign Language* Recognition & Speech Synthesis** (React 19, Vite, MediaPipe, Web Speech API).
   - **Interactive *Developer* Portfolio** (HTML5, CSS3, JavaScript, Responsive Design).

5. **Interactive Contact Box & Direct Email**:
   - **Modern Editorial Contact Box**: Interactive direct inquiry form with topic tags (*Collaboration*, *Internship / Role*, *Open Source*, *Saying Hi*), text fields, and instant pre-filled dispatch.
   - **Massive Typography Email**: Magnetic CTA button for `ujjwalgupta2160@gmail.com`.
   - **Social Signals**: Minimalist SVG links to GitHub (`github.com/ujjwalgupta2160`) and LinkedIn (`linkedin.com/in/ujjwal-gupta-59076a439`).

---

## 🚀 Quick Start

Run the site using any static web server:

```bash
# Option A: Zero-install via npx serve
npx serve .

# Option B: Python 3 built-in HTTP server
python3 -m http.server 8000
```
Open `http://localhost:3000` (or `http://localhost:8000`) in your browser. Press **Enter ↵** to unveil the site!
