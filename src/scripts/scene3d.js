/* ==========================================================================
   THREE.JS 3D WEBGL ENGINE
   Renders 3D Wax Envelope, Prominent 3D Birthday Cake & Candles, Floating Particles & Fireworks
   ========================================================================== */

import * as THREE from 'three';

export class Scene3D {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.scene = null;
    this.camera = null;
    this.renderer = null;

    // 3D Objects
    this.envelopeGroup = null;
    this.waxSealMesh = null;
    this.cakeGroup = null;
    this.candleFlames = [];
    this.candleLights = [];
    this.starParticles = null;
    this.fireworkParticles = [];
    this.smokeParticles = [];

    // Animation & State
    this.currentStage = 1;
    this.isCandlesExtinguished = false;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetRotationX = 0;
    this.targetRotationY = 0;

    this.init();
  }

  init() {
    // 1. Scene setup
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x070B19, 0.035);

    // 2. Camera setup
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 0, 10);

    // 3. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Lighting setup
    this.setupLighting();

    // 5. Build 3D Meshes
    this.buildStarField();
    this.buildEnvelope3D();
    this.buildCake3D();

    // 6. Interaction listeners
    this.addEventListeners();

    // 7. Render Loop
    this.animate();
  }

  setupLighting() {
    // Ambient Midnight Velvet Light
    const ambientLight = new THREE.AmbientLight(0x161F3B, 1.4);
    this.scene.add(ambientLight);

    // Warm Gold Key Spotlight
    const mainLight = new THREE.DirectionalLight(0xF4D03F, 3.0);
    mainLight.position.set(5, 8, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    this.scene.add(mainLight);

    // Front Fill Light for Cake Details
    const fillLight = new THREE.PointLight(0xF9E79F, 2.0, 12);
    fillLight.position.set(0, 1, 5);
    this.scene.add(fillLight);

    // Rim Light
    const rimLight = new THREE.PointLight(0xC2185B, 2.5, 15);
    rimLight.position.set(-5, -3, -2);
    this.scene.add(rimLight);
  }

  /* ------------------------------------------------------------------------
     3D Background Starfield & Floating Ambient Gold Dust
     ------------------------------------------------------------------------ */
  buildStarField() {
    const particleCount = 450;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const goldColor = new THREE.Color(0xF9E79F);
    const whiteColor = new THREE.Color(0xFFFFFF);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24;

      const mixedColor = Math.random() > 0.5 ? goldColor : whiteColor;
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    this.starParticles = new THREE.Points(geometry, material);
    this.scene.add(this.starParticles);
  }

  /* ------------------------------------------------------------------------
     Stage 1: 3D Wax Sealed Envelope Mesh
     ------------------------------------------------------------------------ */
  buildEnvelope3D() {
    this.envelopeGroup = new THREE.Group();

    // Metallic Gold Material
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xD4AF37,
      metalness: 0.8,
      roughness: 0.25,
      envMapIntensity: 1.5
    });

    // Dark Velvet Paper Material
    const velvetMaterial = new THREE.MeshStandardMaterial({
      color: 0x0D1429,
      roughness: 0.8,
      metalness: 0.1
    });

    // Envelope Body Box
    const bodyGeo = new THREE.BoxGeometry(4.2, 2.8, 0.15);
    const envelopeBody = new THREE.Mesh(bodyGeo, velvetMaterial);
    envelopeBody.castShadow = true;
    envelopeBody.receiveShadow = true;
    this.envelopeGroup.add(envelopeBody);

    // Gold Bezel Border
    const borderGeo = new THREE.BoxGeometry(4.3, 2.9, 0.12);
    const envelopeBorder = new THREE.Mesh(borderGeo, goldMaterial);
    envelopeBorder.position.z = -0.02;
    this.envelopeGroup.add(envelopeBorder);

    // 3D Wax Seal Stamp (Deep Crimson Wax)
    const sealGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 32);
    const waxMaterial = new THREE.MeshStandardMaterial({
      color: 0x900C3F,
      roughness: 0.3,
      metalness: 0.2
    });
    this.waxSealMesh = new THREE.Mesh(sealGeo, waxMaterial);
    this.waxSealMesh.rotation.x = Math.PI / 2;
    this.waxSealMesh.position.set(0, 0, 0.12);
    this.envelopeGroup.add(this.waxSealMesh);

    // Initial position for Stage 1
    this.envelopeGroup.position.set(0, -0.2, 3.5);
    this.scene.add(this.envelopeGroup);
  }

  /* ------------------------------------------------------------------------
     Stage 2: 3D Multi-Tier Birthday Cake with Flickering Candles
     ------------------------------------------------------------------------ */
  buildCake3D() {
    this.cakeGroup = new THREE.Group();

    // Velvet & Ivory Cake Materials
    const cakeBottomMat = new THREE.MeshStandardMaterial({ color: 0x1B2A5C, roughness: 0.3, metalness: 0.1 });
    const cakeTopMat = new THREE.MeshStandardMaterial({ color: 0xF8F0E2, roughness: 0.25 });
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.9, roughness: 0.15 });

    // Cake Base Stand / Plate
    const plateGeo = new THREE.CylinderGeometry(2.1, 1.8, 0.12, 48);
    const plateMesh = new THREE.Mesh(plateGeo, goldTrimMat);
    plateMesh.position.y = -1.05;
    this.cakeGroup.add(plateMesh);

    // Bottom Tier
    const tier1Geo = new THREE.CylinderGeometry(1.8, 1.8, 1.0, 48);
    const tier1 = new THREE.Mesh(tier1Geo, cakeBottomMat);
    tier1.position.y = -0.5;
    tier1.castShadow = true;
    this.cakeGroup.add(tier1);

    // Bottom Gold Trim Ring
    const ring1Geo = new THREE.TorusGeometry(1.81, 0.05, 16, 48);
    const ring1 = new THREE.Mesh(ring1Geo, goldTrimMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = -1.0;
    this.cakeGroup.add(ring1);

    // Top Tier
    const tier2Geo = new THREE.CylinderGeometry(1.25, 1.25, 0.9, 48);
    const tier2 = new THREE.Mesh(tier2Geo, cakeTopMat);
    tier2.position.y = 0.45;
    tier2.castShadow = true;
    this.cakeGroup.add(tier2);

    // Top Gold Trim Ring
    const ring2Geo = new THREE.TorusGeometry(1.26, 0.05, 16, 48);
    const ring2 = new THREE.Mesh(ring2Geo, goldTrimMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.9;
    this.cakeGroup.add(ring2);

    // Gold Star Sprinkles on Top Tier
    for (let s = 0; s < 12; s++) {
      const starGeo = new THREE.OctahedronGeometry(0.08);
      const starMesh = new THREE.Mesh(starGeo, goldTrimMat);
      const angle = (s / 12) * Math.PI * 2;
      starMesh.position.set(Math.cos(angle) * 1.27, 0.45, Math.sin(angle) * 1.27);
      this.cakeGroup.add(starMesh);
    }

    // Candles Setup (3 Golden Candles)
    const candlePositions = [
      { x: -0.45, z: 0 },
      { x: 0, z: 0.35 },
      { x: 0.45, z: 0 }
    ];

    const candleMat = new THREE.MeshStandardMaterial({ color: 0xF9E79F, metalness: 0.7, roughness: 0.2 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xFF5722 });

    candlePositions.forEach(pos => {
      // Candle stick mesh
      const candleGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.6, 16);
      const candleMesh = new THREE.Mesh(candleGeo, candleMat);
      candleMesh.position.set(pos.x, 1.2, pos.z);
      this.cakeGroup.add(candleMesh);

      // Flame Mesh
      const flameGeo = new THREE.ConeGeometry(0.08, 0.22, 16);
      const flameMesh = new THREE.Mesh(flameGeo, flameMat);
      flameMesh.position.set(pos.x, 1.55, pos.z);
      this.cakeGroup.add(flameMesh);
      this.candleFlames.push(flameMesh);

      // Candle Light
      const candleLight = new THREE.PointLight(0xFF7043, 1.5, 3.5);
      candleLight.position.set(pos.x, 1.6, pos.z);
      this.cakeGroup.add(candleLight);
      this.candleLights.push(candleLight);
    });

    // Initial position (hidden)
    this.cakeGroup.position.set(0, -6, 0);
    this.cakeGroup.scale.set(0.001, 0.001, 0.001);
    this.scene.add(this.cakeGroup);
  }

  /* ------------------------------------------------------------------------
     Trigger Candle Extinguish Smoke & Flame Fade
     ------------------------------------------------------------------------ */
  extinguishCandles() {
    if (this.isCandlesExtinguished) return;
    this.isCandlesExtinguished = true;

    // Fade flame meshes & lights
    this.candleFlames.forEach(flame => {
      flame.scale.set(0.001, 0.001, 0.001);
    });
    this.candleLights.forEach(light => {
      light.intensity = 0;
    });

    // Create Rising Smoke Particles
    const smokeCount = 30;
    const smokeGeo = new THREE.BufferGeometry();
    const positions = [];

    this.candleFlames.forEach(flame => {
      for (let i = 0; i < 10; i++) {
        positions.push(
          flame.position.x + (Math.random() - 0.5) * 0.1,
          flame.position.y + Math.random() * 0.2,
          flame.position.z + (Math.random() - 0.5) * 0.1
        );
      }
    });

    smokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const smokeMat = new THREE.PointsMaterial({
      color: 0xE0E0E0,
      size: 0.1,
      transparent: true,
      opacity: 0.7
    });

    const smokeMesh = new THREE.Points(smokeGeo, smokeMat);
    this.cakeGroup.add(smokeMesh);
    this.smokeParticles.push(smokeMesh);
  }

  /* ------------------------------------------------------------------------
     Stage 4: Create 3D Explosive Fireworks Bursts
     ------------------------------------------------------------------------ */
  triggerFireworksBurst() {
    const particleCount = 120;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    const originX = (Math.random() - 0.5) * 6;
    const originY = 1 + Math.random() * 3;
    const originZ = (Math.random() - 0.5) * 4;

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = originX;
      positions[i * 3 + 1] = originY;
      positions[i * 3 + 2] = originZ;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 0.08 + Math.random() * 0.08;

      velocities.push({
        x: Math.sin(phi) * Math.cos(theta) * speed,
        y: Math.sin(phi) * Math.sin(theta) * speed,
        z: Math.cos(phi) * speed
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const fireworkMat = new THREE.PointsMaterial({
      color: Math.random() > 0.5 ? 0xF4D03F : 0xC2185B,
      size: 0.12,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending
    });

    const fireworkMesh = new THREE.Points(geometry, fireworkMat);
    this.scene.add(fireworkMesh);

    this.fireworkParticles.push({
      mesh: fireworkMesh,
      velocities: velocities,
      life: 1.0
    });
  }

  /* ------------------------------------------------------------------------
     Stage Transition Handler
     ------------------------------------------------------------------------ */
  setStage(stageNum) {
    this.currentStage = stageNum;

    if (stageNum === 1) {
      // Envelope Front Stage
      this.envelopeGroup.visible = true;
      this.cakeGroup.position.set(0, -6, 0);
      this.cakeGroup.scale.set(0.001, 0.001, 0.001);
    } else if (stageNum === 2) {
      // Transition Envelope away, bring 3D Cake into prominent central view
      this.envelopeGroup.position.set(0, 10, -5);
      
      // Position 3D Cake centered and scaled up
      this.cakeGroup.position.set(0, 0.3, 4.2);
      this.cakeGroup.scale.set(1.35, 1.35, 1.35);
      this.cakeGroup.rotation.x = 0.25; // Slight forward tilt for top view
    } else if (stageNum === 3 || stageNum === 4) {
      // Move cake down for stage 3 & 4
      this.cakeGroup.position.set(0, -6, 0);
      this.cakeGroup.scale.set(0.001, 0.001, 0.001);
    }
  }

  /* ------------------------------------------------------------------------
     User Touch/Mouse Interaction Listeners
     ------------------------------------------------------------------------ */
  addEventListeners() {
    window.addEventListener('mousemove', (e) => {
      this.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        this.mouseX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
        this.mouseY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
      }
    });

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /* ------------------------------------------------------------------------
     Main Render Loop
     ------------------------------------------------------------------------ */
  animate() {
    requestAnimationFrame(() => this.animate());

    // 1. Smooth Camera Tilt based on Mouse/Touch Position
    this.targetRotationY = this.mouseX * 0.3;
    this.targetRotationX = this.mouseY * 0.2;

    this.scene.rotation.y += (this.targetRotationY - this.scene.rotation.y) * 0.05;
    this.scene.rotation.x += (this.targetRotationX - this.scene.rotation.x) * 0.05;

    // 2. Rotate Starfield
    if (this.starParticles) {
      this.starParticles.rotation.y += 0.0006;
    }

    // 3. Candle Flame Flickering & Cake Orbit (Stage 2)
    if (this.currentStage === 2 && this.cakeGroup) {
      this.cakeGroup.rotation.y += 0.006; // Smooth 3D cake rotation

      if (!this.isCandlesExtinguished) {
        const time = Date.now() * 0.008;
        this.candleFlames.forEach((flame, idx) => {
          flame.scale.y = 1 + Math.sin(time + idx * 2) * 0.18;
        });
        this.candleLights.forEach((light, idx) => {
          light.intensity = 1.5 + Math.cos(time + idx * 2) * 0.4;
        });
      }
    }

    // 4. Update Fireworks (Stage 4)
    for (let i = this.fireworkParticles.length - 1; i >= 0; i--) {
      const fw = this.fireworkParticles[i];
      fw.life -= 0.02;

      const posAttr = fw.mesh.geometry.attributes.position;
      for (let j = 0; j < fw.velocities.length; j++) {
        posAttr.setXYZ(
          j,
          posAttr.getX(j) + fw.velocities[j].x,
          posAttr.getY(j) + fw.velocities[j].y,
          posAttr.getZ(j) + fw.velocities[j].z
        );
      }
      posAttr.needsUpdate = true;
      fw.mesh.material.opacity = fw.life;

      if (fw.life <= 0) {
        this.scene.remove(fw.mesh);
        this.fireworkParticles.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
