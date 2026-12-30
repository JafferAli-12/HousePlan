// 2nd Floor 3D Builder — Vastu-Compliant 45' x 26' G+3 Residence
// Coordinate system: 1 unit = 1 ft; X: 0..45 (West->East), Z: 0..26 (North->South Road)
// 2nd Floor finished elevation: Y = helpers.FLOOR_Y.second (21.5 ft), clear height = 10.0 ft
// Voids kept 100% CLEAR (no floor slabs):
//   - NW OTS Shaft:      X 7.0..10.0,  Z 0..6.0
//   - Staircase Shaft:   X 14.5..27.0, Z 0..7.0
//   - MRL Lift Shaft:    X 27.0..32.5, Z 0..6.5
//   - NE OTS Light Well: X 39.5..45.0, Z 0..6.5

export function buildSecondFloor(THREE, helpers) {
  const {
    FLOOR_Y,
    MATERIALS: M,
    addBox,
    addWallWithOpening,
    addPlant,
    addCeilingLight,
  } = helpers;

  const Y = FLOOR_Y.second; // 21.5
  const H = 10.0; // Clear ceiling height

  const group = new THREE.Group();
  group.name = 'SecondFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  // Shared non-colliding opts & subtle extra accent materials
  const NO_COL = { collide: false, castShadow: true, receiveShadow: true };
  const NO_COL_NS = { collide: false, castShadow: false, receiveShadow: true };
  const SOLID = { collide: true, castShadow: true, receiveShadow: true };

  const tvScreenMat = new THREE.MeshStandardMaterial({
    color: 0x11151b,
    roughness: 0.18,
    metalness: 0.25,
  });
  const artMat1 = new THREE.MeshStandardMaterial({ color: 0xc9b79c, roughness: 0.85 });
  const artMat2 = new THREE.MeshStandardMaterial({ color: 0x7c8a83, roughness: 0.85 });
  const artMat3 = new THREE.MeshStandardMaterial({ color: 0xb88b6d, roughness: 0.85 });
  const bookMats = [
    new THREE.MeshStandardMaterial({ color: 0x8b4c39, roughness: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0x3b596a, roughness: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0xc4a478, roughness: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0x4d5d4e, roughness: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.75 }),
  ];

  // Utility: floor slab section (white ceiling soffit below + finished floor above)
  function addFloorSection(x, z, w, d, topMat) {
    // Structural slab underside (clean white ceiling for 1st floor below)
    addBox(group, colliders, x, Y - 0.5, z, w, 0.43, d, M.wallWhite, {
      collide: false,
      castShadow: false,
      receiveShadow: true,
      tag: 'second-slab-base',
    });
    // Finished flooring surface (top at exact Y)
    addBox(group, colliders, x, Y - 0.07, z, w, 0.07, d, topMat, {
      collide: false,
      castShadow: false,
      receiveShadow: true,
      tag: 'second-floor-finish',
    });
  }

  // Utility: cylinder helper (centered at cx, cy, cz)
  function addCylinder(cx, cy, cz, rTop, rBot, h, mat, rotX = 0, rotZ = 0, segs = 16) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    mesh.position.set(cx, cy, cz);
    if (rotX) mesh.rotation.x = rotX;
    if (rotZ) mesh.rotation.z = rotZ;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  // Utility: recessed ceiling pot light trim (emissive disc)
  function addPotLight(cx, cz, radius = 0.22) {
    addCylinder(cx, Y + H - 0.04, cz, radius + 0.06, radius + 0.06, 0.04, M.brushedSteel, 0, 0, 14);
    addCylinder(cx, Y + H - 0.06, cz, radius, radius, 0.03, M.warmGlow, 0, 0, 14);
  }

  // Utility: slim brass pendant lamp hanging from ceiling
  function addPendantLamp(cx, cz, dropToY) {
    const topY = Y + H;
    const rodH = Math.max(0.5, topY - dropToY - 0.65);
    addCylinder(cx, topY - 0.06, cz, 0.16, 0.16, 0.08, M.brass, 0, 0, 14);
    addCylinder(cx, topY - 0.1 - rodH / 2, cz, 0.025, 0.025, rodH, M.brass, 0, 0, 8);
    // Cylindrical brushed-brass shade + warm glowing glass diffuser
    addCylinder(cx, dropToY + 0.35, cz, 0.11, 0.12, 0.55, M.brass, 0, 0, 16);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), M.goldGlow);
    bulb.position.set(cx, dropToY + 0.05, cz);
    group.add(bulb);
  }

  // Utility: wall-mounted framed artwork (non-colliding)
  function addWallArt(x, y, z, w, h, facing, artMat) {
    const t = 0.07;
    if (facing === 'N' || facing === 'S') {
      const dir = facing === 'S' ? 1 : -1;
      addBox(group, colliders, x, y, z, w, h, t, M.oakWood, NO_COL_NS);
      addBox(group, colliders, x + 0.14, y + 0.14, z + dir * 0.02, w - 0.28, h - 0.28, t, M.wallWhite, NO_COL_NS);
      addBox(group, colliders, x + 0.28, y + 0.28, z + dir * 0.04, w - 0.56, h - 0.56, t, artMat, NO_COL_NS);
    } else {
      const dir = facing === 'E' ? 1 : -1;
      addBox(group, colliders, x, y, z, t, h, w, M.oakWood, NO_COL_NS);
      addBox(group, colliders, x + dir * 0.02, y + 0.14, z + 0.14, t, h - 0.28, w - 0.28, M.wallWhite, NO_COL_NS);
      addBox(group, colliders, x + dir * 0.04, y + 0.28, z + 0.28, t, h - 0.56, w - 0.56, artMat, NO_COL_NS);
    }
  }

  // Utility: upholstered modern chair (non-colliding or colliding)
  function addChair(cx, cz, facing = 'E', mat = M.fabricTaupe, collide = true) {
    const opts = collide ? SOLID : NO_COL;
    const seatW = 1.65;
    const seatD = 1.65;
    const seatY = Y + 1.45;
    const x0 = cx - seatW / 2;
    const z0 = cz - seatD / 2;

    // 4 tapered oak/metal legs
    const legOff = 0.16;
    addBox(group, colliders, x0 + legOff, Y, z0 + legOff, 0.12, 1.45, 0.12, M.darkWood, NO_COL);
    addBox(group, colliders, x0 + seatW - legOff - 0.12, Y, z0 + legOff, 0.12, 1.45, 0.12, M.darkWood, NO_COL);
    addBox(group, colliders, x0 + legOff, Y, z0 + seatD - legOff - 0.12, 0.12, 1.45, 0.12, M.darkWood, NO_COL);
    addBox(group, colliders, x0 + seatW - legOff - 0.12, Y, z0 + seatD - legOff - 0.12, 0.12, 1.45, 0.12, M.darkWood, NO_COL);

    // Seat cushion
    addBox(group, colliders, x0, seatY, z0, seatW, 0.24, seatD, mat, opts);

    // Backrest based on facing direction
    const backH = 1.45;
    const backT = 0.22;
    if (facing === 'E') {
      addBox(group, colliders, x0, seatY + 0.2, z0, backT, backH, seatD, mat, NO_COL);
    } else if (facing === 'W') {
      addBox(group, colliders, x0 + seatW - backT, seatY + 0.2, z0, backT, backH, seatD, mat, NO_COL);
    } else if (facing === 'N') {
      addBox(group, colliders, x0, seatY + 0.2, z0 + seatD - backT, seatW, backH, backT, mat, NO_COL);
    } else {
      addBox(group, colliders, x0, seatY + 0.2, z0, seatW, backH, backT, mat, NO_COL);
    }
  }

  // Utility: brass articulated desk lamp
  function addDeskLamp(cx, deskTopY, cz) {
    addCylinder(cx, deskTopY + 0.04, cz, 0.22, 0.24, 0.08, M.brass, 0, 0, 14);
    addCylinder(cx, deskTopY + 0.65, cz, 0.03, 0.03, 1.2, M.brass, 0, 0, 8);
    addCylinder(cx + 0.15, deskTopY + 1.22, cz, 0.12, 0.22, 0.34, M.brass, 0, -0.45, 14);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M.goldGlow);
    bulb.position.set(cx + 0.2, deskTopY + 1.12, cz);
    group.add(bulb);
  }

  // Utility: sliding balcony door trim + open glass sash + sheer & taupe curtains
  function addBalconySliderAccents(wallZ, xStart, xEnd, openStart, openEnd) {
    const frameH = 8.2;
    // Top charcoal track & bottom threshold strip
    addBox(group, colliders, xStart, Y + frameH - 0.12, wallZ - 0.24, xEnd - xStart, 0.16, 0.48, M.darkMetal, NO_COL);
    addBox(group, colliders, xStart, Y, wallZ - 0.2, xEnd - xStart, 0.06, 0.4, M.darkMetal, NO_COL_NS);
    // Vertical jamb mullions around open gap
    addBox(group, colliders, openStart - 0.1, Y, wallZ - 0.22, 0.12, frameH, 0.44, M.darkMetal, NO_COL);
    addBox(group, colliders, openEnd - 0.02, Y, wallZ - 0.22, 0.12, frameH, 0.44, M.darkMetal, NO_COL);
    // Slid-open glass panel neatly stacked beside the opening (purely visual)
    const stackX = Math.max(xStart + 0.1, openStart - 3.6);
    addBox(group, colliders, stackX, Y + 0.1, wallZ - 0.12, 3.5, frameH - 0.25, 0.06, M.glass, NO_COL_NS);
    // Soft decorative drapes flanking the glazing on interior side
    addBox(group, colliders, xStart + 0.15, Y + 0.05, wallZ - 0.62, 1.1, 9.2, 0.32, M.fabricTaupe, NO_COL);
    addBox(group, colliders, xStart + 1.15, Y + 0.05, wallZ - 0.56, 0.55, 9.2, 0.2, M.fabricCream, NO_COL_NS);
    addBox(group, colliders, xEnd - 1.25, Y + 0.05, wallZ - 0.62, 1.1, 9.2, 0.32, M.fabricTaupe, NO_COL);
    addBox(group, colliders, xEnd - 1.8, Y + 0.05, wallZ - 0.56, 0.55, 9.2, 0.2, M.fabricCream, NO_COL_NS);
    // Concealed curtain pelmet box at ceiling
    addBox(group, colliders, xStart + 0.1, Y + 9.25, wallZ - 0.72, xEnd - xStart - 0.2, 0.75, 0.5, M.wallWhite, NO_COL_NS);
  }

  // Utility: open wood door leaf + oak casing frame (non-blocking)
  function addOpenDoorTrim(x, z, width, height, axis = 'X', swingDir = 1) {
    const t = 0.48;
    if (axis === 'X') {
      // Wall runs along X (East-West); doorway spans [x, x + width] at Z = z
      addBox(group, colliders, x - 0.12, Y, z - t / 2, 0.14, height + 0.12, t, M.oakWood, NO_COL);
      addBox(group, colliders, x + width - 0.02, Y, z - t / 2, 0.14, height + 0.12, t, M.oakWood, NO_COL);
      addBox(group, colliders, x - 0.12, Y + height, z - t / 2, width + 0.24, 0.16, t, M.oakWood, NO_COL);
      // Open oak door leaf swung 90 degrees inward along the East jamb (non-colliding so walkway stays wide)
      const leafW = Math.min(width - 0.15, 2.85);
      const leafZ = swingDir > 0 ? z + 0.15 : z - 0.15 - leafW;
      addBox(group, colliders, x + width - 0.16, Y + 0.04, leafZ, 0.14, height - 0.08, leafW, M.oakWood, NO_COL);
      // Brass door handle
      const handleZ = swingDir > 0 ? leafZ + leafW - 0.4 : leafZ + 0.4;
      addBox(group, colliders, x + width - 0.24, Y + 3.2, handleZ, 0.3, 0.08, 0.32, M.brass, NO_COL_NS);
    } else {
      // Wall runs along Z (North-South); doorway spans [z, z + width] at X = x
      addBox(group, colliders, x - t / 2, Y, z - 0.12, t, height + 0.12, 0.14, M.oakWood, NO_COL);
      addBox(group, colliders, x - t / 2, Y, z + width - 0.02, t, height + 0.12, 0.14, M.oakWood, NO_COL);
      addBox(group, colliders, x - t / 2, Y + height, z - 0.12, t, 0.16, width + 0.24, M.oakWood, NO_COL);
    }
  }

  // =========================================================================
  // 1. FLOOR SLABS (0.5 ft thick below Y = 21.5) — ALL 4 VOIDS LEFT CLEAR!
  // =========================================================================
  // NW Master Bath 2 (X: 0..7.0, Z: 0..6.5) -> marble bathroom tile
  addFloorSection(0.0, 0.0, 7.0, 6.5, M.bathroomTile);
  // Solid connector strip South of NW OTS (X: 7.0..10.0, Z: 6.0..6.5)
  addFloorSection(7.0, 6.0, 3.0, 0.5, M.oakWood);
  // NW Bath 3 (X: 10.0..14.5, Z: 0..7.0) -> marble bathroom tile
  addFloorSection(10.0, 0.0, 4.5, 7.0, M.bathroomTile);
  // Lift arrival connector strip South of Lift (X: 27.0..28.5, Z: 6.5..7.0)
  addFloorSection(27.0, 6.5, 1.5, 0.5, M.oakWood);
  // NE Study / Meditation Alcove (X: 32.5..39.5, Z: 0..6.5) -> warm oak
  addFloorSection(32.5, 0.0, 7.0, 6.5, M.oakWood);
  // Walk-in Dressing 2 (X: 0..10.0, Z: 6.5..10.5) -> warm oak
  addFloorSection(0.0, 6.5, 10.0, 4.0, M.oakWood);
  // Private Suite Passage + West Vestibule (X: 10.0..28.5, Z: 7.0..10.5) -> warm oak
  addFloorSection(10.0, 7.0, 18.5, 3.5, M.oakWood);
  // SW Master Bedroom 2 (X: 0..14.5, Z: 10.5..22.5) -> warm oak
  addFloorSection(0.0, 10.5, 14.5, 12.0, M.oakWood);
  // South-Center Bedroom 3 (X: 14.5..28.5, Z: 10.5..22.5) -> warm oak
  addFloorSection(14.5, 10.5, 14.0, 12.0, M.oakWood);
  // East Family Lounge / Home Office (X: 28.5..45.0, Z: 6.5..22.5) -> warm oak
  addFloorSection(28.5, 6.5, 16.5, 16.0, M.oakWood);

  // South Balconies (Z: 22.5..25.85) — warm travertine outdoor deck finish slightly proud of structural slab to prevent z-fighting
  addBox(group, colliders, 0.1, Y - 0.46, 22.5, 44.8, 0.48, 3.35, M.travertine, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
    tag: 'second-balcony-finish',
  });

  // =========================================================================
  // 2. INTERIOR PARTITIONS & GLAZING WALLS (ALL DOORWAYS WALKABLE!)
  // =========================================================================

  // --- NW Master Bath 2 South Wall (Z=6.5, X: 0.4..7.0) with doorway at X=3.5..6.5 ---
  addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 6.5, x2: 7.0, z2: 6.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [{ offset: 3.1, width: 3.0, bottom: 0, height: 7.4, kind: 'door' }],
  });
  addOpenDoorTrim(3.5, 6.5, 3.0, 7.4, 'X', -1);

  // --- NW OTS Shaft Enclosure (X: 7.0..10.0, Z: 0..6.0) ---
  // West OTS wall (Master Bath 2 -> NW OTS) with frosted exhaust window
  addWallWithOpening(group, colliders, {
    x1: 7.0, z1: 0.4, x2: 7.0, z2: 6.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWhite,
    openings: [{ offset: 1.8, width: 2.5, bottom: 4.5, height: 2.6, kind: 'window' }],
  });
  // Frosted pane overlay for Master Bath 2 exhaust window
  addBox(group, colliders, 6.96, Y + 4.55, 2.25, 0.08, 2.5, 2.4, M.tintedGlass, NO_COL_NS);

  // South OTS wall closing shaft from Walk-in Dressing 2
  addWallWithOpening(group, colliders, {
    x1: 7.0, z1: 6.0, x2: 10.0, z2: 6.0,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [],
  });

  // East OTS wall (NW OTS -> Bath 3) with frosted exhaust window
  addWallWithOpening(group, colliders, {
    x1: 10.0, z1: 0.4, x2: 10.0, z2: 7.0,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWhite,
    openings: [{ offset: 1.8, width: 2.5, bottom: 4.5, height: 2.6, kind: 'window' }],
  });
  addBox(group, colliders, 9.96, Y + 4.55, 2.25, 0.08, 2.5, 2.4, M.tintedGlass, NO_COL_NS);

  // --- Walk-in Dressing 2 East Privacy Wall (X=10.0, Z: 6.5..10.5) ---
  addWallWithOpening(group, colliders, {
    x1: 10.0, z1: 6.5, x2: 10.0, z2: 10.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [],
  });

  // --- Walk-in Dressing 2 <-> Master Bedroom 2 Portal Wall (Z=10.5, X: 0.4..10.0) ---
  // Wide open 4'-2" walkthrough portal at X: 4.0..8.2
  addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 10.5, x2: 10.0, z2: 10.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [{ offset: 3.6, width: 4.2, bottom: 0, height: 8.2, kind: 'door' }],
  });
  // Sleek oak portal casing & overhead AC linear diffuser grille (like 03_second_floor.jpg)
  addBox(group, colliders, 3.92, Y, 10.26, 0.12, 8.25, 0.48, M.oakWood, NO_COL);
  addBox(group, colliders, 8.16, Y, 10.26, 0.12, 8.25, 0.48, M.oakWood, NO_COL);
  addBox(group, colliders, 3.92, Y + 8.2, 10.26, 4.36, 0.14, 0.48, M.oakWood, NO_COL);
  addBox(group, colliders, 4.2, Y + 8.95, 10.68, 3.8, 0.32, 0.08, M.darkMetal, NO_COL_NS);

  // --- Master Bedroom 2 North Entry Wall (Z=10.5, X: 10.0..14.5) ---
  // Walkable doorway at X=10.8..14.0 (matches brief X=11.0..14.0)
  addWallWithOpening(group, colliders, {
    x1: 10.0, z1: 10.5, x2: 14.5, z2: 10.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [{ offset: 0.8, width: 3.2, bottom: 0, height: 7.6, kind: 'door' }],
  });
  addOpenDoorTrim(10.8, 10.5, 3.2, 7.6, 'X', 1);

  // --- Bath 3 South Wall (Z=7.0, X: 10.0..14.5) ---
  // Walkable doorway at X=10.9..13.8 (matches brief X=11.0..13.8)
  addWallWithOpening(group, colliders, {
    x1: 10.0, z1: 7.0, x2: 14.5, z2: 7.0,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [{ offset: 0.9, width: 2.9, bottom: 0, height: 7.4, kind: 'door' }],
  });
  addOpenDoorTrim(10.9, 7.0, 2.9, 7.4, 'X', -1);

  // --- Bath 3 East Wall (X=14.5, Z: 0.4..7.0) separating Bath 3 from Staircase ---
  addWallWithOpening(group, colliders, {
    x1: 14.5, z1: 0.4, x2: 14.5, z2: 7.0,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [],
  });

  // --- Master Bed 2 / Bedroom 3 Shared Wall (X=14.5, Z: 10.5..22.5) ---
  addWallWithOpening(group, colliders, {
    x1: 14.5, z1: 10.5, x2: 14.5, z2: 22.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [],
  });

  // --- Bedroom 3 North Wall (Z=10.5, X: 14.5..28.5) ---
  // Walkable doorway at X=16.0..19.2 (matches brief X=16.0..19.0)
  addWallWithOpening(group, colliders, {
    x1: 14.5, z1: 10.5, x2: 28.5, z2: 10.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [{ offset: 1.5, width: 3.2, bottom: 0, height: 7.6, kind: 'door' }],
  });
  addOpenDoorTrim(16.0, 10.5, 3.2, 7.6, 'X', 1);

  // --- Bedroom 3 / East Family Lounge Shared Wall (X=28.5, Z: 10.5..22.5) ---
  addWallWithOpening(group, colliders, {
    x1: 28.5, z1: 10.5, x2: 28.5, z2: 22.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [],
  });

  // --- Open Architectural Oak Portal between Private Passage & East Family Lounge (X=28.5, Z: 7.0..10.5) ---
  // Full 3'-6" width unobstructed; folded-back wood casing & header (inspired by 03_second_floor.jpg)
  addBox(group, colliders, 28.25, Y + 8.0, 7.0, 0.5, 2.0, 3.5, M.wallWarm, NO_COL_NS);
  addOpenDoorTrim(28.5, 7.15, 3.2, 8.0, 'Z', 1);

  // --- Stairwell Safety Glass Railing along Private Suite Passage (Z=7.0, X: 14.7..22.5) ---
  // Leaves X: 22.5..27.0 WIDE OPEN (4.5 ft) for Clockwise Staircase arrival!
  addBox(group, colliders, 14.7, Y, 6.92, 7.8, 0.35, 0.25, M.travertine, SOLID);
  addBox(group, colliders, 14.7, Y + 0.35, 7.0, 7.8, 2.95, 0.08, M.glass, SOLID);
  addBox(group, colliders, 14.7, Y + 3.3, 6.92, 7.8, 0.16, 0.24, M.oakWood, SOLID);
  for (let px = 14.8; px <= 22.45; px += 2.55) {
    addBox(group, colliders, px, Y + 0.3, 6.95, 0.12, 3.05, 0.18, M.darkMetal, NO_COL);
  }

  // --- South Balcony Sliding Glass Walls (Z = 22.5) ---
  // Master Bedroom 2 South Wall (X: 0.4..14.5) — 5.2 ft open walkable gap at X: 5.9..11.1
  addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 22.5, x2: 14.5, z2: 22.5,
    yBase: Y, height: H, thickness: 0.45, material: M.wallWarm,
    openings: [
      { offset: 1.5, width: 4.0, bottom: 0.1, height: 8.1, kind: 'glass' },
      { offset: 5.5, width: 5.2, bottom: 0, height: 8.2, kind: 'door' },
    ],
  });
  addBalconySliderAccents(22.5, 1.9, 11.1, 5.9, 11.1);

  // Bedroom 3 South Wall (X: 14.5..28.5) — 5.0 ft open walkable gap at X: 20.1..25.1
  addWallWithOpening(group, colliders, {
    x1: 14.5, z1: 22.5, x2: 28.5, z2: 22.5,
    yBase: Y, height: H, thickness: 0.45, material: M.wallWarm,
    openings: [
      { offset: 1.8, width: 3.8, bottom: 0.1, height: 8.1, kind: 'glass' },
      { offset: 5.6, width: 5.0, bottom: 0, height: 8.2, kind: 'door' },
    ],
  });
  addBalconySliderAccents(22.5, 16.3, 25.1, 20.1, 25.1);

  // East Family Lounge South Wall (X: 28.5..44.6) — 6.0 ft open walkable gap at X: 34.2..40.2
  addWallWithOpening(group, colliders, {
    x1: 28.5, z1: 22.5, x2: 44.6, z2: 22.5,
    yBase: Y, height: H, thickness: 0.45, material: M.wallWarm,
    openings: [
      { offset: 1.5, width: 4.2, bottom: 0.1, height: 8.1, kind: 'glass' },
      { offset: 5.7, width: 6.0, bottom: 0, height: 8.2, kind: 'door' },
      { offset: 11.7, width: 3.0, bottom: 0.1, height: 8.1, kind: 'glass' },
    ],
  });
  addBalconySliderAccents(22.5, 30.0, 43.2, 34.2, 40.2);

  // --- NE OTS Daylight Well Glazing & Safety Balustrade (Void: X 39.5..45.0, Z 0..6.5) ---
  // West side (X=39.5, Z: 0.4..6.5): full-height bright daylight window wall into NE Study
  addWallWithOpening(group, colliders, {
    x1: 39.5, z1: 0.4, x2: 39.5, z2: 6.5,
    yBase: Y, height: H, thickness: 0.35, material: M.wallWhite,
    openings: [{ offset: 0.5, width: 5.1, bottom: 0.4, height: 8.6, kind: 'glass' }],
  });
  // Mullion frames on NE OTS West daylight glazing
  addBox(group, colliders, 39.42, Y + 0.4, 3.4, 0.16, 8.6, 0.14, M.darkMetal, NO_COL);
  addBox(group, colliders, 39.42, Y + 0.35, 0.9, 0.22, 0.12, 5.1, M.darkMetal, NO_COL);

  // South side of NE OTS (Z=6.5, X: 39.5..44.6): bright frameless glass safety railing with oak cap & breeze opening
  addBox(group, colliders, 39.5, Y, 6.38, 5.1, 0.45, 0.35, M.travertine, SOLID);
  addBox(group, colliders, 39.5, Y + 0.45, 6.5, 5.1, 3.25, 0.08, M.glass, SOLID);
  addBox(group, colliders, 39.5, Y + 3.7, 6.42, 5.1, 0.15, 0.24, M.oakWood, SOLID);
  // Subtle vertical dark metal architectural mullions rising to ceiling for a bright atrium feel
  for (let mx = 39.55; mx <= 44.5; mx += 1.65) {
    addBox(group, colliders, mx, Y + 0.4, 6.46, 0.12, H - 0.4, 0.16, M.darkMetal, NO_COL);
  }
  // Overhead warm daylight rim light glow along NE OTS perimeter
  addBox(group, colliders, 39.5, Y + H - 0.22, 6.35, 5.1, 0.18, 0.25, M.warmGlow, NO_COL_NS);

  // --- Balcony Privacy Partition Screens (between the 3 South balconies) ---
  // Master Balcony 2 / Bedroom 3 Balcony divider at X=14.5
  addBox(group, colliders, 14.38, Y, 22.7, 0.24, 6.2, 2.8, M.travertine, SOLID);
  addBox(group, colliders, 14.45, Y + 6.2, 22.7, 0.1, 1.4, 2.8, M.tintedGlass, NO_COL_NS);
  // Bedroom 3 Balcony / East Lounge Balcony divider at X=28.5
  addBox(group, colliders, 28.38, Y, 22.7, 0.24, 6.2, 2.8, M.travertine, SOLID);
  addBox(group, colliders, 28.45, Y + 6.2, 22.7, 0.1, 1.4, 2.8, M.tintedGlass, NO_COL_NS);

  // =========================================================================
  // 3. SW MASTER BEDROOM 2 FURNISHING (X: 0..14.5, Z: 10.5..22.5)
  // =========================================================================
  {
    // Tall fluted walnut wood headboard feature wall (West wall X=0.4..0.68, Z=12.0..20.6)
    addBox(group, colliders, 0.4, Y + 3.6, 12.0, 0.16, 6.2, 8.6, M.flutedWood, NO_COL);
    for (let sz = 12.15; sz <= 20.45; sz += 0.28) {
      addBox(group, colliders, 0.56, Y + 3.62, sz, 0.1, 6.15, 0.12, M.darkWood, NO_COL_NS);
    }
    // Hidden warm LED backlit strip along top of upholstered headboard (iconic look from 03_second_floor.jpg)
    addBox(group, colliders, 0.62, Y + 3.62, 12.1, 0.12, 0.12, 8.4, M.warmGlow, NO_COL_NS);

    // Wide upholstered taupe king headboard extending behind nightstands
    addBox(group, colliders, 0.68, Y + 0.15, 11.4, 0.42, 3.5, 9.8, M.fabricTaupe, SOLID);
    // Decorative vertical stitch panels on headboard
    addBox(group, colliders, 1.09, Y + 0.2, 13.15, 0.04, 3.4, 0.06, M.darkWood, NO_COL_NS);
    addBox(group, colliders, 1.09, Y + 0.2, 19.45, 0.04, 3.4, 0.06, M.darkWood, NO_COL_NS);

    // Plush cream area rug beneath bed
    addBox(group, colliders, 1.8, Y + 0.005, 11.8, 7.6, 0.04, 9.0, M.fabricCream, NO_COL_NS);

    // King bed base (X: 1.1..7.8, Z: 13.3..19.3) + tapered legs
    addBox(group, colliders, 1.3, Y, 13.5, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 7.45, Y, 13.5, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 1.3, Y, 18.88, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 7.45, Y, 18.88, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 1.1, Y + 0.35, 13.3, 6.7, 1.0, 6.0, M.fabricTaupe, SOLID);

    // Crisp cream mattress & layered duvet
    addBox(group, colliders, 1.2, Y + 1.35, 13.45, 6.45, 0.72, 5.7, M.fabricCream, NO_COL);
    // Folded woven taupe throw blanket across the foot of the bed
    addBox(group, colliders, 5.6, Y + 1.38, 13.36, 2.15, 0.74, 5.88, M.fabricTaupe, NO_COL);
    // Layered pillows (2 large cream back pillows + 2 taupe front cushions + 1 lumbar)
    addBox(group, colliders, 1.25, Y + 2.05, 13.7, 0.65, 1.15, 2.45, M.fabricCream, NO_COL);
    addBox(group, colliders, 1.25, Y + 2.05, 16.45, 0.65, 1.15, 2.45, M.fabricCream, NO_COL);
    addBox(group, colliders, 1.85, Y + 2.05, 14.05, 0.45, 0.9, 1.85, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 1.85, Y + 2.05, 16.7, 0.45, 0.9, 1.85, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 2.3, Y + 2.05, 15.35, 0.38, 0.65, 1.9, M.fabricCream, NO_COL);

    // Twin Floating Oak Nightstands (North & South of bed)
    addBox(group, colliders, 1.1, Y + 1.05, 11.45, 1.5, 0.72, 1.55, M.oakWood, SOLID);
    addBox(group, colliders, 1.1, Y + 1.05, 19.6, 1.5, 0.72, 1.55, M.oakWood, SOLID);
    // Nightstand decor (books & ceramic vessel)
    addBox(group, colliders, 1.45, Y + 1.77, 11.8, 0.75, 0.14, 0.55, bookMats[2], NO_COL_NS);
    addCylinder(1.85, Y + 1.95, 20.3, 0.16, 0.18, 0.36, M.ceramicWhite, 0, 0, 12);

    // Twin Brass Pendant Lamps hanging above nightstands
    addPendantLamp(1.85, 12.2, Y + 4.1);
    addPendantLamp(1.85, 20.35, Y + 4.1);

    // Low Oak TV / Media Storage Console against East wall (X: 12.55..14.1, Z: 13.6..19.2)
    addBox(group, colliders, 12.7, Y, 13.8, 1.25, 0.25, 5.2, M.darkWood, NO_COL);
    addBox(group, colliders, 12.55, Y + 0.25, 13.6, 1.55, 1.55, 5.6, M.oakWood, SOLID);
    // Recessed media shelf niche & decor books/vase
    addBox(group, colliders, 12.53, Y + 0.95, 15.2, 0.45, 0.65, 2.3, M.darkWood, NO_COL_NS);
    addBox(group, colliders, 12.9, Y + 1.8, 14.3, 0.8, 0.14, 1.0, bookMats[4], NO_COL_NS);
    addCylinder(13.3, Y + 2.15, 18.4, 0.16, 0.24, 0.7, M.ceramicWhite, 0, 0, 14);
    addCylinder(13.3, Y + 2.75, 18.4, 0.32, 0.1, 0.6, M.foliage, 0, 0, 10);

    // Wall-mounted 65" flatscreen TV on East wall
    addBox(group, colliders, 14.12, Y + 3.45, 14.2, 0.16, 2.65, 4.4, M.darkMetal, NO_COL);
    addBox(group, colliders, 14.08, Y + 3.55, 14.3, 0.06, 2.45, 4.2, tvScreenMat, NO_COL_NS);

    // Study Desk & Upholstered Chair (SE corner near balcony daylight, clear of X=5.9..11.1 door)
    addBox(group, colliders, 12.0, Y + 2.35, 19.75, 2.1, 0.16, 2.35, M.oakWood, SOLID);
    addBox(group, colliders, 12.1, Y, 19.85, 0.12, 2.35, 0.12, M.brass, NO_COL);
    addBox(group, colliders, 13.9, Y, 19.85, 0.12, 2.35, 0.12, M.brass, NO_COL);
    addBox(group, colliders, 12.1, Y, 21.9, 0.12, 2.35, 0.12, M.brass, NO_COL);
    addBox(group, colliders, 13.9, Y, 21.9, 0.12, 2.35, 0.12, M.brass, NO_COL);
    // Brass desk lamp & open book on study desk
    addDeskLamp(13.35, Y + 2.51, 21.45);
    addBox(group, colliders, 12.5, Y + 2.51, 20.4, 0.85, 0.07, 1.1, M.fabricCream, NO_COL_NS);
    addChair(11.15, 20.9, 'E', M.fabricTaupe, false);

    // Indoor corner plant (NW corner of Master Bed 2, clear of Dressing portal)
    addPlant(group, 1.75, Y, 11.1, 0.9);

    // Coffered Tray Ceiling border & warm recessed ceiling lighting
    addBox(group, colliders, 0.4, Y + H - 0.45, 10.7, 13.9, 0.45, 1.1, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 0.4, Y + H - 0.45, 21.2, 13.9, 0.45, 1.1, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 0.4, Y + H - 0.45, 11.8, 1.1, 0.45, 9.4, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 13.2, Y + H - 0.45, 11.8, 1.1, 0.45, 9.4, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 1.5, Y + H - 0.35, 11.8, 11.7, 0.08, 0.08, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 1.5, Y + H - 0.35, 21.12, 11.7, 0.08, 0.08, M.warmGlow, NO_COL_NS);

    addPotLight(4.5, 13.5);
    addPotLight(10.5, 13.5);
    addPotLight(4.5, 19.2);
    addPotLight(10.5, 19.2);
    addCeilingLight(group, lights, 7.2, Y + H - 0.02, 16.5, 1.0, 0xfff0d9, 22);
  }

  // =========================================================================
  // 4. WALK-IN DRESSING 2 (X: 0..10.0, Z: 6.5..10.5)
  // =========================================================================
  {
    // West Illuminated Tinted-Glass Wardrobe Bank (X: 0.4..2.3, Z: 6.75..10.25)
    addBox(group, colliders, 0.4, Y, 6.75, 1.75, 8.8, 3.5, M.darkWood, SOLID);
    // Warm backlit interior glow strip & shelves visible behind tinted glass
    addBox(group, colliders, 2.02, Y + 0.6, 6.95, 0.08, 7.6, 3.1, M.warmGlow, NO_COL_NS);
    for (let sy = 1.6; sy <= 7.2; sy += 1.4) {
      addBox(group, colliders, 1.45, Y + sy, 6.9, 0.68, 0.1, 3.2, M.oakWood, NO_COL_NS);
    }
    // Brass hanging rail inside wardrobe
    addCylinder(1.85, Y + 5.9, 8.5, 0.04, 0.04, 3.1, M.brass, Math.PI / 2, 0, 10);
    // Sleek dark-metal framed tinted glass doors
    addBox(group, colliders, 2.18, Y + 0.1, 6.8, 0.08, 8.6, 1.68, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 2.18, Y + 0.1, 8.52, 0.08, 8.6, 1.68, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 2.16, Y, 6.75, 0.12, 8.8, 0.1, M.darkMetal, NO_COL);
    addBox(group, colliders, 2.16, Y, 8.46, 0.12, 8.8, 0.1, M.darkMetal, NO_COL);
    addBox(group, colliders, 2.16, Y, 10.18, 0.12, 8.8, 0.1, M.darkMetal, NO_COL);
    // Slim vertical brass handles
    addBox(group, colliders, 2.26, Y + 3.0, 8.32, 0.06, 1.6, 0.06, M.brass, NO_COL_NS);
    addBox(group, colliders, 2.26, Y + 3.0, 8.62, 0.06, 1.6, 0.06, M.brass, NO_COL_NS);

    // East Illuminated Wardrobe Cabinet (X: 8.2..9.78, Z: 6.75..10.25)
    addBox(group, colliders, 8.35, Y, 6.75, 1.43, 8.8, 3.5, M.darkWood, SOLID);
    addBox(group, colliders, 8.32, Y + 0.6, 6.95, 0.08, 7.6, 3.1, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 8.22, Y + 0.1, 6.8, 0.08, 8.6, 1.68, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 8.22, Y + 0.1, 8.52, 0.08, 8.6, 1.68, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 8.2, Y, 6.75, 0.12, 8.8, 0.1, M.darkMetal, NO_COL);
    addBox(group, colliders, 8.2, Y, 8.46, 0.12, 8.8, 0.1, M.darkMetal, NO_COL);
    addBox(group, colliders, 8.2, Y, 10.18, 0.12, 8.8, 0.1, M.darkMetal, NO_COL);

    // Full-length Backlit Dressing Mirror on South OTS Wall (Z=6.24, X: 7.15..8.15)
    addBox(group, colliders, 7.12, Y + 0.55, 6.22, 1.06, 6.9, 0.06, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 7.18, Y + 0.65, 6.27, 0.94, 6.7, 0.06, M.mirror, NO_COL_NS);

    // Compact plush dressing pouf tucked near West side (leaves X: 3.6..8.1 wide clear!)
    addCylinder(2.95, Y + 0.72, 8.5, 0.62, 0.65, 1.44, M.fabricTaupe, 0, 0, 16);
    addCylinder(2.95, Y + 0.08, 8.5, 0.6, 0.6, 0.16, M.brass, 0, 0, 16);

    addCeilingLight(group, lights, 5.2, Y + H - 0.02, 8.5, 0.65, 0xfff0d9, 13);
  }

  // =========================================================================
  // 5. NW MASTER BATH 2 (X: 0..7.0, Z: 0..6.5)
  // =========================================================================
  {
    // Luxury veined marble wall cladding on perimeter walls (inset slightly to avoid z-fighting)
    addBox(group, colliders, 0.38, Y, 0.38, 0.08, H, 5.95, M.bathroomTile, NO_COL_NS);
    addBox(group, colliders, 0.44, Y, 0.38, 6.35, H, 0.08, M.bathroomTile, NO_COL_NS);
    addBox(group, colliders, 6.72, Y, 0.44, 0.08, H, 5.88, M.bathroomTile, NO_COL_NS);

    // Floating Double Vanity (North wall, X: 0.6..4.8, Z: 0.48..2.15)
    addBox(group, colliders, 0.6, Y + 1.15, 0.48, 4.2, 1.55, 1.65, M.oakWood, SOLID);
    addBox(group, colliders, 0.56, Y + 2.7, 0.46, 4.28, 0.16, 1.72, M.quartz, SOLID);
    // Twin Ceramic Vessel Basins & Brushed-Brass Faucets
    addCylinder(1.65, Y + 3.05, 1.38, 0.56, 0.42, 0.4, M.ceramicWhite, 0, 0, 18);
    addCylinder(3.75, Y + 3.05, 1.38, 0.56, 0.42, 0.4, M.ceramicWhite, 0, 0, 18);
    for (const fx of [1.65, 3.75]) {
      addCylinder(fx, Y + 3.2, 0.78, 0.05, 0.06, 0.7, M.brass, 0, 0, 10);
      addBox(group, colliders, fx - 0.04, Y + 3.48, 0.78, 0.08, 0.07, 0.45, M.brass, NO_COL_NS);
    }
    // Wide Backlit Mirror above double vanity
    addBox(group, colliders, 0.8, Y + 3.65, 0.47, 3.8, 3.1, 0.06, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 0.9, Y + 3.75, 0.52, 3.6, 2.9, 0.06, M.mirror, NO_COL_NS);

    // Glass Walk-in Rain Shower Enclosure (SW corner of Bath 2, X: 0.46..3.15, Z: 3.1..6.28)
    addBox(group, colliders, 0.48, Y, 3.1, 2.65, 0.09, 3.15, M.graniteFloor, NO_COL_NS);
    addBox(group, colliders, 0.75, Y + 0.095, 3.6, 0.14, 0.02, 2.1, M.brushedSteel, NO_COL_NS); // linear drain
    // Frameless glass shower screen (Z: 4.1..6.28, leaving Z: 3.1..4.1 open walk-in entry)
    addBox(group, colliders, 3.12, Y + 0.05, 4.1, 0.08, 7.2, 2.18, M.glass, SOLID);
    addBox(group, colliders, 3.1, Y + 7.2, 3.1, 0.12, 0.1, 3.18, M.brass, NO_COL);
    // Brass Overhead Rain Shower Head & Mixer on West wall
    addBox(group, colliders, 0.46, Y + 7.2, 4.65, 1.15, 0.07, 0.07, M.brass, NO_COL_NS);
    addCylinder(1.55, Y + 7.12, 4.68, 0.42, 0.44, 0.08, M.brass, 0, 0, 16);
    addCylinder(0.54, Y + 3.8, 4.68, 0.16, 0.16, 0.1, M.brass, 0, Math.PI / 2, 12);
    // Illuminated recessed marble shampoo niche
    addBox(group, colliders, 0.44, Y + 4.2, 5.3, 0.14, 1.0, 0.85, M.warmGlow, NO_COL_NS);

    // Wall-Hung Ceramic WC (East wall, X: 5.2..6.68, Z: 1.85..3.25)
    addBox(group, colliders, 6.2, Y, 1.7, 0.52, 3.6, 1.7, M.bathroomTile, SOLID); // concealed cistern ledge
    addBox(group, colliders, 6.16, Y + 2.85, 2.35, 0.05, 0.35, 0.5, M.brushedSteel, NO_COL_NS); // flush plate
    addBox(group, colliders, 5.15, Y + 0.55, 2.05, 1.1, 0.95, 1.0, M.ceramicWhite, SOLID);
    addCylinder(5.45, Y + 1.52, 2.55, 0.52, 0.46, 0.14, M.ceramicWhite, 0, 0, 16);

    addPotLight(2.0, 4.6);
    addPotLight(4.8, 3.4);
    addCeilingLight(group, lights, 3.6, Y + H - 0.02, 3.2, 0.75, 0xfff7eb, 14);
  }

  // =========================================================================
  // 6. NW BATH 3 (X: 10.0..14.5, Z: 0..7.0)
  // =========================================================================
  {
    // Marble wall veneer on North & East walls
    addBox(group, colliders, 10.22, Y, 0.38, 4.05, H, 0.08, M.bathroomTile, NO_COL_NS);
    addBox(group, colliders, 14.22, Y, 0.44, 0.08, H, 6.35, M.bathroomTile, NO_COL_NS);

    // Walk-in Glass Shower Zone at North end (X: 10.25..14.2, Z: 0.48..2.9)
    addBox(group, colliders, 10.25, Y, 0.48, 3.95, 0.08, 2.4, M.graniteFloor, NO_COL_NS);
    // Glass partition screen along Z=2.9 (X: 10.25..12.45; open entry at X: 12.45..14.2)
    addBox(group, colliders, 10.25, Y + 0.05, 2.9, 2.2, 7.1, 0.08, M.glass, SOLID);
    addBox(group, colliders, 10.25, Y + 7.12, 2.88, 3.95, 0.1, 0.12, M.brushedSteel, NO_COL);
    // Rain shower head on North wall
    addBox(group, colliders, 11.4, Y + 7.2, 0.48, 0.07, 0.07, 1.05, M.brass, NO_COL_NS);
    addCylinder(11.43, Y + 7.12, 1.48, 0.38, 0.4, 0.08, M.brass, 0, 0, 14);

    // Marble Sink Vanity & Backlit Mirror (East wall, X: 12.9..14.2, Z: 3.6..5.7)
    addBox(group, colliders, 12.95, Y + 1.15, 3.6, 1.25, 1.55, 2.1, M.oakWood, SOLID);
    addBox(group, colliders, 12.9, Y + 2.7, 3.56, 1.32, 0.15, 2.18, M.quartz, SOLID);
    addCylinder(13.5, Y + 3.04, 4.65, 0.46, 0.36, 0.36, M.ceramicWhite, 0, 0, 16);
    addCylinder(13.98, Y + 3.2, 4.65, 0.045, 0.05, 0.65, M.brass, 0, 0, 10);
    addBox(group, colliders, 14.16, Y + 3.65, 3.75, 0.06, 2.85, 1.8, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 14.12, Y + 3.75, 3.85, 0.06, 2.65, 1.6, M.mirror, NO_COL_NS);

    // Wall-Hung Ceramic WC (West wall, X: 10.22..11.55, Z: 4.0..5.2)
    addBox(group, colliders, 10.22, Y, 3.85, 0.48, 3.4, 1.55, M.bathroomTile, SOLID);
    addBox(group, colliders, 10.65, Y + 0.55, 4.12, 0.95, 0.92, 0.96, M.ceramicWhite, SOLID);
    addCylinder(11.3, Y + 1.5, 4.6, 0.46, 0.42, 0.14, M.ceramicWhite, 0, 0, 14);

    addPotLight(12.2, 1.8);
    addCeilingLight(group, lights, 12.2, Y + H - 0.02, 5.0, 0.65, 0xfff7eb, 12);
  }

  // =========================================================================
  // 7. PRIVATE SUITE PASSAGE (X: 10.0..28.5, Z: 7.0..10.5)
  // =========================================================================
  {
    // Bright unobstructed 3'-6" corridor connecting Lounge/Lift/Stairs to Master Bed 2, Bed 3 & Bath 3
    addPotLight(12.2, 8.75);
    addPotLight(17.5, 8.75);
    addPotLight(22.5, 8.75);
    addPotLight(26.8, 8.75);
    addCeilingLight(group, lights, 19.5, Y + H - 0.02, 8.75, 0.7, 0xfff2df, 18);

    // Framed minimalist gallery art along the South Passage wall (non-colliding)
    addWallArt(20.6, Y + 4.0, 10.23, 2.4, 3.0, 'N', artMat1);
    addWallArt(24.0, Y + 4.0, 10.23, 2.4, 3.0, 'N', artMat2);
  }

  // =========================================================================
  // 8. SOUTH-CENTER BEDROOM 3 (X: 14.5..28.5, Z: 10.5..22.5)
  // =========================================================================
  {
    // Feature wood accent panel behind Queen Bed on East wall (X=28.15, Z=13.2..19.8)
    addBox(group, colliders, 28.18, Y + 3.4, 13.2, 0.12, 6.2, 6.6, M.flutedWood, NO_COL_NS);
    addBox(group, colliders, 28.08, Y + 3.45, 13.3, 0.1, 0.1, 6.4, M.warmGlow, NO_COL_NS);

    // Plush rug beneath Queen Bed
    addBox(group, colliders, 20.2, Y + 0.005, 12.6, 7.6, 0.04, 7.8, M.fabricCream, NO_COL_NS);

    // Upholstered Queen Bed (head against East wall, facing West — Vastu compliant!)
    addBox(group, colliders, 27.72, Y + 0.2, 13.4, 0.44, 3.3, 6.2, M.fabricTaupe, SOLID);
    addBox(group, colliders, 21.5, Y + 0.35, 14.0, 6.25, 0.95, 5.0, M.oakWood, SOLID);
    // Bed legs
    addBox(group, colliders, 21.65, Y, 14.15, 0.2, 0.35, 0.2, M.darkWood, NO_COL);
    addBox(group, colliders, 21.65, Y, 18.65, 0.2, 0.35, 0.2, M.darkWood, NO_COL);
    // Mattress, duvet, grey throw & pillows
    addBox(group, colliders, 21.65, Y + 1.3, 14.12, 6.0, 0.7, 4.76, M.fabricCream, NO_COL);
    addBox(group, colliders, 21.58, Y + 1.34, 14.04, 1.9, 0.72, 4.92, M.fabricGrey, NO_COL);
    addBox(group, colliders, 27.05, Y + 2.0, 14.35, 0.58, 1.05, 2.05, M.fabricCream, NO_COL);
    addBox(group, colliders, 27.05, Y + 2.0, 16.6, 0.58, 1.05, 2.05, M.fabricCream, NO_COL);
    addBox(group, colliders, 26.55, Y + 2.0, 15.25, 0.42, 0.78, 2.5, M.fabricGrey, NO_COL);

    // Twin Bedside Tables & Warm Table Lamps
    addBox(group, colliders, 26.45, Y + 0.8, 12.1, 1.6, 0.9, 1.45, M.oakWood, SOLID);
    addBox(group, colliders, 26.45, Y + 0.8, 19.45, 1.6, 0.9, 1.45, M.oakWood, SOLID);
    for (const lz of [12.8, 20.15]) {
      addCylinder(27.25, Y + 2.05, lz, 0.14, 0.2, 0.7, M.ceramicWhite, 0, 0, 14);
      addCylinder(27.25, Y + 2.6, lz, 0.28, 0.36, 0.55, M.goldGlow, 0, 0, 14);
    }

    // Built-in Oak Wardrobe with integrated TV niche on West wall (X: 14.72..16.55, Z: 12.8..19.6)
    // Left tall wardrobe tower (Z: 12.8..14.7)
    addBox(group, colliders, 14.72, Y, 12.8, 1.8, 9.2, 1.9, M.oakWood, SOLID);
    addBox(group, colliders, 16.54, Y + 3.2, 14.45, 0.06, 1.5, 0.06, M.brass, NO_COL_NS);
    // Right tall wardrobe tower (Z: 17.7..19.6)
    addBox(group, colliders, 14.72, Y, 17.7, 1.8, 9.2, 1.9, M.oakWood, SOLID);
    addBox(group, colliders, 16.54, Y + 3.2, 17.9, 0.06, 1.5, 0.06, M.brass, NO_COL_NS);
    // Center recessed TV console + upper linen cabinet (Z: 14.7..17.7)
    addBox(group, colliders, 14.72, Y, 14.7, 1.65, 2.0, 3.0, M.oakWood, SOLID);
    addBox(group, colliders, 14.72, Y + 6.4, 14.7, 1.8, 2.8, 3.0, M.oakWood, NO_COL);
    addBox(group, colliders, 14.78, Y + 3.2, 14.95, 0.14, 2.15, 2.5, M.darkMetal, NO_COL);
    addBox(group, colliders, 14.9, Y + 3.28, 15.05, 0.06, 1.98, 2.3, tvScreenMat, NO_COL_NS);

    // Study Desk & Ergonomic Chair in SW corner (X: 14.85..18.5, Z: 20.4..22.1; clear of X: 20.1..25.1 balcony door!)
    addBox(group, colliders, 14.85, Y + 2.35, 20.45, 3.6, 0.15, 1.65, M.oakWood, SOLID);
    addBox(group, colliders, 14.95, Y, 20.55, 0.12, 2.35, 1.45, M.darkMetal, NO_COL);
    addBox(group, colliders, 18.2, Y, 20.55, 0.12, 2.35, 1.45, M.darkMetal, NO_COL);
    // Laptop & brass desk lamp
    addBox(group, colliders, 16.0, Y + 2.5, 21.0, 1.05, 0.06, 0.72, M.brushedSteel, NO_COL_NS);
    addBox(group, colliders, 16.0, Y + 2.54, 21.66, 1.05, 0.7, 0.05, M.darkMetal, NO_COL_NS);
    addDeskLamp(17.7, Y + 2.5, 21.35);
    addChair(16.6, 19.65, 'S', M.fabricGrey, false);

    // Framed wall art on North wall of Bed 3 (X: 21.5..24.8, Z=10.75)
    addWallArt(21.6, Y + 4.1, 10.72, 3.2, 2.6, 'S', artMat3);

    // Indoor plant near SE balcony corner
    addPlant(group, 27.2, Y, 21.2, 0.85);

    addPotLight(18.5, 14.0);
    addPotLight(24.5, 14.0);
    addPotLight(18.5, 19.5);
    addPotLight(24.5, 19.5);
    addCeilingLight(group, lights, 21.5, Y + H - 0.02, 16.5, 0.95, 0xfff1dc, 20);
  }

  // =========================================================================
  // 9. EAST FAMILY LOUNGE / HOME OFFICE (X: 28.5..45.0, Z: 6.5..22.5)
  // =========================================================================
  {
    // Textured modern cream area rug in Lounge
    addBox(group, colliders, 33.6, Y + 0.005, 10.8, 10.2, 0.04, 8.8, M.fabricCream, NO_COL_NS);

    // Plush Grey L-Shaped Sectional Sofa (inspired by 03_second_floor.jpg)
    // Main back section along East wall (X: 40.6..43.9, Z: 11.4..18.8)
    addBox(group, colliders, 40.6, Y + 0.25, 11.4, 3.3, 1.2, 7.4, M.fabricGrey, SOLID);
    addBox(group, colliders, 43.1, Y + 1.45, 11.4, 0.8, 1.65, 7.4, M.fabricGrey, SOLID); // backrest
    addBox(group, colliders, 40.6, Y + 1.2, 11.4, 3.3, 0.9, 0.65, M.fabricGrey, SOLID); // North armrest
    // Chaise / L-section extending West along South side (X: 36.0..40.6, Z: 15.8..18.8) — leaves Z: 18.8..22.5 wide clear!
    addBox(group, colliders, 36.0, Y + 0.25, 15.8, 4.6, 1.2, 3.0, M.fabricGrey, SOLID);
    addBox(group, colliders, 36.0, Y + 1.45, 18.0, 7.9, 1.65, 0.8, M.fabricGrey, SOLID); // South backrest
    // Cozy throw pillows & cream throw blanket on sectional
    addBox(group, colliders, 42.3, Y + 1.45, 12.2, 0.55, 1.15, 1.4, M.fabricCream, NO_COL);
    addBox(group, colliders, 42.3, Y + 1.45, 14.3, 0.55, 1.15, 1.4, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 42.3, Y + 1.45, 16.4, 0.55, 1.15, 1.4, M.fabricCream, NO_COL);
    addBox(group, colliders, 37.2, Y + 1.45, 17.3, 1.35, 1.1, 0.55, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 36.4, Y + 1.46, 15.9, 2.2, 0.14, 1.3, M.fabricCream, NO_COL_NS);

    // Modern Round Nesting Coffee Table (travertine + oak)
    addCylinder(38.1, Y + 1.22, 13.4, 1.75, 1.75, 0.14, M.travertine, 0, 0, 24);
    addCylinder(38.1, Y + 0.62, 13.4, 0.48, 0.62, 1.15, M.oakWood, 0, 0, 18);
    // Secondary smaller nested oak side table
    addCylinder(36.3, Y + 0.96, 12.2, 0.95, 0.95, 0.12, M.oakWood, 0, 0, 20);
    addCylinder(36.3, Y + 0.48, 12.2, 0.3, 0.35, 0.9, M.darkMetal, 0, 0, 14);
    // Coffee table styling (art book + ceramic bowl)
    addBox(group, colliders, 37.6, Y + 1.29, 13.0, 0.95, 0.12, 0.75, bookMats[1], NO_COL_NS);
    addCylinder(38.7, Y + 1.42, 13.8, 0.32, 0.22, 0.26, M.ceramicWhite, 0, 0, 14);

    // Accent Lounge Armchair on North-West edge of rug (X: 33.4..35.4, Z: 10.6..12.6)
    addChair(34.6, 11.4, 'E', M.leatherBrown, true);

    // Tall Wooden Bookcase & Lounge Media Credenza on West wall (X: 28.72..30.35, Z: 11.4..19.8)
    // Open architectural oak bookcase (Z: 11.4..15.4, height 8.2 ft)
    addBox(group, colliders, 28.72, Y, 11.4, 1.45, 8.2, 0.14, M.oakWood, SOLID);
    addBox(group, colliders, 28.72, Y, 15.26, 1.45, 8.2, 0.14, M.oakWood, SOLID);
    addBox(group, colliders, 28.72, Y, 11.4, 0.14, 8.2, 4.0, M.oakWood, SOLID);
    // Lower closed cabinet doors on bookcase
    addBox(group, colliders, 28.86, Y, 11.54, 1.28, 2.2, 3.72, M.oakWood, SOLID);
    // Open shelving & curated colorful book blocks
    for (let i = 0; i < 4; i++) {
      const sy = Y + 2.2 + i * 1.45;
      addBox(group, colliders, 28.86, sy, 11.54, 1.3, 0.12, 3.72, M.oakWood, NO_COL_NS);
      // Styled book rows + ceramic decor on each shelf
      for (let b = 0; b < 5; b++) {
        const bh = 0.72 + ((i + b) % 3) * 0.14;
        addBox(
          group,
          colliders,
          29.15,
          sy + 0.12,
          11.8 + b * 0.24 + (i % 2) * 1.2,
          0.72,
          bh,
          0.18,
          bookMats[(i + b) % bookMats.length],
          NO_COL_NS,
        );
      }
      addCylinder(29.5, sy + 0.42, i % 2 === 0 ? 14.3 : 12.2, 0.2, 0.16, 0.56, M.ceramicWhite, 0, 0, 12);
    }
    addBox(group, colliders, 28.72, Y + 8.1, 11.4, 1.45, 0.14, 4.0, M.oakWood, NO_COL_NS);

    // Matching Low Oak Lounge Media Credenza (Z: 15.4..19.8) + Wall Art & Lounge TV
    addBox(group, colliders, 28.72, Y + 0.2, 15.4, 1.55, 1.8, 4.4, M.oakWood, SOLID);
    addBox(group, colliders, 28.76, Y + 3.4, 15.65, 0.16, 2.55, 3.9, M.darkMetal, NO_COL);
    addBox(group, colliders, 28.9, Y + 3.5, 15.75, 0.06, 2.35, 3.7, tvScreenMat, NO_COL_NS);

    // Framed wall art above East sectional sofa (X=44.52)
    addWallArt(44.45, Y + 4.3, 12.2, 2.4, 3.0, 'W', artMat1);
    addWallArt(44.45, Y + 4.3, 15.2, 2.4, 3.0, 'W', artMat2);

    // Lush indoor plants brightening the NE OTS edge & SE corner
    addPlant(group, 43.3, Y, 7.6, 1.05);
    addPlant(group, 30.2, Y, 20.9, 0.95);

    // Warm cluster of 2 modern brass pendant lamps over the Lounge coffee table
    addPendantLamp(37.6, 13.1, Y + 5.8);
    addPendantLamp(38.6, 13.8, Y + 6.2);

    // Recessed ceiling tray & downlights
    addPotLight(31.5, 9.0);
    addPotLight(37.5, 9.0);
    addPotLight(33.0, 16.5);
    addPotLight(41.0, 16.5);
    addPotLight(37.0, 20.8);
    addCeilingLight(group, lights, 37.5, Y + H - 0.02, 14.5, 1.1, 0xfff3e0, 26);
  }

  // =========================================================================
  // 10. NE STUDY / MEDITATION ALCOVE (X: 32.5..39.5, Z: 0..6.5)
  // =========================================================================
  {
    // Home Office Desk facing EAST toward the bright NE OTS Daylight Well (Vastu ideal!)
    addBox(group, colliders, 37.1, Y + 2.38, 1.25, 2.05, 0.16, 4.1, M.oakWood, SOLID);
    addBox(group, colliders, 37.2, Y, 1.35, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 38.95, Y, 1.35, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 37.2, Y, 5.15, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 38.95, Y, 5.15, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    // Sleek Monitor/Laptop & Brass Desk Lamp
    addBox(group, colliders, 38.35, Y + 2.54, 2.55, 0.12, 1.25, 1.9, M.darkMetal, NO_COL);
    addBox(group, colliders, 38.3, Y + 2.6, 2.62, 0.05, 1.12, 1.76, tvScreenMat, NO_COL_NS);
    addBox(group, colliders, 37.65, Y + 2.54, 2.95, 0.45, 0.05, 1.1, M.brushedSteel, NO_COL_NS); // keyboard
    addDeskLamp(38.1, Y + 2.54, 1.75);
    addCylinder(38.2, Y + 2.75, 4.75, 0.14, 0.12, 0.4, M.terracotta, 0, 0, 12);

    // Ergonomic Study Chair facing East
    addChair(36.05, 3.3, 'E', M.fabricGrey, true);

    // Tall Oak Bookcase & Calm Meditation Niche along West wall (against Lift wall, X: 32.65..33.9, Z: 0.6..4.4)
    addBox(group, colliders, 32.65, Y, 0.6, 1.25, 7.8, 3.8, M.oakWood, SOLID);
    for (let s = 0; s < 4; s++) {
      const sy = Y + 1.8 + s * 1.45;
      addBox(group, colliders, 33.85, sy, 0.72, 0.1, 0.1, 3.55, M.darkWood, NO_COL_NS);
      for (let b = 0; b < 4; b++) {
        addBox(
          group,
          colliders,
          33.35,
          sy + 0.1,
          0.95 + b * 0.25 + (s % 2) * 1.1,
          0.55,
          0.75,
          0.18,
          bookMats[(s + b) % bookMats.length],
          NO_COL_NS,
        );
      }
    }

    // Serene NE Meditation Floor Mat & Cushion (North-East calm corner, X: 34.4..36.6, Z: 0.6..2.2)
    addBox(group, colliders, 34.45, Y + 0.01, 0.65, 2.1, 0.06, 1.5, M.fabricCream, NO_COL_NS);
    addCylinder(35.5, Y + 0.26, 1.35, 0.62, 0.66, 0.36, M.fabricTaupe, 0, 0, 18);
    // Warm brass meditation diya/lamp on low wooden stool at North edge
    addBox(group, colliders, 34.95, Y, 0.48, 1.1, 0.5, 0.5, M.oakWood, NO_COL);
    addCylinder(35.5, Y + 0.58, 0.72, 0.16, 0.08, 0.16, M.brass, 0, 0, 12);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M.goldGlow);
    flame.position.set(35.5, Y + 0.74, 0.72);
    group.add(flame);

    addPotLight(35.8, 3.2);
    addCeilingLight(group, lights, 36.2, Y + H - 0.02, 3.2, 0.85, 0xfff8eb, 16);
  }

  // =========================================================================
  // 11. SOUTH BALCONIES FURNISHING (Z: 22.5..26.0)
  // =========================================================================
  {
    // --- Master Balcony 2 (X: 0..14.5, Z: 22.5..26.0) ---
    // Outdoor lounge chair & round side table on West side (keeps X: 5.9..11.1 door clear!)
    addChair(2.9, 24.15, 'E', M.fabricCream, true);
    addCylinder(4.35, Y + 1.25, 24.25, 0.6, 0.6, 0.1, M.travertine, 0, 0, 16);
    addCylinder(4.35, Y + 0.62, 24.25, 0.12, 0.25, 1.2, M.darkMetal, 0, 0, 12);
    addPlant(group, 1.35, Y, 24.45, 1.05);
    addPlant(group, 13.15, Y, 24.45, 0.95);

    // --- Bedroom 3 Balcony (X: 14.5..28.5, Z: 22.5..26.0) ---
    // Bistro chair & side table on West side (keeps X: 20.1..25.1 door clear!)
    addChair(17.1, 24.15, 'E', M.fabricTaupe, true);
    addCylinder(18.55, Y + 1.25, 24.2, 0.55, 0.55, 0.1, M.oakWood, 0, 0, 16);
    addCylinder(18.55, Y + 0.62, 24.2, 0.1, 0.22, 1.2, M.darkMetal, 0, 0, 12);
    addPlant(group, 15.6, Y, 24.45, 0.9);
    addPlant(group, 27.2, Y, 24.45, 0.95);

    // --- East Lounge Balcony (X: 28.5..45.0, Z: 22.5..26.0) ---
    // Twin outdoor lounge chairs + side table flanking the 6 ft sliding door (X: 34.2..40.2 clear!)
    addChair(31.1, 24.15, 'E', M.fabricGrey, true);
    addCylinder(32.65, Y + 1.25, 24.25, 0.6, 0.6, 0.1, M.travertine, 0, 0, 16);
    addCylinder(32.65, Y + 0.62, 24.25, 0.12, 0.24, 1.2, M.darkMetal, 0, 0, 12);
    addChair(42.1, 24.15, 'W', M.fabricGrey, true);
    addPlant(group, 29.65, Y, 24.5, 1.0);
    addPlant(group, 43.75, Y, 24.5, 1.05);

    // Warm exterior soffit balcony pot-lights
    addPotLight(7.5, 24.2);
    addPotLight(21.5, 24.2);
    addPotLight(37.0, 24.2);
  }

  // =========================================================================
  // 12. ROOM ZONES FOR LIVE HUD & VASTU DETECTION
  // =========================================================================
  const roomZones = [
    {
      name: 'Master Bedroom 2 (Head of Family)',
      floor: 'second',
      x: 0,
      z: 10.5,
      w: 14.5,
      d: 12.0,
      vastu: 'SW (Nairutya) ★ BEST',
    },
    {
      name: 'Walk-in Dressing 2',
      floor: 'second',
      x: 0,
      z: 6.5,
      w: 10.0,
      d: 4.0,
      vastu: 'West ✓',
    },
    {
      name: 'Master Bath 2',
      floor: 'second',
      x: 0,
      z: 0,
      w: 7.0,
      d: 6.5,
      vastu: 'NW (Vayavya) ★ BEST',
    },
    {
      name: 'Bath 3 (Bed 3 & Lounge)',
      floor: 'second',
      x: 10.0,
      z: 0,
      w: 4.5,
      d: 7.0,
      vastu: 'WNW / NW ★ BEST',
    },
    {
      name: 'Private Suite Passage',
      floor: 'second',
      x: 10.0,
      z: 7.0,
      w: 18.5,
      d: 3.5,
      vastu: 'North-Center ✓',
    },
    {
      name: 'Bedroom 3 (South-Center)',
      floor: 'second',
      x: 14.5,
      z: 10.5,
      w: 14.0,
      d: 12.0,
      vastu: 'South ✓',
    },
    {
      name: 'East Family Lounge / Home Office',
      floor: 'second',
      x: 28.5,
      z: 6.5,
      w: 16.5,
      d: 16.0,
      vastu: 'East / SE (Light & Open) ★ BEST',
    },
    {
      name: 'NE Study / Meditation Alcove',
      floor: 'second',
      x: 32.5,
      z: 0,
      w: 7.0,
      d: 6.5,
      vastu: 'NE (Ishanya) ★ BEST',
    },
    {
      name: 'Master Balcony 2',
      floor: 'second',
      x: 0,
      z: 22.5,
      w: 14.5,
      d: 3.5,
      vastu: 'SW Front',
    },
    {
      name: 'Bedroom 3 Balcony',
      floor: 'second',
      x: 14.5,
      z: 22.5,
      w: 14.0,
      d: 3.5,
      vastu: 'South Front',
    },
    {
      name: 'East Lounge Balcony',
      floor: 'second',
      x: 28.5,
      z: 22.5,
      w: 16.5,
      d: 3.5,
      vastu: 'SE Front',
    },
    {
      name: 'NW OTS Shaft',
      floor: 'second',
      x: 7.0,
      z: 0,
      w: 3.0,
      d: 6.0,
      vastu: 'NW ✓',
    },
    {
      name: 'NE OTS Daylight Well',
      floor: 'second',
      x: 39.5,
      z: 0,
      w: 5.5,
      d: 6.5,
      vastu: 'NE (Ishanya) ★ BEST',
    },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
