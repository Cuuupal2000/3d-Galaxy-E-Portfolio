import * as THREE from 'three';

function hash2(x, y, seed = 1) {
  const h = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return h - Math.floor(h);
}

function noise2D(x, y, seed = 1) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x, y, seed = 1, octaves = 5) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise2D(x * freq, y * freq, seed + i * 17);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createGlowTexture(innerColor, midColor, size = 256) {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.24, midColor);
  grad.addColorStop(0.6, 'rgba(20, 30, 60, 0.08)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLensFlareStreak(width = 512, height = 64) {
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0, 'rgba(110, 168, 214, 0)');
  grad.addColorStop(0.32, 'rgba(110, 168, 214, 0.24)');
  grad.addColorStop(0.5, 'rgba(245, 216, 150, 0.88)');
  grad.addColorStop(0.68, 'rgba(181, 69, 46, 0.26)');
  grad.addColorStop(1, 'rgba(181, 69, 46, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, height * 0.35, width, height * 0.3);

  // Soft vertical falloff mask
  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, height);
  vGrad.addColorStop(0, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
  vGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNebulaTexture(colorA, colorB, seed = 7, size = 384) {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const cA = new THREE.Color(colorA);
  const cB = new THREE.Color(colorB);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / size - 0.5) * 2;
      const ny = (y / size - 0.5) * 2;
      const dist = Math.sqrt(nx * nx + ny * ny);
      const falloff = Math.max(0, 1 - dist);
      const n = fbm2D(x * 0.012, y * 0.012, seed, 5);
      const mixVal = fbm2D(x * 0.009 + 10, y * 0.009, seed + 5, 3);
      const alpha = Math.pow(falloff, 1.8) * Math.max(0, n - 0.2) * 1.5;

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((cA.r * (1 - mixVal) + cB.r * mixVal) * 255);
      data[idx + 1] = Math.round((cA.g * (1 - mixVal) + cB.g * mixVal) * 255);
      data[idx + 2] = Math.round((cA.b * (1 - mixVal) + cB.b * mixVal) * 255);
      data[idx + 3] = Math.min(255, Math.round(alpha * 255));
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEarthLikeTextures(width = 768, height = 384) {
  const colorCanvas = makeCanvas(width, height);
  const bumpCanvas = makeCanvas(width, height);
  const roughCanvas = makeCanvas(width, height);
  const cloudCanvas = makeCanvas(width, height);
  const emissiveCanvas = makeCanvas(width, height);

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const clCtx = cloudCanvas.getContext('2d');
  const eCtx = emissiveCanvas.getContext('2d');

  const cImg = cCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const rImg = rCtx.createImageData(width, height);
  const clImg = clCtx.createImageData(width, height);
  const eImg = eCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const sx = Math.cos(angle) * 2.0 + 3.5;
      const sz = Math.sin(angle) * 2.0 + 3.5;
      const sy = v * 4.0;

      const elev = fbm2D(sx + sy * 0.22, sz + sy * 0.92, 11, 6);
      const moisture = fbm2D(sx * 1.9 + 12, sz * 1.9 + sy * 1.4, 23, 4);
      const detail = fbm2D(sx * 4.2, sz * 4.2 + sy * 3.1, 29, 4);
      const clouds = fbm2D(sx * 2.6 + 7, sz * 2.6 + sy * 2.1, 47, 5);

      const idx = (y * width + x) * 4;
      const seaLevel = 0.505;
      const polarIce = lat + detail * 0.11 > 0.9;

      let r, g, b, bump, rough;
      let er = 0, eg = 0, eb = 0;

      if (polarIce) {
        r = 232; g = 242; b = 252;
        bump = 175; rough = 185;
      } else if (elev < seaLevel) {
        const depth = (seaLevel - elev) / seaLevel;
        // Deep sapphire ocean -> turquoise coastal shelf
        const shelf = Math.pow(1 - depth, 3.2);
        r = Math.round(7 + shelf * 28);
        g = Math.round(32 + shelf * 108);
        b = Math.round(88 + shelf * 130);
        bump = 30;
        rough = 42;
      } else {
        const h = (elev - seaLevel) / (1 - seaLevel);
        if (h > 0.62) {
          // Alpine snow & granite ridges
          const snow = Math.min(1, (h - 0.62) / 0.3);
          r = Math.round(118 + snow * 124);
          g = Math.round(112 + snow * 130);
          b = Math.round(108 + snow * 136);
        } else if (moisture < 0.44 && lat < 0.55) {
          // Warm arid desert plains
          r = Math.round(168 + detail * 42);
          g = Math.round(138 + detail * 30);
          b = Math.round(92 + detail * 22);
        } else {
          // Lush temperate/tropical forest
          r = Math.round(24 + h * 76 + detail * 22);
          g = Math.round(78 + (1 - h * 0.3) * 62 + detail * 18);
          b = Math.round(38 + h * 44);
        }
        bump = Math.min(255, Math.round(95 + h * 160));
        rough = 225;

        // Subtle glowing coastal city clusters
        if (h < 0.16 && detail > 0.66 && lat < 0.68) {
          const city = (detail - 0.66) * 3.0;
          er = Math.min(255, Math.round(255 * city));
          eg = Math.min(255, Math.round(196 * city));
          eb = Math.min(255, Math.round(110 * city));
        }
      }

      cImg.data[idx] = r;
      cImg.data[idx + 1] = g;
      cImg.data[idx + 2] = b;
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;

      eImg.data[idx] = er;
      eImg.data[idx + 1] = eg;
      eImg.data[idx + 2] = eb;
      eImg.data[idx + 3] = 255;

      const cloudAlpha = Math.max(0, (clouds - 0.47) * 3.4);
      clImg.data[idx] = 240;
      clImg.data[idx + 1] = 248;
      clImg.data[idx + 2] = 255;
      clImg.data[idx + 3] = Math.min(238, Math.round(cloudAlpha * 255));
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  clCtx.putImageData(clImg, 0, 0);
  eCtx.putImageData(eImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const cloudsMap = new THREE.CanvasTexture(cloudCanvas);
  cloudsMap.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, bumpMap, roughnessMap, cloudsMap, emissiveMap };
}

export function createMarsLikeTextures(width = 768, height = 384) {
  const colorCanvas = makeCanvas(width, height);
  const bumpCanvas = makeCanvas(width, height);
  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const cImg = cCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const sx = Math.cos(angle) * 2.1 + 5.0;
      const sz = Math.sin(angle) * 2.1 + 5.0;
      const sy = v * 4.2;

      const base = fbm2D(sx + sy * 0.2, sz + sy * 0.85, 61, 6);
      const ridge = Math.abs(fbm2D(sx * 3.8, sz * 3.8 + sy * 2.9, 83, 4) - 0.5) * 2;
      const dust = fbm2D(sx * 6.5, sz * 6.5 + sy * 4.0, 97, 3);

      const idx = (y * width + x) * 4;
      const polar = lat + base * 0.08 > 0.935;

      let r, g, b, bump;
      if (polar) {
        r = 240; g = 228; b = 222;
        bump = 200;
      } else {
        const rust = Math.max(0, Math.min(1, base * 1.3 - 0.14));
        // Dark volcanic basalt basins + bright iron-oxide highlands
        r = Math.round(92 + rust * 138 + dust * 18);
        g = Math.round(34 + rust * 66 + dust * 10);
        b = Math.round(24 + rust * 34);
        bump = Math.min(255, Math.round(60 + base * 135 + (1 - ridge) * 60));
      }

      cImg.data[idx] = r;
      cImg.data[idx + 1] = g;
      cImg.data[idx + 2] = b;
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  return { map, bumpMap };
}

export function createSaturnLikeTextures(width = 768, height = 384) {
  const colorCanvas = makeCanvas(width, height);
  const cCtx = colorCanvas.getContext('2d');
  const cImg = cCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const sx = Math.cos(angle) * 1.6 + 2.0;
      const sz = Math.sin(angle) * 1.6 + 2.0;

      const turb = fbm2D(sx * 2.4, sz * 2.4 + v * 7.5, 103, 5) * 0.065;
      const band1 = Math.sin((v + turb) * Math.PI * 16) * 0.5 + 0.5;
      const band2 = Math.sin((v + turb * 1.8) * Math.PI * 38) * 0.5 + 0.5;
      const tone = band1 * 0.72 + band2 * 0.28;

      const idx = (y * width + x) * 4;
      const polarDark = 1 - Math.pow(lat, 2.8) * 0.32;
      cImg.data[idx] = Math.round((152 + tone * 92) * polarDark);
      cImg.data[idx + 1] = Math.round((118 + tone * 82) * polarDark);
      cImg.data[idx + 2] = Math.round((96 + tone * 66) * polarDark);
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;

  // High-detail radial ring texture with Cassini & Encke divisions
  const ringSize = 768;
  const ringCanvas = makeCanvas(ringSize, 16);
  const rCtx = ringCanvas.getContext('2d');
  const rImg = rCtx.createImageData(ringSize, 16);

  for (let x = 0; x < ringSize; x++) {
    const t = x / ringSize;
    let alpha = 0;
    if (t > 0.06 && t < 0.97) {
      const ripple = Math.sin(t * 140) * 0.14 + Math.cos(t * 290) * 0.1 + 0.76;
      if (t < 0.22) {
        alpha = ((t - 0.06) / 0.16) * 0.42 * ripple;
      } else if (t < 0.62) {
        alpha = 0.88 * ripple;
      } else if (t < 0.69) {
        alpha = 0.05; // Cassini Division
      } else if (t > 0.85 && t < 0.875) {
        alpha = 0.08; // Encke Gap
      } else {
        alpha = (1 - (t - 0.69) / 0.28) * 0.7 * ripple;
      }
    }
    const r = Math.round(230 - t * 32);
    const g = Math.round(204 - t * 38);
    const b = Math.round(176 - t * 22);

    for (let y = 0; y < 16; y++) {
      const idx = (y * ringSize + x) * 4;
      rImg.data[idx] = r;
      rImg.data[idx + 1] = g;
      rImg.data[idx + 2] = b;
      rImg.data[idx + 3] = Math.min(255, Math.max(0, Math.round(alpha * 255)));
    }
  }
  rCtx.putImageData(rImg, 0, 0);
  const ringMap = new THREE.CanvasTexture(ringCanvas);
  ringMap.colorSpace = THREE.SRGBColorSpace;

  return { map, ringMap };
}

export function createMoonTexture(size = 256) {
  const canvas = makeCanvas(size, size / 2);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size / 2);
  for (let y = 0; y < size / 2; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2D(x * 0.04, y * 0.04, 131, 4);
      const val = Math.round(110 + n * 105);
      const idx = (y * size + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = Math.min(255, val + 6);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createJarvisPlanetTextures(width = 768, height = 384) {
  const colorCanvas = makeCanvas(width, height);
  const emissiveCanvas = makeCanvas(width, height);
  const cCtx = colorCanvas.getContext('2d');
  const eCtx = emissiveCanvas.getContext('2d');
  const cImg = cCtx.createImageData(width, height);
  const eImg = eCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const sx = Math.cos(angle) * 2.1 + 4.0;
      const sz = Math.sin(angle) * 2.1 + 4.0;
      const sy = v * 4.2;

      const base = fbm2D(sx + sy * 0.15, sz + sy * 0.9, 151, 5);
      const veins = Math.abs(fbm2D(sx * 3.6, sz * 3.6 + sy * 2.8, 173, 4) - 0.5) * 2;

      const idx = (y * width + x) * 4;
      const darkBase = 10 + base * 24;
      cImg.data[idx] = Math.round(darkBase + 14);
      cImg.data[idx + 1] = Math.round(darkBase + 10);
      cImg.data[idx + 2] = Math.round(darkBase + 6);
      cImg.data[idx + 3] = 255;

      // Glowing golden neural-mesh veins matching the real J.A.R.V.I.S. core
      const glow = veins < 0.095 ? (0.095 - veins) / 0.095 : 0;
      eImg.data[idx] = Math.round(glow * 255);
      eImg.data[idx + 1] = Math.round(glow * 204);
      eImg.data[idx + 2] = Math.round(glow * 96);
      eImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  eCtx.putImageData(eImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

export function createPulseWatchTextures(width = 768, height = 384) {
  const colorCanvas = makeCanvas(width, height);
  const emissiveCanvas = makeCanvas(width, height);
  const cCtx = colorCanvas.getContext('2d');
  const eCtx = emissiveCanvas.getContext('2d');
  const cImg = cCtx.createImageData(width, height);
  const eImg = eCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const sx = Math.cos(angle) * 2.0 + 6.0;
      const sz = Math.sin(angle) * 2.0 + 6.0;
      const sy = v * 4.0;

      const base = fbm2D(sx + sy * 0.2, sz + sy * 0.85, 191, 5);
      const pulseBand = Math.abs(Math.sin((v * 8 + base * 1.4) * Math.PI));

      const idx = (y * width + x) * 4;
      cImg.data[idx] = Math.round(12 + base * 28);
      cImg.data[idx + 1] = Math.round(28 + base * 52);
      cImg.data[idx + 2] = Math.round(30 + base * 48);
      cImg.data[idx + 3] = 255;

      const glow = pulseBand < 0.09 ? (0.09 - pulseBand) / 0.09 : 0;
      eImg.data[idx] = Math.round(glow * 110);
      eImg.data[idx + 1] = Math.round(glow * 231);
      eImg.data[idx + 2] = Math.round(glow * 183);
      eImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  eCtx.putImageData(eImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}
