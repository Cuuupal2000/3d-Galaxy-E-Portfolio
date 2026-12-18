import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import { PROJECTS } from './data.js';
import {
  SUN_VERTEX_SHADER,
  SUN_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
  ATMOSPHERE_FRAGMENT_SHADER,
  STARFIELD_VERTEX_SHADER,
  STARFIELD_FRAGMENT_SHADER
} from './shaders.js';
import {
  createGlowTexture,
  createLensFlareStreak,
  createNebulaTexture,
  createEarthLikeTextures,
  createMarsLikeTextures,
  createSaturnLikeTextures,
  createMoonTexture,
  createJarvisPlanetTextures,
  createPulseWatchTextures
} from './textures.js';

export class GalaxyUniverse {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.onPlanetSelect = options.onPlanetSelect || (() => {});
    this.onSunSelect = options.onSunSelect || (() => {});
    this.onHoverChange = options.onHoverChange || (() => {});
    this.onReady = options.onReady || (() => {});
    this.onProgress = options.onProgress || (() => {});
    this.labelContainer = options.labelContainer || null;

    this.reducedMotion = Boolean(options.reducedMotion);
    this.mode = 'hero';
    this.selectedPlanetId = null;
    this.hoveredObject = null;
    this.isDisposed = false;

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-99, -99);
    this.mouseParallax = { x: 0, y: 0, curX: 0, curY: 0 };
    this.scrollProgress = 0;
    this.scrollCamEnabled = true;
    this.pointerDownPos = { x: 0, y: 0 };

    this.planetEntries = [];
    this.interactables = [];
    this.nebulaSprites = [];
    this.labelElements = new Map();
    this._scaleVec = new THREE.Vector3();
    this._projVec = new THREE.Vector3();

    this._initScene();
    this._initLighting();
    this._initStarfield();
    this._initNebulae();
    this._initCosmicDust();
    this._initAsteroidBelt();
    this._initSun();
    this._initPlanets();
    this._bindEvents();
    this._lazyLoadTextures();
    this._animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#050608');
    this.scene.fog = new THREE.FogExp2('#050608', 0.0024);

    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 650);
    this.camera.position.set(16, 13, 39);

    const isMobile = width < 768;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !isMobile,
      powerPreference: 'high-performance',
      stencil: false
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enableRotate = false;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 155;
    this.controls.maxPolarAngle = Math.PI * 0.82;
    this.controls.minPolarAngle = Math.PI * 0.14;
    this.controls.target.set(-4.5, -0.5, 0);
    this.controls.enabled = false;
  }

  _initLighting() {
    const ambient = new THREE.AmbientLight('#1a2433', 0.44);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight('#7eb6e6', '#2b120d', 0.34);
    this.scene.add(hemi);

    this.sunLight = new THREE.PointLight('#ffe4b5', 4.4, 240, 0.25);
    this.sunLight.position.set(0, 0, 0);
    this.scene.add(this.sunLight);
  }

  _initStarfield() {
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 950 : 1900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const palette = [
      new THREE.Color('#edf1f7'),
      new THREE.Color('#7eb6e6'),
      new THREE.Color('#9aa4b2'),
      new THREE.Color('#f0c975'),
      new THREE.Color('#c8553d')
    ];

    for (let i = 0; i < count; i++) {
      const r = 72 + Math.random() * 280;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 0.65 + Math.random() * 2.4;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.starMaterial = new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERTEX_SHADER,
      fragmentShader: STARFIELD_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.starField = new THREE.Points(geo, this.starMaterial);
    this.scene.add(this.starField);
  }

  _initNebulae() {
    const configs = [
      { pos: [-78, 24, -115], scale: 145, c1: '#234c7a', c2: '#334155', seed: 7, op: 0.26 },
      { pos: [88, -20, -130], scale: 155, c1: '#7c2d1e', c2: '#9a6725', seed: 19, op: 0.24 },
      { pos: [12, 52, -145], scale: 135, c1: '#2e5984', c2: '#151c28', seed: 31, op: 0.22 },
      { pos: [-96, -34, -90], scale: 120, c1: '#6e2418', c2: '#1b2230', seed: 43, op: 0.2 }
    ];

    configs.forEach((cfg) => {
      const tex = createNebulaTexture(cfg.c1, cfg.c2, cfg.seed, 256);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: cfg.op,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(...cfg.pos);
      sprite.scale.set(cfg.scale, cfg.scale, 1);
      this.scene.add(sprite);
      this.nebulaSprites.push(sprite);
    });
  }

  _initCosmicDust() {
    const count = window.innerWidth < 768 ? 140 : 280;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 8 + Math.random() * 48;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: '#a3b8cc',
      size: 0.13,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.cosmicDust = new THREE.Points(geo, mat);
    this.scene.add(this.cosmicDust);
  }

  _initAsteroidBelt() {
    const count = window.innerWidth < 768 ? 90 : 180;
    const rockGeo = new THREE.DodecahedronGeometry(0.16, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: '#7c7470',
      roughness: 0.92,
      metalness: 0.08
    });

    this.asteroidBelt = new THREE.InstancedMesh(rockGeo, rockMat, count);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const r = 23.6 + Math.random() * 2.6;
      const a = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.6;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const s = 0.45 + Math.random() * 1.15;
      dummy.scale.set(s * (0.8 + Math.random() * 0.5), s * 0.85, s);
      dummy.updateMatrix();
      this.asteroidBelt.setMatrixAt(i, dummy.matrix);
    }

    this.asteroidBelt.instanceMatrix.needsUpdate = true;
    this.scene.add(this.asteroidBelt);
  }

  _initSun() {
    this.sunGroup = new THREE.Group();
    this.scene.add(this.sunGroup);

    const sunGeo = new THREE.SphereGeometry(4.15, 42, 42);
    this.sunMaterial = new THREE.ShaderMaterial({
      vertexShader: SUN_VERTEX_SHADER,
      fragmentShader: SUN_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 }
      }
    });

    this.sunMesh = new THREE.Mesh(sunGeo, this.sunMaterial);
    this.sunMesh.userData = { type: 'sun', id: 'sun', label: 'CORE // JHEMUEL' };
    this.sunGroup.add(this.sunMesh);
    this.interactables.push(this.sunMesh);

    const innerGlowTex = createGlowTexture('rgba(245, 208, 138, 0.95)', 'rgba(181, 69, 46, 0.36)', 256);
    this.sunInnerCorona = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: innerGlowTex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.sunInnerCorona.scale.set(14.5, 14.5, 1);
    this.sunGroup.add(this.sunInnerCorona);

    const outerGlowTex = createGlowTexture('rgba(217, 164, 65, 0.34)', 'rgba(110, 168, 214, 0.1)', 256);
    this.sunOuterCorona = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: outerGlowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.sunOuterCorona.scale.set(27, 27, 1);
    this.sunGroup.add(this.sunOuterCorona);

    // Subtle anamorphic lens flare streak
    const streakTex = createLensFlareStreak(512, 64);
    this.lensStreak = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: streakTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.lensStreak.scale.set(34, 2.8, 1);
    this.sunGroup.add(this.lensStreak);

    if (this.labelContainer) {
      this._createLabelElement('sun', 'CORE // ABOUT ME', 'SUN', '#d9a441', () => this.onSunSelect());
    }
  }

  _initPlanets() {
    PROJECTS.forEach((proj) => {
      const pts = [];
      const segs = 128;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * proj.orbitRadius, 0, Math.sin(a) * proj.orbitRadius));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: proj.accentColor,
        transparent: true,
        opacity: 0.2
      });
      const orbitLine = new THREE.Line(orbitGeo, orbitMat);
      this.scene.add(orbitLine);

      const planetGroup = new THREE.Group();
      planetGroup.position.set(
        Math.cos(proj.orbitAngle) * proj.orbitRadius,
        0,
        Math.sin(proj.orbitAngle) * proj.orbitRadius
      );
      this.scene.add(planetGroup);

      const axialGroup = new THREE.Group();
      axialGroup.rotation.z = proj.tilt;
      planetGroup.add(axialGroup);

      const sphereGeo = new THREE.SphereGeometry(proj.radius, 40, 40);
      const sphereMat = new THREE.MeshStandardMaterial({
        color:
          proj.id === 'synapse'
            ? '#1e40af'
            : proj.id === 'sales-inventory'
              ? '#9a3412'
              : proj.id === 'jarvis-assistant'
                ? '#1e3a5f'
                : '#d6b38d',
        roughness: proj.id === 'synapse' || proj.id === 'jarvis-assistant' ? 0.55 : 0.85,
        metalness: proj.id === 'jarvis-assistant' ? 0.2 : 0.04
      });
      const mesh = new THREE.Mesh(sphereGeo, sphereMat);
      mesh.userData = { type: 'planet', id: proj.id, project: proj };
      axialGroup.add(mesh);

      // Generous invisible hit-sphere so planets are always easy to click/tap from wide orbits
      const hitRadius = proj.hasRings ? proj.radius * 2.55 : proj.radius * 2.35;
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(hitRadius, 16, 16),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hitMesh.userData = { type: 'planet', id: proj.id, project: proj };
      planetGroup.add(hitMesh);
      this.interactables.push(hitMesh);

      const atmoColor =
        proj.id === 'synapse'
          ? new THREE.Color('#7eb6e6')
          : proj.id === 'sales-inventory'
            ? new THREE.Color('#c8553d')
            : proj.id === 'jarvis-assistant'
              ? new THREE.Color('#f0c975')
              : proj.id === 'pulsewatch'
                ? new THREE.Color('#6ee7b7')
                : new THREE.Color('#d9a441');

      const atmoGeo = new THREE.SphereGeometry(proj.radius * 1.12, 32, 32);
      const atmoMat = new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX_SHADER,
        fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
        uniforms: {
          uColor: { value: atmoColor },
          uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
          uIntensity: { value: proj.id === 'synapse' ? 1.35 : 0.9 },
          uPower: { value: proj.id === 'synapse' ? 3.0 : 3.6 }
        },
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      axialGroup.add(atmoMesh);

      const selGeo = new THREE.RingGeometry(proj.radius * 1.32, proj.radius * 1.4, 64);
      const selMat = new THREE.MeshBasicMaterial({
        color: proj.accentColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const selectionRing = new THREE.Mesh(selGeo, selMat);
      selectionRing.rotation.x = Math.PI / 2;
      planetGroup.add(selectionRing);

      const entry = {
        project: proj,
        orbitLine,
        orbitMat,
        planetGroup,
        axialGroup,
        mesh,
        sphereMat,
        atmoMesh,
        selectionRing,
        selMat,
        cloudsMesh: null,
        ringMesh: null,
        moonPivot: null,
        angle: proj.orbitAngle
      };

      // Orbiting Moon for Earth-class SYNAPSE
      if (proj.id === 'synapse') {
        const moonPivot = new THREE.Group();
        moonPivot.rotation.z = 0.14;
        const moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 32, 32),
          new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.92 })
        );
        moonMesh.position.set(proj.radius * 2.05, 0.25, 0);
        moonPivot.add(moonMesh);
        planetGroup.add(moonPivot);
        entry.moonPivot = moonPivot;
        entry.moonMesh = moonMesh;
      }

      // Saturn-inspired rings for My Flower Shop
      if (proj.hasRings) {
        const innerR = proj.radius * 1.36;
        const outerR = proj.radius * 2.52;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 112, 1);
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          const dist = v3.length();
          const u = (dist - innerR) / (outerR - innerR);
          uv.setXY(i, u, 0.5);
        }
        const ringMat = new THREE.MeshStandardMaterial({
          color: '#eddac4',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.86,
          roughness: 0.72
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        axialGroup.add(ringMesh);
        entry.ringMesh = ringMesh;
      }

      this.planetEntries.push(entry);

      if (this.labelContainer) {
        this._createLabelElement(proj.id, `${proj.num} // ${proj.planetName}`, proj.num, proj.accentColor, () =>
          this.onPlanetSelect(proj.id)
        );
      }
    });
  }

  _createLabelElement(id, text, shortText, color, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'planet-hud-label';
    btn.style.setProperty('--label-accent', color);
    btn.innerHTML = `<span class="dot"></span><span class="txt-full">${text}</span><span class="txt-short">${shortText}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    this.labelContainer.appendChild(btn);
    this.labelElements.set(id, btn);
  }

  async _lazyLoadTextures() {
    this.onProgress(22);
    const yieldFrame = () => new Promise((r) => setTimeout(r, 16));

    for (let i = 0; i < this.planetEntries.length; i++) {
      if (this.isDisposed) return;
      const entry = this.planetEntries[i];
      await yieldFrame();

      if (entry.project.id === 'synapse') {
        const tex = createEarthLikeTextures(512, 256);
        entry.sphereMat.color.set('#ffffff');
        entry.sphereMat.map = tex.map;
        entry.sphereMat.bumpMap = tex.bumpMap;
        entry.sphereMat.bumpScale = 0.06;
        entry.sphereMat.roughnessMap = tex.roughnessMap;
        entry.sphereMat.roughness = 0.84;
        entry.sphereMat.emissive = new THREE.Color('#ffbe6b');
        entry.sphereMat.emissiveMap = tex.emissiveMap;
        entry.sphereMat.emissiveIntensity = 0.45;
        entry.sphereMat.needsUpdate = true;

        const cloudGeo = new THREE.SphereGeometry(entry.project.radius * 1.024, 36, 36);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: tex.cloudsMap,
          transparent: true,
          opacity: 0.76,
          depthWrite: false
        });
        entry.cloudsMesh = new THREE.Mesh(cloudGeo, cloudMat);
        entry.axialGroup.add(entry.cloudsMesh);

        if (entry.moonMesh) {
          entry.moonMesh.material.map = createMoonTexture(128);
          entry.moonMesh.material.needsUpdate = true;
        }
      } else if (entry.project.id === 'sales-inventory') {
        const tex = createMarsLikeTextures(512, 256);
        entry.sphereMat.color.set('#ffffff');
        entry.sphereMat.map = tex.map;
        entry.sphereMat.bumpMap = tex.bumpMap;
        entry.sphereMat.bumpScale = 0.085;
        entry.sphereMat.roughness = 0.9;
        entry.sphereMat.needsUpdate = true;
      } else if (entry.project.id === 'my-flower-shop') {
        const tex = createSaturnLikeTextures(512, 256);
        entry.sphereMat.color.set('#ffffff');
        entry.sphereMat.map = tex.map;
        entry.sphereMat.roughness = 0.72;
        entry.sphereMat.needsUpdate = true;
        if (entry.ringMesh) {
          entry.ringMesh.material.map = tex.ringMap;
          entry.ringMesh.material.needsUpdate = true;
        }
      } else if (entry.project.id === 'jarvis-assistant') {
        const tex = createJarvisPlanetTextures(512, 256);
        entry.sphereMat.color.set('#ffffff');
        entry.sphereMat.map = tex.map;
        entry.sphereMat.emissive = new THREE.Color('#f0c975');
        entry.sphereMat.emissiveMap = tex.emissiveMap;
        entry.sphereMat.emissiveIntensity = 1.1;
        entry.sphereMat.roughness = 0.45;
        entry.sphereMat.needsUpdate = true;
      } else if (entry.project.id === 'pulsewatch') {
        const tex = createPulseWatchTextures(512, 256);
        entry.sphereMat.color.set('#ffffff');
        entry.sphereMat.map = tex.map;
        entry.sphereMat.emissive = new THREE.Color('#6ee7b7');
        entry.sphereMat.emissiveMap = tex.emissiveMap;
        entry.sphereMat.emissiveIntensity = 0.95;
        entry.sphereMat.roughness = 0.5;
        entry.sphereMat.needsUpdate = true;
      }

      this.onProgress(22 + Math.round(((i + 1) / this.planetEntries.length) * 78));
    }

    this.onReady();
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.isDisposed) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      const pr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 1.5);
      this.renderer.setPixelRatio(pr);
      if (this.starMaterial) this.starMaterial.uniforms.uPixelRatio.value = pr;
    };

    this._updatePointerFromEvent = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    this._onPointerMove = (e) => {
      this._updatePointerFromEvent(e);
      this.mouseParallax.x = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouseParallax.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    this._onPointerDown = (e) => {
      this._updatePointerFromEvent(e);
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    this._onPointerUp = (e) => {
      if (this.mode !== 'galaxy' && this.mode !== 'planet' && this.mode !== 'sun') return;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) > 16) return;

      this._updatePointerFromEvent(e);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactables, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.type === 'planet') {
          this.onPlanetSelect(data.id);
          return;
        } else if (data.type === 'sun') {
          this.onSunSelect();
          return;
        }
      }

      // Screen-space proximity fallback so orbiting planets are always clickable/tappable
      const w = window.innerWidth;
      const h = window.innerHeight;
      let closestId = null;
      let closestDist = 48;
      this.planetEntries.forEach((entry) => {
        this._projVec.copy(entry.planetGroup.position).project(this.camera);
        if (this._projVec.z > 1) return;
        const sx = (this._projVec.x * 0.5 + 0.5) * w;
        const sy = (-this._projVec.y * 0.5 + 0.5) * h;
        const d = Math.hypot(e.clientX - sx, e.clientY - sy);
        if (d < closestDist) {
          closestDist = d;
          closestId = entry.project.id;
        }
      });
      if (closestId) {
        this.onPlanetSelect(closestId);
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
  }

  _tweenCamera(pos, target, duration = 1.35) {
    const dur = this.reducedMotion ? 0.05 : duration;
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    gsap.to(this.camera.position, {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      duration: dur,
      ease: 'power3.inOut'
    });
    gsap.to(this.controls.target, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: dur,
      ease: 'power3.inOut'
    });
  }

  focusHero() {
    this.mode = 'hero';
    this.selectedPlanetId = null;
    this.controls.enabled = false;
    this._tweenCamera({ x: 16, y: 13, z: 39 }, { x: -4.5, y: -0.5, z: 0 }, 1.4);
  }

  focusGalaxy() {
    this.mode = 'galaxy';
    this.selectedPlanetId = null;
    this.controls.enabled = true;
    this.canvas.classList.remove('planet-hover');
    const isPortrait = window.innerWidth < window.innerHeight;
    const pos = isPortrait ? { x: 0, y: 82, z: 74 } : { x: 0, y: 44, z: 82 };
    this._tweenCamera(pos, { x: 0, y: -1, z: 0 }, 1.4);
  }

  focusSun() {
    this.mode = 'sun';
    this.selectedPlanetId = null;
    this.controls.enabled = true;
    this._tweenCamera({ x: 6.5, y: 3.5, z: 13.5 }, { x: 0, y: 0, z: 0 }, 1.3);
  }

  focusSection(sectionId) {
    this.mode = 'section';
    this.selectedPlanetId = null;
    this.controls.enabled = false;
    if (sectionId === 'about') {
      this._tweenCamera({ x: 8, y: 4, z: 17 }, { x: -2.5, y: 0, z: 0 }, 1.2);
    } else if (sectionId === 'skills') {
      this._tweenCamera({ x: -12, y: 18, z: 44 }, { x: 0, y: 4, z: 0 }, 1.2);
    } else if (sectionId === 'certs') {
      this._tweenCamera({ x: 18, y: 16, z: 42 }, { x: 2, y: 0, z: 0 }, 1.2);
    } else {
      this._tweenCamera({ x: -8, y: 10, z: 36 }, { x: 0, y: 0, z: 0 }, 1.2);
    }
  }

  focusPlanet(projectId) {
    const entry = this.planetEntries.find((p) => p.project.id === projectId);
    if (!entry) return;
    this.mode = 'planet';
    this.selectedPlanetId = projectId;
    this.controls.enabled = true;

    const pPos = entry.planetGroup.position.clone();
    const dir = pPos.clone().normalize();
    const right = new THREE.Vector3(-dir.z, 0, dir.x).normalize();

    const dist = entry.project.radius * (entry.project.hasRings ? 4.3 : 3.6);
    const camPos = pPos
      .clone()
      .addScaledVector(dir, dist * 0.75)
      .addScaledVector(right, dist * 0.65)
      .add(new THREE.Vector3(0, entry.project.radius * 0.9, 0));

    const targetPos = pPos.clone().addScaledVector(right, entry.project.radius * 0.55);
    this._tweenCamera(camPos, targetPos, 1.35);
  }

  setScrollProgress(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
  }

  _applyScrollCamera() {
    if (this.mode !== 'hero' && this.mode !== 'section') return;
    if (this.controls.enabled) return;

    const p = this.scrollProgress;
    // Keyframes: Hero (0) -> Projects (0.25) -> About/Sun (0.50) -> Skills (0.75) -> Contact (1.0)
    const keys = [
      { t: 0.0, pos: [16, 13, 39], tgt: [-4.5, -0.5, 0] },
      { t: 0.25, pos: [26, 17, 34], tgt: [2, -1, 0] },
      { t: 0.5, pos: [8.5, 3.8, 16.5], tgt: [-2.2, 0.2, 0] },
      { t: 0.75, pos: [-14, 19, 42], tgt: [0, 4.5, 0] },
      { t: 1.0, pos: [-9, 11, 35], tgt: [0, 0, 0] }
    ];

    let k0 = keys[0];
    let k1 = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (p >= keys[i].t && p <= keys[i + 1].t) {
        k0 = keys[i];
        k1 = keys[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, k1.t - k0.t);
    const localT = (p - k0.t) / span;
    const ease = localT * localT * (3 - 2 * localT);

    const tx = k0.pos[0] + (k1.pos[0] - k0.pos[0]) * ease;
    const ty = k0.pos[1] + (k1.pos[1] - k0.pos[1]) * ease;
    const tz = k0.pos[2] + (k1.pos[2] - k0.pos[2]) * ease;

    const lx = k0.tgt[0] + (k1.tgt[0] - k0.tgt[0]) * ease;
    const ly = k0.tgt[1] + (k1.tgt[1] - k0.tgt[1]) * ease;
    const lz = k0.tgt[2] + (k1.tgt[2] - k0.tgt[2]) * ease;

    const lerpAmt = this.reducedMotion ? 0.35 : 0.065;
    this.camera.position.x += (tx - this.camera.position.x) * lerpAmt;
    this.camera.position.y += (ty - this.camera.position.y) * lerpAmt;
    this.camera.position.z += (tz - this.camera.position.z) * lerpAmt;

    this.controls.target.x += (lx - this.controls.target.x) * lerpAmt;
    this.controls.target.y += (ly - this.controls.target.y) * lerpAmt;
    this.controls.target.z += (lz - this.controls.target.z) * lerpAmt;
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
  }

  _updateHover() {
    if (this.mode !== 'galaxy' && this.mode !== 'sun') {
      if (this.hoveredObject) {
        this.hoveredObject = null;
        this.canvas.classList.remove('planet-hover');
        this.onHoverChange(null);
      }
      return;
    }

    // Throttle raycast hover checks to every 3rd frame for smoother 60fps
    this._hoverFrame = (this._hoverFrame || 0) + 1;
    if (this._hoverFrame % 3 !== 0) return;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    const nextHover = hits.length > 0 ? hits[0].object : null;

    if (nextHover !== this.hoveredObject) {
      this.hoveredObject = nextHover;
      this.canvas.classList.toggle('planet-hover', Boolean(nextHover));
      this.onHoverChange(nextHover ? nextHover.userData : null);
    }
  }

  _updateLabels() {
    if (!this.labelContainer) return;
    const showLabels = this.mode === 'galaxy';
    this.labelContainer.classList.toggle('visible', showLabels);
    if (!showLabels) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const projVec = this._projVec;

    const updatePos = (id, worldPos, yOffset) => {
      const el = this.labelElements.get(id);
      if (!el) return;
      projVec.copy(worldPos);
      projVec.y += yOffset;
      projVec.project(this.camera);

      if (projVec.z > 1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      const rawX = (projVec.x * 0.5 + 0.5) * w;
      const rawY = (-projVec.y * 0.5 + 0.5) * h;
      const padX = w < 680 ? 28 : 96;
      const x = Math.max(padX, Math.min(w - padX, rawX));
      const y = Math.max(88, Math.min(h - 95, rawY));
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    };

    updatePos('sun', this.sunGroup.position, 4.9);
    this.planetEntries.forEach((entry) => {
      updatePos(entry.project.id, entry.planetGroup.position, entry.project.radius + 0.85);
    });
  }

  _animate() {
    if (this.isDisposed) return;
    this._rafId = requestAnimationFrame(() => this._animate());
    if (document.hidden) {
      this.clock.getDelta();
      return;
    }

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    const motionScale = this.reducedMotion ? 0.08 : 1;

    // Sun plasma & breathing corona
    this.sunMaterial.uniforms.uTime.value = elapsed * motionScale;
    const pulse = 1 + Math.sin(elapsed * 1.7 * motionScale) * 0.04;
    this.sunInnerCorona.scale.set(14.5 * pulse, 14.5 * pulse, 1);

    // Starfield, dust & asteroid belt
    this.starMaterial.uniforms.uTime.value = elapsed * motionScale;
    this.starField.rotation.y += delta * 0.004 * motionScale;
    this.cosmicDust.rotation.y += delta * 0.012 * motionScale;
    if (this.asteroidBelt) {
      this.asteroidBelt.rotation.y += delta * 0.018 * motionScale;
    }

    // Scroll-choreographed 3D camera when in normal document scroll mode
    this._applyScrollCamera();

    // Subtle mouse parallax in Hero / Section mode
    if (!this.reducedMotion && (this.mode === 'hero' || this.mode === 'section')) {
      this.mouseParallax.curX += (this.mouseParallax.x - this.mouseParallax.curX) * 0.04;
      this.mouseParallax.curY += (this.mouseParallax.y - this.mouseParallax.curY) * 0.04;
      this.scene.rotation.y = this.mouseParallax.curX * 0.045;
      this.scene.rotation.x = this.mouseParallax.curY * 0.025;
    } else {
      this.scene.rotation.y *= 0.94;
      this.scene.rotation.x *= 0.94;
    }

    // Planets
    const orbitPause = this.mode === 'planet' ? 0.04 : 1;
    this.planetEntries.forEach((entry) => {
      entry.angle += delta * entry.project.orbitSpeed * orbitPause * motionScale;
      entry.planetGroup.position.x = Math.cos(entry.angle) * entry.project.orbitRadius;
      entry.planetGroup.position.z = Math.sin(entry.angle) * entry.project.orbitRadius;

      entry.mesh.rotation.y += delta * 0.24 * motionScale;
      if (entry.cloudsMesh) {
        entry.cloudsMesh.rotation.y += delta * 0.32 * motionScale;
      }
      if (entry.moonPivot) {
        entry.moonPivot.rotation.y += delta * 0.55 * motionScale;
      }

      const isSelected = this.selectedPlanetId === entry.project.id;
      const isHovered = this.hoveredObject && this.hoveredObject.userData.id === entry.project.id;

      const targetScale = isHovered && !isSelected ? 1.07 : 1.0;
      this._scaleVec.set(targetScale, targetScale, targetScale);
      entry.planetGroup.scale.lerp(this._scaleVec, 0.1);

      const targetSelOp = isSelected ? 0.85 : isHovered ? 0.45 : 0;
      entry.selMat.opacity += (targetSelOp - entry.selMat.opacity) * 0.12;
      entry.selectionRing.rotation.z += delta * 0.4 * motionScale;

      const targetOrbitOp = isSelected || isHovered ? 0.55 : 0.18;
      entry.orbitMat.opacity += (targetOrbitOp - entry.orbitMat.opacity) * 0.1;
    });

    this.controls.update();
    this._updateHover();
    this._updateLabels();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
