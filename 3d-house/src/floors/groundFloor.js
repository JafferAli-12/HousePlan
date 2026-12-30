// Ground Floor (Floor 1) V2 3D Builder — 45' x 26' Spacious & Private Vastu Residence
// Coordinate system: 1 unit = 1 ft; X: 0..45 (West -> East), Z: 0..26 (North -> South Road)
// Ground floor finished Y = helpers.FLOOR_Y.ground (0), clear height = 10.5 ft (floor-to-floor 11.0 ft).
// V2 FIXES:
//  - 100% SOLID full-height 9" masonry wall at X = 26.0, Z = 7.5..26.0 (ZERO doors/glass between Shops & Parking/Lobby!)
//  - Wide 6'-0" deep luggage-friendly Residential Arrival Lobby (X: 26.0..45.0, Z: 6.5..12.5)
//  - Dynamic open/close doors for Shops, Staff WC, Back Store, Pedestrian Wicket Gate & Main Driveway Gate
//  - Staircase (X: 14.0..26.5, Z: 0..7.5) & MRL Lift (X: 27.5..33.0, Z: 0..6.5) shafts left 100% clear for core engine.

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

function createHousePlaqueTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e2024';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#d4ae64';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.fillStyle = '#e8cf94';
  ctx.font = '600 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('45 · VASTU', 128, 52);

  ctx.fillStyle = '#d9d2c5';
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillText('PRIVATE RESIDENCE', 128, 94);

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
  const addDynamicDoor = helpers.addDynamicDoor;
  const addPlant = helpers.addPlant;
  const addCeilingLight = helpers.addCeilingLight;

  const noCol = { collide: false };
  const noColFloor = { collide: false, castShadow: false, receiveShadow: true };
  const decor = { collide: false, castShadow: true, receiveShadow: true };

  // Reusable custom materials for realistic props, vehicles & signage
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
    housePlaque: new THREE.MeshStandardMaterial({
      map: createHousePlaqueTexture(THREE),
      roughness: 0.38,
      metalness: 0.35,
    }),
  };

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
  // Shop 1 (SW Boutique, X: 0..13.0, Z: 7.5..24.0): Warm Italian marble + oak inlay
  addBox(group, colliders, 0.0, y0 - 0.2, 7.5, 13.0, 0.22, 16.5, M.marbleFloor, noColFloor);
  addBox(group, colliders, 2.5, y0 + 0.015, 11.4, 7.8, 0.015, 9.2, M.oakWood, noColFloor);

  // Shop 1 Front Apron (X: 0..13.0, Z: 24.0..26.0)
  addBox(group, colliders, 0.0, y0 - 0.2, 24.0, 13.0, 0.22, 2.0, M.graniteFloor, noColFloor);
  addBox(group, colliders, 0.0, y0 + 0.018, 25.92, 12.95, 0.02, 0.08, M.brass, noColFloor);

  // Shop 2 (South-Center Artisan Café, X: 13.0..26.0, Z: 7.5..24.0 + Back Store alcove X: 11.0..13.0, Z: 7.5..10.5)
  addBox(group, colliders, 13.0, y0 - 0.2, 7.5, 13.0, 0.22, 16.5, M.oakWood, noColFloor);
  addBox(group, colliders, 11.0, y0 - 0.2, 7.5, 2.0, 0.22, 3.0, M.oakWood, noColFloor);
  addBox(group, colliders, 13.3, y0 + 0.015, 7.7, 8.6, 0.015, 6.2, M.marbleFloor, noColFloor);

  // Shop 2 Front Apron (X: 13.0..26.0, Z: 24.0..26.0)
  addBox(group, colliders, 13.0, y0 - 0.2, 24.0, 13.0, 0.22, 2.0, M.graniteFloor, noColFloor);
  addBox(group, colliders, 13.05, y0 + 0.018, 25.92, 12.55, 0.02, 0.08, M.brass, noColFloor);

  // NW Shop Staff WC (X: 0..7.5, Z: 0..7.5)
  addBox(group, colliders, 0.0, y0 - 0.2, 0.0, 7.5, 0.22, 7.5, M.bathroomTile, noColFloor);

  // NW OTS / Plumbing Base (X: 7.5..11.0, Z: 0..7.5)
  addBox(group, colliders, 7.5, y0 - 0.24, 0.0, 3.5, 0.22, 7.5, M.concrete, noColFloor);

  // Shop 2 Back Store (X: 11.0..14.0, Z: 0..7.5)
  addBox(group, colliders, 11.0, y0 - 0.2, 0.0, 3.0, 0.22, 7.5, M.concrete, noColFloor);

  // WIDE LUGGAGE-FRIENDLY RESIDENTIAL ARRIVAL LOBBY (X: 26.0..45.0, Z: 6.5..12.5)
  // Full 6'-0" deep warm Italian marble directly serving BOTH Lift (X: 27.5..33.0) & Clockwise Stairs (X: 14.0..26.5)
  addBox(group, colliders, 26.0, y0 - 0.2, 6.5, 19.0, 0.22, 6.0, M.marbleFloor, noColFloor);
  // Seamless marble floor bridge in open approach strip between Stairs & Lift vestibule (X: 26.0..27.5, Z: 4.8..6.5)
  addBox(group, colliders, 26.0, y0 - 0.2, 4.8, 1.5, 0.22, 1.75, M.marbleFloor, noColFloor);
  // Crisp brass floor transition strip separating Marble Arrival Lobby (Z=6.5..12.5) from Granite Car Parking (Z=12.5..26.0)
  addBox(group, colliders, 26.38, y0 + 0.018, 12.46, 18.35, 0.016, 0.08, M.brass, noColFloor);

  // East 2-Car Parking Bay (X: 26.0..45.0, Z: 12.5..26.0): Anti-skid Granite Tiles
  addBox(group, colliders, 26.0, y0 - 0.2, 12.5, 19.0, 0.22, 13.5, M.graniteFloor, noColFloor);

  // Subtle anti-skid granite tile joint lines in parking bay for visual scale
  for (let gx = 29.0; gx <= 43.0; gx += 3.5) {
    addBox(group, colliders, gx, y0 + 0.018, 12.6, 0.04, 0.008, 13.1, M.darkMetal, noColFloor);
  }
  for (let gz = 15.5; gz <= 23.0; gz += 3.5) {
    addBox(group, colliders, 26.45, y0 + 0.018, gz, 18.2, 0.008, 0.04, M.darkMetal, noColFloor);
  }

  // NE Underground Sump & Borewell (X: 33.0..39.5, Z: 0..6.5)
  addBox(group, colliders, 33.0, y0 - 0.2, 0.0, 6.5, 0.22, 6.5, M.graniteFloor, noColFloor);

  // NE OTS Open Light Court Base (X: 39.5..45.0, Z: 0..6.5)
  addBox(group, colliders, 39.5, y0 - 0.22, 0.0, 5.5, 0.22, 6.5, M.concrete, noColFloor);

  // =========================================================================
  // 1. CRITICAL V2 WALLS, 100% SOLID SHOP/PARKING BARRIER & DYNAMIC DOORS
  // =========================================================================

  // *** V2 FIX #1: 100% SOLID FULL-HEIGHT 9" MASONRY WALL AT X = 26.0, Z = 7.5..26.0 ***
  // Completely separates Shop 1 & Shop 2 from Residential Arrival Lobby & 2-Car Parking.
  // ZERO doors, ZERO glass, ZERO openings!
  addBox(group, colliders, 25.625, y0, 7.5, 0.75, H, 18.5, M.wallWarm, {
    tag: 'v2_solid_masonry_wall_x26',
  });

  // Architectural residential finish on East (Parking/Lobby) face of solid wall (non-colliding trim)
  addBox(group, colliders, 26.375, y0, 7.5, 0.06, 0.55, 17.8, M.travertine, noCol);
  // Decorative fluted-wood & travertine feature wall panel in Arrival Lobby (Z: 8.2..11.8)
  addBox(group, colliders, 26.375, y0 + 0.55, 8.2, 0.08, 8.8, 3.6, M.flutedWood, noCol);
  addBox(group, colliders, 26.44, y0 + 3.6, 8.95, 0.06, 3.6, 2.1, M.mirror, noCol);
  addBox(group, colliders, 26.42, y0 + 3.52, 8.88, 0.05, 3.76, 2.24, M.brass, noCol);
  // Warm vertical architectural wall sconces along East face of solid wall
  [13.8, 18.6, 23.2].forEach((sz) => {
    addBox(group, colliders, 26.375, y0 + 5.2, sz - 0.14, 0.14, 1.45, 0.28, M.darkMetal, noCol);
    addBox(group, colliders, 26.46, y0 + 5.3, sz - 0.08, 0.06, 1.25, 0.16, M.warmGlow, noCol);
  });

  // Shop 1 / Shop 2 Solid Dividing Wall (X = 13.0 for Z: 10.5..24.0; neat rear jog to X = 11.0 for Z: 7.5..10.5
  // giving Shop 2 exclusive, direct access to Shop 2 Back Store at X: 11.0..14.0, Z: 0..7.5)
  addBox(group, colliders, 12.82, y0, 10.5, 0.36, H, 13.5, M.wallWarm, { tag: 'shop_divider_main' });
  addBox(group, colliders, 10.82, y0, 10.32, 2.36, H, 0.36, M.wallWarm, { tag: 'shop_divider_jog' });
  addBox(group, colliders, 10.82, y0, 7.5, 0.36, H, 3.0, M.wallWarm, { tag: 'shop_divider_rear' });

  // Back Store / Staircase Solid Wall (X = 14.0, Z: 0.25..7.5) — keeps Staircase (X: 14.0..26.5) 100% isolated
  addBox(group, colliders, 13.82, y0, 0.25, 0.36, H, 7.25, M.wallWhite, { tag: 'store_stair_wall' });

  // Shop 1 Rear Wall (Z = 7.5, X: 0.25..11.0) with walkable doorway into NW Shop Staff WC (X: 2.3..5.3)
  addWall(group, colliders, {
    x1: 0.25,
    z1: 7.5,
    x2: 11.0,
    z2: 7.5,
    yBase: y0,
    height: H,
    thickness: 0.38,
    material: M.wallWarm,
    openings: [{ offset: 2.05, width: 3.0, bottom: 0, height: 7.2, kind: 'door' }],
  });

  // Dynamic Door 1: NW Shop Staff WC Door (accessed ONLY from inside Shop 1)
  addDynamicDoor(group, colliders, interactables, {
    id: 'ground_wc_door',
    label: 'Shop Staff WC Door',
    x: 3.8,
    y: y0,
    z: 7.5,
    width: 3.0,
    height: 7.2,
    axis: 'x',
    style: 'single',
    swingDir: -1,
    material: M.darkWood,
    startOpen: false,
    floor: 'ground',
  });

  // Shop 2 Rear Wall (Z = 7.5, X: 11.0..25.65)
  // Doorway into Shop 2 Back Store at X = 11.2..13.8; solid masonry backing Staircase for X = 13.8..25.65
  addWall(group, colliders, {
    x1: 11.0,
    z1: 7.5,
    x2: 25.65,
    z2: 7.5,
    yBase: y0,
    height: H,
    thickness: 0.38,
    material: M.wallWarm,
    openings: [{ offset: 0.2, width: 2.6, bottom: 0, height: 7.2, kind: 'door' }],
  });

  // Dynamic Door 2: Shop 2 Back Store Door (accessed ONLY from inside Shop 2)
  addDynamicDoor(group, colliders, interactables, {
    id: 'ground_store_door',
    label: 'Shop 2 Back Store Door',
    x: 12.5,
    y: y0,
    z: 7.5,
    width: 2.6,
    height: 7.2,
    axis: 'x',
    style: 'single',
    swingDir: -1,
    material: M.darkWood,
    startOpen: false,
    floor: 'ground',
  });

  // NW Staff WC / NW OTS Wall (X = 7.5, Z: 0.25..7.5) with high exhaust ventilator
  addWall(group, colliders, {
    x1: 7.5,
    z1: 0.25,
    x2: 7.5,
    z2: 7.5,
    yBase: y0,
    height: H,
    thickness: 0.36,
    material: M.wallWhite,
    openings: [{ offset: 1.8, width: 2.4, bottom: 6.2, height: 2.0, kind: 'window' }],
  });

  // NW OTS / Shop 2 Back Store Wall (X = 11.0, Z: 0.25..7.5) with high exhaust ventilator
  addWall(group, colliders, {
    x1: 11.0,
    z1: 0.25,
    x2: 11.0,
    z2: 7.5,
    yBase: y0,
    height: H,
    thickness: 0.36,
    material: M.wallWhite,
    openings: [{ offset: 1.8, width: 2.4, bottom: 6.5, height: 1.8, kind: 'window' }],
  });

  // Shop 1 South Street Storefront (Z = 24.0, X: 0.25..13.0) — Enters ONLY from South 45 ft Road!
  addWall(group, colliders, {
    x1: 0.25,
    z1: 24.0,
    x2: 13.0,
    z2: 24.0,
    yBase: y0,
    height: H,
    thickness: 0.36,
    material: M.wallWarm,
    openings: [
      { offset: 0.45, width: 3.4, bottom: 0.8, height: 7.4, kind: 'glass' },
      { offset: 4.15, width: 4.4, bottom: 0, height: 8.0, kind: 'door' },
      { offset: 8.85, width: 3.4, bottom: 0.8, height: 7.4, kind: 'glass' },
    ],
  });

  // Dynamic Door 3: Shop 1 Storefront Glass Double Door
  addDynamicDoor(group, colliders, interactables, {
    id: 'ground_shop1_door',
    label: 'Shop 1 Boutique Entrance Door',
    x: 6.6,
    y: y0,
    z: 24.0,
    width: 4.4,
    height: 8.0,
    axis: 'x',
    style: 'double',
    swingDir: -1,
    material: M.glass,
    startOpen: false,
    floor: 'ground',
  });

  // Shop 2 South Street Storefront (Z = 24.0, X: 13.0..25.65) — Enters ONLY from South 45 ft Road!
  addWall(group, colliders, {
    x1: 13.0,
    z1: 24.0,
    x2: 25.65,
    z2: 24.0,
    yBase: y0,
    height: H,
    thickness: 0.36,
    material: M.wallWarm,
    openings: [
      { offset: 0.5, width: 3.4, bottom: 0.8, height: 7.4, kind: 'glass' },
      { offset: 4.15, width: 4.4, bottom: 0, height: 8.0, kind: 'door' },
      { offset: 8.8, width: 3.35, bottom: 0.8, height: 7.4, kind: 'glass' },
    ],
  });

  // Dynamic Door 4: Shop 2 Storefront Glass Double Door
  addDynamicDoor(group, colliders, interactables, {
    id: 'ground_shop2_door',
    label: 'Shop 2 Café Entrance Door',
    x: 19.35,
    y: y0,
    z: 24.0,
    width: 4.4,
    height: 8.0,
    axis: 'x',
    style: 'double',
    swingDir: -1,
    material: M.glass,
    startOpen: false,
    floor: 'ground',
  });

  // Warm wooden storefront framing, brass-trimmed signage fascia & cantilevered canopy blades
  function buildStorefrontTrim(xStart, xEnd, doorStart, doorEnd, signMat) {
    // Timber header & side mullions (collide: false)
    addBox(group, colliders, xStart + 0.12, y0 + 8.02, 23.8, xEnd - xStart - 0.24, 0.22, 0.44, M.darkWood, noCol);
    addBox(group, colliders, doorStart - 0.14, y0, 23.8, 0.14, 8.05, 0.44, M.darkWood, noCol);
    addBox(group, colliders, doorEnd, y0, 23.8, 0.14, 8.05, 0.44, M.darkWood, noCol);

    // Dark Signage Fascia Band above storefront (Y: 8.45..10.35, Z: 24.18..24.48)
    addBox(group, colliders, xStart + 0.08, y0 + 8.45, 24.18, xEnd - xStart - 0.16, 1.9, 0.3, M.darkMetal, noCol);
    const signGeo = new THREE.PlaneGeometry(xEnd - xStart - 0.45, 1.72);
    const signMesh = new THREE.Mesh(signGeo, signMat);
    signMesh.position.set((xStart + xEnd) / 2, y0 + 9.4, 24.495);
    group.add(signMesh);

    // Brass top & bottom fascia trims + warm LED downwash strip
    addBox(group, colliders, xStart + 0.08, y0 + 10.32, 24.18, xEnd - xStart - 0.16, 0.07, 0.34, M.brass, noCol);
    addBox(group, colliders, xStart + 0.08, y0 + 8.42, 24.18, xEnd - xStart - 0.16, 0.06, 0.34, M.brass, noCol);
    addBox(group, colliders, xStart + 0.45, y0 + 8.38, 24.3, xEnd - xStart - 0.9, 0.04, 0.08, M.warmGlow, noCol);

    // Sleek cantilevered commercial canopy blade over 2'-0" apron
    addBox(group, colliders, xStart + 0.04, y0 + 8.32, 24.46, xEnd - xStart - 0.08, 0.14, 1.25, M.darkMetal, noCol);
  }

  buildStorefrontTrim(0.2, 12.95, 4.4, 8.8, customMats.shop1Sign);
  buildStorefrontTrim(13.05, 25.6, 17.15, 21.55, customMats.shop2Sign);

  // =========================================================================
  // 2. SHOP 1 INTERIOR — LUXURY BOUTIQUE (SW, X: 0..13.0, Z: 7.5..24.0)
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

  // West Wall Built-in Backlit Wooden Display Shelving (X: 0.4..1.72, Z: 9.0..21.8)
  addBox(group, colliders, 0.4, y0, 9.0, 1.32, 1.5, 12.8, M.oakWood, { tag: 'shop1_west_cabinet' });
  addBox(group, colliders, 0.4, y0 + 1.5, 9.0, 0.14, 7.2, 12.8, M.wallWarm, noCol);
  addBox(group, colliders, 0.4, y0 + 8.55, 9.0, 1.32, 0.25, 12.8, M.oakWood, noCol);
  for (let bz = 9.0; bz <= 21.85; bz += 3.2) {
    addBox(group, colliders, 0.45, y0 + 1.5, bz, 1.22, 7.1, 0.14, M.oakWood, noCol);
  }
  const westShelfYs = [2.9, 4.3, 5.7, 7.1];
  westShelfYs.forEach((sy, sIdx) => {
    addBox(group, colliders, 0.5, y0 + sy, 9.14, 1.15, 0.1, 12.5, M.oakWood, noCol);
    addBox(group, colliders, 0.56, y0 + sy - 0.04, 9.25, 0.06, 0.04, 12.3, M.warmGlow, noCol);
    for (let i = 0; i < 10; i++) {
      const mz = 9.4 + i * 1.16;
      if (Math.abs(mz - 12.2) < 0.28 || Math.abs(mz - 15.4) < 0.28 || Math.abs(mz - 18.6) < 0.28) continue;
      const mat = merchPalette[(i + sIdx * 2) % merchPalette.length];
      const bw = 0.62 + ((i + sIdx) % 3) * 0.12;
      const bh = 0.42 + ((i * 2 + sIdx) % 3) * 0.18;
      const bd = 0.72;
      addBox(group, colliders, 0.76, y0 + sy + 0.1, mz, bw, bh, bd, mat, decor);
      if ((i + sIdx) % 2 === 0) {
        addBox(group, colliders, 0.84, y0 + sy + 0.1 + bh, mz + 0.08, bw * 0.75, 0.22, bd * 0.75, M.fabricCream, decor);
      }
    }
  });

  // East Wall Boutique Display Shelving (X: 11.45..12.72, Z: 11.0..21.4 — clear of rear jog wall at Z=10.5)
  addBox(group, colliders, 11.48, y0, 11.0, 1.24, 1.5, 10.4, M.oakWood, { tag: 'shop1_east_cabinet' });
  addBox(group, colliders, 11.48, y0 + 8.55, 11.0, 1.24, 0.22, 10.4, M.oakWood, noCol);
  for (let bz = 11.0; bz <= 21.45; bz += 3.46) {
    addBox(group, colliders, 11.53, y0 + 1.5, bz, 1.14, 7.1, 0.14, M.oakWood, noCol);
  }
  [3.0, 4.5, 6.0, 7.4].forEach((sy, sIdx) => {
    addBox(group, colliders, 11.56, y0 + sy, 11.14, 1.08, 0.1, 10.1, M.oakWood, noCol);
    addBox(group, colliders, 12.52, y0 + sy - 0.04, 11.25, 0.06, 0.04, 9.9, M.warmGlow, noCol);
    for (let i = 0; i < 7; i++) {
      const mz = 11.45 + i * 1.34;
      if (Math.abs(mz - 14.46) < 0.32 || Math.abs(mz - 17.92) < 0.32) continue;
      const mat = merchPalette[(i * 3 + sIdx) % merchPalette.length];
      addBox(group, colliders, 11.68, y0 + sy + 0.1, mz, 0.72, 0.52, 0.75, mat, decor);
    }
  });

  // Central Glass Display Counter (X: 4.8..8.6, Z: 14.6..16.6) — generous 3+ ft aisles all around
  addBox(group, colliders, 4.8, y0, 14.6, 3.8, 2.35, 2.0, M.oakWood, { tag: 'shop1_display_counter' });
  addBox(group, colliders, 4.78, y0 + 2.32, 14.58, 3.84, 0.06, 2.04, M.brass, noCol);
  addBox(group, colliders, 4.82, y0 + 2.38, 14.62, 3.76, 0.92, 1.96, M.glass, noCol);
  addBox(group, colliders, 5.15, y0 + 2.4, 14.92, 1.3, 0.08, 1.32, M.fabricTaupe, noCol);
  addBox(group, colliders, 6.95, y0 + 2.4, 14.92, 1.3, 0.08, 1.32, M.fabricTaupe, noCol);
  addCylinder(0.14, 0.18, 0.42, 12, 5.55, y0 + 2.68, 15.58, M.brass);
  addCylinder(0.12, 0.15, 0.35, 12, 6.08, y0 + 2.64, 15.48, customMats.merchGold);
  addBox(group, colliders, 7.18, y0 + 2.48, 15.22, 0.44, 0.3, 0.62, M.leatherBrown, decor);
  addBox(group, colliders, 7.75, y0 + 2.48, 15.32, 0.38, 0.42, 0.48, customMats.merchRust, decor);

  // Boutique Checkout Desk (X: 6.1..9.3, Z: 9.8..11.4 — clear of WC Door at X: 2.3..5.3, Z=7.5!)
  addBox(group, colliders, 6.1, y0, 9.8, 3.2, 3.1, 1.6, M.flutedWood, { tag: 'shop1_checkout_desk' });
  addBox(group, colliders, 6.02, y0 + 3.1, 9.72, 3.36, 0.14, 1.76, M.quartz, noCol);
  addBox(group, colliders, 6.55, y0 + 3.24, 10.22, 0.9, 0.08, 0.5, M.darkMetal, noCol);
  addBox(group, colliders, 6.92, y0 + 3.32, 10.38, 0.16, 0.45, 0.14, M.darkMetal, noCol);
  addBox(group, colliders, 6.5, y0 + 3.65, 10.32, 1.05, 0.68, 0.08, M.darkMetal, decor);
  addBox(group, colliders, 6.56, y0 + 3.71, 10.405, 0.93, 0.56, 0.02, customMats.screenGlow, noCol);
  // Brass desk lamp & cashier stool
  addCylinder(0.22, 0.28, 0.08, 14, 8.65, y0 + 3.28, 10.32, M.brass);
  addCylinder(0.04, 0.04, 1.15, 10, 8.65, y0 + 3.85, 10.32, M.brass);
  addCylinder(0.24, 0.36, 0.32, 14, 8.65, y0 + 4.42, 10.32, M.brass);
  addCylinder(0.52, 0.52, 0.18, 16, 7.65, y0 + 2.15, 9.0, M.leatherBrown);
  addCylinder(0.07, 0.07, 2.05, 10, 7.65, y0 + 1.05, 9.0, M.darkMetal);
  addCylinder(0.5, 0.54, 0.08, 14, 7.65, y0 + 0.06, 9.0, M.darkMetal);

  // Shop 1 Front Window Display Plinths
  addBox(group, colliders, 0.9, y0, 22.15, 2.75, 1.25, 1.32, M.travertine, { tag: 'shop1_window_plinth_l' });
  addBox(group, colliders, 1.3, y0 + 1.25, 22.48, 0.85, 0.75, 0.65, M.leatherBrown, decor);
  addBox(group, colliders, 2.45, y0 + 1.25, 22.52, 0.75, 0.55, 0.6, customMats.merchGold, decor);
  addPlant(group, 1.0, y0 + 0.02, 20.6, 0.85);

  addBox(group, colliders, 9.35, y0, 22.15, 2.7, 1.25, 1.32, M.travertine, { tag: 'shop1_window_plinth_r' });
  addCylinder(0.22, 0.28, 1.15, 14, 10.1, y0 + 1.82, 22.78, M.terracotta);
  addBox(group, colliders, 10.85, y0 + 1.25, 22.52, 0.78, 0.68, 0.58, customMats.merchRust, decor);
  addPlant(group, 11.75, y0 + 0.02, 20.7, 0.82);

  // Shop 1 Track Spotlights & Ceiling Lights
  addBox(group, colliders, 3.0, y0 + H - 0.35, 9.8, 0.14, 0.12, 12.2, M.darkMetal, noCol);
  addBox(group, colliders, 9.8, y0 + H - 0.35, 9.8, 0.14, 0.12, 12.2, M.darkMetal, noCol);
  for (let lz = 10.8; lz <= 21.0; lz += 3.4) {
    addCylinder(0.14, 0.16, 0.42, 10, 3.07, y0 + H - 0.56, lz, M.darkMetal, 0.3, 0, -0.35);
    addCylinder(0.14, 0.16, 0.42, 10, 9.87, y0 + H - 0.56, lz, M.darkMetal, 0.3, 0, 0.35);
  }
  addCeilingLight(group, lights, 6.5, y0 + H - 0.2, 12.2, 0.9, 0xfff1dc, 18);
  addCeilingLight(group, lights, 6.5, y0 + H - 0.2, 19.5, 0.9, 0xfff1dc, 18);

  // =========================================================================
  // 3. SHOP 2 INTERIOR — ARTISAN CAFÉ & BAKERY (X: 13.0..26.0, Z: 7.5..24.0)
  //    100% WALLED OFF from Parking/Lobby along X = 26.0!
  // =========================================================================
  // Rear Espresso & Prep Counter along North wall (X: 14.5..24.3, Z: 7.75..9.55)
  // Leaves X = 11.2..14.5 wide open to walk straight into Shop 2 Back Store Door at (12.5, 7.5)!
  addBox(group, colliders, 14.5, y0, 7.75, 9.8, 3.0, 1.8, M.darkWood, { tag: 'shop2_back_counter' });
  addBox(group, colliders, 14.45, y0 + 3.0, 7.72, 9.9, 0.15, 1.9, M.quartz, noCol);

  // Commercial Brushed-Steel Espresso Machine
  addBox(group, colliders, 15.4, y0 + 3.15, 8.0, 2.2, 1.45, 1.18, M.brushedSteel, decor);
  addBox(group, colliders, 15.5, y0 + 3.95, 9.15, 2.0, 0.45, 0.2, M.darkMetal, noCol);
  addCylinder(0.14, 0.12, 0.22, 12, 16.05, y0 + 3.82, 9.15, M.brushedSteel);
  addCylinder(0.14, 0.12, 0.22, 12, 16.95, y0 + 3.82, 9.15, M.brushedSteel);
  addCylinder(0.14, 0.11, 0.24, 12, 16.05, y0 + 3.28, 9.15, M.ceramicWhite);
  addCylinder(0.14, 0.11, 0.24, 12, 16.95, y0 + 3.28, 9.15, M.ceramicWhite);
  // Coffee Grinder, mugs & brass kettle
  addBox(group, colliders, 18.0, y0 + 3.15, 8.22, 0.65, 0.95, 0.65, M.darkMetal, decor);
  addCylinder(0.26, 0.12, 0.55, 12, 18.32, y0 + 4.35, 8.54, M.tintedGlass);
  for (let m = 0; m < 4; m++) {
    addCylinder(0.15, 0.13, 0.26, 12, 19.6 + m * 0.42, y0 + 3.28, 8.55, M.ceramicWhite);
  }
  addCylinder(0.26, 0.34, 0.52, 14, 22.3, y0 + 3.42, 8.55, M.brass);

  // Chalkboard Menu Panel & Floating Oak Shelves on North Wall (Z = 7.72)
  const menuMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.3), customMats.menuBoard);
  menuMesh.position.set(17.9, y0 + 6.4, 7.73);
  group.add(menuMesh);

  [5.2, 6.4, 7.6].forEach((sy, idx) => {
    addBox(group, colliders, 20.8, y0 + sy, 7.72, 3.2, 0.12, 0.72, M.oakWood, noCol);
    addBox(group, colliders, 20.85, y0 + sy - 0.04, 7.78, 3.1, 0.04, 0.06, M.warmGlow, noCol);
    for (let j = 0; j < 4; j++) {
      addCylinder(
        0.16,
        0.16,
        0.48 + (j % 2) * 0.14,
        12,
        21.25 + j * 0.72,
        y0 + sy + 0.36,
        8.05,
        j % 2 === idx % 2 ? M.terracotta : M.glass
      );
    }
  });

  // Front Bakery & Pastry Glass Display Counter (X: 14.3..21.1, Z: 11.6..13.6)
  // Leaves wide 4.4 ft walking passage on East (X: 21.1..25.55) to staff bar & Back Store!
  addBox(group, colliders, 14.3, y0, 11.6, 6.8, 2.65, 2.0, M.flutedWood, { tag: 'shop2_pastry_counter' });
  addBox(group, colliders, 14.22, y0 + 2.65, 11.55, 2.6, 0.14, 2.1, M.quartz, noCol);

  // Checkout POS
  addBox(group, colliders, 14.7, y0 + 2.8, 12.18, 0.95, 0.65, 0.12, M.darkMetal, decor);
  addBox(group, colliders, 14.76, y0 + 2.86, 12.31, 0.83, 0.52, 0.02, customMats.screenGlow, noCol);

  // Illuminated Pastry Glass Display Case
  addBox(group, colliders, 16.85, y0 + 2.65, 11.65, 4.2, 0.12, 1.9, M.brushedSteel, noCol);
  addBox(group, colliders, 16.87, y0 + 2.77, 11.68, 4.16, 1.48, 1.84, M.glass, noCol);
  addBox(group, colliders, 16.85, y0 + 4.22, 11.65, 4.2, 0.08, 1.9, M.darkMetal, noCol);
  addBox(group, colliders, 16.95, y0 + 3.48, 11.82, 4.0, 0.05, 1.5, M.glass, noCol);
  addBox(group, colliders, 17.05, y0 + 4.16, 12.55, 3.8, 0.05, 0.08, M.warmGlow, noCol);

  const pastryMats = [
    customMats.pastryGold,
    customMats.pastryChoc,
    customMats.pastryBerry,
    customMats.pastryCream,
  ];
  for (let p = 0; p < 5; p++) {
    const px = 17.3 + p * 0.78;
    addBox(group, colliders, px - 0.28, y0 + 2.78, 12.05, 0.58, 0.05, 1.0, M.ceramicWhite, noCol);
    addCylinder(0.18, 0.21, 0.24, 12, px, y0 + 2.95, 12.35, pastryMats[p % pastryMats.length]);
    addCylinder(0.16, 0.18, 0.22, 12, px, y0 + 2.94, 12.78, pastryMats[(p + 1) % pastryMats.length]);
    if (p < 3) {
      addBox(group, colliders, px - 0.26, y0 + 3.53, 12.1, 0.54, 0.04, 0.88, M.ceramicWhite, noCol);
      addCylinder(0.16, 0.19, 0.2, 10, px, y0 + 3.68, 12.55, pastryMats[(p + 2) % pastryMats.length]);
    }
  }
  // Signature 2-Tier Cake on Brass Stand
  addCylinder(0.12, 0.22, 0.22, 12, 20.1, y0 + 3.64, 12.55, M.brass);
  addCylinder(0.42, 0.42, 0.28, 16, 20.1, y0 + 3.88, 12.55, customMats.pastryCream);
  addCylinder(0.28, 0.28, 0.2, 16, 20.1, y0 + 4.1, 12.55, customMats.pastryBerry);

  // 3 Brass Dome Pendant Lamps over Pastry Counter
  [15.6, 18.0, 20.3].forEach((px) => {
    addCylinder(0.025, 0.025, 3.0, 8, px, y0 + H - 1.5, 12.6, M.darkMetal);
    addCylinder(0.18, 0.48, 0.45, 16, px, y0 + H - 3.1, 12.6, M.brass);
    addCylinder(0.16, 0.16, 0.1, 12, px, y0 + H - 3.3, 12.6, M.warmGlow);
  });

  function addCafeTableSet(cx, cz, tag) {
    addBox(group, colliders, cx - 0.62, y0 + 0.02, cz - 0.62, 1.24, 0.08, 1.24, M.darkMetal, noCol);
    addBox(group, colliders, cx - 0.34, y0 + 0.1, cz - 0.34, 0.68, 2.36, 0.68, M.flutedWood, { tag });
    addCylinder(1.15, 1.15, 0.12, 20, cx, y0 + 2.5, cz, M.quartz);
    addCylinder(0.13, 0.1, 0.22, 12, cx - 0.38, y0 + 2.67, cz + 0.22, M.ceramicWhite);
    addCylinder(0.13, 0.1, 0.22, 12, cx + 0.36, y0 + 2.67, cz - 0.25, M.ceramicWhite);
    addCylinder(0.11, 0.15, 0.36, 12, cx + 0.04, y0 + 2.76, cz, M.terracotta);

    [-1.52, 1.52].forEach((dz) => {
      const chZ = cz + dz;
      const backDir = dz < 0 ? -0.52 : 0.52;
      [-0.45, 0.45].forEach((lx) => {
        [-0.45, 0.45].forEach((lz) => {
          addBox(group, colliders, cx + lx - 0.05, y0, chZ + lz - 0.05, 0.1, 1.48, 0.1, M.oakWood, decor);
        });
      });
      addBox(group, colliders, cx - 0.55, y0 + 1.48, chZ - 0.55, 1.1, 0.18, 1.1, M.fabricTaupe, decor);
      addBox(group, colliders, cx - 0.53, y0 + 1.66, chZ + backDir - 0.07, 1.06, 1.22, 0.14, M.oakWood, decor);
    });
  }

  // Place 3 café tables keeping central entrance corridor (X: 17.15..21.55) wide open!
  addCafeTableSet(15.3, 17.0, 'cafe_table_1');
  addCafeTableSet(15.3, 21.1, 'cafe_table_2');
  addCafeTableSet(23.1, 16.5, 'cafe_table_3');

  // Cozy Wall-Mounted Coffee Bar Counter against the SOLID East Masonry Wall (X: 24.45..25.6, Z: 19.8..23.0)
  addBox(group, colliders, 24.48, y0 + 3.05, 19.8, 1.12, 0.16, 3.2, M.oakWood, { tag: 'cafe_wall_bar' });
  addBox(group, colliders, 25.0, y0, 20.0, 0.14, 3.05, 0.14, M.darkMetal, noCol);
  addBox(group, colliders, 25.0, y0, 22.7, 0.14, 3.05, 0.14, M.darkMetal, noCol);
  [20.6, 22.2].forEach((sz) => {
    addCylinder(0.46, 0.46, 0.14, 14, 23.72, y0 + 2.2, sz, M.leatherBrown);
    addCylinder(0.06, 0.06, 2.15, 10, 23.72, y0 + 1.08, sz, M.darkMetal);
    addCylinder(0.44, 0.46, 0.06, 14, 23.72, y0 + 0.05, sz, M.darkMetal);
  });

  // Warm wood wainscot & decorative framed art plaques on Shop 2's SOLID East Wall (X = 25.56)
  addBox(group, colliders, 25.56, y0, 9.8, 0.06, 3.2, 13.8, M.oakWood, noCol);
  [14.2, 17.4, 20.8].forEach((az, idx) => {
    addBox(group, colliders, 25.52, y0 + 4.8, az - 0.85, 0.08, 2.4, 1.7, M.darkWood, noCol);
    addBox(
      group,
      colliders,
      25.5,
      y0 + 4.94,
      az - 0.72,
      0.04,
      2.12,
      1.44,
      idx % 2 === 0 ? M.fabricCream : M.travertine,
      noCol
    );
  });

  // West Wall Retail Coffee Shelving (X: 13.22..13.92, Z: 14.6..19.4)
  [3.4, 4.9, 6.4].forEach((sy, idx) => {
    addBox(group, colliders, 13.22, y0 + sy, 14.6, 0.7, 0.12, 4.8, M.oakWood, noCol);
    for (let k = 0; k < 4; k++) {
      addBox(
        group,
        colliders,
        13.34,
        y0 + sy + 0.12,
        14.9 + k * 1.1,
        0.42,
        0.58,
        0.52,
        merchPalette[(k + idx) % merchPalette.length],
        decor
      );
    }
  });

  // Potted indoor café greens
  addPlant(group, 24.75, y0 + 0.02, 13.2, 0.9);
  addPlant(group, 14.1, y0 + 0.02, 23.0, 0.82);

  // Shop 2 Ceiling Lighting
  addCeilingLight(group, lights, 19.5, y0 + H - 0.2, 11.8, 0.9, 0xfff0d6, 18);
  addCeilingLight(group, lights, 19.5, y0 + H - 0.2, 19.5, 0.9, 0xfff0d6, 18);

  // =========================================================================
  // 4. NW SHOP STAFF WC (X: 0..7.5, Z: 0..7.5), NW OTS (X: 7.5..11.0, Z: 0..7.5),
  //    & SHOP 2 BACK STORE (X: 11.0..14.0, Z: 0..7.5)
  // =========================================================================
  // --- NW Shop Staff WC (Isolated) ---
  addBox(group, colliders, 0.35, y0, 0.35, 6.95, 4.2, 0.08, M.travertine, noCol);
  addBox(group, colliders, 0.35, y0, 0.35, 0.08, 4.2, 6.95, M.travertine, noCol);

  // Ceramic Western Toilet along West Wall
  addBox(group, colliders, 0.52, y0 + 1.15, 2.0, 0.65, 1.55, 1.35, M.ceramicWhite, { tag: 'wc_cistern' });
  addBox(group, colliders, 0.69, y0 + 2.7, 2.52, 0.25, 0.06, 0.32, M.brushedSteel, noCol);
  addCylinder(0.55, 0.42, 1.35, 16, 1.68, y0 + 0.68, 2.68, M.ceramicWhite);
  addCylinder(0.62, 0.58, 0.14, 16, 1.68, y0 + 1.4, 2.68, M.ceramicWhite);

  // Sink Vanity & Backlit Mirror along North Wall
  addBox(group, colliders, 3.6, y0 + 0.7, 0.5, 3.1, 1.95, 1.55, M.oakWood, { tag: 'wc_vanity' });
  addBox(group, colliders, 3.56, y0 + 2.65, 0.48, 3.18, 0.14, 1.62, M.quartz, noCol);
  addCylinder(0.62, 0.48, 0.45, 18, 5.15, y0 + 2.98, 1.24, M.ceramicWhite);
  addCylinder(0.05, 0.06, 0.55, 10, 5.15, y0 + 3.08, 0.78, M.brushedSteel);
  addBox(group, colliders, 5.11, y0 + 3.32, 0.78, 0.08, 0.06, 0.38, M.brushedSteel, noCol);
  addBox(group, colliders, 3.75, y0 + 3.9, 0.48, 2.8, 3.0, 0.08, M.warmGlow, noCol);
  addBox(group, colliders, 3.83, y0 + 3.98, 0.54, 2.64, 2.84, 0.06, M.mirror, noCol);
  addCeilingLight(group, lights, 3.75, y0 + H - 0.25, 3.75, 0.7, 0xfff5e8, 12);

  // --- NW OTS / Vertical Plumbing Base (X: 7.5..11.0, Z: 0..7.5) ---
  addBox(group, colliders, 8.65, y0 - 0.02, 3.0, 1.2, 0.05, 1.2, M.darkMetal, noCol);
  const pipeSpecs = [
    { x: 8.25, z: 1.0, r: 0.22, mat: customMats.pvcGrey }, // 4" Soil stack
    { x: 9.2, z: 1.0, r: 0.17, mat: customMats.pvcGrey },  // 3" Waste stack
    { x: 10.1, z: 1.0, r: 0.12, mat: customMats.pvcBlue }, // Cold water riser
  ];
  pipeSpecs.forEach((p) => {
    addCylinder(p.r, p.r, H, 14, p.x, y0 + H / 2, p.z, p.mat);
    [2.5, 6.0, 9.2].forEach((cy) => {
      addCylinder(p.r + 0.05, p.r + 0.05, 0.14, 12, p.x, y0 + cy, p.z, M.darkMetal);
    });
    addCylinder(p.r + 0.04, p.r + 0.04, 0.5, 12, p.x, y0 + 0.25, p.z + 0.22, p.mat, Math.PI / 2, 0, 0);
  });

  // --- Shop 2 Back Store (X: 11.0..14.0, Z: 0..7.5) ---
  function addStorageRack(rx, rz, rw, rd, height, tag) {
    const postW = 0.09;
    addBox(group, colliders, rx, y0, rz, postW, height, postW, M.darkMetal, noCol);
    addBox(group, colliders, rx + rw - postW, y0, rz, postW, height, postW, M.darkMetal, noCol);
    addBox(group, colliders, rx, y0, rz + rd - postW, postW, height, postW, M.darkMetal, noCol);
    addBox(group, colliders, rx + rw - postW, y0, rz + rd - postW, postW, height, postW, M.darkMetal, noCol);
    [0.5, 2.3, 4.1, 5.9].forEach((sy, idx) => {
      addBox(group, colliders, rx, y0 + sy, rz, rw, 0.12, rd, M.oakWood, idx < 3 ? { tag } : noCol);
      const alongX = rw >= rd;
      const count = alongX ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const bw = alongX ? (rw - 0.36) / count - 0.08 : rw - 0.2;
        const bd = alongX ? rd - 0.24 : (rd - 0.4) / count - 0.1;
        const bx = alongX ? rx + 0.18 + i * ((rw - 0.36) / count) : rx + 0.1;
        const bz = alongX ? rz + 0.12 : rz + 0.2 + i * ((rd - 0.4) / count);
        const bh = 0.8 + ((i + idx) % 2) * 0.32;
        const cMat = (i + idx) % 3 === 0 ? customMats.crateBlue : customMats.cardboard;
        addBox(group, colliders, bx, y0 + sy + 0.12, bz, bw, bh, bd, cMat, decor);
      }
    });
  }

  // North back rack + slim East wall rack (leaving center aisle X: 11.3..12.85 walkable!)
  addStorageRack(11.3, 0.5, 2.4, 1.15, 6.8, 'store_north_rack');
  addStorageRack(12.92, 2.1, 0.82, 3.6, 6.8, 'store_east_rack');
  // Compact Shop UPS/Inverter mounted neatly at waist height on West wall (non-blocking floor clearance)
  addBox(group, colliders, 11.2, y0 + 2.4, 2.6, 0.55, 1.1, 1.4, M.darkMetal, noCol);
  addBox(group, colliders, 11.74, y0 + 2.95, 3.1, 0.03, 0.12, 0.28, customMats.ledGreen, noCol);
  addCeilingLight(group, lights, 12.5, y0 + H - 0.25, 3.75, 0.65, 0xfff4e0, 12);

  // =========================================================================
  // 5. WIDE LUGGAGE-FRIENDLY RESIDENTIAL ARRIVAL LOBBY (X: 26.0..45.0, Z: 6.5..12.5)
  //    & RIGHT / EAST MAIN ENTRY GATE + 2-CAR PARKING (X: 26.0..45.0, Z: 12.5..26.0)
  // =========================================================================
  // Architectural Recessed Coffered Ceiling with Warm LED Cove Lighting
  const ceilY = y0 + H - 0.7;
  addBox(group, colliders, 26.38, ceilY, 6.5, 18.38, 0.7, 0.8, M.wallWhite, noCol);
  addBox(group, colliders, 26.38, ceilY, 25.0, 18.38, 0.7, 0.9, M.wallWhite, noCol);
  addBox(group, colliders, 26.38, ceilY, 6.5, 0.95, 0.7, 19.4, M.wallWhite, noCol);
  addBox(group, colliders, 43.8, ceilY, 6.5, 0.96, 0.7, 19.4, M.wallWhite, noCol);
  // Cross & mid beams creating a wide Arrival Lobby tray (Z: 6.5..12.5) + 4 clean parking coffers
  addBox(group, colliders, 26.38, ceilY, 12.0, 18.35, 0.7, 0.85, M.wallWhite, noCol);
  addBox(group, colliders, 26.38, ceilY, 18.5, 18.35, 0.7, 0.85, M.wallWhite, noCol);
  addBox(group, colliders, 35.1, ceilY, 12.0, 0.85, 0.7, 13.1, M.wallWhite, noCol);

  const coffers = [
    // Wide Arrival Lobby cove tray directly illuminating Lift & Stair approach
    { x: 27.38, z: 7.35, w: 16.38, d: 4.6 },
    // 4 Spacious Parking Coffers (2 columns x 2 rows)
    { x: 27.38, z: 12.9, w: 7.68, d: 5.55 },
    { x: 36.0, z: 12.9, w: 7.75, d: 5.55 },
    { x: 27.38, z: 19.4, w: 7.68, d: 5.55 },
    { x: 36.0, z: 19.4, w: 7.75, d: 5.55 },
  ];
  coffers.forEach((c) => {
    const stripY = ceilY + 0.42;
    addBox(group, colliders, c.x, stripY, c.z, c.w, 0.08, 0.08, M.warmGlow, noCol);
    addBox(group, colliders, c.x, stripY, c.z + c.d - 0.08, c.w, 0.08, 0.08, M.warmGlow, noCol);
    addBox(group, colliders, c.x, stripY, c.z, 0.08, 0.08, c.d, M.warmGlow, noCol);
    addBox(group, colliders, c.x + c.w - 0.08, stripY, c.z, 0.08, 0.08, c.d, M.warmGlow, noCol);
  });

  // Warm recessed Arrival Lobby & Parking ceiling lights
  addCeilingLight(group, lights, 30.2, y0 + H - 0.4, 9.5, 1.05, 0xfff0d8, 22);
  addCeilingLight(group, lights, 39.5, y0 + H - 0.4, 9.5, 0.9, 0xfff0d8, 20);
  addCeilingLight(group, lights, 31.2, y0 + H - 0.4, 16.0, 0.9, 0xfff2de, 22);
  addCeilingLight(group, lights, 40.0, y0 + H - 0.4, 16.0, 0.9, 0xfff2de, 22);
  addCeilingLight(group, lights, 36.2, y0 + H - 0.4, 22.8, 0.85, 0xfff2de, 20);

  // Arrival Lobby Sleek Fluted-Wood Shoe Console (X: 33.5..37.3, Z: 6.1..7.1)
  // Tucked cleanly East of MRL Lift (X: 27.5..33.0), keeping the entire 6'-0" deep lobby (Z: 7.2..12.5)
  // and Lift <-> Stairs luggage path 100% WIDE & OBSTRUCTION-FREE!
  addBox(group, colliders, 33.5, y0 + 0.35, 6.15, 3.8, 2.55, 0.98, M.flutedWood, { tag: 'lobby_shoe_console' });
  addBox(group, colliders, 33.46, y0 + 2.9, 6.12, 3.88, 0.12, 1.06, M.oakWood, noCol);
  [33.65, 37.1].forEach((lx) => {
    [6.28, 7.0].forEach((lz) => {
      addBox(group, colliders, lx, y0, lz, 0.08, 0.35, 0.08, M.darkMetal, noCol);
    });
  });
  addCylinder(0.24, 0.32, 0.75, 16, 34.35, y0 + 3.38, 6.62, M.ceramicWhite);
  addCylinder(0.18, 0.24, 0.52, 16, 35.0, y0 + 3.26, 6.68, M.terracotta);
  addBox(group, colliders, 35.75, y0 + 3.02, 6.42, 0.95, 0.06, 0.48, M.brass, noCol);

  // Potted Palms neatly tucked strictly against East/NE perimeter walls (ZERO path obstruction!)
  addPlant(group, 38.2, y0 + 0.02, 6.75, 1.0);
  addPlant(group, 43.9, y0 + 0.02, 7.2, 1.15);

  // SE Electrical Meter / DB Box on East Wall (X = 44.4..44.75, Z = 18.0..20.4, Y = 4.2..6.8)
  addBox(group, colliders, 44.4, y0 + 4.2, 18.0, 0.32, 2.6, 2.4, M.brushedSteel, noCol);
  addBox(group, colliders, 44.37, y0 + 4.28, 18.08, 0.06, 2.44, 1.08, M.wallWhite, noCol);
  addBox(group, colliders, 44.37, y0 + 4.28, 19.24, 0.06, 2.44, 1.08, M.wallWhite, noCol);
  addBox(group, colliders, 44.33, y0 + 5.65, 18.35, 0.05, 0.52, 0.52, M.tintedGlass, noCol);
  addBox(group, colliders, 44.32, y0 + 5.4, 18.56, 0.04, 0.08, 0.08, customMats.ledGreen, noCol);
  addCylinder(0.06, 0.06, 3.6, 10, 44.54, y0 + 8.6, 18.7, M.darkMetal);
  addCylinder(0.06, 0.06, 3.6, 10, 44.54, y0 + 8.6, 19.6, M.darkMetal);

  // --- Modern Slatted Charcoal Metal Dynamic Entry Gates along Z = 25.6 ---
  // Travertine Gate Pillars cleanly framing Pedestrian Wicket Gate & Main Driveway Gate:
  //   Left Pillar:  X: 26.35..26.85 (abuts solid wall at X=26.0)
  //   Wicket Gate:  X: 26.85..30.45 (width 3.6, centered at X=28.65, dynamic!)
  //   Mid Pillar:   X: 30.45..31.15 (width 0.7)
  //   Driveway Gate:X: 31.15..43.15 (width 12.0, centered at X=37.15, dynamic!)
  //   Right Pillar: X: 43.15..43.95 (width 0.8) + short wing wall X: 43.95..44.75
  addBox(group, colliders, 26.35, y0, 25.25, 0.5, 7.6, 0.75, M.travertine, { tag: 'gate_pillar_left' });
  addBox(group, colliders, 30.45, y0, 25.25, 0.7, 7.6, 0.75, M.travertine, { tag: 'gate_pillar_mid' });
  addBox(group, colliders, 43.15, y0, 25.25, 0.8, 7.6, 0.75, M.travertine, { tag: 'gate_pillar_right' });
  addBox(group, colliders, 43.95, y0, 25.32, 0.8, 7.6, 0.6, M.wallWarm, { tag: 'gate_east_wing' });

  // Architectural gate pillar sconce lights & brass residence nameplate on mid pillar
  [26.45, 30.65, 43.35].forEach((px) => {
    addBox(group, colliders, px, y0 + 5.2, 26.01, 0.36, 0.85, 0.08, M.darkMetal, noCol);
    addBox(group, colliders, px + 0.06, y0 + 5.32, 26.09, 0.24, 0.6, 0.04, M.warmGlow, noCol);
  });
  const plaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.32), customMats.housePlaque);
  plaqueMesh.position.set(30.8, y0 + 4.35, 26.015);
  group.add(plaqueMesh);

  // Flush brushed-steel floor threshold rail across entire gate bay (non-colliding)
  addBox(group, colliders, 26.85, y0 + 0.02, 25.56, 16.3, 0.04, 0.14, M.brushedSteel, noCol);

  // Dynamic Door 5: Pedestrian Wicket Gate (width 3.6, slatted charcoal steel, starts OPEN!)
  addDynamicDoor(group, colliders, interactables, {
    id: 'ground_pedestrian_gate',
    label: 'Pedestrian Wicket Gate',
    x: 28.65,
    y: y0,
    z: 25.6,
    width: 3.6,
    height: 6.8,
    axis: 'x',
    style: 'gate',
    swingDir: 1,
    material: M.darkMetal,
    startOpen: true,
    floor: 'ground',
  });

  // Dynamic Door 6: Main Slatted Charcoal Metal Driveway Gate (width 12.0, starts OPEN!)
  addDynamicDoor(group, colliders, interactables, {
    id: 'ground_driveway_gate',
    label: 'Main Driveway Gate',
    x: 37.15,
    y: y0,
    z: 25.6,
    width: 12.0,
    height: 6.8,
    axis: 'x',
    style: 'gate',
    swingDir: 1,
    material: M.darkMetal,
    startOpen: true,
    floor: 'ground',
  });

  // =========================================================================
  // 6. DETAILED 3D VEHICLES (White SUV, Silver Sedan & Dark EV Scooter)
  //    Cars span Z: 13.4..23.0 — leaving FULL 6'-9" CLEAR Arrival Lobby (Z: 6.5..13.4),
  //    3.1 ft clear East walkway (X: 39.7..42.8), and 2.4 ft center aisle!
  // =========================================================================
  function buildCar({ cx, cz, width, length, bodyH, cabinH, paintMat, isSUV, tag }) {
    const minX = cx - width / 2;
    const minZ = cz - length / 2;
    const wheelR = isSUV ? 1.02 : 0.9;
    const wheelW = 0.54;
    const groundClear = isSUV ? 0.82 : 0.6;

    // Lower rocker skirt & bumpers
    addBox(group, colliders, minX + 0.05, y0 + groundClear - 0.15, minZ, width - 0.1, 0.42, length, M.darkMetal, noCol);

    // Main sculpted lower body (single clean AABB collider for smooth sliding)
    addBox(group, colliders, minX, y0 + groundClear + 0.18, minZ + 0.08, width, bodyH, length - 0.16, paintMat, {
      tag,
    });

    // Upper Cabin Greenhouse
    const cabW = width - 0.54;
    const cabL = isSUV ? length * 0.6 : length * 0.48;
    const cabMinZ = isSUV ? minZ + 0.95 : minZ + 2.0;
    const cabY = y0 + groundClear + 0.18 + bodyH;

    addBox(group, colliders, cx - cabW / 2, cabY + cabinH - 0.16, cabMinZ + 0.38, cabW, 0.18, cabL - 0.76, paintMat, decor);
    addBox(
      group,
      colliders,
      cx - cabW / 2 + 0.34,
      cabY + cabinH - 0.02,
      cabMinZ + 0.85,
      cabW - 0.68,
      0.05,
      cabL - 1.7,
      M.tintedGlass,
      noCol
    );
    addBox(group, colliders, cx - cabW / 2 + 0.06, cabY - 0.04, cabMinZ + 0.12, cabW - 0.12, cabinH - 0.06, cabL - 0.24, M.tintedGlass, noCol);

    const wsGeo = new THREE.BoxGeometry(cabW - 0.18, cabinH * 1.15, 0.1);
    const wsFront = new THREE.Mesh(wsGeo, M.tintedGlass);
    wsFront.position.set(cx, cabY + cabinH * 0.45, cabMinZ + cabL + 0.16);
    wsFront.rotation.x = -0.52;
    group.add(wsFront);

    const wsRear = new THREE.Mesh(wsGeo, M.tintedGlass);
    wsRear.position.set(cx, cabY + cabinH * 0.45, cabMinZ - 0.12);
    wsRear.rotation.x = isSUV ? 0.32 : 0.56;
    group.add(wsRear);

    [-cabW / 2 + 0.02, cabW / 2 - 0.14].forEach((pxOff) => {
      addBox(group, colliders, cx + pxOff, cabY, cabMinZ + cabL * 0.48, 0.12, cabinH, 0.22, M.darkMetal, noCol);
      addBox(group, colliders, cx + pxOff, cabY, cabMinZ + 0.12, 0.14, cabinH, 0.28, paintMat, noCol);
      addBox(group, colliders, cx + pxOff, cabY, cabMinZ + cabL - 0.38, 0.14, cabinH, 0.24, paintMat, noCol);
    });

    if (isSUV) {
      [-cabW / 2 + 0.18, cabW / 2 - 0.28].forEach((rxOff) => {
        addBox(group, colliders, cx + rxOff, cabY + cabinH + 0.02, cabMinZ + 0.62, 0.1, 0.14, cabL - 1.24, M.brushedSteel, noCol);
      });
    }

    [-width / 2 - 0.32, width / 2 - 0.02].forEach((mxOff) => {
      addBox(group, colliders, cx + mxOff, cabY + 0.08, cabMinZ + cabL - 0.1, 0.34, 0.24, 0.24, paintMat, noCol);
    });

    // Front Face (+Z facing South street)
    const frontZ = minZ + length - 0.08;
    addBox(group, colliders, cx - width * 0.32, y0 + groundClear + 0.34, frontZ, width * 0.64, bodyH * 0.55, 0.14, M.darkMetal, noCol);
    addBox(group, colliders, cx - width * 0.26, y0 + groundClear + 0.6, frontZ + 0.08, width * 0.52, 0.08, 0.06, M.brushedSteel, noCol);
    addBox(group, colliders, minX + 0.2, y0 + groundClear + bodyH * 0.52, frontZ + 0.02, 0.82, 0.32, 0.12, customMats.headlight, noCol);
    addBox(group, colliders, minX + width - 1.02, y0 + groundClear + bodyH * 0.52, frontZ + 0.02, 0.82, 0.32, 0.12, customMats.headlight, noCol);
    addBox(group, colliders, cx - 0.55, y0 + groundClear + 0.14, frontZ + 0.08, 1.1, 0.26, 0.05, customMats.plateWhite, noCol);

    // Rear Face (-Z facing Arrival Lobby)
    addBox(group, colliders, minX + 0.2, y0 + groundClear + bodyH * 0.58, minZ - 0.02, 0.92, 0.28, 0.1, customMats.taillight, noCol);
    addBox(group, colliders, minX + width - 1.12, y0 + groundClear + bodyH * 0.58, minZ - 0.02, 0.92, 0.28, 0.1, customMats.taillight, noCol);
    if (isSUV) {
      addBox(group, colliders, minX + 1.1, y0 + groundClear + bodyH * 0.66, minZ - 0.01, width - 2.2, 0.1, 0.08, customMats.taillight, noCol);
    }
    addBox(group, colliders, cx - 0.55, y0 + groundClear + 0.24, minZ - 0.02, 1.1, 0.26, 0.05, customMats.plateWhite, noCol);

    // 4 Realistic Wheels
    const wheelZs = [minZ + 1.85, minZ + length - 1.85];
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

  // Car 1: White Modern SUV at X = 30.5, Z = 18.2 (X: 28.15..32.85, Z: 13.4..23.0)
  buildCar({
    cx: 30.5,
    cz: 18.2,
    width: 4.7,
    length: 9.6,
    bodyH: 2.02,
    cabinH: 1.62,
    paintMat: customMats.suvPaint,
    isSUV: true,
    tag: 'parked_white_suv',
  });

  // Car 2: Metallic Silver Sedan at X = 37.5, Z = 18.2 (X: 35.3..39.7, Z: 13.4..23.0)
  buildCar({
    cx: 37.5,
    cz: 18.2,
    width: 4.4,
    length: 9.6,
    bodyH: 1.65,
    cabinH: 1.4,
    paintMat: customMats.sedanPaint,
    isSUV: false,
    tag: 'parked_silver_sedan',
  });

  // Sleek Dark EV Scooter parked neatly near East Wall (X = 43.3, Z = 21.5)
  function buildElectricScooter(sx, sz) {
    addBox(group, colliders, sx - 0.52, y0 + 0.72, sz - 1.6, 1.04, 1.25, 2.15, customMats.scooterBody, {
      tag: 'parked_electric_scooter',
    });
    addBox(group, colliders, sx - 0.46, y0 + 0.62, sz + 0.3, 0.92, 0.18, 1.0, M.darkMetal, noCol);
    addBox(group, colliders, sx - 0.44, y0 + 0.8, sz + 1.02, 0.88, 1.72, 0.46, customMats.scooterBody, decor);
    addBox(group, colliders, sx - 0.4, y0 + 1.98, sz - 1.45, 0.8, 0.28, 1.8, M.darkMetal, decor);
    addBox(group, colliders, sx - 0.35, y0 + 2.55, sz + 0.92, 0.7, 0.36, 0.4, customMats.scooterBody, noCol);
    addCylinder(0.06, 0.06, 1.6, 10, sx, y0 + 2.75, sz + 1.0, M.darkMetal, 0, 0, Math.PI / 2);
    addCylinder(0.18, 0.18, 0.1, 14, sx, y0 + 2.7, sz + 1.35, customMats.headlight, Math.PI / 2, 0, 0);
    addBox(group, colliders, sx - 0.3, y0 + 1.72, sz - 1.63, 0.6, 0.14, 0.08, customMats.taillight, noCol);
    addCylinder(0.56, 0.56, 0.28, 16, sx, y0 + 0.58, sz + 1.22, customMats.tireRubber, 0, 0, Math.PI / 2);
    addCylinder(0.3, 0.3, 0.3, 12, sx, y0 + 0.58, sz + 1.22, customMats.alloyRim, 0, 0, Math.PI / 2);
    addCylinder(0.56, 0.56, 0.28, 16, sx, y0 + 0.58, sz - 1.18, customMats.tireRubber, 0, 0, Math.PI / 2);
    addCylinder(0.3, 0.3, 0.3, 12, sx, y0 + 0.58, sz - 1.18, customMats.alloyRim, 0, 0, Math.PI / 2);
  }
  buildElectricScooter(43.3, 21.5);

  // =========================================================================
  // 7. NE UNDERGROUND SUMP & BOREWELL (X: 33.0..39.5, Z: 0..6.5)
  //    & NE OTS OPEN LIGHT COURT BASE (X: 39.5..45.0, Z: 0..6.5)
  // =========================================================================
  // --- NE Underground Sump (10,000L) Heavy-Duty Inspection Hatch (walkable!) ---
  addBox(group, colliders, 34.1, y0 + 0.01, 2.1, 2.4, 0.06, 2.4, M.darkMetal, noColFloor);
  addBox(group, colliders, 34.22, y0 + 0.03, 2.22, 2.16, 0.06, 2.16, M.brushedSteel, noColFloor);
  addBox(group, colliders, 35.26, y0 + 0.08, 2.24, 0.06, 0.03, 2.12, M.darkMetal, noColFloor);
  addBox(group, colliders, 34.65, y0 + 0.09, 3.15, 0.32, 0.04, 0.1, M.darkMetal, noColFloor);
  addBox(group, colliders, 35.65, y0 + 0.09, 3.15, 0.32, 0.04, 0.1, M.darkMetal, noColFloor);

  // --- Borewell Casing, Submersible Header & Brass Valve (X = 38.0, Z = 1.4) ---
  addBox(group, colliders, 37.2, y0, 0.65, 1.6, 0.45, 1.5, M.concrete, { tag: 'ne_borewell_pedestal' });
  addCylinder(0.32, 0.34, 0.95, 16, 38.0, y0 + 0.92, 1.4, customMats.pvcBlue);
  addCylinder(0.38, 0.38, 0.12, 16, 38.0, y0 + 1.42, 1.4, M.brushedSteel);
  addCylinder(0.11, 0.11, 2.4, 12, 38.0, y0 + 2.55, 1.4, M.brushedSteel);
  addCylinder(0.1, 0.1, 0.95, 12, 38.0, y0 + 3.65, 0.98, M.brushedSteel, Math.PI / 2, 0, 0);
  addCylinder(0.16, 0.16, 0.12, 12, 38.0, y0 + 2.35, 1.4, M.brass);
  addCeilingLight(group, lights, 36.25, y0 + H - 0.35, 3.25, 0.7, 0xfff5e4, 15);

  // --- NE OTS Open Light Court Base (X: 39.5..45.0, Z: 0..6.5) ---
  addBox(group, colliders, 39.55, y0 + 0.02, 0.45, 0.35, 0.24, 5.85, M.travertine, noCol);
  addBox(group, colliders, 39.55, y0 + 0.02, 6.0, 5.05, 0.24, 0.35, M.travertine, noCol);

  // Recessed Slotted Rainwater Harvesting Grate
  addBox(group, colliders, 41.4, y0 - 0.02, 2.5, 1.8, 0.06, 1.8, M.darkMetal, noColFloor);
  for (let gx = 41.52; gx <= 43.08; gx += 0.2) {
    addBox(group, colliders, gx, y0 + 0.03, 2.58, 0.08, 0.04, 1.64, M.brushedSteel, noColFloor);
  }

  // Natural Stone Stepping Pavers
  addBox(group, colliders, 40.25, y0 + 0.03, 4.7, 1.35, 0.08, 1.0, M.travertine, noColFloor);
  addBox(group, colliders, 40.25, y0 + 0.03, 3.2, 1.0, 0.08, 1.15, M.travertine, noColFloor);
  addBox(group, colliders, 40.5, y0 + 0.03, 1.5, 1.35, 0.08, 1.0, M.travertine, noColFloor);

  // River Pebbles scattered cleanly across NE Light Court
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
  // 8. ACCURATE V2 ROOM ZONES FOR LIVE HUD & VASTU DETECTION
  // =========================================================================
  const roomZones = [
    {
      name: 'Shop 1 (Boutique · SW)',
      floor: 'ground',
      x: 0,
      z: 7.5,
      w: 13.0,
      d: 16.5,
      vastu: 'SW (Nairutya — Solid Mass) ✓',
    },
    {
      name: 'Shop 1 Front Apron',
      floor: 'ground',
      x: 0,
      z: 24.0,
      w: 13.0,
      d: 2.0,
      vastu: 'South Front',
    },
    {
      name: 'Shop 2 (Artisan Café · Walled Off)',
      floor: 'ground',
      x: 13.0,
      z: 7.5,
      w: 13.0,
      d: 16.5,
      vastu: 'South-Center (100% Isolated) ✓',
    },
    {
      name: 'Shop 2 Front Apron',
      floor: 'ground',
      x: 13.0,
      z: 24.0,
      w: 13.0,
      d: 2.0,
      vastu: 'South Front',
    },
    {
      name: 'Shop Staff WC (Isolated)',
      floor: 'ground',
      x: 0,
      z: 0,
      w: 7.5,
      d: 7.5,
      vastu: 'NW (Vayavya) ★ BEST',
    },
    {
      name: 'NW OTS / Plumbing Base',
      floor: 'ground',
      x: 7.5,
      z: 0,
      w: 3.5,
      d: 7.5,
      vastu: 'NW ✓',
    },
    {
      name: 'Shop 2 Back Store',
      floor: 'ground',
      x: 11.0,
      z: 0,
      w: 3.0,
      d: 7.5,
      vastu: 'NNW ✓',
    },
    {
      name: 'Clockwise Staircase (Wide)',
      floor: 'ground',
      x: 14.0,
      z: 0,
      w: 12.5,
      d: 7.5,
      vastu: 'Clockwise Ascent (W→N→E) ✓',
    },
    {
      name: 'MRL Lift (6-Pax)',
      floor: 'ground',
      x: 27.5,
      z: 0,
      w: 5.5,
      d: 6.5,
      vastu: 'North-Center ✓',
    },
    {
      name: 'Wide Residential Lift & Stair Lobby',
      floor: 'ground',
      x: 26.0,
      z: 6.5,
      w: 19.0,
      d: 6.0,
      vastu: 'East Arrival ★ V2 UPGRADED',
    },
    {
      name: 'Main Entry Gate & 2-Car Parking',
      floor: 'ground',
      x: 26.0,
      z: 12.5,
      w: 19.0,
      d: 13.5,
      vastu: 'SE / East (S3-S4 Uchcha Pada) ★ BEST',
    },
    {
      name: 'NE Underground Sump & Borewell',
      floor: 'ground',
      x: 33.0,
      z: 0,
      w: 6.5,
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
