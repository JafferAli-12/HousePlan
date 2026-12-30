/**
 * Procedural Canvas PBR Materials for the 3D Vastu House.
 * Zero external image URLs or CDN links — every texture is generated on HTML5 Canvas.
 */

function makeCanvas(w = 512, h = 512) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeTexture(THREE, drawFn, { width = 512, height = 512, repeatX = 2, repeatY = 2, isColor = true } = {}) {
  const canvas = makeCanvas(width, height);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function drawItalianMarble(ctx, w, h) {
  const rand = seededRand(101);
  // Warm cream Botticino / Satvario base
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f4efe6');
  grad.addColorStop(0.5, '#ede6da');
  grad.addColorStop(1, '#f3ede3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft cloudy patches
  for (let i = 0; i < 45; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 40 + rand() * 110;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(225,212,193,0.22)' : 'rgba(255,252,245,0.28)');
    g.addColorStop(1, 'rgba(240,234,224,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Subtle gold & warm grey marble veins
  for (let v = 0; v < 18; v++) {
    ctx.beginPath();
    let x = rand() * w;
    let y = rand() * h;
    ctx.moveTo(x, y);
    const warm = rand() > 0.45;
    ctx.strokeStyle = warm
      ? `rgba(182, 162, 134, ${0.12 + rand() * 0.16})`
      : `rgba(155, 150, 144, ${0.1 + rand() * 0.15})`;
    ctx.lineWidth = 0.7 + rand() * 2.2;
    for (let s = 0; s < 14; s++) {
      x += (rand() - 0.35) * 65;
      y += (rand() - 0.35) * 55;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Fine tile grout lines (2x2 slab grid)
  ctx.strokeStyle = 'rgba(175, 165, 150, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();
}

function drawWoodPlanks(ctx, w, h, { base = '#b58454', dark = '#8f6137', light = '#caa072', planks = 6, seed = 202 } = {}) {
  const rand = seededRand(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const plankH = h / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * plankH;
    const toneShift = (rand() - 0.5) * 18;
    ctx.fillStyle = p % 2 === 0 ? base : light;
    ctx.globalAlpha = 0.45 + rand() * 0.3;
    ctx.fillRect(0, y0, w, plankH);
    ctx.globalAlpha = 1;

    if (toneShift < 0) {
      ctx.fillStyle = `rgba(60, 35, 15, ${Math.min(0.22, -toneShift / 70)})`;
      ctx.fillRect(0, y0, w, plankH);
    }

    // Horizontal wood grain streaks
    for (let g = 0; g < 36; g++) {
      const gy = y0 + rand() * plankH;
      ctx.strokeStyle = rand() > 0.5 ? dark : light;
      ctx.globalAlpha = 0.1 + rand() * 0.18;
      ctx.lineWidth = 0.8 + rand() * 2.1;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const wave = (rand() - 0.5) * 6;
      ctx.bezierCurveTo(w * 0.33, gy + wave, w * 0.66, gy - wave, w, gy + (rand() - 0.5) * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Plank horizontal seam
    ctx.fillStyle = 'rgba(42, 24, 10, 0.42)';
    ctx.fillRect(0, y0, w, 2);

    // Staggered vertical end joint
    const jointX = ((p * 173 + 90) % (w - 80)) + 40;
    ctx.fillRect(jointX, y0, 2, plankH);
  }
}

function drawFlutedWood(ctx, w, h) {
  const rand = seededRand(303);
  ctx.fillStyle = '#4e3220';
  ctx.fillRect(0, 0, w, h);

  const slats = 16;
  const slatW = w / slats;
  for (let i = 0; i < slats; i++) {
    const x0 = i * slatW;
    // Recessed dark shadow groove
    ctx.fillStyle = '#24150c';
    ctx.fillRect(x0, 0, slatW * 0.24, h);

    // Raised fluted slat with subtle cylindrical shading
    const grad = ctx.createLinearGradient(x0 + slatW * 0.24, 0, x0 + slatW, 0);
    grad.addColorStop(0, '#5a3a24');
    grad.addColorStop(0.28, '#8d5f3b');
    grad.addColorStop(0.65, '#7c5030');
    grad.addColorStop(1, '#4b2f1c');
    ctx.fillStyle = grad;
    ctx.fillRect(x0 + slatW * 0.24, 0, slatW * 0.76, h);

    // Fine vertical wood grain
    for (let g = 0; g < 10; g++) {
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(45,25,12,0.22)' : 'rgba(185,135,88,0.16)';
      ctx.lineWidth = 1;
      const gx = x0 + slatW * (0.28 + rand() * 0.68);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + (rand() - 0.5) * 3, h);
      ctx.stroke();
    }
  }
}

function drawFlutedBump(ctx, w, h) {
  ctx.fillStyle = '#181818';
  ctx.fillRect(0, 0, w, h);
  const slats = 16;
  const slatW = w / slats;
  for (let i = 0; i < slats; i++) {
    const x0 = i * slatW;
    const grad = ctx.createLinearGradient(x0 + slatW * 0.24, 0, x0 + slatW, 0);
    grad.addColorStop(0, '#444444');
    grad.addColorStop(0.5, '#f2f2f2');
    grad.addColorStop(1, '#444444');
    ctx.fillStyle = grad;
    ctx.fillRect(x0 + slatW * 0.24, 0, slatW * 0.76, h);
  }
}

function drawTravertine(ctx, w, h) {
  const rand = seededRand(404);
  ctx.fillStyle = '#d9ccb8';
  ctx.fillRect(0, 0, w, h);

  const rows = 8;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const y0 = r * rowH;
    // Slight stone block variation
    const v = Math.floor((rand() - 0.5) * 16);
    ctx.fillStyle = `rgb(${215 + v}, ${201 + v}, ${179 + v})`;
    ctx.fillRect(0, y0, w, rowH);

    // Sedimentary horizontal bands & porous pits
    for (let b = 0; b < 14; b++) {
      const by = y0 + rand() * rowH;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(170,152,126,0.22)' : 'rgba(242,235,222,0.22)';
      ctx.fillRect(0, by, w, 1 + rand() * 3.5);
    }
    for (let p = 0; p < 55; p++) {
      ctx.fillStyle = 'rgba(130, 114, 92, 0.22)';
      ctx.fillRect(rand() * w, y0 + rand() * rowH, 2 + rand() * 9, 1 + rand() * 1.5);
    }

    // Horizontal ashlar joint
    ctx.fillStyle = 'rgba(128, 115, 97, 0.45)';
    ctx.fillRect(0, y0, w, 2);

    // Staggered vertical stone joints
    const offset = (r % 2) * (w * 0.25);
    for (let c = 0; c < 2; c++) {
      const jx = (offset + c * (w * 0.5)) % w;
      ctx.fillRect(jx, y0, 2, rowH);
    }
  }
}

function drawGranite(ctx, w, h) {
  const rand = seededRand(505);
  ctx.fillStyle = '#5c6066';
  ctx.fillRect(0, 0, w, h);

  // Mineral granite speckles
  for (let i = 0; i < 4200; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const pick = rand();
    if (pick < 0.33) ctx.fillStyle = 'rgba(35,38,42,0.45)';
    else if (pick < 0.66) ctx.fillStyle = 'rgba(125,130,136,0.38)';
    else ctx.fillStyle = 'rgba(195,198,200,0.28)';
    const sz = 1 + rand() * 2.6;
    ctx.fillRect(x, y, sz, sz);
  }

  // Anti-skid tile joints (4x4)
  ctx.strokeStyle = 'rgba(32, 34, 38, 0.55)';
  ctx.lineWidth = 2.5;
  const step = w / 4;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, h);
    ctx.moveTo(0, i * step);
    ctx.lineTo(w, i * step);
    ctx.stroke();
  }
}

function drawBathroomTile(ctx, w, h) {
  const rand = seededRand(606);
  ctx.fillStyle = '#e7e4de';
  ctx.fillRect(0, 0, w, h);

  // Soft travertine/marble veining
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    let x = rand() * w;
    let y = rand() * h;
    ctx.moveTo(x, y);
    ctx.strokeStyle = `rgba(176, 170, 160, ${0.12 + rand() * 0.14})`;
    ctx.lineWidth = 1 + rand() * 2;
    for (let s = 0; s < 10; s++) {
      x += (rand() - 0.35) * 60;
      y += (rand() - 0.4) * 50;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Crisp tile grid (4x4)
  ctx.strokeStyle = 'rgba(150, 146, 140, 0.45)';
  ctx.lineWidth = 2;
  const step = w / 4;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, h);
    ctx.moveTo(0, i * step);
    ctx.lineTo(w, i * step);
    ctx.stroke();
  }
}

function drawGrassTurf(ctx, w, h) {
  const rand = seededRand(707);
  ctx.fillStyle = '#3f7634';
  ctx.fillRect(0, 0, w, h);

  // Organic lush patch variation
  for (let i = 0; i < 60; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 25 + rand() * 75;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(92,148,58,0.28)' : 'rgba(42,88,34,0.28)');
    g.addColorStop(1, 'rgba(63,118,52,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Individual grass blade micro-strokes
  for (let b = 0; b < 5500; b++) {
    const x = rand() * w;
    const y = rand() * h;
    const pick = rand();
    if (pick < 0.35) ctx.strokeStyle = '#4e8e3e';
    else if (pick < 0.7) ctx.strokeStyle = '#35662c';
    else ctx.strokeStyle = '#6da64a';
    ctx.lineWidth = 1 + rand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 5, y - 3 - rand() * 7);
    ctx.stroke();
  }
}

function drawConcrete(ctx, w, h) {
  const rand = seededRand(808);
  ctx.fillStyle = '#b9b6ae';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 3200; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(95,92,86,0.16)' : 'rgba(235,232,226,0.18)';
    ctx.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 3);
  }
  for (let i = 0; i < 25; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 30 + rand() * 90;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(130,126,120,0.14)');
    g.addColorStop(1, 'rgba(185,182,174,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function drawWovenFabric(ctx, w, h, baseHex, weaveLight, weaveDark, seed) {
  const rand = seededRand(seed);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  const step = 6;
  for (let y = 0; y < h; y += step) {
    ctx.fillStyle = y % (step * 2) === 0 ? weaveLight : weaveDark;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(0, y, w, 2);
  }
  for (let x = 0; x < w; x += step) {
    ctx.fillStyle = x % (step * 2) === 0 ? weaveDark : weaveLight;
    ctx.globalAlpha = 0.15;
    ctx.fillRect(x, 0, 2, h);
  }
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? weaveLight : weaveDark;
    ctx.fillRect(rand() * w, rand() * h, 3, 3);
  }
  ctx.globalAlpha = 1;
}

function drawBrushedSteel(ctx, w, h) {
  const rand = seededRand(909);
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#c8ced4');
  grad.addColorStop(0.5, '#dde2e7');
  grad.addColorStop(1, '#b8c0c8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 2) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(90,98,108,0.14)';
    ctx.fillRect(0, y, w, 1);
  }
}

function drawAsphalt(ctx, w, h) {
  const rand = seededRand(1010);
  ctx.fillStyle = '#33363b';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(85,90,96,0.28)' : 'rgba(20,22,25,0.34)';
    ctx.fillRect(x, y, 1.5 + rand() * 2, 1.5 + rand() * 2);
  }
}

function drawSidewalkPavers(ctx, w, h) {
  const rand = seededRand(1111);
  ctx.fillStyle = '#cbc5b9';
  ctx.fillRect(0, 0, w, h);
  const cols = 8;
  const rows = 8;
  const cw = w / cols;
  const ch = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${202 + shade}, ${195 + shade}, ${183 + shade})`;
      const x0 = c * cw + ((r % 2) * cw * 0.5);
      ctx.fillRect(x0 % w, r * ch, cw - 2, ch - 2);
    }
  }
  ctx.strokeStyle = 'rgba(110, 104, 94, 0.45)';
  ctx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * ch);
    ctx.lineTo(w, r * ch);
    ctx.stroke();
  }
}

function drawQuartz(ctx, w, h) {
  const rand = seededRand(1212);
  ctx.fillStyle = '#f6f4ef';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(205, 198, 186, 0.35)' : 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 2.5, 1 + rand() * 2.5);
  }
}

export function createMaterials(THREE) {
  const marbleTex = makeTexture(THREE, drawItalianMarble, { repeatX: 3, repeatY: 3 });
  const oakTex = makeTexture(THREE, (c, w, h) => drawWoodPlanks(c, w, h, { base: '#be8e5c', dark: '#8d5f34', light: '#d4ab7c', planks: 7, seed: 202 }), { repeatX: 2, repeatY: 2 });
  const darkWoodTex = makeTexture(THREE, (c, w, h) => drawWoodPlanks(c, w, h, { base: '#583823', dark: '#362012', light: '#70492f', planks: 6, seed: 255 }), { repeatX: 2, repeatY: 2 });
  const flutedTex = makeTexture(THREE, drawFlutedWood, { repeatX: 2, repeatY: 1 });
  const flutedBump = makeTexture(THREE, drawFlutedBump, { repeatX: 2, repeatY: 1, isColor: false });
  const travertineTex = makeTexture(THREE, drawTravertine, { repeatX: 2, repeatY: 2 });
  const graniteTex = makeTexture(THREE, drawGranite, { repeatX: 4, repeatY: 4 });
  const bathTileTex = makeTexture(THREE, drawBathroomTile, { repeatX: 3, repeatY: 3 });
  const grassTex = makeTexture(THREE, drawGrassTurf, { repeatX: 5, repeatY: 5 });
  const concreteTex = makeTexture(THREE, drawConcrete, { repeatX: 3, repeatY: 3 });
  const fabricCreamTex = makeTexture(THREE, (c, w, h) => drawWovenFabric(c, w, h, '#eee7da', '#ffffff', '#cfc2ae', 310), { repeatX: 4, repeatY: 4 });
  const fabricGreyTex = makeTexture(THREE, (c, w, h) => drawWovenFabric(c, w, h, '#8c9096', '#b8bcc2', '#646870', 311), { repeatX: 4, repeatY: 4 });
  const fabricTaupeTex = makeTexture(THREE, (c, w, h) => drawWovenFabric(c, w, h, '#a89989', '#c9bcb0', '#7e7062', 312), { repeatX: 4, repeatY: 4 });
  const steelTex = makeTexture(THREE, drawBrushedSteel, { repeatX: 2, repeatY: 2 });
  const quartzTex = makeTexture(THREE, drawQuartz, { repeatX: 3, repeatY: 3 });
  const asphaltTex = makeTexture(THREE, drawAsphalt, { repeatX: 12, repeatY: 6 });
  const sidewalkTex = makeTexture(THREE, drawSidewalkPavers, { repeatX: 16, repeatY: 2 });

  return {
    // === Core Shared Contract (28 required keys) ===
    wallWhite: new THREE.MeshStandardMaterial({ color: 0xf5f2eb, roughness: 0.82, metalness: 0.02 }),
    wallWarm: new THREE.MeshStandardMaterial({ color: 0xebe3d5, roughness: 0.84, metalness: 0.02 }),
    wallAccent: new THREE.MeshStandardMaterial({ color: 0xc9b9a3, roughness: 0.78, metalness: 0.04 }),
    travertine: new THREE.MeshStandardMaterial({ map: travertineTex, color: 0xf6f0e6, roughness: 0.72, metalness: 0.04 }),
    flutedWood: new THREE.MeshStandardMaterial({ map: flutedTex, bumpMap: flutedBump, bumpScale: 0.08, roughness: 0.48, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.42, metalness: 0.06 }),
    oakWood: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.46, metalness: 0.04 }),
    marbleFloor: new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.2, metalness: 0.06 }),
    graniteFloor: new THREE.MeshStandardMaterial({ map: graniteTex, roughness: 0.56, metalness: 0.08 }),
    bathroomTile: new THREE.MeshStandardMaterial({ map: bathTileTex, roughness: 0.26, metalness: 0.05 }),
    grassTurf: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9, metalness: 0.0 }),
    concrete: new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.84, metalness: 0.03 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x26292f, roughness: 0.36, metalness: 0.72 }),
    brushedSteel: new THREE.MeshStandardMaterial({ map: steelTex, color: 0xd8dde2, roughness: 0.28, metalness: 0.85 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd4ae64, roughness: 0.28, metalness: 0.86 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdbf0fa,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.12,
      reflectivity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    tintedGlass: new THREE.MeshPhysicalMaterial({
      color: 0x3b4e5c,
      transparent: true,
      opacity: 0.46,
      roughness: 0.1,
      metalness: 0.18,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xdbe6ee, roughness: 0.04, metalness: 0.96 }),
    fabricCream: new THREE.MeshStandardMaterial({ map: fabricCreamTex, roughness: 0.88, metalness: 0.02 }),
    fabricGrey: new THREE.MeshStandardMaterial({ map: fabricGreyTex, roughness: 0.88, metalness: 0.02 }),
    fabricTaupe: new THREE.MeshStandardMaterial({ map: fabricTaupeTex, roughness: 0.88, metalness: 0.02 }),
    leatherBrown: new THREE.MeshStandardMaterial({ color: 0x7a4a2b, roughness: 0.46, metalness: 0.06 }),
    ceramicWhite: new THREE.MeshStandardMaterial({ color: 0xfcfcfc, roughness: 0.14, metalness: 0.05 }),
    quartz: new THREE.MeshStandardMaterial({ map: quartzTex, roughness: 0.16, metalness: 0.06 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x3a6e34, roughness: 0.74, metalness: 0.02 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xb86644, roughness: 0.8, metalness: 0.02 }),
    warmGlow: new THREE.MeshStandardMaterial({
      color: 0xfff6e5,
      emissive: 0xffd79b,
      emissiveIntensity: 1.6,
      roughness: 0.25,
    }),
    goldGlow: new THREE.MeshStandardMaterial({
      color: 0xffe8a8,
      emissive: 0xffb732,
      emissiveIntensity: 2.1,
      roughness: 0.2,
    }),

    // === Extra Exterior & Character Materials ===
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.9, metalness: 0.02 }),
    sidewalk: new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.82, metalness: 0.02 }),
    roadLineWhite: new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.75 }),
    roadLineYellow: new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.75 }),
    neighborStuccoA: new THREE.MeshStandardMaterial({ color: 0xd9cebc, roughness: 0.88 }),
    neighborStuccoB: new THREE.MeshStandardMaterial({ color: 0xd4c3ae, roughness: 0.88 }),
    neighborStuccoC: new THREE.MeshStandardMaterial({ color: 0xcdc4b6, roughness: 0.88 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x4f8a42, roughness: 0.74 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x5c4330, roughness: 0.9 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.95 }),
    charSkin: new THREE.MeshStandardMaterial({ color: 0xd49c73, roughness: 0.65 }),
    charHair: new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.7 }),
    charShirt: new THREE.MeshStandardMaterial({ color: 0x2f5373, roughness: 0.75 }),
    charPants: new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.8 }),
    charShoe: new THREE.MeshStandardMaterial({ color: 0xedeae2, roughness: 0.6 }),
  };
}
