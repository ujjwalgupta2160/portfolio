/**
 * ANOMALY — WebGL Interactive Background Engine for Ujjwal Gupta
 * Modern Editorial (High-End Agency Aesthetic - Light Theme):
 * - 60% Warm Alabaster / Ivory (#FBFBF9)
 * - 30% Deep Charcoal Noir (#121316)
 * - 10% Venetian Crimson (#C93B2B)
 * - Sculptural Pearlescent Simplex Noise Mesh & Physics
 */

class WebGLExperience {
  constructor() {
    this.container = document.getElementById('webgl-container');
    this.canvas = document.getElementById('webgl-canvas');

    if (!this.canvas) return;

    // Viewport & Settings
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);

    // Mouse Tracking with Spring/Inertia
    this.mouse = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      normalizedX: 0,
      normalizedY: 0,
      speed: 0
    };

    // Scroll Interpolation
    this.scrollY = 0;
    this.scrollProgress = 0;

    // Active Color Accent (Defaults to Venetian Crimson #C93B2B)
    this.currentColor = new THREE.Color(0xc93b2b);
    this.targetColor = new THREE.Color(0xc93b2b);
    this.targetNoiseAmp = 0.35;

    // Init Three.js Scene
    this.init();
    this.createLights();
    this.createMorphingCore();
    this.createParticleConstellation();
    this.setupEventListeners();
    this.render();
  }

  init() {
    // Scene
    this.scene = new THREE.Scene();

    // Camera with Cinematic FOV
    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 0, 7);

    // Renderer configured for Light Theme (#FBFBF9)
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setClearColor(0xfbfbf9, 1);

    this.clock = new THREE.Clock();
  }

  createLights() {
    // Warm Ambient Light
    this.ambientLight = new THREE.AmbientLight(0xf4f4f0, 2.5);
    this.scene.add(this.ambientLight);

    // Key Light (Venetian Crimson)
    this.keyLight = new THREE.DirectionalLight(0xc93b2b, 3.2);
    this.keyLight.position.set(5, 5, 5);
    this.scene.add(this.keyLight);

    // Sculptural Deep Rim Light (Deep Noir)
    this.rimLight = new THREE.DirectionalLight(0x121316, 2.0);
    this.rimLight.position.set(-5, -5, -2);
    this.scene.add(this.rimLight);

    // Subtle Point Glow
    this.pointLight = new THREE.PointLight(0xc93b2b, 3.5, 15);
    this.pointLight.position.set(0, 0, 2);
    this.scene.add(this.pointLight);
  }

  createMorphingCore() {
    // High-density Icosahedron for fluid vertex displacement
    const geometry = new THREE.IcosahedronGeometry(2.2, 48);

    // Custom GLSL Shader Material for Editorial Pearlescent Liquid Geometry
    this.coreMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uNoiseFreq: { value: 0.75 },
        uNoiseAmp: { value: 0.35 },
        uAccentColor: { value: this.currentColor },
        uBaseColor: { value: new THREE.Color(0xf5f5f0) }, // Alabaster Base
        uSecondaryColor: { value: new THREE.Color(0x2d3139) }, // Sculptural Graphite
        uMouseFactor: { value: 0.0 }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uNoiseFreq;
        uniform float uNoiseAmp;
        uniform float uMouseFactor;
        
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying float vDisplacement;

        // Classical 3D Simplex Noise algorithm
        vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
        vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

        float snoise(vec3 v){
          const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
          const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

          vec3 i  = floor(v + dot(v, C.yyy) );
          vec3 x0 = v - i + dot(i, C.xxx) ;

          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min( g.xyz, l.zxy );
          vec3 i2 = max( g.xyz, l.zxy );

          vec3 x1 = x0 - i1 + 1.0 * C.xxx;
          vec3 x2 = x0 - i2 + 2.0 * C.xxx;
          vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

          i = mod(i, 289.0 );
          vec4 p = permute( permute( permute(
                    i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                  + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                  + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

          float n_ = 0.142857142857;
          vec3  ns = n_ * D.wyz - D.xzx;

          vec4 j = p - 49.0 * floor(p * ns.z *ns.z);

          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_ );

          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);

          vec4 b0 = vec4( x.xy, y.xy );
          vec4 b1 = vec4( x.zw, y.zw );

          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));

          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

          vec3 p0 = vec3(a0.xy,h.x);
          vec3 p1 = vec3(a0.zw,h.y);
          vec3 p2 = vec3(a1.xy,h.z);
          vec3 p3 = vec3(a1.zw,h.w);

          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
          p0 *= norm.x;
          p1 *= norm.y;
          p2 *= norm.z;
          p3 *= norm.w;

          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                        dot(p2,x2), dot(p3,x3) ) );
        }

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;

          float noise = snoise(position * uNoiseFreq + vec3(uTime * 0.45));
          float noise2 = snoise(position * (uNoiseFreq * 2.1) - vec3(uTime * 0.3));
          
          float totalDisplacement = (noise * 0.7 + noise2 * 0.3) * (uNoiseAmp + uMouseFactor * 0.25);
          vDisplacement = totalDisplacement;

          vec3 newPosition = position + normal * totalDisplacement;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uAccentColor;
        uniform vec3 uBaseColor;
        uniform vec3 uSecondaryColor;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying float vDisplacement;

        void main() {
          vec3 viewDirection = normalize(cameraPosition - vPosition);
          
          // Fresnel rim lighting for delicate tactile edge definitions
          float fresnel = dot(viewDirection, vNormal);
          fresnel = clamp(1.0 - fresnel, 0.0, 1.0);
          float fresnelPow = pow(fresnel, 2.6);

          // Specular light calculations
          vec3 lightDir = normalize(vec3(1.0, 2.0, 2.0));
          float diffuse = max(dot(vNormal, lightDir), 0.0);

          // Sculptural shading on light background
          vec3 baseMix = mix(uBaseColor, uSecondaryColor, (1.0 - diffuse) * 0.35);
          vec3 finalColor = mix(baseMix, uAccentColor, fresnelPow * 0.95 + vDisplacement * 0.55);

          gl_FragColor = vec4(finalColor, 0.92);
        }
      `,
      transparent: true,
      wireframe: false
    });

    this.coreMesh = new THREE.Mesh(geometry, this.coreMaterial);
    this.scene.add(this.coreMesh);

    // Wireframe Outer Cage for technical 30% Charcoal aesthetic
    const wireGeometry = new THREE.IcosahedronGeometry(2.26, 12);
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: 0x121316,
      wireframe: true,
      transparent: true,
      opacity: 0.06
    });
    this.wireMesh = new THREE.Mesh(wireGeometry, wireMaterial);
    this.scene.add(this.wireMesh);
  }

  createParticleConstellation() {
    // 2,500 Star/Dust Particles orbiting with depth
    const particleCount = 2500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const r = 3.5 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i] = r * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = r * Math.cos(phi);

      scales[i / 3] = Math.random() * 0.04 + 0.01;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    // Particle Material with subtle warmth on light background
    this.particleMaterial = new THREE.PointsMaterial({
      size: 0.038,
      color: 0xc93b2b,
      transparent: true,
      opacity: 0.45,
      blending: THREE.NormalBlending
    });

    this.particles = new THREE.Points(geometry, this.particleMaterial);
    this.scene.add(this.particles);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onResize());

    window.addEventListener('mousemove', (e) => {
      this.mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
      this.mouse.normalizedX = e.clientX / window.innerWidth;
      this.mouse.normalizedY = e.clientY / window.innerHeight;
    });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        this.mouse.targetX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        this.mouse.targetY = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
      }
    }, { passive: true });
  }

  onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  // Public method called by Project Card Hover & Section triggers
  setAccentColor(hexColor, noiseAmp = 0.35) {
    this.targetColor.set(hexColor);
    this.targetNoiseAmp = noiseAmp;
    document.documentElement.style.setProperty('--active-project-accent', hexColor);
  }

  // Public method called by Lenis scroll callback
  updateScroll(scrollY, progress) {
    this.scrollY = scrollY;
    this.scrollProgress = progress;
  }

  render() {
    requestAnimationFrame(() => this.render());

    const elapsedTime = this.clock.getElapsedTime();

    // Smooth Mouse Lerping
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    // Smooth Color Interpolation
    this.currentColor.lerp(this.targetColor, 0.06);
    this.keyLight.color.copy(this.currentColor);
    this.pointLight.color.copy(this.currentColor);
    this.particleMaterial.color.copy(this.currentColor);
    this.coreMaterial.uniforms.uAccentColor.value = this.currentColor;

    // Update Uniforms
    this.coreMaterial.uniforms.uTime.value = elapsedTime;
    this.coreMaterial.uniforms.uNoiseAmp.value += (this.targetNoiseAmp - this.coreMaterial.uniforms.uNoiseAmp.value) * 0.05;
    this.coreMaterial.uniforms.uMouseFactor.value = THREE.MathUtils.lerp(
      this.coreMaterial.uniforms.uMouseFactor.value,
      Math.abs(this.mouse.x) + Math.abs(this.mouse.y),
      0.05
    );

    // Mesh Rotations with Dynamic Inertia
    if (this.coreMesh) {
      this.coreMesh.rotation.y = elapsedTime * 0.15 + this.mouse.x * 0.6;
      this.coreMesh.rotation.x = elapsedTime * 0.1 + this.mouse.y * 0.6;

      this.coreMesh.position.y = -this.scrollProgress * 4.5 + Math.sin(elapsedTime * 0.8) * 0.15;
      this.coreMesh.position.x = Math.sin(this.scrollProgress * Math.PI) * 1.5;
    }

    if (this.wireMesh) {
      this.wireMesh.rotation.y = -elapsedTime * 0.08 - this.mouse.x * 0.4;
      this.wireMesh.rotation.z = elapsedTime * 0.05;
      this.wireMesh.position.copy(this.coreMesh.position);
    }

    if (this.particles) {
      this.particles.rotation.y = -elapsedTime * 0.03;
      this.particles.rotation.x = elapsedTime * 0.02 + this.mouse.y * 0.2;
    }

    // Camera Subtle Parallax Drift
    this.camera.position.x += (this.mouse.x * 0.5 - this.camera.position.x) * 0.05;
    this.camera.position.y += (this.mouse.y * 0.5 - this.camera.position.y) * 0.05;
    this.camera.lookAt(0, this.coreMesh ? this.coreMesh.position.y * 0.5 : 0, 0);

    this.renderer.render(this.scene, this.camera);
  }
}

// Instantiate WebGL Experience globally
window.addEventListener('DOMContentLoaded', () => {
  window.webglExperience = new WebGLExperience();
});
