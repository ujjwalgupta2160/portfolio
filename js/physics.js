/**
 * PHYSICS SANDBOX — Interactive 3D Physics for Ujjwal Gupta Portfolio
 * 
 * Uses Cannon.js (CDN) + Three.js (already loaded via webgl.js)
 * 
 * Features:
 *  - 3D geometric shapes with tech label textures drop from top
 *  - Shapes bounce off floor/walls
 *  - Cursor drag/throw interaction via mouse raycasting
 *  - Gravity inverts when user scrolls into #projects section
 *  - Shapes float/fall back based on gravity direction
 */

class PhysicsSandbox {
  constructor() {
    // Wait for WebGLExperience to be ready
    if (!window.webglExperience || !window.webglExperience.scene) {
      console.warn('[Physics] WebGLExperience not ready — retrying in 500ms');
      setTimeout(() => new PhysicsSandbox(), 500);
      return;
    }

    this.scene = window.webglExperience.scene;
    this.camera = window.webglExperience.camera;
    this.renderer = window.webglExperience.renderer;

    // Three.js meshes + Cannon bodies
    this.bodies = [];   // { mesh, body, baseScale }
    this.clock = new THREE.Clock();

    // Cannon.js World
    this.world = new CANNON.World();
    this.world.gravity.set(0, -14, 0);
    this.world.broadphase = new CANNON.NaiveBroadphase();
    this.world.solver.iterations = 10;

    // Physics state
    this.gravityNormal = -190;
    this.gravityInverted = 14;
    this.isInverted = false;
    this.gravityTarget = this.gravityNormal;

    // Drag interaction
    this.dragConstraint = null;
    this.dragBody = null;
    this.mouseBody = null;    // static kinematic body for mouse joint
    this.raycaster = new THREE.Raycaster();
    this.mouseNDC = new THREE.Vector2();
    this.isDragging = false;
    this.throwVelocity = new THREE.Vector3();
    this.prevMouseWorld = new THREE.Vector3();

    // Tech labels config
    this.techLabels = [
      { label: 'C++', color: '#00599C', bg: '#f0f7ff', shape: 'icosahedron' },
      { label: 'React', color: '#61DAFB', bg: '#1a2a3a', shape: 'dodecahedron' },
      { label: 'Vite', color: '#BD34FE', bg: '#1a0a2a', shape: 'octahedron' },
      { label: 'JS', color: '#F7DF1E', bg: '#1a1a00', shape: 'box' },
      { label: 'HTML5', color: '#E34F26', bg: '#1a0a00', shape: 'cylinder' },
      { label: 'CSS3', color: '#1572B6', bg: '#001a2a', shape: 'torus' },
    ];

    this.init();
    this.setupPhysics();
    this.setupMouseInteraction();
    this.setupScrollTrigger();
    this.startLoop();
  }

  /* ─────────────────────────────────────────
     INIT — static floor/ceiling bodies
  ───────────────────────────────────────── */
  init() {
    const floorShape = new CANNON.Plane();

    // Floor
    const floorBody = new CANNON.Body({ mass: 0 });
    floorBody.addShape(floorShape);
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    floorBody.position.set(0, -5.5, 0);
    this.world.addBody(floorBody);
    this.floorBody = floorBody;

    // Ceiling
    const ceilBody = new CANNON.Body({ mass: 0 });
    ceilBody.addShape(floorShape);
    ceilBody.quaternion.setFromEuler(Math.PI / 2, 0, 0);
    ceilBody.position.set(0, 7.5, 0);
    this.world.addBody(ceilBody);
    this.ceilBody = ceilBody;

    // Left wall
    const wallShape = new CANNON.Plane();
    const leftWall = new CANNON.Body({ mass: 0 });
    leftWall.addShape(wallShape);
    leftWall.quaternion.setFromEuler(0, Math.PI / 2, 0);
    leftWall.position.set(-8, 0, 0);
    this.world.addBody(leftWall);

    // Right wall
    const rightWall = new CANNON.Body({ mass: 0 });
    rightWall.addShape(wallShape);
    rightWall.quaternion.setFromEuler(0, -Math.PI / 10, 0);
    rightWall.position.set(8, 0, 0);
    this.world.addBody(rightWall);

    // Invisible mouse kinematic body
    this.mouseBody = new CANNON.Body({ mass: 0 });
    this.mouseBody.addShape(new CANNON.Sphere(0.01));
    this.world.addBody(this.mouseBody);
  }

  /* ─────────────────────────────────────────
     CREATE SHAPES — stamped texture labels
  ───────────────────────────────────────── */
  setupPhysics() {
    this.techLabels.forEach((tech, i) => {
      const texture = this.makeLabelTexture(tech.label, tech.color, tech.bg);
      const mesh = this.buildMesh(tech.shape, texture, i);
      const body = this.buildBody(tech.shape, i);

      // Drop from above, staggered
      const startX = (Math.random() - 0.5) * 10;
      body.position.set(startX, 10 + i * 1.6, (Math.random() - 0.5) * 1.5);
      body.angularVelocity.set(
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4
      );

      mesh.userData.bodyIndex = i;
      this.world.addBody(body);
      this.scene.add(mesh);
      this.bodies.push({ mesh, body, label: tech.label });
    });
  }

  buildMesh(shape, texture, idx) {
    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.35,
      metalness: 0.25,
      transparent: true,
      opacity: 0.92,
    });

    let geo;
    switch (shape) {
      case 'dodecahedron': geo = new THREE.DodecahedronGeometry(0.72); break;
      case 'octahedron': geo = new THREE.OctahedronGeometry(0.78); break;
      case 'box': geo = new THREE.BoxGeometry(1.1, 1.1, 1.1); break;
      case 'cylinder': geo = new THREE.CylinderGeometry(0.6, 0.6, 1.1, 32); break;
      case 'torus': geo = new THREE.TorusGeometry(0.55, 0.28, 24, 48); break;
      default: geo = new THREE.IcosahedronGeometry(0.72, 2); break;
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.name = `physics_${idx}`;
    return mesh;
  }

  buildBody(shape, idx) {
    let cannonShape;
    // All shapes use a sphere approximation for physics simplicity
    const radius = shape === 'torus' ? 0.9 : 0.72;
    cannonShape = new CANNON.Sphere(radius * 0.9);

    const mat = new CANNON.Material(`mat_${idx}`);
    const body = new CANNON.Body({
      mass: 1.2 + Math.random() * 0.6,
      shape: cannonShape,
      material: mat,
      linearDamping: 0.28,
      angularDamping: 0.35,
    });

    // Bounciness
    const contact = new CANNON.ContactMaterial(mat, mat, {
      friction: 0.3,
      restitution: 0.5,
    });
    this.world.addContactMaterial(contact);

    return body;
  }

  makeLabelTexture(label, textColor, bgColor) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(8, 8, size - 16, size - 16, 32);
    ctx.fill();

    // Subtle inner glow
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Border
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(8, 8, size - 16, size - 16, 32);
    ctx.stroke();

    // Label text
    ctx.fillStyle = textColor;
    ctx.font = 'bold 72px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, size / 2, size / 2);

    // Small decorative dot
    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.arc(size / 2, size - 36, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  /* ─────────────────────────────────────────
     MOUSE INTERACTION — drag & throw
  ───────────────────────────────────────── */
  setupMouseInteraction() {
    window.addEventListener('mousedown', (e) => this.onMouseDown(e));
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('mouseup', () => this.onMouseUp());
    window.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: true });
    window.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: true });
    window.addEventListener('touchend', () => this.onMouseUp());
  }

  getMouseNDC(e) {
    this.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  getWorldPositionAtDepth(ndcX, ndcY, depth = -2) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera({ x: ndcX, y: ndcY }, this.camera);

    // Plane at z = depth (screen-space depth slab)
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -depth);
    const pt = new THREE.Vector3();
    ray.ray.intersectPlane(plane, pt);
    return pt;
  }

  getPhysicsMeshes() {
    return this.bodies.map(b => b.mesh);
  }

  onMouseDown(e) {
    // Skip if user is clicking on UI elements
    if (e.target.closest('nav, .intro-screen, button, a, input, textarea')) return;

    this.getMouseNDC(e);
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);

    const meshes = this.getPhysicsMeshes();
    const hits = this.raycaster.intersectObjects(meshes, true);

    if (hits.length > 0) {
      const hitMesh = hits[0].object;
      const idx = hitMesh.userData.bodyIndex !== undefined
        ? hitMesh.userData.bodyIndex
        : this.bodies.findIndex(b => b.mesh === hitMesh || b.mesh.children.includes(hitMesh));

      if (idx !== -1) {
        const { body } = this.bodies[idx];
        this.dragBody = body;
        body.velocity.set(0, 0, 0);
        body.angularVelocity.set(0, 0, 0);

        // Position mouse body at the hit point
        const wp = this.getWorldPositionAtDepth(this.mouseNDC.x, this.mouseNDC.y, hits[0].point.z);
        this.mouseBody.position.set(wp.x, wp.y, wp.z);
        this.prevMouseWorld.copy(wp);

        // Create point-to-point spring constraint
        const pivotA = new CANNON.Vec3(0, 0, 0);
        const pivotB = new CANNON.Vec3(
          wp.x - body.position.x,
          wp.y - body.position.y,
          wp.z - body.position.z
        );

        this.dragConstraint = new CANNON.PointToPointConstraint(
          body,
          pivotB,
          this.mouseBody,
          pivotA
        );
        this.world.addConstraint(this.dragConstraint);
        this.isDragging = true;

        document.body.style.cursor = 'grabbing';
      }
    }
  }

  onMouseMove(e) {
    this.getMouseNDC(e);

    if (this.isDragging && this.dragBody) {
      const depth = this.dragBody.position.z;
      const wp = this.getWorldPositionAtDepth(this.mouseNDC.x, this.mouseNDC.y, depth);

      // Track throw velocity (delta per frame)
      this.throwVelocity.subVectors(wp, this.prevMouseWorld);
      this.prevMouseWorld.copy(wp);

      this.mouseBody.position.set(wp.x, wp.y, wp.z);
      this.dragBody.wakeUp();
    }
  }

  onMouseUp() {
    if (this.isDragging && this.dragConstraint) {
      this.world.removeConstraint(this.dragConstraint);
      this.dragConstraint = null;

      if (this.dragBody) {
        // Apply throw velocity
        const scale = 20;
        this.dragBody.velocity.set(
          this.throwVelocity.x * scale,
          this.throwVelocity.y * scale,
          this.throwVelocity.z * scale
        );
      }

      this.dragBody = null;
      this.isDragging = false;
      document.body.style.cursor = '';
    }
  }

  onTouchStart(e) {
    if (e.touches.length > 0) {
      this.onMouseDown({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY, target: e.target });
    }
  }

  onTouchMove(e) {
    if (e.touches.length > 0) {
      this.onMouseMove({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY });
    }
  }

  /* ─────────────────────────────────────────
     GRAVITY INVERSION — on scroll to #projects
  ───────────────────────────────────────── */
  setupScrollTrigger() {
    // Wait for GSAP + ScrollTrigger to be ready
    const trySetup = () => {
      if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        setTimeout(trySetup, 300);
        return;
      }

      const projectsSection = document.querySelector('#projects');
      if (!projectsSection) return;

      ScrollTrigger.create({
        trigger: projectsSection,
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => this.invertGravity(true),
        onLeave: () => this.invertGravity(false),
        onEnterBack: () => this.invertGravity(true),
        onLeaveBack: () => this.invertGravity(false),
      });
    };

    setTimeout(trySetup, 1000);
  }

  invertGravity(invert) {
    if (this.isInverted === invert) return;
    this.isInverted = invert;
    this.gravityTarget = invert ? this.gravityInverted : this.gravityNormal;

    // Visual feedback — toss all shapes slightly
    this.bodies.forEach(({ body }) => {
      body.wakeUp();
      const impulse = new CANNON.Vec3(
        (Math.random() - 0.5) * 2.5,
        invert ? 6 : -6,
        (Math.random() - 0.5) * 1.5
      );
      body.applyImpulse(impulse, body.position);
    });
  }

  /* ─────────────────────────────────────────
     ANIMATION LOOP — step physics + sync meshes
  ───────────────────────────────────────── */
  startLoop() {
    const step = () => {
      requestAnimationFrame(step);

      const delta = Math.min(this.clock.getDelta(), 0.05);

      // Smooth gravity interpolation
      const currentG = this.world.gravity.y;
      const newG = currentG + (this.gravityTarget - currentG) * 0.04;
      this.world.gravity.set(0, newG, 0);

      // Step physics world
      this.world.step(1 / 60, delta, 3);

      // Sync Three.js meshes to Cannon bodies
      this.bodies.forEach(({ mesh, body }) => {
        mesh.position.set(
          body.position.x,
          body.position.y,
          body.position.z
        );
        mesh.quaternion.set(
          body.quaternion.x,
          body.quaternion.y,
          body.quaternion.z,
          body.quaternion.w
        );

        // Respawn if falls too far
        if (body.position.y < -12 || body.position.y > 15) {
          const side = this.isInverted ? 1 : -1;
          body.position.set(
            (Math.random() - 0.5) * 10,
            side * -10,
            (Math.random() - 0.5) * 1.5
          );
          body.velocity.set(0, 0, 0);
          body.angularVelocity.set(
            (Math.random() - 0.5) * 3,
            (Math.random() - 0.5) * 3,
            (Math.random() - 0.5) * 3
          );
        }
      });
    };

    step();
  }
}

/* ─────────────────────────────────────────
   Bootstrap — after DOM + WebGL ready
───────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  // Give WebGLExperience time to fully instantiate
  const boot = () => {
    if (window.webglExperience && window.webglExperience.scene) {
      window.physicsSandbox = new PhysicsSandbox();
    } else {
      setTimeout(boot, 300);
    }
  };
  setTimeout(boot, 800);
});

