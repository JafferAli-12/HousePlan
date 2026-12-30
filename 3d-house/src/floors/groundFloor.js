// Ground Floor 3D Builder — 45' x 26' Vastu-Compliant Mixed-Use Residence
// Coordinate system: 1 unit = 1 ft; X: 0..45 (West -> East), Z: 0..26 (North -> South Road)
// Ground floor finished Y = helpers.FLOOR_Y.ground (0), clear height = 10.5 ft.
// Staircase (X: 14.5..27.0, Z: 0..7.0) and Lift (X: 27.0..32.5, Z: 0..6.5) shafts left clear for engine.

function createSignTexture(THREE, title, subtitle, accentHex = '#d4af37') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Deep matte charcoal fascia background
  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle metallic horizontal border lines
  ctx.fillStyle = accentHex;
  ctx.fillRect(28, 18, canvas.width - 56, 3);
  ctx.fillRect(28, canvas.height - 21, canvas.width - 56, 3);

  // Primary shop brand title
  ctx.fillStyle = '#f6efe2';
  ctx.font = '600 62px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, canvas.width / 2, 82);

  // Subtitle
  ctx.fillStyle = accentHex;
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMenuBoardTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e2124';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#c59d5f';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#f2d399';
  ctx.font = '600 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ARTISAN COFFEE & BAKERY', 256, 50);

  ctx.fillStyle = '#e7e2d8';
  ctx.font = '18px monospace';
  ctx.textAlign = 'left';
  const items = [
    ['Espresso / Americano', '160'],
    ['Cappuccino / Flat White', '210'],
    ['Butter Croissant', '180'],
    ['Almond Tart & Tiramisu', '260'],
    ['Cold Brew Tonic', '230'],
  ];
  items.forEach(([name, price], i) => {
    const y = 96 + i * 30;
    ctx.fillText(name, 36, y);
    ctx.textAlign = 'right';
    ctx.fillText(price, 476, y);
    ctx.textAlign = 'left';
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildGroundFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'GroundFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  const y0 = helpers.FLOOR_Y?.ground ?? 0;
  const H = 10.5;
  const M = helpers.MATERIALS;
  const addBox = helpers.addBox;
  const addWall = helpers.addWallWithOpening;
  const addPlant = helpers.addPlant;
  const addCeilingLight = helpers.addCeilingLight;

  const noCol = { collide: false };
  const noColFloor = { collide: false, castShadow: false, receiveShadow: true };
  const decor = { collide: false, castShadow: true, receiveShadow: true };

  // Reusable custom materials for realistic props, vehicles & accents
  const customMats = {
    suvPaint: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.22, metalness: 0.18 }),
    sedanPaint: new THREE.MeshStandardMaterial({ color: 0xbac2ca, roughness: 0.24, metalness: 0.65 }),
    scooterBody: new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.35, metalness: 0.4 }),
    tireRubber: new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.88, metalness: 0.05 }),
    alloyRim: new THREE.MeshStandardMaterial({ color: 0xd0d5dc, roughness: 0.25, metalness: 0.85 }),
    headlight: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff7e6,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    }),
    taillight: new THREE.MeshStandardMaterial({
      color: 0xb81414,
      emissive: 0xd92020,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
    plateWhite: new THREE.MeshStandardMaterial({ color: 0xf0f2f4, roughness: 0.4 }),
    pvcGrey: new THREE.MeshStandardMaterial({ color: 0x6f7780, roughness: 0.45, metalness: 0.1 }),
    pvcBlue: new THREE.MeshStandardMaterial({ color: 0x2b6cb0, roughness: 0.4, metalness: 0.15 }),
    pebbleLight: new THREE.MeshStandardMaterial({ color: 0xd4cfc7, roughness: 0.85 }),
    pebbleMid: new THREE.MeshStandardMaterial({ color: 0x9b968e, roughness: 0.85 }),
    pebbleDark: new THREE.MeshStandardMaterial({ color: 0x565450, roughness: 0.9 }),
    cardboard: new THREE.MeshStandardMaterial({ color: 0xb99364, roughness: 0.85 }),
    crateBlue: new THREE.MeshStandardMaterial({ color: 0x355c7d, roughness: 0.65 }),
    merchRust: new THREE.MeshStandardMaterial({ color: 0xb3543b, roughness: 0.7 }),
    merchSage: new THREE.MeshStandardMaterial({ color: 0x6a8770, roughness: 0.72 }),
    merchNavy: new THREE.MeshStandardMaterial({ color: 0x2b3d59, roughness: 0.68 }),
    merchGold: new THREE.MeshStandardMaterial({ color: 0xc99c4e, roughness: 0.55 }),
    merchBlush: new THREE.MeshStandardMaterial({ color: 0xd6a59a, roughness: 0.72 }),
    pastryGold: new THREE.MeshStandardMaterial({ color: 0xd69643, roughness: 0.6 }),
    pastryChoc: new THREE.MeshStandardMaterial({ color: 0x4b2a1c, roughness: 0.5 }),
    pastryBerry: new THREE.MeshStandardMaterial({ color: 0xb8334d, roughness: 0.45 }),
    pastryCream: new THREE.MeshStandardMaterial({ color: 0xf7ecd8, roughness: 0.55 }),
    screenGlow: new THREE.MeshStandardMaterial({
      color: 0xd8f0ff,
      emissive: 0x7bc6f5,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: 0x35d068,
      emissive: 0x28c75c,
      emissiveIntensity: 1.2,
    }),
    shop1Sign: new THREE.MeshStandardMaterial({
      map: createSignTexture(THREE, 'ATELIER 45', 'CURATED BOUTIQUE & DESIGN'),
      roughness: 0.45,
      metalness: 0.15,
    }),
    shop2Sign: new THREE.MeshStandardMaterial({
      map: createSignTexture(THREE, 'CRUMB & ROAST', 'ARTISAN CAFÉ · PATISSERIE'),
      roughness: 0.45,
      metalness: 0.15,
    }),
    menuBoard: new THREE.MeshStandardMaterial({
      map: createMenuBoardTexture(THREE),
      roughness: 0.65,
    }),
  };

  // Helper for placing cylindrical meshes cleanly
  function addCylinder(radiusTop, radiusBottom, height, segs, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
    const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segs);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  // =========================================================================
  // 0. FLOOR FINISHES (Top surface at y0 + 0.02 to prevent z-fighting)
  // =========================================================================
  // Shop 1 (SW Boutique): warm Italian marble floor + oak center inlay
  addBox(group, colliders, 0.0, y0 - 0.2, 7.0, 13.5, 0.22, 17.0, M.marbleFloor, noColFloor);
  addBox(group, colliders, 2.8, y0 + 0.015, 11.2, 7.9, 0.015, 9.2, M.oakWood, noColFloor);

  // Shop 1 Front Apron (Z: 24..26)
  addBox(group, colliders, 0.0, y0 - 0.2, 24.0, 13.5, 0.22, 2.0, M.graniteFloor, noColFloor);

  // Shop 2 (South-Center Artisan Café): warm oak floor + marble bar zone
  addBox(group, colliders, 13.5, y0 - 0.2, 7.0, 13.5, 0.22, 17.0, M.oakWood, noColFloor);
  addBox(group, colliders, 13.8, y0 + 0.015, 7.2, 8.2, 0.015, 6.6, M.marbleFloor, noColFloor);

  // Shop 2 Front Apron (Z: 24..26)
  addBox(group, colliders, 13.5, y0 - 0.2, 24.0, 13.5, 0.22, 2.0, M.graniteFloor, noColFloor);

  // NW Shop Common WC (X: 0..7.0, Z: 0..7.0)
  addBox(group, colliders, 0.0, y0 - 0.2, 0.0, 7.0, 0.22, 7.0, M.bathroomTile, noColFloor);

  // NW OTS / Plumbing Base (X: 7.0..10.0, Z: 0..7.0)
  addBox(group, colliders, 7.0, y0 - 0.25, 0.0, 3.0, 0.22, 7.0, M.concrete, noColFloor);

  // Back Store (X: 10.0..14.5, Z: 0..7.0)
  addBox(group, colliders, 10.0, y0 - 0.2, 0.0, 4.5, 0.22, 7.0, M.concrete, noColFloor);

  // East 2-Car Parking Bay (X: 27.0..45.0, Z: 6.5..26.0): Anti-skid Granite Tiles
  addBox(group, colliders, 27.0, y0 - 0.2, 6.5, 18.0, 0.22, 19.5, M.graniteFloor, noColFloor);

  // Warm Italian Marble Arrival Lobby around Lift & Stairs (matches 01_ground_floor.jpg)
  addBox(group, colliders, 27.0, y0 + 0.01, 6.5, 6.6, 0.02, 4.6, M.marbleFloor, noColFloor);
  // Subtle brass transition strip between marble arrival lobby and granite car parking
  addBox(group, colliders, 27.0, y0 + 0.015, 11.08, 6.62, 0.02, 0.06, M.brass, noColFloor);
  addBox(group, colliders, 33.58, y0 + 0.015, 6.5, 0.06, 0.02, 4.62, M.brass, noColFloor);

  // Subtle granite tile joint lines in parking for realism
  for (let gx = 30.0; gx <= 42.0; gx += 3.0) {
    addBox(group, colliders, gx, y0 + 0.018, 11.2, 0.04, 0.008, 14.5, M.darkMetal, noColFloor);
  }
  for (let gz = 14.0; gz <= 23.0; gz += 3.0) {
    addBox(group, colliders, 27.2, y0 + 0.018, gz, 17.5, 0.008, 0.04, M.darkMetal, noColFloor);
  }

  // NE Underground Sump & Borewell Base (X: 32.5..39.5, Z: 0..6.5)
  addBox(group, colliders, 32.5, y0 - 0.2, 0.0, 7.0, 0.22, 6.5, M.graniteFloor, noColFloor);

  // NE OTS Open Light Court Base (X: 39.5..45.0, Z: 0..6.5)
  addBox(group, colliders, 39.5, y0 - 0.22, 0.0, 5.5, 0.22, 6.5, M.concrete, noColFloor);

  // =========================================================================
  // 1. INTERIOR PARTITION WALLS & STOREFRONTS (All doors 100% walkable!)
  // =========================================================================
  // Shop 1 / Shop 2 dividing wall (X = 13.5, Z: 7.0..24.0)
  addBox(group, colliders, 13.32, y0, 7.0, 0.36, H, 17.0, M.wallWarm, { tag: 'shop_divider' });

  // Shop 2 / Staircase rear wall (Z = 7.0, X: 13.5..26.5 — leaves column & stair entry at X=26.5..27 clear)
  addBox(group, colliders, 13.5, y0, 6.82, 13.0, H, 0.36, M.wallWarm, { tag: 'shop2_north_wall' });

  // Back Store / Staircase wall (X = 14.5, Z: 0.4..7.0)
  addBox(group, colliders, 14.32, y0, 0.4, 0.36, H, 6.6, M.wallWhite, { tag: 'store_east_wall' });

  // Shop 1 Rear Wall separating Shop 1 from WC (X: 0..7) & Back Store (X: 10..14.5)
  // Door 1 -> WC at X = 2.2..5.4 (walkable!)
  // Door 2 -> Back Store at X = 10.2..13.1 (walkable!)
  addWall(group, colliders, {
    x1: 0.4,
    z1: 7.0,
    x2: 13.5,
    z2: 7.0,
    yBase: y0,
    height: H,
    thickness: 0.38,
    material: M.wallWarm,
    openings: [
      { offset: 1.8, width: 3.2, bottom: 0, height: 7.2, kind: 'door' },
      { offset: 9.8, width: 2.9, bottom: 0, height: 7.2, kind: 'door' },
    ],
  });

  // NW WC / NW OTS Wall (X = 7.0, Z: 0.4..7.0) with high exhaust ventilator
  addWall(group, colliders, {
    x1: 7.0,
    z1: 0.4,
    x2: 7.0,
    z2: 7.0,
    yBase: y0,
    height: H,
    thickness: 0.35,
    material: M.wallWhite,
    openings: [{ offset: 1.6, width: 2.4, bottom: 6.2, height: 2.0, kind: 'window' }],
  });

  // NW OTS / Back Store Wall (X = 10.0, Z: 0.4..7.0) with high exhaust ventilator
  addWall(group, colliders, {
    x1: 10.0,
    z1: 0.4,
    x2: 10.0,
    z2: 7.0,
    yBase: y0,
    height: H,
    thickness: 0.35,
    material: M.wallWhite,
    openings: [{ offset: 1.6, width: 2.4, bottom: 6.5, height: 1.8, kind: 'window' }],
  });

  // Shop 2 East Wall facing Car Parking & Arrival Lobby (X = 27.0, Z: 7.5..24.0)
  // Inspired by 01_ground_floor.jpg: warm wood-framed glass door + showcase window into lobby/parking!
  addWall(group, colliders, {
    x1: 27.0,
    z1: 7.5,
    x2: 27.0,
    z2: 24.0,
    yBase: y0,
    height: H,
    thickness: 0.35,
    material: M.wallWarm,
    openings: [
      { offset: 1.0, width: 3.5, bottom: 0, height: 7.8, kind: 'door' },
      { offset: 5.0, width: 7.5, bottom: 0.8, height: 7.0, kind: 'glass' },
    ],
  });
  // Decorative warm oak wood mullions around the East lobby-facing glass storefront (non-colliding trim)
  addBox(group, colliders, 26.82, y0, 8.38, 0.42, 8.0, 0.14, M.darkWood, noCol);
  addBox(group, colliders, 26.82, y0, 11.98, 0.42, 8.0, 0.14, M.darkWood, noCol);
  addBox(group, colliders, 26.82, y0 + 7.76, 8.38, 0.42, 0.18, 11.78, M.darkWood, noCol);
  addBox(group, colliders, 26.82, y0 + 0.72, 12.45, 0.42, 0.14, 7.65, M.darkWood, noCol);
  addBox(group, colliders, 26.82, y0 + 0.8, 16.18, 0.42, 7.0, 0.12, M.darkWood, noCol);
  addBox(group, colliders, 26.82, y0, 20.0, 0.42, 8.0, 0.14, M.darkWood, noCol);

  // Shop 1 South Storefront (Z = 24.0, X: 0.4..13.5) — Walkable Open Entry Door (offset 4.5, width 4.5)
  addWall(group, colliders, {
    x1: 0.4,
    z1: 24.0,
    x2: 13.5,
    z2: 24.0,
    yBase: y0,
    height: H,
    thickness: 0.35,
    material: M.wallWarm,
    openings: [
      { offset: 0.4, width: 3.7, bottom: 0.8, height: 7.4, kind: 'glass' },
      { offset: 4.5, width: 4.5, bottom: 0, height: 8.2, kind: 'door' },
      { offset: 9.4, width: 3.3, bottom: 0.8, height: 7.4, kind: 'glass' },
    ],
  });

  // Shop 2 South Storefront (Z = 24.0, X: 13.5..27.0) — Walkable Open Entry Door (offset 4.5, width 4.5)
  addWall(group, colliders, {
    x1: 13.5,
    z1: 24.0,
    x2: 27.0,
    z2: 24.0,
    yBase: y0,
    height: H,
    thickness: 0.35,
    material: M.wallWarm,
    openings: [
      { offset: 0.6, width: 3.6, bottom: 0.8, height: 7.4, kind: 'glass' },
      { offset: 4.5, width: 4.5, bottom: 0, height: 8.2, kind: 'door' },
      { offset: 9.3, width: 3.6, bottom: 0.8, height: 7.4, kind: 'glass' },
    ],
  });

  // Warm wooden storefront frames, open propped glass door leaves, and dark signage fascia bands
  function buildStorefrontTrim(xStart, xEnd, doorStart, doorEnd, signMat) {
    // Timber mullions & header bar (collide: false)
    addBox(group, colliders, xStart + 0.15, y0 + 8.15, 23.82, xEnd - xStart - 0.3, 0.2, 0.42, M.darkWood, noCol);
    addBox(group, colliders, doorStart - 0.14, y0, 23.82, 0.14, 8.2, 0.42, M.darkWood, noCol);
    addBox(group, colliders, doorEnd, y0, 23.82, 0.14, 8.2, 0.42, M.darkWood, noCol);
    // Propped-open glass entry door leaf angled inside on left jamb (clear of 4.5 ft walkthrough)
    addBox(group, colliders, doorStart + 0.05, y0 + 0.06, 22.1, 0.1, 8.0, 1.85, M.glass, noCol);
    addBox(group, colliders, doorStart + 0.02, y0 + 3.0, 22.35, 0.16, 1.9, 0.08, M.brushedSteel, noCol);

    // Dark Signage Fascia Band above storefront (Y: 8.45..10.35, Z: 24.18..24.48)
    addBox(group, colliders, xStart + 0.1, y0 + 8.45, 24.18, xEnd - xStart - 0.2, 1.9, 0.3, M.darkMetal, noCol);
    // Front printed brand plaque facing South road
    const signGeo = new THREE.PlaneGeometry(xEnd - xStart - 0.5, 1.72);
    const signMesh = new THREE.Mesh(signGeo, signMat);
    signMesh.position.set((xStart + xEnd) / 2, y0 + 9.4, 24.495);
    group.add(signMesh);
    // Brass top & bottom fascia trims + warm downwash LED strip
    addBox(group, colliders, xStart + 0.1, y0 + 10.32, 24.18, xEnd - xStart - 0.2, 0.07, 0.34, M.brass, noCol);
    addBox(group, colliders, xStart + 0.1, y0 + 8.42, 24.18, xEnd - xStart - 0.2, 0.06, 0.34, M.brass, noCol);
    addBox(group, colliders, xStart + 0.5, y0 + 8.38, 24.3, xEnd - xStart - 1.0, 0.04, 0.08, M.warmGlow, noCol);

    // Sleek cantilevered commercial canopy blade over 2' apron
    addBox(group, colliders, xStart + 0.05, y0 + 8.32, 24.46, xEnd - xStart - 0.1, 0.14, 1.25, M.darkMetal, noCol);
  }

  buildStorefrontTrim(0.2, 13.4, 4.9, 9.4, customMats.shop1Sign);
  buildStorefrontTrim(13.6, 26.9, 18.0, 22.5, customMats.shop2Sign);

  // Decorative wooden door casings for WC & Store rear doors
  addBox(group, colliders, 2.08, y0, 6.78, 0.12, 7.3, 0.44, M.darkWood, noCol);
  addBox(group, colliders, 5.4, y0, 6.78, 0.12, 7.3, 0.44, M.darkWood, noCol);
  addBox(group, colliders, 2.08, y0 + 7.2, 6.78, 3.44, 0.14, 0.44, M.darkWood, noCol);

  addBox(group, colliders, 10.08, y0, 6.78, 0.12, 7.3, 0.44, M.darkWood, noCol);
  addBox(group, colliders, 13.1, y0, 6.78, 0.12, 7.3, 0.44, M.darkWood, noCol);
  addBox(group, colliders, 10.08, y0 + 7.2, 6.78, 3.14, 0.14, 0.44, M.darkWood, noCol);

  // =========================================================================
  // 2. SHOP 1 INTERIOR — LUXURY BOUTIQUE (SW, X: 0..13.5, Z: 7.0..24.0)
  // =========================================================================
  const merchPalette = [
    customMats.merchRust,
    customMats.merchSage,
    customMats.merchNavy,
    customMats.merchGold,
    customMats.merchBlush,
    M.fabricCream,
    M.leatherBrown,
  ];

  // West Wall Built-in Backlit Wooden Display Shelving (X: 0.45..1.85, Z: 8.6..21.8)
  addBox(group, colliders, 0.45, y0, 8.6, 1.35, 1.5, 13.2, M.oakWood, { tag: 'shop1_west_cabinet' });
  addBox(group, colliders, 0.45, y0 + 1.5, 8.6, 0.15, 7.2, 13.2, M.wallWarm, noCol);
  addBox(group, colliders, 0.45, y0 + 8.55, 8.6, 1.35, 0.25, 13.2, M.oakWood, noCol);
  // Vertical shelving dividers
  for (let bz = 8.6; bz <= 21.85; bz += 3.3) {
    addBox(group, colliders, 0.5, y0 + 1.5, bz, 1.25, 7.1, 0.14, M.oakWood, noCol);
  }
  // 4 Shelf tiers with warm LED under-glow strips & colorful merchandise boxes / folded stacks
  const westShelfYs = [2.9, 4.3, 5.7, 7.1];
  westShelfYs.forEach((sy, sIdx) => {
    addBox(group, colliders, 0.55, y0 + sy, 8.74, 1.18, 0.1, 12.9, M.oakWood, noCol);
    addBox(group, colliders, 0.62, y0 + sy - 0.04, 8.85, 0.06, 0.04, 12.7, M.warmGlow, noCol);
    // Merchandise boxes & folded boutique items along shelves
    for (let i = 0; i < 11; i++) {
      const mz = 9.0 + i * 1.12;
      if (Math.abs(mz - 11.9) < 0.28 || Math.abs(mz - 15.2) < 0.28 || Math.abs(mz - 18.5) < 0.28) continue;
      const mat = merchPalette[(i + sIdx * 2) % merchPalette.length];
      const bw = 0.65 + ((i + sIdx) % 3) * 0.12;
      const bh = 0.42 + ((i * 2 + sIdx) % 3) * 0.18;
      const bd = 0.72;
      addBox(group, colliders, 0.82, y0 + sy + 0.1, mz, bw, bh, bd, mat, decor);
      // Small stacked box or handbag handle accent on alternating bays
      if ((i + sIdx) % 2 === 0) {
        addBox(group, colliders, 0.9, y0 + sy + 0.1 + bh, mz + 0.08, bw * 0.75, 0.22, bd * 0.75, M.fabricCream, decor);
      }
    }
  });

  // East Wall Boutique Display Shelving (X: 11.95..13.25, Z: 10.2..21.4)
  addBox(group, colliders, 12.0, y0, 10.2, 1.25, 1.5, 11.2, M.oakWood, { tag: 'shop1_east_cabinet' });
  addBox(group, colliders, 12.0, y0 + 8.55, 10.2, 1.25, 0.22, 11.2, M.oakWood, noCol);
  for (let bz = 10.2; bz <= 21.45; bz += 3.73) {
    addBox(group, colliders, 12.05, y0 + 1.5, bz, 1.15, 7.1, 0.14, M.oakWood, noCol);
  }
  [3.0, 4.5, 6.0, 7.4].forEach((sy, sIdx) => {
    addBox(group, colliders, 12.08, y0 + sy, 10.34, 1.1, 0.1, 10.9, M.oakWood, noCol);
    addBox(group, colliders, 13.05, y0 + sy - 0.04, 10.45, 0.06, 0.04, 10.7, M.warmGlow, noCol);
    for (let i = 0; i < 8; i++) {
      const mz = 10.65 + i * 1.3;
      if (Math.abs(mz - 13.93) < 0.3 || Math.abs(mz - 17.66) < 0.3) continue;
      const mat = merchPalette[(i * 3 + sIdx) % merchPalette.length];
      addBox(group, colliders, 12.2, y0 + sy + 0.1, mz, 0.72, 0.52, 0.75, mat, decor);
    }
  });

  // Central Glass Display Counter (X: 5.0..9.0, Z: 14.2..16.3) — generous 3+ ft aisles all around
  addBox(group, colliders, 5.0, y0, 14.2, 4.0, 2.35, 2.1, M.oakWood, { tag: 'shop1_display_counter' });
  // Brass reveal trim
  addBox(group, colliders, 4.98, y0 + 2.32, 14.18, 4.04, 0.06, 2.14, M.brass, noCol);
  // Glass showcase top (Y: 2.38..3.3)
  addBox(group, colliders, 5.02, y0 + 2.38, 14.22, 3.96, 0.92, 2.06, M.glass, noCol);
  // Velvet jewelry trays & gold stands inside glass counter
  addBox(group, colliders, 5.35, y0 + 2.4, 14.55, 1.4, 0.08, 1.35, M.fabricTaupe, noCol);
  addBox(group, colliders, 7.2, y0 + 2.4, 14.55, 1.4, 0.08, 1.35, M.fabricTaupe, noCol);
  addCylinder(0.14, 0.18, 0.42, 12, 5.75, y0 + 2.68, 15.2, M.brass);
  addCylinder(0.12, 0.15, 0.35, 12, 6.3, y0 + 2.64, 15.1, customMats.merchGold);
  addBox(group, colliders, 7.45, y0 + 2.48, 14.85, 0.45, 0.3, 0.65, M.leatherBrown, decor);
  addBox(group, colliders, 8.05, y0 + 2.48, 14.95, 0.38, 0.42, 0.48, customMats.merchRust, decor);

  // Boutique Checkout Desk (X: 5.8..9.2, Z: 9.2..11.1) — clear of WC door (X:2.2..5.4) & Store door (X:10.2..13.1)
  addBox(group, colliders, 5.8, y0, 9.4, 3.4, 3.1, 1.65, M.flutedWood, { tag: 'shop1_checkout_desk' });
  addBox(group, colliders, 5.72, y0 + 3.1, 9.32, 3.56, 0.14, 1.82, M.quartz, noCol);
  // POS Touchscreen Monitor + stand + card reader
  addBox(group, colliders, 6.35, y0 + 3.24, 9.85, 0.9, 0.08, 0.5, M.darkMetal, noCol);
  addBox(group, colliders, 6.72, y0 + 3.32, 10.02, 0.16, 0.45, 0.14, M.darkMetal, noCol);
  addBox(group, colliders, 6.3, y0 + 3.65, 9.95, 1.05, 0.68, 0.08, M.darkMetal, decor);
  addBox(group, colliders, 6.36, y0 + 3.71, 10.035, 0.93, 0.56, 0.02, customMats.screenGlow, noCol);
  // Brass desk lamp on right of checkout
  addCylinder(0.22, 0.28, 0.08, 14, 8.55, y0 + 3.28, 9.95, M.brass);
  addCylinder(0.04, 0.04, 1.15, 10, 8.55, y0 + 3.85, 9.95, M.brass);
  addCylinder(0.24, 0.36, 0.32, 14, 8.55, y0 + 4.42, 9.95, M.brass);
  // Cashier stool tucked neatly behind desk
  addCylinder(0.55, 0.55, 0.18, 16, 7.5, y0 + 2.15, 8.6, M.leatherBrown);
  addCylinder(0.07, 0.07, 2.05, 10, 7.5, y0 + 1.05, 8.6, M.darkMetal);
  addCylinder(0.52, 0.56, 0.08, 14, 7.5, y0 + 0.06, 8.6, M.darkMetal);

  // Shop 1 Front Window Display Plinths (inside left & right glass windows)
  addBox(group, colliders, 1.1, y0, 22.1, 2.8, 1.25, 1.35, M.travertine, { tag: 'shop1_window_plinth_l' });
  addBox(group, colliders, 1.5, y0 + 1.25, 22.45, 0.85, 0.75, 0.65, M.leatherBrown, decor);
  addBox(group, colliders, 2.65, y0 + 1.25, 22.5, 0.75, 0.55, 0.6, customMats.merchGold, decor);
  addPlant(group, 1.05, y0 + 0.02, 20.6, 0.9);

  addBox(group, colliders, 9.9, y0, 22.1, 2.7, 1.25, 1.35, M.travertine, { tag: 'shop1_window_plinth_r' });
  addCylinder(0.22, 0.28, 1.15, 14, 10.65, y0 + 1.82, 22.75, M.terracotta);
  addBox(group, colliders, 11.4, y0 + 1.25, 22.5, 0.78, 0.68, 0.58, customMats.merchRust, decor);
  addPlant(group, 12.1, y0 + 0.02, 20.7, 0.85);

  // Shop 1 Ceiling Track Spotlights & Lighting
  addBox(group, colliders, 3.2, y0 + H - 0.35, 9.5, 0.14, 0.12, 12.5, M.darkMetal, noCol);
  addBox(group, colliders, 10.2, y0 + H - 0.35, 9.5, 0.14, 0.12, 12.5, M.darkMetal, noCol);
  for (let lz = 10.5; lz <= 21.0; lz += 3.5) {
    addCylinder(0.14, 0.16, 0.42, 10, 3.27, y0 + H - 0.56, lz, M.darkMetal, 0.3, 0, -0.35);
    addCylinder(0.14, 0.16, 0.42, 10, 10.27, y0 + H - 0.56, lz, M.darkMetal, 0.3, 0, 0.35);
  }
  addCeilingLight(group, lights, 6.75, y0 + H - 0.2, 12.0, 0.9, 0xfff1dc, 18);
  addCeilingLight(group, lights, 6.75, y0 + H - 0.2, 19.5, 0.9, 0xfff1dc, 18);

  // =========================================================================
  // 3. SHOP 2 INTERIOR — ARTISAN CAFÉ & BAKERY (X: 13.5..27.0, Z: 7.0..24.0)
  // =========================================================================
  // Rear Espresso & Prep Counter along North wall (X: 14.0..23.6, Z: 7.25..9.1)
  addBox(group, colliders, 14.0, y0, 7.25, 9.6, 3.0, 1.85, M.darkWood, { tag: 'shop2_back_counter' });
  addBox(group, colliders, 13.95, y0 + 3.0, 7.22, 9.7, 0.15, 1.95, M.quartz, noCol);

  // Commercial Brushed-Steel Espresso Machine (X: 15.0..17.2, Z: 7.55..8.75)
  addBox(group, colliders, 15.0, y0 + 3.15, 7.55, 2.2, 1.45, 1.2, M.brushedSteel, decor);
  addBox(group, colliders, 15.1, y0 + 3.95, 8.72, 2.0, 0.45, 0.2, M.darkMetal, noCol);
  // Dual group heads & ceramic cups on drip tray
  addCylinder(0.14, 0.12, 0.22, 12, 15.65, y0 + 3.82, 8.72, M.brushedSteel);
  addCylinder(0.14, 0.12, 0.22, 12, 16.55, y0 + 3.82, 8.72, M.brushedSteel);
  addCylinder(0.14, 0.11, 0.24, 12, 15.65, y0 + 3.28, 8.72, M.ceramicWhite);
  addCylinder(0.14, 0.11, 0.24, 12, 16.55, y0 + 3.28, 8.72, M.ceramicWhite);
  // Coffee Grinder beside espresso machine
  addBox(group, colliders, 17.6, y0 + 3.15, 7.8, 0.65, 0.95, 0.65, M.darkMetal, decor);
  addCylinder(0.26, 0.12, 0.55, 12, 17.92, y0 + 4.35, 8.12, M.tintedGlass);
  // Stacked ceramic mugs & brass kettle
  for (let m = 0; m < 4; m++) {
    addCylinder(0.15, 0.13, 0.26, 12, 19.2 + m * 0.42, y0 + 3.28, 8.1, M.ceramicWhite);
  }
  addCylinder(0.26, 0.34, 0.52, 14, 21.8, y0 + 3.42, 8.1, M.brass);

  // Chalkboard Menu Panel & Floating Wooden Shelves on North Wall (Z = 7.2)
  const menuMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.3), customMats.menuBoard);
  menuMesh.position.set(17.5, y0 + 6.4, 7.24);
  group.add(menuMesh);

  // Floating oak bottle/jar shelves to the right of menu board
  [5.2, 6.4, 7.6].forEach((sy, idx) => {
    addBox(group, colliders, 20.4, y0 + sy, 7.22, 3.2, 0.12, 0.72, M.oakWood, noCol);
    addBox(group, colliders, 20.45, y0 + sy - 0.04, 7.28, 3.1, 0.04, 0.06, M.warmGlow, noCol);
    for (let j = 0; j < 4; j++) {
      addCylinder(
        0.16,
        0.16,
        0.48 + (j % 2) * 0.14,
        12,
        20.85 + j * 0.72,
        y0 + sy + 0.36,
        7.55,
        j % 2 === idx % 2 ? M.terracotta : M.glass
      );
    }
  });

  // Front Bakery & Pastry Glass Display Counter (X: 14.3..21.2, Z: 11.4..13.5)
  // Leaves wide 5.5 ft path (X: 21.2..26.8) to East lobby side door!
  addBox(group, colliders, 14.3, y0, 11.4, 6.9, 2.65, 2.1, M.flutedWood, { tag: 'shop2_pastry_counter' });
  addBox(group, colliders, 14.22, y0 + 2.65, 11.35, 2.65, 0.14, 2.2, M.quartz, noCol);

  // Checkout POS on left side of front counter
  addBox(group, colliders, 14.7, y0 + 2.8, 12.0, 0.95, 0.65, 0.12, M.darkMetal, decor);
  addBox(group, colliders, 14.76, y0 + 2.86, 12.13, 0.83, 0.52, 0.02, customMats.screenGlow, noCol);

  // Illuminated Pastry Glass Display Case (X: 16.9..21.1, Y: 2.65..4.25, Z: 11.45..13.45)
  addBox(group, colliders, 16.9, y0 + 2.65, 11.45, 4.2, 0.12, 2.0, M.brushedSteel, noCol);
  addBox(group, colliders, 16.92, y0 + 2.77, 11.48, 4.16, 1.48, 1.94, M.glass, noCol);
  addBox(group, colliders, 16.9, y0 + 4.22, 11.45, 4.2, 0.08, 2.0, M.darkMetal, noCol);
  // Mid glass shelf inside pastry case
  addBox(group, colliders, 17.0, y0 + 3.48, 11.65, 4.0, 0.05, 1.55, M.glass, noCol);
  addBox(group, colliders, 17.1, y0 + 4.16, 12.4, 3.8, 0.05, 0.08, M.warmGlow, noCol);

  // Pastries, Croissants, Tarts & Tiered Cake inside Glass Display Case
  const pastryMats = [
    customMats.pastryGold,
    customMats.pastryChoc,
    customMats.pastryBerry,
    customMats.pastryCream,
  ];
  for (let p = 0; p < 5; p++) {
    const px = 17.35 + p * 0.78;
    // Lower tray + pastries
    addBox(group, colliders, px - 0.28, y0 + 2.78, 11.9, 0.58, 0.05, 1.05, M.ceramicWhite, noCol);
    addCylinder(0.18, 0.21, 0.24, 12, px, y0 + 2.95, 12.2, pastryMats[p % pastryMats.length]);
    addCylinder(0.16, 0.18, 0.22, 12, px, y0 + 2.94, 12.65, pastryMats[(p + 1) % pastryMats.length]);
    // Upper tier tarts & croissants
    if (p < 3) {
      addBox(group, colliders, px - 0.26, y0 + 3.53, 11.95, 0.54, 0.04, 0.9, M.ceramicWhite, noCol);
      addCylinder(0.16, 0.19, 0.2, 10, px, y0 + 3.68, 12.4, pastryMats[(p + 2) % pastryMats.length]);
    }
  }
  // Signature 2-Tier Cake on Brass Stand (upper right of display case)
  addCylinder(0.12, 0.22, 0.22, 12, 20.15, y0 + 3.64, 12.4, M.brass);
  addCylinder(0.42, 0.42, 0.28, 16, 20.15, y0 + 3.88, 12.4, customMats.pastryCream);
  addCylinder(0.28, 0.28, 0.2, 16, 20.15, y0 + 4.1, 12.4, customMats.pastryBerry);

  // 3 Brass Dome Pendant Lamps over Pastry Counter
  [15.6, 18.0, 20.4].forEach((px) => {
    addCylinder(0.025, 0.025, 3.0, 8, px, y0 + H - 1.5, 12.4, M.darkMetal);
    addCylinder(0.18, 0.48, 0.45, 16, px, y0 + H - 3.1, 12.4, M.brass);
    addCylinder(0.16, 0.16, 0.1, 12, px, y0 + H - 3.3, 12.4, M.warmGlow);
  });

  // Helper to build a cozy Café Bistro Table + 2 Upholstered Oak Chairs
  function addCafeTableSet(cx, cz, tag) {
    // Weighted dark-metal floor plate + sleek fluted oak pedestal (full-height collider)
    addBox(group, colliders, cx - 0.65, y0 + 0.02, cz - 0.65, 1.3, 0.08, 1.3, M.darkMetal, noCol);
    addBox(group, colliders, cx - 0.36, y0 + 0.1, cz - 0.36, 0.72, 2.36, 0.72, M.flutedWood, { tag });
    addCylinder(1.22, 1.22, 0.12, 20, cx, y0 + 2.5, cz, M.quartz);
    // Ceramic coffee cups & small terracotta bud vase
    addCylinder(0.13, 0.1, 0.22, 12, cx - 0.42, y0 + 2.67, cz + 0.25, M.ceramicWhite);
    addCylinder(0.13, 0.1, 0.22, 12, cx + 0.38, y0 + 2.67, cz - 0.28, M.ceramicWhite);
    addCylinder(0.11, 0.15, 0.36, 12, cx + 0.05, y0 + 2.76, cz, M.terracotta);

    [-1.58, 1.58].forEach((dz) => {
      const chZ = cz + dz;
      const backDir = dz < 0 ? -0.55 : 0.55;
      [-0.48, 0.48].forEach((lx) => {
        [-0.48, 0.48].forEach((lz) => {
          addBox(group, colliders, cx + lx - 0.05, y0, chZ + lz - 0.05, 0.1, 1.48, 0.1, M.oakWood, decor);
        });
      });
      addBox(group, colliders, cx - 0.58, y0 + 1.48, chZ - 0.58, 1.16, 0.18, 1.16, M.fabricTaupe, decor);
      addBox(group, colliders, cx - 0.56, y0 + 1.66, chZ + backDir - 0.07, 1.12, 1.22, 0.14, M.oakWood, decor);
    });
  }

  // Place 3 café tables leaving central corridor (X: 18.0..22.5) 100% open and walkable!
  addCafeTableSet(15.8, 17.0, 'cafe_table_1');
  addCafeTableSet(15.8, 21.4, 'cafe_table_2');
  addCafeTableSet(24.5, 16.5, 'cafe_table_3');

  // Window Bar Counter along East showcase window (X: 25.4..26.6, Z: 20.2..23.2) + 2 High Stools
  addBox(group, colliders, 25.55, y0 + 3.05, 20.2, 1.15, 0.16, 3.0, M.oakWood, { tag: 'cafe_window_bar' });
  addBox(group, colliders, 26.0, y0, 20.4, 0.14, 3.05, 0.14, M.darkMetal, noCol);
  addBox(group, colliders, 26.0, y0, 22.9, 0.14, 3.05, 0.14, M.darkMetal, noCol);
  [20.9, 22.4].forEach((sz) => {
    addCylinder(0.48, 0.48, 0.14, 14, 24.75, y0 + 2.2, sz, M.leatherBrown);
    addCylinder(0.06, 0.06, 2.15, 10, 24.75, y0 + 1.08, sz, M.darkMetal);
    addCylinder(0.45, 0.48, 0.06, 14, 24.75, y0 + 0.05, sz, M.darkMetal);
  });

  // West Wall Retail Coffee Shelving (X: 13.7..14.4, Z: 14.5..19.5)
  [3.4, 4.9, 6.4].forEach((sy, idx) => {
    addBox(group, colliders, 13.72, y0 + sy, 14.5, 0.72, 0.12, 4.8, M.oakWood, noCol);
    for (let k = 0; k < 4; k++) {
      addBox(
        group,
        colliders,
        13.85,
        y0 + sy + 0.12,
        14.8 + k * 1.1,
        0.42,
        0.58,
        0.52,
        merchPalette[(k + idx) % merchPalette.length],
        decor
      );
    }
  });

  // Potted indoor café greens
  addPlant(group, 25.5, y0 + 0.02, 13.5, 0.95);
  addPlant(group, 14.6, y0 + 0.02, 23.1, 0.85);

  // Shop 2 Ceiling Lighting
  addCeilingLight(group, lights, 20.25, y0 + H - 0.2, 11.5, 0.9, 0xfff0d6, 18);
  addCeilingLight(group, lights, 20.25, y0 + H - 0.2, 19.5, 0.9, 0xfff0d6, 18);

  // =========================================================================
  // 4. NW SHOP COMMON WC (X: 0..7.0, Z: 0..7.0), NW OTS (X: 7..10, Z: 0..7),
  //    & SHOP BACK STORE (X: 10.0..14.5, Z: 0..7.0)
  // =========================================================================
  // --- NW Shop Common WC ---
  // Half-height travertine dado accent along North & West WC walls
  addBox(group, colliders, 0.42, y0, 0.42, 6.4, 4.2, 0.08, M.travertine, noCol);
  addBox(group, colliders, 0.42, y0, 0.42, 0.08, 4.2, 6.4, M.travertine, noCol);

  // Ceramic Western Toilet along West Wall (X: 0.55..2.5, Z: 1.8..3.3)
  addBox(group, colliders, 0.55, y0 + 1.15, 1.9, 0.65, 1.55, 1.35, M.ceramicWhite, { tag: 'wc_cistern' });
  addBox(group, colliders, 0.72, y0 + 2.7, 2.42, 0.25, 0.06, 0.32, M.brushedSteel, noCol);
  addCylinder(0.55, 0.42, 1.35, 16, 1.72, y0 + 0.68, 2.58, M.ceramicWhite);
  addCylinder(0.62, 0.58, 0.14, 16, 1.72, y0 + 1.4, 2.58, M.ceramicWhite);

  // Sink Vanity & Backlit Mirror along North Wall (X: 3.4..6.3, Z: 0.5..2.1)
  addBox(group, colliders, 3.4, y0 + 0.7, 0.52, 2.9, 1.95, 1.55, M.oakWood, { tag: 'wc_vanity' });
  addBox(group, colliders, 3.36, y0 + 2.65, 0.5, 2.98, 0.14, 1.62, M.quartz, noCol);
  // Countertop ceramic basin
  addCylinder(0.62, 0.48, 0.45, 18, 4.85, y0 + 2.98, 1.25, M.ceramicWhite);
  // Brushed steel faucet
  addCylinder(0.05, 0.06, 0.55, 10, 4.85, y0 + 3.08, 0.78, M.brushedSteel);
  addBox(group, colliders, 4.81, y0 + 3.32, 0.78, 0.08, 0.06, 0.38, M.brushedSteel, noCol);
  // Backlit Mirror above vanity (Y: 3.9..6.9)
  addBox(group, colliders, 3.55, y0 + 3.9, 0.5, 2.6, 3.0, 0.08, M.warmGlow, noCol);
  addBox(group, colliders, 3.63, y0 + 3.98, 0.56, 2.44, 2.84, 0.06, M.mirror, noCol);
  addCeilingLight(group, lights, 3.5, y0 + H - 0.25, 3.5, 0.7, 0xfff5e8, 12);

  // --- NW OTS / Plumbing Base (X: 7.0..10.0, Z: 0..7.0) ---
  // Metal floor drain grate
  addBox(group, colliders, 7.9, y0 - 0.02, 2.8, 1.2, 0.05, 1.2, M.darkMetal, noCol);
  // 3 Vertical Consolidated Soil, Waste & Water Supply Plumbing Stacks (Y: 0..10.5)
  const pipeSpecs = [
    { x: 7.75, z: 1.0, r: 0.22, mat: customMats.pvcGrey }, // 4" Soil stack
    { x: 8.5, z: 1.0, r: 0.17, mat: customMats.pvcGrey }, // 3" Waste stack
    { x: 9.2, z: 1.0, r: 0.12, mat: customMats.pvcBlue }, // Cold water riser
  ];
  pipeSpecs.forEach((p) => {
    addCylinder(p.r, p.r, H, 14, p.x, y0 + H / 2, p.z, p.mat);
    // Wall clamp brackets every 3.5 ft
    [2.5, 6.0, 9.2].forEach((cy) => {
      addCylinder(p.r + 0.05, p.r + 0.05, 0.14, 12, p.x, y0 + cy, p.z, M.darkMetal);
    });
    // Base cleanout elbow bend toward rear drain
    addCylinder(p.r + 0.04, p.r + 0.04, 0.5, 12, p.x, y0 + 0.25, p.z + 0.22, p.mat, Math.PI / 2, 0, 0);
  });

  // --- Shop Back Store (X: 10.0..14.5, Z: 0..7.0) ---
  // Helper for open steel-framed 4-tier storage racks
  function addStorageRack(rx, rz, rw, rd, height, tag) {
    const postW = 0.1;
    addBox(group, colliders, rx, y0, rz, postW, height, postW, M.darkMetal, noCol);
    addBox(group, colliders, rx + rw - postW, y0, rz, postW, height, postW, M.darkMetal, noCol);
    addBox(group, colliders, rx, y0, rz + rd - postW, postW, height, postW, M.darkMetal, noCol);
    addBox(group, colliders, rx + rw - postW, y0, rz + rd - postW, postW, height, postW, M.darkMetal, noCol);
    // 4 shelf levels (lower & mid shelves carry clean footprint colliders)
    [0.5, 2.3, 4.1, 5.9].forEach((sy, idx) => {
      addBox(group, colliders, rx, y0 + sy, rz, rw, 0.12, rd, M.oakWood, idx < 3 ? { tag } : noCol);
      const alongX = rw >= rd;
      const count = 3;
      for (let i = 0; i < count; i++) {
        const bw = alongX ? (rw - 0.5) / count - 0.1 : rw - 0.28;
        const bd = alongX ? rd - 0.28 : (rd - 0.5) / count - 0.1;
        const bx = alongX ? rx + 0.22 + i * ((rw - 0.44) / count) : rx + 0.14;
        const bz = alongX ? rz + 0.14 : rz + 0.22 + i * ((rd - 0.44) / count);
        const bh = 0.85 + ((i + idx) % 2) * 0.35;
        const cMat = (i + idx) % 3 === 0 ? customMats.crateBlue : customMats.cardboard;
        addBox(group, colliders, bx, y0 + sy + 0.12, bz, bw, bh, bd, cMat, decor);
      }
    });
  }

  // =========================================================================
  // 5. RIGHT / EAST MAIN RESIDENTIAL ENTRY, ARRIVAL LOBBY & 2-CAR PARKING
  //    (X: 27.0..45.0, Z: 6.5..26.0)
  // =========================================================================
  // Architectural Recessed Coffered Ceiling with Warm LED Cove Lighting (matches 01_ground_floor.jpg!)
  const ceilY = y0 + H - 0.7;
  // Drop ceiling outer surround beams (collide: false)
  addBox(group, colliders, 27.0, ceilY, 6.5, 18.0, 0.7, 0.8, M.wallWhite, noCol);
  addBox(group, colliders, 27.0, ceilY, 25.0, 18.0, 0.7, 0.9, M.wallWhite, noCol);
  addBox(group, colliders, 27.0, ceilY, 6.5, 1.0, 0.7, 19.4, M.wallWhite, noCol);
  addBox(group, colliders, 43.8, ceilY, 6.5, 1.1, 0.7, 19.4, M.wallWhite, noCol);
  // Mid longitudinal & cross ceiling beams forming 6 recessed coffers over parking + lobby tray
  addBox(group, colliders, 35.4, ceilY, 10.6, 0.9, 0.7, 14.5, M.wallWhite, noCol);
  addBox(group, colliders, 27.0, ceilY, 10.6, 17.8, 0.7, 0.85, M.wallWhite, noCol);
  addBox(group, colliders, 27.0, ceilY, 15.6, 17.8, 0.7, 0.85, M.wallWhite, noCol);
  addBox(group, colliders, 27.0, ceilY, 20.5, 17.8, 0.7, 0.85, M.wallWhite, noCol);

  // Warm recessed LED cove perimeter glow inside every coffer tray
  const coffers = [
    // Arrival lobby broad cove tray
    { x: 28.05, z: 7.35, w: 15.7, d: 3.2 },
    // 6 parking coffers (2 columns x 3 rows)
    { x: 28.05, z: 11.5, w: 7.3, d: 4.05 },
    { x: 36.35, z: 11.5, w: 7.4, d: 4.05 },
    { x: 28.05, z: 16.5, w: 7.3, d: 3.95 },
    { x: 36.35, z: 16.5, w: 7.4, d: 3.95 },
    { x: 28.05, z: 21.4, w: 7.3, d: 3.55 },
    { x: 36.35, z: 21.4, w: 7.4, d: 3.55 },
  ];
  coffers.forEach((c) => {
    const stripY = ceilY + 0.42;
    addBox(group, colliders, c.x, stripY, c.z, c.w, 0.08, 0.08, M.warmGlow, noCol);
    addBox(group, colliders, c.x, stripY, c.z + c.d - 0.08, c.w, 0.08, 0.08, M.warmGlow, noCol);
    addBox(group, colliders, c.x, stripY, c.z, 0.08, 0.08, c.d, M.warmGlow, noCol);
    addBox(group, colliders, c.x + c.w - 0.08, stripY, c.z, 0.08, 0.08, c.d, M.warmGlow, noCol);
  });

  // Warm recessed parking & lobby ceiling lights
  addCeilingLight(group, lights, 30.5, y0 + H - 0.4, 8.8, 1.0, 0xfff0d8, 20);
  addCeilingLight(group, lights, 39.5, y0 + H - 0.4, 8.8, 0.85, 0xfff0d8, 18);
  addCeilingLight(group, lights, 32.0, y0 + H - 0.4, 16.5, 0.9, 0xfff2de, 22);
  addCeilingLight(group, lights, 40.5, y0 + H - 0.4, 16.5, 0.9, 0xfff2de, 22);
  addCeilingLight(group, lights, 36.5, y0 + H - 0.4, 23.0, 0.85, 0xfff2de, 20);

  // Travertine Lift Surround Framing (leaves Lift opening X: 28.0..31.5, Z=6.5 100% clear!)
  addBox(group, colliders, 27.15, y0, 6.46, 0.82, H - 0.7, 0.14, M.travertine, noCol);
  addBox(group, colliders, 31.53, y0, 6.46, 0.95, H - 0.7, 0.14, M.travertine, noCol);
  addBox(group, colliders, 27.15, y0 + 7.55, 6.46, 5.33, H - 8.25, 0.14, M.travertine, noCol);
  // Subtle brass elevator call-panel bezel on right jamb
  addBox(group, colliders, 31.85, y0 + 3.8, 6.58, 0.28, 0.72, 0.06, M.darkMetal, noCol);
  addBox(group, colliders, 31.95, y0 + 4.05, 6.64, 0.08, 0.08, 0.02, M.warmGlow, noCol);

  // Arrival Lobby Fluted Wooden Shoe Console (X: 32.9..36.5, Z: 6.1..7.2) + Ceramic Vases
  // Leaves X: 36.5..44.5 completely open to NE Sump & NE OTS, and Z: 7.2..11.6 wide open!
  addBox(group, colliders, 32.9, y0 + 0.35, 6.15, 3.6, 2.55, 1.05, M.flutedWood, { tag: 'lobby_shoe_console' });
  addBox(group, colliders, 32.86, y0 + 2.9, 6.12, 3.68, 0.12, 1.12, M.oakWood, noCol);
  // Console slender dark-metal legs
  [33.05, 36.3].forEach((lx) => {
    [6.28, 7.05].forEach((lz) => {
      addBox(group, colliders, lx, y0, lz, 0.08, 0.35, 0.08, M.darkMetal, noCol);
    });
  });
  // Sculptural ceramic vases & decorative tray on shoe console
  addCylinder(0.24, 0.32, 0.75, 16, 33.7, y0 + 3.38, 6.65, M.ceramicWhite);
  addCylinder(0.18, 0.24, 0.52, 16, 34.35, y0 + 3.26, 6.72, M.terracotta);
  addBox(group, colliders, 35.1, y0 + 3.02, 6.45, 0.95, 0.06, 0.52, M.brass, noCol);

  // Lush Potted Areca Palm flanking the Arrival Lobby between Stairs/Column and Lift (matches 01_ground_floor.jpg!)
  addPlant(group, 27.65, y0 + 0.02, 7.25, 1.3);
  addPlant(group, 36.9, y0 + 0.02, 6.8, 0.95);

  // Electrical Meter / DB Box on SE East Wall (X = 44.3..44.65, Z = 18.2..20.6, Y = 4.2..6.8)
  addBox(group, colliders, 44.35, y0 + 4.2, 18.2, 0.32, 2.6, 2.4, M.brushedSteel, noCol);
  addBox(group, colliders, 44.32, y0 + 4.28, 18.28, 0.06, 2.44, 1.08, M.wallWhite, noCol);
  addBox(group, colliders, 44.32, y0 + 4.28, 19.44, 0.06, 2.44, 1.08, M.wallWhite, noCol);
  // Digital meter glass window + green power indicator LED + conduit pipes
  addBox(group, colliders, 44.28, y0 + 5.65, 18.55, 0.05, 0.52, 0.52, M.tintedGlass, noCol);
  addBox(group, colliders, 44.27, y0 + 5.4, 18.76, 0.04, 0.08, 0.08, customMats.ledGreen, noCol);
  addCylinder(0.06, 0.06, 3.6, 10, 44.48, y0 + 8.6, 18.9, M.darkMetal);
  addCylinder(0.06, 0.06, 3.6, 10, 44.48, y0 + 8.6, 19.8, M.darkMetal);

  // --- Modern Slatted Charcoal Metal Entry Gate along Z = 25.8 ---
  // Left & Right Travertine Gate Pillars (X: 27.0..27.8 and X: 44.2..44.9)
  addBox(group, colliders, 27.0, y0, 25.3, 0.8, 7.6, 0.72, M.travertine, { tag: 'gate_pillar_left' });
  addBox(group, colliders, 44.15, y0, 25.3, 0.8, 7.6, 0.72, M.travertine, { tag: 'gate_pillar_right' });
  // Brass house number plate + warm architectural gate pillar sconces
  addBox(group, colliders, 27.15, y0 + 5.0, 26.02, 0.5, 0.85, 0.08, M.darkMetal, noCol);
  addBox(group, colliders, 27.22, y0 + 5.12, 26.1, 0.36, 0.6, 0.04, M.warmGlow, noCol);
  addBox(group, colliders, 44.3, y0 + 5.0, 26.02, 0.5, 0.85, 0.08, M.darkMetal, noCol);
  addBox(group, colliders, 44.37, y0 + 5.12, 26.1, 0.36, 0.6, 0.04, M.warmGlow, noCol);

  // Flush floor sliding gate rail track across entire 18 ft bay (non-colliding)
  addBox(group, colliders, 27.8, y0 + 0.02, 25.78, 16.35, 0.04, 0.12, M.brushedSteel, noCol);

  // Retracted Sliding Slatted Charcoal Metal Gate Leaf on the left (X: 27.8..34.6)
  // Leaves WIDE 9.55 ft OPEN WALKABLE ENTRANCE (X: 34.6..44.15) on East/Right side!
  const gateX1 = 27.85;
  const gateW = 6.75;
  const gateH = 6.8;
  // Perimeter steel frame (bottom & mid rails register clean colliders)
  addBox(group, colliders, gateX1, y0 + 0.15, 25.68, gateW, 0.25, 0.24, M.darkMetal, { tag: 'entry_gate_leaf' });
  addBox(group, colliders, gateX1, y0 + 3.2, 25.68, gateW, 0.24, 0.24, M.darkMetal, { tag: 'entry_gate_leaf_mid' });
  addBox(group, colliders, gateX1, y0 + gateH - 0.2, 25.68, gateW, 0.22, 0.24, M.darkMetal, noCol);
  addBox(group, colliders, gateX1, y0 + 0.15, 25.68, 0.22, gateH - 0.15, 0.24, M.darkMetal, noCol);
  addBox(group, colliders, gateX1 + gateW - 0.22, y0 + 0.15, 25.68, 0.22, gateH - 0.15, 0.24, M.darkMetal, noCol);
  // Crisp horizontal charcoal aluminum louvers/slats
  for (let sy = 0.62; sy < gateH - 0.35; sy += 0.38) {
    addBox(group, colliders, gateX1 + 0.22, y0 + sy, 25.73, gateW - 0.44, 0.2, 0.14, M.darkMetal, decor);
  }
  // Brushed steel pull handle on leading edge of open gate
  addBox(group, colliders, gateX1 + gateW - 0.4, y0 + 2.8, 25.58, 0.08, 1.4, 0.44, M.brushedSteel, noCol);

  // =========================================================================
  // 6. DETAILED 3D VEHICLES (White SUV, Silver Sedan & Dark Electric Scooter)
  //    Walkable East path: X = 39.2..43.0 (3.8..5.4 ft wide!), North Lobby: Z = 6.5..11.6 (5.1 ft!)
  // =========================================================================
  function buildCar({ cx, cz, width, length, bodyH, cabinH, paintMat, isSUV, tag }) {
    const minX = cx - width / 2;
    const minZ = cz - length / 2;
    const wheelR = isSUV ? 1.05 : 0.92;
    const wheelW = 0.56;
    const groundClear = isSUV ? 0.85 : 0.62;

    // Lower dark rocker skirt & bumpers
    addBox(group, colliders, minX + 0.05, y0 + groundClear - 0.15, minZ, width - 0.1, 0.42, length, M.darkMetal, noCol);

    // Main sculpted lower body (registers clean single AABB collider for smooth sliding!)
    addBox(group, colliders, minX, y0 + groundClear + 0.18, minZ + 0.08, width, bodyH, length - 0.16, paintMat, {
      tag,
    });

    // Upper Cabin Greenhouse
    const cabW = width - 0.55;
    const cabL = isSUV ? length * 0.6 : length * 0.48;
    const cabMinZ = isSUV ? minZ + 1.0 : minZ + 2.1;
    const cabY = y0 + groundClear + 0.18 + bodyH;

    // Cabin roof panel & pillars
    addBox(group, colliders, cx - cabW / 2, cabY + cabinH - 0.16, cabMinZ + 0.4, cabW, 0.18, cabL - 0.8, paintMat, decor);
    // Panoramic dark sunroof glass on roof
    addBox(
      group,
      colliders,
      cx - cabW / 2 + 0.35,
      cabY + cabinH - 0.02,
      cabMinZ + 0.9,
      cabW - 0.7,
      0.05,
      cabL - 1.8,
      M.tintedGlass,
      noCol
    );
    // Tinted greenhouse glass core (windshield, side windows, rear glass)
    addBox(group, colliders, cx - cabW / 2 + 0.06, cabY - 0.04, cabMinZ + 0.12, cabW - 0.12, cabinH - 0.06, cabL - 0.24, M.tintedGlass, noCol);

    // Slanted windshield & rear window glass planes for sleek profile
    const wsGeo = new THREE.BoxGeometry(cabW - 0.18, cabinH * 1.15, 0.1);
    const wsFront = new THREE.Mesh(wsGeo, M.tintedGlass);
    wsFront.position.set(cx, cabY + cabinH * 0.45, cabMinZ + cabL + 0.18);
    wsFront.rotation.x = -0.52;
    group.add(wsFront);

    const wsRear = new THREE.Mesh(wsGeo, M.tintedGlass);
    wsRear.position.set(cx, cabY + cabinH * 0.45, cabMinZ - 0.12);
    wsRear.rotation.x = isSUV ? 0.32 : 0.56;
    group.add(wsRear);

    // A/B/C Pillars
    [-cabW / 2 + 0.02, cabW / 2 - 0.14].forEach((pxOff) => {
      addBox(group, colliders, cx + pxOff, cabY, cabMinZ + cabL * 0.48, 0.12, cabinH, 0.22, M.darkMetal, noCol);
      addBox(group, colliders, cx + pxOff, cabY, cabMinZ + 0.12, 0.14, cabinH, 0.28, paintMat, noCol);
      addBox(group, colliders, cx + pxOff, cabY, cabMinZ + cabL - 0.38, 0.14, cabinH, 0.24, paintMat, noCol);
    });

    // SUV Roof Rails
    if (isSUV) {
      [-cabW / 2 + 0.18, cabW / 2 - 0.28].forEach((rxOff) => {
        addBox(group, colliders, cx + rxOff, cabY + cabinH + 0.02, cabMinZ + 0.65, 0.1, 0.14, cabL - 1.3, M.brushedSteel, noCol);
      });
    }

    // Side Mirrors (Left & Right)
    [-width / 2 - 0.34, width / 2 - 0.02].forEach((mxOff) => {
      addBox(group, colliders, cx + mxOff, cabY + 0.08, cabMinZ + cabL - 0.1, 0.36, 0.24, 0.26, paintMat, noCol);
    });

    // Front Face (facing South Road, +Z = minZ + length)
    const frontZ = minZ + length - 0.08;
    // Bold dark front grille + chrome accent bar
    addBox(group, colliders, cx - width * 0.32, y0 + groundClear + 0.35, frontZ, width * 0.64, bodyH * 0.55, 0.14, M.darkMetal, noCol);
    addBox(group, colliders, cx - width * 0.26, y0 + groundClear + 0.62, frontZ + 0.08, width * 0.52, 0.08, 0.06, M.brushedSteel, noCol);
    // Glowing LED Headlights
    addBox(group, colliders, minX + 0.22, y0 + groundClear + bodyH * 0.52, frontZ + 0.02, 0.85, 0.32, 0.12, customMats.headlight, noCol);
    addBox(group, colliders, minX + width - 1.07, y0 + groundClear + bodyH * 0.52, frontZ + 0.02, 0.85, 0.32, 0.12, customMats.headlight, noCol);
    // Front license plate
    addBox(group, colliders, cx - 0.55, y0 + groundClear + 0.14, frontZ + 0.08, 1.1, 0.26, 0.05, customMats.plateWhite, noCol);

    // Rear Face (facing North, -Z = minZ)
    addBox(group, colliders, minX + 0.22, y0 + groundClear + bodyH * 0.58, minZ - 0.02, 0.95, 0.28, 0.1, customMats.taillight, noCol);
    addBox(group, colliders, minX + width - 1.17, y0 + groundClear + bodyH * 0.58, minZ - 0.02, 0.95, 0.28, 0.1, customMats.taillight, noCol);
    if (isSUV) {
      // Connected rear LED light bar for modern SUV look
      addBox(group, colliders, minX + 1.15, y0 + groundClear + bodyH * 0.66, minZ - 0.01, width - 2.3, 0.1, 0.08, customMats.taillight, noCol);
    }
    addBox(group, colliders, cx - 0.55, y0 + groundClear + 0.24, minZ - 0.02, 1.1, 0.26, 0.05, customMats.plateWhite, noCol);

    // 4 Realistic Wheels (rubber tire + metallic alloy hub)
    const wheelZs = [minZ + 1.95, minZ + length - 1.95];
    const wheelXs = [minX + 0.18, minX + width - 0.18];
    wheelZs.forEach((wz) => {
      wheelXs.forEach((wx) => {
        addCylinder(wheelR, wheelR, wheelW, 20, wx, y0 + wheelR + 0.02, wz, customMats.tireRubber, 0, 0, Math.PI / 2);
        addCylinder(
          wheelR * 0.62,
          wheelR * 0.62,
          wheelW + 0.04,
          16,
          wx,
          y0 + wheelR + 0.02,
          wz,
          customMats.alloyRim,
          0,
          0,
          Math.PI / 2
        );
      });
    });
  }

  // Car 1: White Modern SUV around X = 30.9, Z = 16.6 (X: 28.5..33.3, Z: 11.6..21.6)
  buildCar({
    cx: 30.9,
    cz: 16.6,
    width: 4.8,
    length: 10.0,
    bodyH: 2.05,
    cabinH: 1.65,
    paintMat: customMats.suvPaint,
    isSUV: true,
    tag: 'parked_white_suv',
  });

  // Car 2: Metallic Silver Sedan around X = 36.9, Z = 16.6 (X: 34.65..39.15, Z: 11.6..21.6)
  buildCar({
    cx: 36.9,
    cz: 16.6,
    width: 4.5,
    length: 10.0,
    bodyH: 1.68,
    cabinH: 1.42,
    paintMat: customMats.sedanPaint,
    isSUV: false,
    tag: 'parked_silver_sedan',
  });

  // Sleek Dark Electric Scooter parked neatly near East Wall (X = 43.5, Z = 21.2)
  function buildElectricScooter(sx, sz) {
    // Main aerodynamic rear body & footboard (registers clean compact collider)
    addBox(group, colliders, sx - 0.55, y0 + 0.72, sz - 1.65, 1.1, 1.25, 2.2, customMats.scooterBody, {
      tag: 'parked_electric_scooter',
    });
    // Flat footboard deck
    addBox(group, colliders, sx - 0.48, y0 + 0.62, sz + 0.3, 0.96, 0.18, 1.05, M.darkMetal, noCol);
    // Curved front apron shield
    addBox(group, colliders, sx - 0.46, y0 + 0.8, sz + 1.05, 0.92, 1.75, 0.48, customMats.scooterBody, decor);
    // Contoured black leather seat
    addBox(group, colliders, sx - 0.42, y0 + 1.98, sz - 1.5, 0.84, 0.28, 1.85, M.darkMetal, decor);
    // Handlebar stem, pod, grips & LED headlamp
    addBox(group, colliders, sx - 0.36, y0 + 2.55, sz + 0.95, 0.72, 0.36, 0.42, customMats.scooterBody, noCol);
    addCylinder(0.06, 0.06, 1.65, 10, sx, y0 + 2.75, sz + 1.02, M.darkMetal, 0, 0, Math.PI / 2);
    addCylinder(0.18, 0.18, 0.1, 14, sx, y0 + 2.7, sz + 1.38, customMats.headlight, Math.PI / 2, 0, 0);
    // Rear LED taillight strip
    addBox(group, colliders, sx - 0.32, y0 + 1.72, sz - 1.68, 0.64, 0.14, 0.08, customMats.taillight, noCol);
    // Front & rear wheels
    addCylinder(0.58, 0.58, 0.28, 16, sx, y0 + 0.6, sz + 1.25, customMats.tireRubber, 0, 0, Math.PI / 2);
    addCylinder(0.32, 0.32, 0.3, 12, sx, y0 + 0.6, sz + 1.25, customMats.alloyRim, 0, 0, Math.PI / 2);
    addCylinder(0.58, 0.58, 0.28, 16, sx, y0 + 0.6, sz - 1.22, customMats.tireRubber, 0, 0, Math.PI / 2);
    addCylinder(0.32, 0.32, 0.3, 12, sx, y0 + 0.6, sz - 1.22, customMats.alloyRim, 0, 0, Math.PI / 2);
  }
  buildElectricScooter(43.55, 21.2);

  // =========================================================================
  // 7. BACK STORE STORAGE RACKS & INVERTER/UPS (X: 10.0..14.5, Z: 0..7.0)
  // =========================================================================
  addStorageRack(10.5, 0.55, 3.55, 1.2, 6.8, 'store_north_rack');
  addStorageRack(13.05, 2.1, 1.15, 3.8, 6.8, 'store_east_rack');

  // Commercial Inverter & Battery Bank on West wall of Back Store (X: 10.25..11.15, Z: 2.6..4.4)
  addBox(group, colliders, 10.25, y0, 2.6, 0.85, 2.6, 1.65, M.darkMetal, { tag: 'store_inverter_rack' });
  addBox(group, colliders, 10.32, y0 + 2.62, 2.72, 0.72, 0.65, 1.4, M.brushedSteel, decor);
  addBox(group, colliders, 11.04, y0 + 2.88, 3.25, 0.03, 0.14, 0.32, customMats.ledGreen, noCol);
  addCeilingLight(group, lights, 12.2, y0 + H - 0.25, 3.5, 0.65, 0xfff4e0, 12);

  // =========================================================================
  // 8. NE UNDERGROUND SUMP & BOREWELL (X: 32.5..39.5, Z: 0..6.5)
  //    & NE OTS OPEN LIGHT COURT BASE (X: 39.5..45.0, Z: 0..6.5)
  // =========================================================================
  // --- NE Underground Sump (10,000L) Heavy-Duty Inspection Hatch (walkable!) ---
  addBox(group, colliders, 34.0, y0 + 0.01, 2.1, 2.4, 0.06, 2.4, M.darkMetal, noColFloor);
  addBox(group, colliders, 34.12, y0 + 0.03, 2.22, 2.16, 0.06, 2.16, M.brushedSteel, noColFloor);
  // Recessed steel lifting handles & center seam
  addBox(group, colliders, 35.16, y0 + 0.08, 2.24, 0.06, 0.03, 2.12, M.darkMetal, noColFloor);
  addBox(group, colliders, 34.55, y0 + 0.09, 3.15, 0.32, 0.04, 0.1, M.darkMetal, noColFloor);
  addBox(group, colliders, 35.55, y0 + 0.09, 3.15, 0.32, 0.04, 0.1, M.darkMetal, noColFloor);

  // --- Borewell Casing, Submersible Header & Brass Valve (X = 37.9, Z = 1.35) ---
  addBox(group, colliders, 37.1, y0, 0.65, 1.6, 0.45, 1.5, M.concrete, { tag: 'ne_borewell_pedestal' });
  addCylinder(0.32, 0.34, 0.95, 16, 37.9, y0 + 0.92, 1.4, customMats.pvcBlue);
  addCylinder(0.38, 0.38, 0.12, 16, 37.9, y0 + 1.42, 1.4, M.brushedSteel);
  // Outlet riser pipe with brass valve rising to North wall
  addCylinder(0.11, 0.11, 2.4, 12, 37.9, y0 + 2.55, 1.4, M.brushedSteel);
  addCylinder(0.1, 0.1, 0.95, 12, 37.9, y0 + 3.65, 0.98, M.brushedSteel, Math.PI / 2, 0, 0);
  addCylinder(0.16, 0.16, 0.12, 12, 37.9, y0 + 2.35, 1.4, M.brass);
  addCeilingLight(group, lights, 36.0, y0 + H - 0.35, 3.2, 0.7, 0xfff5e4, 15);

  // --- NE OTS Open Light Court Base (X: 39.5..45.0, Z: 0..6.5) ---
  // Low decorative travertine edging curb around pebble garden (walkable/non-blocking)
  addBox(group, colliders, 39.55, y0 + 0.02, 0.45, 0.35, 0.24, 5.85, M.travertine, noCol);
  addBox(group, colliders, 39.55, y0 + 0.02, 6.0, 5.05, 0.24, 0.35, M.travertine, noCol);

  // Recessed Slotted Rainwater Harvesting Grate (X: 41.4..43.2, Z: 2.5..4.3)
  addBox(group, colliders, 41.4, y0 - 0.02, 2.5, 1.8, 0.06, 1.8, M.darkMetal, noColFloor);
  for (let gx = 41.52; gx <= 43.08; gx += 0.2) {
    addBox(group, colliders, gx, y0 + 0.03, 2.58, 0.08, 0.04, 1.64, M.brushedSteel, noColFloor);
  }

  // Natural Stone Stepping Pavers in NE OTS Court
  addBox(group, colliders, 40.25, y0 + 0.03, 4.7, 1.35, 0.08, 1.0, M.travertine, noColFloor);
  addBox(group, colliders, 40.25, y0 + 0.03, 3.2, 1.0, 0.08, 1.15, M.travertine, noColFloor);
  addBox(group, colliders, 40.5, y0 + 0.03, 1.5, 1.35, 0.08, 1.0, M.travertine, noColFloor);

  // Decorative River Pebbles scattered cleanly across NE Light Court
  const pebbleMats = [customMats.pebbleLight, customMats.pebbleMid, customMats.pebbleDark];
  const pebbleGeo = new THREE.DodecahedronGeometry(0.22, 1);
  const pebbleCoords = [
    [40.2, 0.85], [40.8, 0.75], [41.5, 0.9], [42.2, 0.8], [42.8, 1.1],
    [43.4, 0.95], [44.0, 1.2], [42.1, 1.8], [42.7, 2.0], [43.5, 1.9],
    [44.1, 2.3], [43.6, 2.9], [44.0, 3.5], [43.5, 4.1], [44.1, 4.6],
    [42.9, 4.8], [42.1, 5.1], [41.6, 5.5], [42.5, 5.6], [43.3, 5.5],
    [40.3, 2.45], [41.1, 2.25], [40.1, 4.35], [41.8, 4.65], [43.8, 5.45],
  ];
  pebbleCoords.forEach(([px, pz], idx) => {
    const stone = new THREE.Mesh(pebbleGeo, pebbleMats[idx % pebbleMats.length]);
    const sx = 0.85 + (idx % 4) * 0.22;
    const sz = 0.75 + ((idx + 2) % 3) * 0.24;
    stone.scale.set(sx, 0.42, sz);
    stone.position.set(px, y0 + 0.07, pz);
    stone.rotation.y = idx * 0.8;
    stone.receiveShadow = true;
    group.add(stone);
  });

  // Lush Potted Tropical Palms in NE OTS Open Light Court
  addPlant(group, 43.7, y0 + 0.04, 1.35, 1.45);
  addPlant(group, 40.55, y0 + 0.04, 1.05, 1.1);
  addPlant(group, 43.75, y0 + 0.04, 5.15, 1.25);

  // =========================================================================
  // 9. ROOM ZONES FOR LIVE HUD & VASTU DETECTION
  // =========================================================================
  const roomZones = [
    {
      name: 'Shop 1 (Boutique · SW)',
      floor: 'ground',
      x: 0,
      z: 7.0,
      w: 13.5,
      d: 17.0,
      vastu: 'SW (Nairutya — Solid Mass) ✓',
    },
    {
      name: 'Shop 1 Front Apron',
      floor: 'ground',
      x: 0,
      z: 24.0,
      w: 13.5,
      d: 2.0,
      vastu: 'South Front',
    },
    {
      name: 'Shop 2 (Artisan Café · S)',
      floor: 'ground',
      x: 13.5,
      z: 7.0,
      w: 13.5,
      d: 17.0,
      vastu: 'South-Center ✓',
    },
    {
      name: 'Shop 2 Front Apron',
      floor: 'ground',
      x: 13.5,
      z: 24.0,
      w: 13.5,
      d: 2.0,
      vastu: 'South Front',
    },
    {
      name: 'Shop Common WC',
      floor: 'ground',
      x: 0,
      z: 0,
      w: 7.0,
      d: 7.0,
      vastu: 'NW (Vayavya) ✓',
    },
    {
      name: 'NW OTS / Plumbing Base',
      floor: 'ground',
      x: 7.0,
      z: 0,
      w: 3.0,
      d: 7.0,
      vastu: 'NW ✓',
    },
    {
      name: 'Shop Back Store',
      floor: 'ground',
      x: 10.0,
      z: 0,
      w: 4.5,
      d: 7.0,
      vastu: 'NNW ✓',
    },
    {
      name: 'Clockwise Staircase (Up)',
      floor: 'ground',
      x: 14.5,
      z: 0,
      w: 12.5,
      d: 7.0,
      vastu: 'N-NW (Clockwise UP) ✓',
    },
    {
      name: 'MRL Lift (6-Pax)',
      floor: 'ground',
      x: 27.0,
      z: 0,
      w: 5.5,
      d: 6.5,
      vastu: 'North-Center ✓',
    },
    {
      name: 'Arrival Lobby (Lift & Stairs)',
      floor: 'ground',
      x: 27.0,
      z: 6.5,
      w: 8.5,
      d: 4.8,
      vastu: 'East / North-Center ✓',
    },
    {
      name: 'Main Entry Gate & 2-Car Parking',
      floor: 'ground',
      x: 27.0,
      z: 6.5,
      w: 18.0,
      d: 19.5,
      vastu: 'SE / East (S3-S4 Uchcha Pada) ★ BEST',
    },
    {
      name: 'NE Underground Sump & Borewell',
      floor: 'ground',
      x: 32.5,
      z: 0,
      w: 7.0,
      d: 6.5,
      vastu: 'NE (Ishanya) ★ BEST',
    },
    {
      name: 'NE OTS Open Light Court',
      floor: 'ground',
      x: 39.5,
      z: 0,
      w: 5.5,
      d: 6.5,
      vastu: 'NE (Ishanya) ★ BEST',
    },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
