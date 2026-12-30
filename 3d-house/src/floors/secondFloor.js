// V2 2nd Floor (Floor 3 — 2 Separated Couples Master Suites) 3D Builder
// Coordinate system: 1 unit = 1 ft; X: 0..45 (West->East), Z: 0..26 (North->South Road)
// 2nd Floor finished elevation: Y = helpers.FLOOR_Y.second (21.5 ft), clear height = 10.0 ft
// V2 Voids kept 100% CLEAR (no floor slabs):
//   - NW OTS Shaft:      X 7.5..11.0,  Z 0..6.0
//   - Clockwise Stairs:  X 14.0..26.5, Z 0..7.5
//   - MRL Lift Shaft:    X 27.5..33.0, Z 0..6.5
//   - NE OTS Light Well: X 39.5..45.0, Z 0..6.5
// V2 Fixes:
//   - NO common bathroom — both Couple Suites have direct en-suite attached bathrooms
//   - Couple Suite A (SW Left, X: 0..15) & Couple Suite B (East/SE Right, X: 30..45)
//     have ZERO shared wall and are separated by a 15'-0" Central Family Lounge buffer!
//   - Dynamic interactive open/close doors via helpers.addDynamicDoor

export function buildSecondFloor(THREE, helpers) {
  const {
    FLOOR_Y,
    MATERIALS: M,
    addBox,
    addWallWithOpening,
    addDynamicDoor,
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

  // Shared non-colliding opts & accent materials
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

  // Utility: floor slab section (0.5 ft total thickness below Y: white soffit + finished top)
  function addFloorSection(x, z, w, d, topMat) {
    addBox(group, colliders, x, Y - 0.5, z, w, 0.43, d, M.wallWhite, {
      collide: false,
      castShadow: false,
      receiveShadow: true,
      tag: 'second-slab-base',
    });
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

  // Utility: recessed ceiling pot light trim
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

  // Utility: upholstered modern chair
  function addChair(cx, cz, facing = 'E', mat = M.fabricTaupe, collide = true) {
    const opts = collide ? SOLID : NO_COL;
    const seatW = 1.65;
    const seatD = 1.65;
    const seatY = Y + 1.45;
    const x0 = cx - seatW / 2;
    const z0 = cz - seatD / 2;

    const legOff = 0.16;
    addBox(group, colliders, x0 + legOff, Y, z0 + legOff, 0.12, 1.45, 0.12, M.darkWood, NO_COL);
    addBox(group, colliders, x0 + seatW - legOff - 0.12, Y, z0 + legOff, 0.12, 1.45, 0.12, M.darkWood, NO_COL);
    addBox(group, colliders, x0 + legOff, Y, z0 + seatD - legOff - 0.12, 0.12, 1.45, 0.12, M.darkWood, NO_COL);
    addBox(group, colliders, x0 + seatW - legOff - 0.12, Y, z0 + seatD - legOff - 0.12, 0.12, 1.45, 0.12, M.darkWood, NO_COL);

    addBox(group, colliders, x0, seatY, z0, seatW, 0.24, seatD, mat, opts);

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

  // Utility: decorative drapes & ceiling pelmet around balcony sliding glass walls (non-blocking)
  function addBalconyDrapeAccents(wallZ, xStart, xEnd) {
    addBox(group, colliders, xStart + 0.15, Y + 0.05, wallZ - 0.62, 1.0, 9.2, 0.3, M.fabricTaupe, NO_COL);
    addBox(group, colliders, xStart + 1.08, Y + 0.05, wallZ - 0.56, 0.5, 9.2, 0.18, M.fabricCream, NO_COL_NS);
    addBox(group, colliders, xEnd - 1.15, Y + 0.05, wallZ - 0.62, 1.0, 9.2, 0.3, M.fabricTaupe, NO_COL);
    addBox(group, colliders, xEnd - 1.65, Y + 0.05, wallZ - 0.56, 0.5, 9.2, 0.18, M.fabricCream, NO_COL_NS);
    addBox(group, colliders, xStart + 0.1, Y + 9.25, wallZ - 0.72, xEnd - xStart - 0.2, 0.75, 0.5, M.wallWhite, NO_COL_NS);
  }

  // Utility: oak portal frame for open walk-in transitions (zero colliders inside portal)
  function addOpenPortalCasing(x, z, width, height, axis = 'X') {
    const t = 0.46;
    if (axis === 'X') {
      addBox(group, colliders, x, Y, z - t / 2, 0.12, height, t, M.oakWood, NO_COL);
      addBox(group, colliders, x + width - 0.12, Y, z - t / 2, 0.12, height, t, M.oakWood, NO_COL);
      addBox(group, colliders, x, Y + height, z - t / 2, width, 0.14, t, M.oakWood, NO_COL);
      addBox(group, colliders, x, Y + height + 0.14, z - 0.2, width, H - height - 0.14, 0.4, M.wallWarm, NO_COL_NS);
    } else {
      addBox(group, colliders, x - t / 2, Y, z, t, height, 0.12, M.oakWood, NO_COL);
      addBox(group, colliders, x - t / 2, Y, z + width - 0.12, t, height, 0.12, M.oakWood, NO_COL);
      addBox(group, colliders, x - t / 2, Y + height, z, t, 0.14, width, M.oakWood, NO_COL);
      addBox(group, colliders, x - 0.2, Y + height + 0.14, z, 0.4, H - height - 0.14, width, M.wallWarm, NO_COL_NS);
    }
  }

  // =========================================================================
  // 1. FLOOR SLABS (Y = 21.5, 0.5 ft below) — ALL 4 V2 VOIDS KEPT 100% CLEAR!
  //    Voids: NW OTS (7.5..11.0, 0..6.0) | Stairs (14.0..26.5, 0..7.5)
  //           MRL Lift (27.5..33.0, 0..6.5) | NE OTS (39.5..45.0, 0..6.5)
  // =========================================================================
  // NW Master Bath 2 (X: 0..7.5, Z: 0..7.5)
  addFloorSection(0.0, 0.0, 7.5, 7.5, M.bathroomTile);
  // Master Suite 2 North Dressing Niche South of NW OTS (X: 7.5..11.0, Z: 6.0..7.5)
  addFloorSection(7.5, 6.0, 3.5, 1.5, M.oakWood);
  // Walk-in Wardrobe 2 (X: 11.0..14.0, Z: 0..7.5)
  addFloorSection(11.0, 0.0, 3.0, 7.5, M.oakWood);
  // Lift Arrival & NE Walkway Strip South of Lift & Pillar (X: 26.5..33.0, Z: 6.5..7.5)
  addFloorSection(26.5, 6.5, 6.5, 1.0, M.oakWood);
  // NE Study / Meditation Alcove (X: 33.0..39.5, Z: 0..6.5)
  addFloorSection(33.0, 0.0, 6.5, 6.5, M.oakWood);
  // Couple Suite A — Master Bedroom 2 (X: 0..15.0, Z: 7.5..22.5)
  addFloorSection(0.0, 7.5, 15.0, 15.0, M.oakWood);
  // 15'-0" Wide Central Family Lounge & Luggage Lobby (X: 15.0..30.0, Z: 7.5..22.5)
  addFloorSection(15.0, 7.5, 15.0, 15.0, M.oakWood);
  // Couple Suite B Dressing Alcove 3 + Bright NE Study Walkway (X: 30.0..38.5, Z: 6.5..12.5)
  addFloorSection(30.0, 6.5, 8.5, 6.0, M.oakWood);
  // Couple Suite B Attached Master Bath 3 (X: 38.5..45.0, Z: 6.5..12.5)
  addFloorSection(38.5, 6.5, 6.5, 6.0, M.bathroomTile);
  // Couple Suite B — Master Bedroom 3 Sleeping Zone (X: 30.0..45.0, Z: 12.5..22.5)
  addFloorSection(30.0, 12.5, 15.0, 10.0, M.oakWood);

  // South Balconies (Z: 22.5..25.85) — warm travertine deck finish
  addBox(group, colliders, 0.1, Y - 0.46, 22.5, 44.8, 0.48, 3.35, M.travertine, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
    tag: 'second-balcony-finish',
  });

  // =========================================================================
  // 2. INTERIOR WALLS, GLAZING & DYNAMIC DOORS (ZERO SHARED BEDROOM WALL!)
  // =========================================================================

  // --- A. NW Master Bath 2 South Wall (Z = 7.5, X: 0.4..7.5) + Dynamic En-Suite Door ---
  // Door centered at x=3.8, width=2.8 -> X: 2.4..5.2 (offset 2.0 from x1=0.4)
  addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 7.5, x2: 7.5, z2: 7.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [{ offset: 2.0, width: 2.8, bottom: 0, height: 7.4, kind: 'door' }],
  });
  addDynamicDoor(group, colliders, interactables, {
    id: 'f2_bath2_door',
    label: 'Master Bath 2 (En-Suite) Door',
    x: 3.8,
    y: Y,
    z: 7.5,
    width: 2.8,
    height: 7.4,
    axis: 'x',
    style: 'single',
    swingDir: -1,
    material: M.oakWood,
    startOpen: false,
    floor: 'second',
  });

  // --- B. NW OTS Shaft Enclosure (Void: X 7.5..11.0, Z 0..6.0) ---
  // West wall (X = 7.5, Z: 0.4..7.5) separating Master Bath 2 from NW OTS + frosted exhaust window
  addWallWithOpening(group, colliders, {
    x1: 7.5, z1: 0.4, x2: 7.5, z2: 7.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWhite,
    openings: [{ offset: 1.6, width: 2.6, bottom: 4.5, height: 2.6, kind: 'window' }],
  });
  addBox(group, colliders, 7.46, Y + 4.55, 2.05, 0.08, 2.5, 2.5, M.tintedGlass, NO_COL_NS);

  // South wall of NW OTS (Z = 6.0, X: 7.5..11.0) closing shaft safely from Master Suite 2 Niche
  addWallWithOpening(group, colliders, {
    x1: 7.5, z1: 6.0, x2: 11.0, z2: 6.0,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [],
  });

  // East wall of NW OTS & West wall of Walk-in Wardrobe 2 (X = 11.0, Z: 0.4..7.5)
  addWallWithOpening(group, colliders, {
    x1: 11.0, z1: 0.4, x2: 11.0, z2: 7.5,
    yBase: Y, height: H, thickness: 0.36, material: M.wallWarm,
    openings: [],
  });

  // Walk-in Wardrobe 2 Open Oak Portal (Z = 7.5, X: 11.0..14.0)
  addOpenPortalCasing(11.18, 7.5, 2.64, 8.2, 'X');

  // Closure wall between Master Suite 2 NE corner & Staircase Void (Z = 7.5, X: 14.0..15.0)
  addWallWithOpening(group, colliders, {
    x1: 14.0, z1: 7.5, x2: 15.0, z2: 7.5,
    yBase: Y, height: H, thickness: 0.4, material: M.wallWarm,
    openings: [],
  });

  // --- C. Couple Suite A East Privacy Wall (X = 15.0, Z: 7.5..22.5) + Dynamic Suite Door ---
  // Separates Master Suite 2 (Left) from 15' Central Family Lounge!
  // Door centered at z=12.5, width=3.2 -> Z: 10.9..14.1 (offset 3.4 from z1=7.5)
  addWallWithOpening(group, colliders, {
    x1: 15.0, z1: 7.5, x2: 15.0, z2: 22.5,
    yBase: Y, height: H, thickness: 0.42, material: M.wallWarm,
    openings: [{ offset: 3.4, width: 3.2, bottom: 0, height: 7.6, kind: 'door' }],
  });
  addDynamicDoor(group, colliders, interactables, {
    id: 'f2_suite_a_door',
    label: 'Master Suite 2 (Couple A) Door',
    x: 15.0,
    y: Y,
    z: 12.5,
    width: 3.2,
    height: 7.6,
    axis: 'z',
    style: 'single',
    swingDir: -1,
    material: M.oakWood,
    startOpen: false,
    floor: 'second',
  });

  // --- D. Stairwell Safety Glass Railing along Central Family Lounge (Z = 7.5, X: 15.2..23.2) ---
  // Leaves X: 23.2..26.5 (3.3' wide) + Lift arrival (27.5..33.0) WIDE OPEN for effortless luggage handling!
  addBox(group, colliders, 15.2, Y, 7.38, 8.0, 0.35, 0.25, M.travertine, SOLID);
  addBox(group, colliders, 15.2, Y + 0.35, 7.46, 8.0, 2.95, 0.08, M.glass, SOLID);
  addBox(group, colliders, 15.2, Y + 3.3, 7.38, 8.0, 0.16, 0.24, M.oakWood, SOLID);
  for (let px = 15.3; px <= 23.1; px += 2.6) {
    addBox(group, colliders, px, Y + 0.3, 7.42, 0.12, 3.05, 0.18, M.darkMetal, NO_COL);
  }

  // --- E. Couple Suite B West Privacy Wall (X = 30.0, Z: 8.74..22.5) + Dynamic Suite Door ---
  // 15 FULL FEET away from Couple Suite A — ZERO shared wall between bedrooms!
  // Door centered at z=10.5, width=3.2 -> Z: 8.9..12.1 (offset 0.16 from z1=8.74)
  addWallWithOpening(group, colliders, {
    x1: 30.0, z1: 8.74, x2: 30.0, z2: 22.5,
    yBase: Y, height: H, thickness: 0.42, material: M.wallWarm,
    openings: [{ offset: 0.16, width: 3.2, bottom: 0, height: 7.6, kind: 'door' }],
  });
  addDynamicDoor(group, colliders, interactables, {
    id: 'f2_suite_b_door',
    label: 'Master Suite 3 (Couple B) Door',
    x: 30.0,
    y: Y,
    z: 10.5,
    width: 3.2,
    height: 7.6,
    axis: 'z',
    style: 'single',
    swingDir: 1,
    material: M.oakWood,
    startOpen: false,
    floor: 'second',
  });

  // --- F. Bright NE Study Walkway Enclosure (Separates Public NE Study from Private Suite B) ---
  // Walkway runs cleanly at Z: 6.5..8.58, X: 30.0..35.84 into NE Study (X: 33.0..39.5, Z: 0..6.5)
  addWallWithOpening(group, colliders, {
    x1: 30.0, z1: 8.74, x2: 36.0, z2: 8.74,
    yBase: Y, height: H, thickness: 0.32, material: M.wallWarm,
    openings: [],
  });
  addWallWithOpening(group, colliders, {
    x1: 36.0, z1: 6.5, x2: 36.0, z2: 8.74,
    yBase: Y, height: H, thickness: 0.32, material: M.wallWarm,
    openings: [],
  });
  addWallWithOpening(group, colliders, {
    x1: 36.0, z1: 6.5, x2: 38.5, z2: 6.5,
    yBase: Y, height: H, thickness: 0.36, material: M.wallWarm,
    openings: [],
  });
  // Open oak portal into NE Study / Meditation Alcove (Z = 6.5, X: 33.36..35.84)
  addOpenPortalCasing(33.36, 6.5, 2.48, 8.2, 'X');

  // --- G. NE OTS Daylight Well Glazing (Void: X 39.5..45.0, Z 0..6.5) ---
  // West full-height glass wall into NE Study / Meditation Alcove (X = 39.5, Z: 0.4..6.5)
  addWallWithOpening(group, colliders, {
    x1: 39.5, z1: 0.4, x2: 39.5, z2: 6.5,
    yBase: Y, height: H, thickness: 0.35, material: M.wallWhite,
    openings: [{ offset: 0.5, width: 5.1, bottom: 0.4, height: 8.6, kind: 'glass' }],
  });
  addBox(group, colliders, 39.42, Y + 0.4, 3.4, 0.16, 8.6, 0.14, M.darkMetal, NO_COL);
  addBox(group, colliders, 39.42, Y + 0.35, 0.9, 0.22, 0.12, 5.1, M.darkMetal, NO_COL);
  // Warm daylight cove accent along top of NE OTS West window
  addBox(group, colliders, 39.32, Y + H - 0.22, 0.9, 0.18, 0.18, 5.1, M.warmGlow, NO_COL_NS);

  // --- H. Attached Master Bath 3 Enclosure (X: 38.5..45.0, Z: 6.5..12.5) + Dynamic Door ---
  // North wall (Z = 6.5, X: 38.5..44.6) with frosted exhaust window directly into NE/East OTS!
  addWallWithOpening(group, colliders, {
    x1: 38.5, z1: 6.5, x2: 44.6, z2: 6.5,
    yBase: Y, height: H, thickness: 0.38, material: M.wallWhite,
    openings: [{ offset: 2.0, width: 2.8, bottom: 4.6, height: 2.5, kind: 'window' }],
  });
  addBox(group, colliders, 40.55, Y + 4.65, 6.46, 2.7, 2.4, 0.08, M.tintedGlass, NO_COL_NS);

  // West wall of Master Bath 3 (X = 38.5, Z: 6.5..12.5) + Dynamic En-Suite Bath Door
  // Door centered at z=9.5, width=2.8 -> Z: 8.1..10.9 (offset 1.6 from z1=6.5)
  addWallWithOpening(group, colliders, {
    x1: 38.5, z1: 6.5, x2: 38.5, z2: 12.5,
    yBase: Y, height: H, thickness: 0.38, material: M.wallWarm,
    openings: [{ offset: 1.6, width: 2.8, bottom: 0, height: 7.4, kind: 'door' }],
  });
  addDynamicDoor(group, colliders, interactables, {
    id: 'f2_bath3_door',
    label: 'Master Bath 3 (En-Suite) Door',
    x: 38.5,
    y: Y,
    z: 9.5,
    width: 2.8,
    height: 7.4,
    axis: 'z',
    style: 'single',
    swingDir: 1,
    material: M.oakWood,
    startOpen: false,
    floor: 'second',
  });

  // South wall of Master Bath 3 (Z = 12.5, X: 38.5..44.6) separating Bath 3 from Master Bed 3
  addWallWithOpening(group, colliders, {
    x1: 38.5, z1: 12.5, x2: 44.6, z2: 12.5,
    yBase: Y, height: H, thickness: 0.38, material: M.wallWarm,
    openings: [],
  });

  // --- I. South Balcony Sliding Glass Walls (Z = 22.5) + 3 Dynamic Sliding Doors ---
  // 1) SW Master Balcony 2 Wall (X: 0.4..15.0) — Slider at x=8.3, width=5.4 (X: 5.6..11.0)
  addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 22.5, x2: 15.0, z2: 22.5,
    yBase: Y, height: H, thickness: 0.45, material: M.wallWarm,
    openings: [
      { offset: 1.4, width: 3.8, bottom: 0.1, height: 8.1, kind: 'glass' },
      { offset: 5.2, width: 5.4, bottom: 0, height: 8.2, kind: 'door' },
    ],
  });
  addDynamicDoor(group, colliders, interactables, {
    id: 'f2_bal2_slider',
    label: 'SW Master Balcony 2 Slider',
    x: 8.3,
    y: Y,
    z: 22.5,
    width: 5.4,
    height: 8.2,
    axis: 'x',
    style: 'sliding',
    swingDir: -1,
    material: M.glass,
    startOpen: false,
    floor: 'second',
  });
  addBalconyDrapeAccents(22.5, 1.5, 11.4);

  // 2) Central Family Lounge Balcony Wall (X: 15.0..30.0) — Slider at x=22.8, width=6.0 (X: 19.8..25.8)
  addWallWithOpening(group, colliders, {
    x1: 15.0, z1: 22.5, x2: 30.0, z2: 22.5,
    yBase: Y, height: H, thickness: 0.45, material: M.wallWarm,
    openings: [
      { offset: 1.2, width: 3.6, bottom: 0.1, height: 8.1, kind: 'glass' },
      { offset: 4.8, width: 6.0, bottom: 0, height: 8.2, kind: 'door' },
      { offset: 10.8, width: 3.0, bottom: 0.1, height: 8.1, kind: 'glass' },
    ],
  });
  addDynamicDoor(group, colliders, interactables, {
    id: 'f2_bal_lounge_slider',
    label: 'Central Lounge Balcony Slider',
    x: 22.8,
    y: Y,
    z: 22.5,
    width: 6.0,
    height: 8.2,
    axis: 'x',
    style: 'sliding',
    swingDir: -1,
    material: M.glass,
    startOpen: false,
    floor: 'second',
  });
  addBalconyDrapeAccents(22.5, 15.9, 29.1);

  // 3) SE Master Balcony 3 Wall (X: 30.0..44.6) — Slider at x=37.7, width=5.4 (X: 35.0..40.4)
  addWallWithOpening(group, colliders, {
    x1: 30.0, z1: 22.5, x2: 44.6, z2: 22.5,
    yBase: Y, height: H, thickness: 0.45, material: M.wallWarm,
    openings: [
      { offset: 1.4, width: 3.6, bottom: 0.1, height: 8.1, kind: 'glass' },
      { offset: 5.0, width: 5.4, bottom: 0, height: 8.2, kind: 'door' },
      { offset: 10.4, width: 2.8, bottom: 0.1, height: 8.1, kind: 'glass' },
    ],
  });
  addDynamicDoor(group, colliders, interactables, {
    id: 'f2_bal3_slider',
    label: 'SE Master Balcony 3 Slider',
    x: 37.7,
    y: Y,
    z: 22.5,
    width: 5.4,
    height: 8.2,
    axis: 'x',
    style: 'sliding',
    swingDir: -1,
    material: M.glass,
    startOpen: false,
    floor: 'second',
  });
  addBalconyDrapeAccents(22.5, 31.1, 43.5);

  // --- J. Balcony Privacy Partition Screens (at X = 15.0 and X = 30.0) ---
  addBox(group, colliders, 14.88, Y, 22.7, 0.24, 6.2, 2.8, M.travertine, SOLID);
  addBox(group, colliders, 14.95, Y + 6.2, 22.7, 0.1, 1.4, 2.8, M.tintedGlass, NO_COL_NS);
  addBox(group, colliders, 29.88, Y, 22.7, 0.24, 6.2, 2.8, M.travertine, SOLID);
  addBox(group, colliders, 29.95, Y + 6.2, 22.7, 0.1, 1.4, 2.8, M.tintedGlass, NO_COL_NS);

  // =========================================================================
  // 3. COUPLE SUITE A — MASTER BEDROOM 2 (SW LEFT: X 0..15.0, Z 7.5..22.5)
  // =========================================================================
  {
    // Tall backlit fluted walnut headboard feature wall (West wall X: 0.4..0.68, Z: 12.2..20.8)
    addBox(group, colliders, 0.4, Y + 3.6, 12.2, 0.16, 6.2, 8.6, M.flutedWood, NO_COL);
    for (let sz = 12.35; sz <= 20.65; sz += 0.28) {
      addBox(group, colliders, 0.56, Y + 3.62, sz, 0.1, 6.15, 0.12, M.darkWood, NO_COL_NS);
    }
    addBox(group, colliders, 0.62, Y + 3.62, 12.3, 0.12, 0.12, 8.4, M.warmGlow, NO_COL_NS);

    // Upholstered taupe King headboard extending behind nightstands (X: 0.68..1.1, Z: 11.6..21.4)
    addBox(group, colliders, 0.68, Y + 0.15, 11.6, 0.42, 3.5, 9.8, M.fabricTaupe, SOLID);
    addBox(group, colliders, 1.09, Y + 0.2, 13.3, 0.04, 3.4, 0.06, M.darkWood, NO_COL_NS);
    addBox(group, colliders, 1.09, Y + 0.2, 19.7, 0.04, 3.4, 0.06, M.darkWood, NO_COL_NS);

    // Plush cream area rug beneath King bed
    addBox(group, colliders, 1.7, Y + 0.005, 12.1, 7.6, 0.04, 8.8, M.fabricCream, NO_COL_NS);

    // Upholstered Taupe King Bed (X: 0.6..7.6, Z: 13.0..20.0)
    addBox(group, colliders, 1.3, Y, 13.6, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 7.3, Y, 13.6, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 1.3, Y, 19.1, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 7.3, Y, 19.1, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 1.1, Y + 0.35, 13.4, 6.5, 1.0, 6.1, M.fabricTaupe, SOLID);

    // Crisp cream mattress, folded taupe throw & layered pillows
    addBox(group, colliders, 1.2, Y + 1.35, 13.55, 6.25, 0.72, 5.8, M.fabricCream, NO_COL);
    addBox(group, colliders, 5.45, Y + 1.38, 13.46, 2.1, 0.74, 5.98, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 1.25, Y + 2.05, 13.85, 0.65, 1.15, 2.45, M.fabricCream, NO_COL);
    addBox(group, colliders, 1.25, Y + 2.05, 16.6, 0.65, 1.15, 2.45, M.fabricCream, NO_COL);
    addBox(group, colliders, 1.85, Y + 2.05, 14.2, 0.45, 0.9, 1.85, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 1.85, Y + 2.05, 16.85, 0.45, 0.9, 1.85, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 2.3, Y + 2.05, 15.5, 0.38, 0.65, 1.9, M.fabricCream, NO_COL);

    // Twin Floating Oak Nightstands + Brass Pendant Lamps
    addBox(group, colliders, 1.1, Y + 1.05, 11.65, 1.45, 0.72, 1.5, M.oakWood, SOLID);
    addBox(group, colliders, 1.1, Y + 1.05, 19.8, 1.45, 0.72, 1.5, M.oakWood, SOLID);
    addBox(group, colliders, 1.45, Y + 1.77, 12.0, 0.72, 0.14, 0.52, bookMats[2], NO_COL_NS);
    addCylinder(1.85, Y + 1.95, 20.5, 0.16, 0.18, 0.36, M.ceramicWhite, 0, 0, 12);
    addPendantLamp(1.82, 12.35, Y + 4.1);
    addPendantLamp(1.82, 20.55, Y + 4.1);

    // Low Oak TV Console + 65" Wall-Mounted TV on East wall (South of Suite A door Z=10.9..14.1)
    addBox(group, colliders, 13.25, Y, 14.8, 1.25, 0.25, 4.6, M.darkWood, NO_COL);
    addBox(group, colliders, 13.1, Y + 0.25, 14.6, 1.55, 1.55, 5.0, M.oakWood, SOLID);
    addBox(group, colliders, 13.08, Y + 0.95, 15.9, 0.45, 0.65, 2.2, M.darkWood, NO_COL_NS);
    addBox(group, colliders, 13.45, Y + 1.8, 15.05, 0.8, 0.14, 0.95, bookMats[4], NO_COL_NS);
    addCylinder(13.85, Y + 2.15, 18.85, 0.16, 0.24, 0.7, M.ceramicWhite, 0, 0, 14);
    addCylinder(13.85, Y + 2.75, 18.85, 0.32, 0.1, 0.6, M.foliage, 0, 0, 10);
    addBox(group, colliders, 14.58, Y + 3.45, 15.0, 0.16, 2.65, 4.3, M.darkMetal, NO_COL);
    addBox(group, colliders, 14.54, Y + 3.55, 15.1, 0.06, 2.45, 4.1, tvScreenMat, NO_COL_NS);

    // Study Desk & Chair in SE corner near South Balcony daylight (clear of X: 5.6..11.0 slider)
    addBox(group, colliders, 12.4, Y + 2.35, 19.9, 2.2, 0.16, 2.2, M.oakWood, SOLID);
    addBox(group, colliders, 12.5, Y, 20.0, 0.12, 2.35, 0.12, M.brass, NO_COL);
    addBox(group, colliders, 14.4, Y, 20.0, 0.12, 2.35, 0.12, M.brass, NO_COL);
    addBox(group, colliders, 12.5, Y, 21.9, 0.12, 2.35, 0.12, M.brass, NO_COL);
    addBox(group, colliders, 14.4, Y, 21.9, 0.12, 2.35, 0.12, M.brass, NO_COL);
    addDeskLamp(13.85, Y + 2.51, 21.45);
    addBox(group, colliders, 12.95, Y + 2.51, 20.45, 0.85, 0.07, 1.05, M.fabricCream, NO_COL_NS);
    addChair(11.65, 21.0, 'E', M.fabricTaupe, false);

    // North Dressing Niche South of NW OTS (X: 7.5..11.0, Z: 6.0..7.5) — backlit vanity mirror & console
    addBox(group, colliders, 7.85, Y + 2.35, 6.24, 2.8, 0.18, 1.1, M.oakWood, SOLID);
    addBox(group, colliders, 8.15, Y + 2.9, 6.23, 2.2, 5.2, 0.06, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 8.25, Y + 3.0, 6.28, 2.0, 5.0, 0.06, M.mirror, NO_COL_NS);
    addCylinder(9.25, Y + 0.72, 7.15, 0.52, 0.55, 1.44, M.fabricTaupe, 0, 0, 16);
    addCylinder(9.25, Y + 0.08, 7.15, 0.5, 0.5, 0.16, M.brass, 0, 0, 16);

    // Potted corner palm in NW corner (clear of Bath 2 door X: 2.4..5.2)
    addPlant(group, 1.35, Y, 8.65, 0.9);

    // Coffered Tray Ceiling + warm cove glow + recessed pot lights
    addBox(group, colliders, 0.4, Y + H - 0.45, 7.75, 14.35, 0.45, 1.0, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 0.4, Y + H - 0.45, 21.25, 14.35, 0.45, 1.0, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 0.4, Y + H - 0.45, 8.75, 1.0, 0.45, 12.5, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 13.75, Y + H - 0.45, 8.75, 1.0, 0.45, 12.5, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 1.4, Y + H - 0.35, 8.75, 12.35, 0.08, 0.08, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 1.4, Y + H - 0.35, 21.17, 12.35, 0.08, 0.08, M.warmGlow, NO_COL_NS);

    addPotLight(4.5, 11.2);
    addPotLight(10.8, 11.2);
    addPotLight(4.5, 19.2);
    addPotLight(10.8, 19.2);
    addCeilingLight(group, lights, 7.5, Y + H - 0.02, 15.2, 1.0, 0xfff0d9, 24);
  }

  // =========================================================================
  // 4. WALK-IN WARDROBE 2 (X: 11.0..14.0, Z: 0..7.5 — inside Couple Suite A)
  // =========================================================================
  {
    // North Illuminated Tinted-Glass Wardrobe Bank (X: 11.22..13.78, Z: 0.42..1.95)
    addBox(group, colliders, 11.22, Y, 0.42, 2.56, 8.8, 1.42, M.darkWood, SOLID);
    addBox(group, colliders, 11.35, Y + 0.6, 1.72, 2.3, 7.6, 0.08, M.warmGlow, NO_COL_NS);
    for (let sy = 1.6; sy <= 7.2; sy += 1.4) {
      addBox(group, colliders, 11.32, Y + sy, 1.15, 2.36, 0.1, 0.62, M.oakWood, NO_COL_NS);
    }
    addCylinder(12.5, Y + 5.8, 1.5, 0.04, 0.04, 2.25, M.brass, 0, Math.PI / 2, 10);
    addBox(group, colliders, 11.26, Y + 0.1, 1.88, 1.22, 8.6, 0.07, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 12.52, Y + 0.1, 1.88, 1.22, 8.6, 0.07, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 11.22, Y, 1.86, 0.1, 8.8, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 12.45, Y, 1.86, 0.1, 8.8, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 13.68, Y, 1.86, 0.1, 8.8, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 12.32, Y + 3.0, 1.96, 0.06, 1.5, 0.06, M.brass, NO_COL_NS);
    addBox(group, colliders, 12.62, Y + 3.0, 1.96, 0.06, 1.5, 0.06, M.brass, NO_COL_NS);

    // West Slim Illuminated Display Wardrobe (X: 11.18..12.18, Z: 2.1..6.85) — leaves 1.55' clear walk aisle!
    addBox(group, colliders, 11.18, Y, 2.1, 0.92, 8.8, 4.75, M.darkWood, SOLID);
    addBox(group, colliders, 12.02, Y + 0.6, 2.25, 0.06, 7.6, 4.45, M.warmGlow, NO_COL_NS);
    for (let sy = 1.6; sy <= 7.2; sy += 1.4) {
      addBox(group, colliders, 11.4, Y + sy, 2.22, 0.68, 0.09, 4.5, M.oakWood, NO_COL_NS);
    }
    addBox(group, colliders, 12.12, Y + 0.1, 2.15, 0.06, 8.6, 2.3, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 12.12, Y + 0.1, 4.5, 0.06, 8.6, 2.3, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 12.1, Y, 2.1, 0.1, 8.8, 0.09, M.darkMetal, NO_COL);
    addBox(group, colliders, 12.1, Y, 4.43, 0.1, 8.8, 0.09, M.darkMetal, NO_COL);
    addBox(group, colliders, 12.1, Y, 6.76, 0.1, 8.8, 0.09, M.darkMetal, NO_COL);

    // Full-length Backlit Dressing Mirror on East wall (flush against stair wall)
    addBox(group, colliders, 13.7, Y + 0.6, 3.0, 0.06, 6.8, 2.4, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 13.65, Y + 0.7, 3.1, 0.06, 6.6, 2.2, M.mirror, NO_COL_NS);

    addCeilingLight(group, lights, 12.85, Y + H - 0.02, 4.4, 0.65, 0xfff0d9, 12);
  }

  // =========================================================================
  // 5. NW MASTER BATH 2 (EN-SUITE: X 0..7.5, Z 0..7.5 — inside Couple Suite A)
  // =========================================================================
  {
    // Veined marble wall cladding on West, North & East walls
    addBox(group, colliders, 0.36, Y, 0.38, 0.08, H, 6.9, M.bathroomTile, NO_COL_NS);
    addBox(group, colliders, 0.42, Y, 0.38, 6.85, H, 0.08, M.bathroomTile, NO_COL_NS);
    addBox(group, colliders, 7.22, Y, 0.44, 0.08, H, 6.85, M.bathroomTile, NO_COL_NS);

    // Floating Marble Double Vanity along West wall (X: 0.46..2.1, Z: 1.2..5.8) — 100% clear of Bath 2 door!
    addBox(group, colliders, 0.46, Y + 1.15, 1.2, 1.58, 1.55, 4.6, M.oakWood, SOLID);
    addBox(group, colliders, 0.44, Y + 2.7, 1.15, 1.66, 0.16, 4.7, M.quartz, SOLID);
    addCylinder(1.32, Y + 3.05, 2.35, 0.52, 0.4, 0.38, M.ceramicWhite, 0, 0, 18);
    addCylinder(1.32, Y + 3.05, 4.65, 0.52, 0.4, 0.38, M.ceramicWhite, 0, 0, 18);
    for (const fz of [2.35, 4.65]) {
      addCylinder(0.76, Y + 3.2, fz, 0.05, 0.06, 0.7, M.brass, 0, 0, 10);
      addBox(group, colliders, 0.76, Y + 3.48, fz - 0.04, 0.42, 0.07, 0.08, M.brass, NO_COL_NS);
    }
    // Wide Backlit Mirror above double vanity
    addBox(group, colliders, 0.45, Y + 3.65, 1.35, 0.06, 3.1, 4.3, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 0.5, Y + 3.75, 1.45, 0.06, 2.9, 4.1, M.mirror, NO_COL_NS);

    // Walk-in Glass Rain Shower Enclosure (NE corner of Bath 2, X: 4.1..7.22, Z: 0.48..3.3)
    addBox(group, colliders, 4.1, Y, 0.48, 3.12, 0.09, 2.82, M.graniteFloor, NO_COL_NS);
    addBox(group, colliders, 4.4, Y + 0.095, 0.75, 2.4, 0.02, 0.14, M.brushedSteel, NO_COL_NS);
    // Frameless glass shower screen along Z=3.3 (X: 5.2..7.22, wide open walk-in entry at X: 4.1..5.2)
    addBox(group, colliders, 5.2, Y + 0.05, 3.3, 2.02, 7.2, 0.08, M.glass, SOLID);
    addBox(group, colliders, 4.1, Y + 7.2, 3.28, 3.12, 0.1, 0.12, M.brass, NO_COL);
    // Brass Overhead Rain Shower Head & Mixer on North wall
    addBox(group, colliders, 5.8, Y + 7.2, 0.48, 0.07, 0.07, 1.15, M.brass, NO_COL_NS);
    addCylinder(5.83, Y + 7.12, 1.58, 0.42, 0.44, 0.08, M.brass, 0, 0, 16);
    addCylinder(5.83, Y + 3.8, 0.54, 0.16, 0.16, 0.1, M.brass, Math.PI / 2, 0, 12);
    // Illuminated recessed marble shampoo niche on North wall
    addBox(group, colliders, 4.6, Y + 4.2, 0.45, 0.9, 1.0, 0.14, M.warmGlow, NO_COL_NS);

    // Wall-Hung Ceramic WC on East wall (X: 5.65..7.2, Z: 4.5..5.9, beneath NW OTS exhaust vent)
    addBox(group, colliders, 6.7, Y, 4.35, 0.52, 3.5, 1.7, M.bathroomTile, SOLID);
    addBox(group, colliders, 6.66, Y + 2.8, 4.95, 0.05, 0.35, 0.5, M.brushedSteel, NO_COL_NS);
    addBox(group, colliders, 5.65, Y + 0.55, 4.7, 1.1, 0.95, 1.0, M.ceramicWhite, SOLID);
    addCylinder(5.95, Y + 1.52, 5.2, 0.5, 0.45, 0.14, M.ceramicWhite, 0, 0, 16);

    addPotLight(2.4, 3.5);
    addPotLight(5.6, 2.0);
    addCeilingLight(group, lights, 3.8, Y + H - 0.02, 3.9, 0.78, 0xfff7eb, 15);
  }

  // =========================================================================
  // 6. 15'-0" WIDE CENTRAL FAMILY LOUNGE & LUGGAGE LOBBY (X: 15..30, Z: 7.5..22.5)
  //    Acts as a 15-foot acoustic & visual privacy buffer between Couple Suites A & B!
  // =========================================================================
  {
    // Wide unobstructed 5'+ Luggage & Arrival Zone (Z: 7.5..12.8) outside Clockwise Stairs & MRL Lift!
    // Textured cream area rug in South Lounge seating zone (X: 17.5..27.5, Z: 13.0..20.0)
    addBox(group, colliders, 17.5, Y + 0.005, 13.0, 10.0, 0.04, 7.0, M.fabricCream, NO_COL_NS);

    // Cozy Grey L-Shaped Sectional Sofa (East & South-East side, clear of Suite B door & Balcony slider!)
    // Main back section along East wall (X: 26.3..29.45, Z: 13.2..19.2)
    addBox(group, colliders, 26.3, Y + 0.25, 13.2, 3.15, 1.2, 6.0, M.fabricGrey, SOLID);
    addBox(group, colliders, 28.65, Y + 1.45, 13.2, 0.8, 1.65, 6.0, M.fabricGrey, SOLID);
    addBox(group, colliders, 26.3, Y + 1.2, 13.2, 3.15, 0.9, 0.6, M.fabricGrey, SOLID);
    // L-chaise extending West along South side (X: 22.8..26.3, Z: 16.6..19.2) — keeps Z: 19.2..22.5 clear!
    addBox(group, colliders, 22.8, Y + 0.25, 16.6, 3.5, 1.2, 2.6, M.fabricGrey, SOLID);
    addBox(group, colliders, 22.8, Y + 1.45, 18.45, 6.65, 1.65, 0.75, M.fabricGrey, SOLID);
    // Cozy throw pillows & cream blanket
    addBox(group, colliders, 27.9, Y + 1.45, 13.9, 0.52, 1.12, 1.3, M.fabricCream, NO_COL);
    addBox(group, colliders, 27.9, Y + 1.45, 15.6, 0.52, 1.12, 1.3, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 27.9, Y + 1.45, 17.3, 0.52, 1.12, 1.3, M.fabricCream, NO_COL);
    addBox(group, colliders, 24.0, Y + 1.45, 17.75, 1.3, 1.05, 0.52, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 23.1, Y + 1.46, 16.7, 2.0, 0.14, 1.2, M.fabricCream, NO_COL_NS);

    // Modern Round Nesting Coffee Table (travertine + oak)
    addCylinder(23.5, Y + 1.22, 15.1, 1.5, 1.5, 0.14, M.travertine, 0, 0, 24);
    addCylinder(23.5, Y + 0.62, 15.1, 0.44, 0.56, 1.15, M.oakWood, 0, 0, 18);
    addCylinder(21.8, Y + 0.96, 14.1, 0.82, 0.82, 0.12, M.oakWood, 0, 0, 20);
    addCylinder(21.8, Y + 0.48, 14.1, 0.26, 0.3, 0.9, M.darkMetal, 0, 0, 14);
    addBox(group, colliders, 23.05, Y + 1.29, 14.75, 0.9, 0.12, 0.7, bookMats[1], NO_COL_NS);
    addCylinder(24.05, Y + 1.42, 15.45, 0.3, 0.2, 0.25, M.ceramicWhite, 0, 0, 14);

    // Accent Leather Armchair on West side of rug (clear of Suite A door & walkway!)
    addChair(19.6, 15.4, 'E', M.leatherBrown, true);

    // Architectural Oak Bookshelves & Media Credenza on West wall (X: 15.25..16.7, Z: 14.8..21.2)
    // Open oak bookcase (Z: 14.8..18.2, height 8.2 ft)
    addBox(group, colliders, 15.25, Y, 14.8, 1.38, 8.2, 0.14, M.oakWood, SOLID);
    addBox(group, colliders, 15.25, Y, 18.06, 1.38, 8.2, 0.14, M.oakWood, SOLID);
    addBox(group, colliders, 15.25, Y, 14.8, 0.14, 8.2, 3.4, M.oakWood, SOLID);
    addBox(group, colliders, 15.39, Y, 14.94, 1.22, 2.2, 3.12, M.oakWood, SOLID);
    for (let i = 0; i < 4; i++) {
      const sy = Y + 2.2 + i * 1.45;
      addBox(group, colliders, 15.39, sy, 14.94, 1.24, 0.12, 3.12, M.oakWood, NO_COL_NS);
      for (let b = 0; b < 5; b++) {
        const bh = 0.72 + ((i + b) % 3) * 0.14;
        addBox(
          group,
          colliders,
          15.65,
          sy + 0.12,
          15.18 + b * 0.22 + (i % 2) * 1.0,
          0.7,
          bh,
          0.16,
          bookMats[(i + b) % bookMats.length],
          NO_COL_NS,
        );
      }
      addCylinder(16.0, sy + 0.42, i % 2 === 0 ? 17.3 : 15.5, 0.18, 0.15, 0.54, M.ceramicWhite, 0, 0, 12);
    }
    addBox(group, colliders, 15.25, Y + 8.1, 14.8, 1.38, 0.14, 3.4, M.oakWood, NO_COL_NS);

    // Matching Low Oak Media Credenza (Z: 18.2..21.4) + Lounge TV
    addBox(group, colliders, 15.25, Y + 0.2, 18.2, 1.42, 1.8, 3.2, M.oakWood, SOLID);
    addBox(group, colliders, 15.28, Y + 3.4, 18.4, 0.14, 2.35, 2.8, M.darkMetal, NO_COL);
    addBox(group, colliders, 15.42, Y + 3.48, 18.5, 0.06, 2.18, 2.6, tvScreenMat, NO_COL_NS);

    // Framed Minimalist Gallery Art above East L-Sofa (X = 29.74)
    addWallArt(29.72, Y + 4.3, 13.8, 2.2, 2.8, 'W', artMat1);
    addWallArt(29.72, Y + 4.3, 16.5, 2.2, 2.8, 'W', artMat2);

    // Indoor plants brightening the Lounge corners
    addPlant(group, 16.25, Y, 8.7, 0.95);
    addPlant(group, 28.75, Y, 21.1, 0.95);

    // Warm cluster of 2 modern brass pendant lamps over the Lounge coffee table
    addPendantLamp(23.1, 14.8, Y + 5.8);
    addPendantLamp(24.0, 15.4, Y + 6.2);

    // Recessed ceiling downlights (Arrival Lobby + Seating Lounge + NE Study Walkway)
    addPotLight(18.5, 10.0);
    addPotLight(24.5, 10.0);
    addPotLight(29.5, 7.6);
    addPotLight(33.5, 7.6);
    addPotLight(19.5, 18.5);
    addPotLight(26.5, 18.5);
    addCeilingLight(group, lights, 22.5, Y + H - 0.02, 14.5, 1.15, 0xfff3e0, 26);
    addCeilingLight(group, lights, 26.5, Y + H - 0.02, 9.2, 0.75, 0xfff2df, 18);
  }

  // =========================================================================
  // 7. NE STUDY / MEDITATION ALCOVE (X: 33.0..39.5, Z: 0..6.5 — 100% SACRED!)
  // =========================================================================
  {
    // Home Office Desk facing EAST toward the bright NE OTS Daylight Well (Vastu ideal!)
    addBox(group, colliders, 37.25, Y + 2.38, 1.25, 1.95, 0.16, 4.0, M.oakWood, SOLID);
    addBox(group, colliders, 37.35, Y, 1.35, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 39.0, Y, 1.35, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 37.35, Y, 5.05, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 39.0, Y, 5.05, 0.12, 2.38, 0.12, M.darkMetal, NO_COL);
    // Sleek Monitor, Keyboard & Brass Desk Lamp
    addBox(group, colliders, 38.45, Y + 2.54, 2.55, 0.12, 1.22, 1.85, M.darkMetal, NO_COL);
    addBox(group, colliders, 38.4, Y + 2.6, 2.62, 0.05, 1.1, 1.72, tvScreenMat, NO_COL_NS);
    addBox(group, colliders, 37.75, Y + 2.54, 2.95, 0.45, 0.05, 1.05, M.brushedSteel, NO_COL_NS);
    addDeskLamp(38.15, Y + 2.54, 1.75);
    addCylinder(38.25, Y + 2.75, 4.65, 0.14, 0.12, 0.4, M.terracotta, 0, 0, 12);

    // Ergonomic Study Chair facing East (non-colliding so portal entry stays effortless)
    addChair(36.2, 3.25, 'E', M.fabricGrey, false);

    // Slim Oak Bookcase against Lift East wall (X: 33.22..34.22, Z: 0.55..4.1)
    addBox(group, colliders, 33.22, Y, 0.55, 1.0, 7.8, 3.55, M.oakWood, SOLID);
    for (let s = 0; s < 4; s++) {
      const sy = Y + 1.8 + s * 1.45;
      addBox(group, colliders, 34.18, sy, 0.68, 0.08, 0.1, 3.3, M.darkWood, NO_COL_NS);
      for (let b = 0; b < 4; b++) {
        addBox(
          group,
          colliders,
          33.75,
          sy + 0.1,
          0.9 + b * 0.24 + (s % 2) * 1.0,
          0.45,
          0.74,
          0.18,
          bookMats[(s + b) % bookMats.length],
          NO_COL_NS,
        );
      }
    }

    // Serene NE Meditation Floor Mat, Cushion & Warm Brass Diya Lamp (North calm nook)
    addBox(group, colliders, 34.55, Y + 0.01, 0.65, 2.1, 0.06, 1.5, M.fabricCream, NO_COL_NS);
    addCylinder(35.6, Y + 0.26, 1.35, 0.6, 0.64, 0.36, M.fabricTaupe, 0, 0, 18);
    addBox(group, colliders, 35.05, Y, 0.46, 1.1, 0.5, 0.48, M.oakWood, NO_COL);
    addCylinder(35.6, Y + 0.58, 0.7, 0.16, 0.08, 0.16, M.brass, 0, 0, 12);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M.goldGlow);
    flame.position.set(35.6, Y + 0.74, 0.7);
    group.add(flame);

    addPotLight(36.2, 3.2);
    addCeilingLight(group, lights, 36.4, Y + H - 0.02, 3.2, 0.88, 0xfff8eb, 16);
  }

  // =========================================================================
  // 8. COUPLE SUITE B — DRESSING ALCOVE 3 & MASTER BEDROOM 3
  //    Dressing Alcove 3: X 30.0..38.5, Z 6.5..12.5
  //    Master Bedroom 3:  X 30.0..45.0, Z 12.5..22.5
  // =========================================================================
  {
    // --- Dressing Alcove 3 (Illuminated Glass Wardrobes + Dressing Mirror) ---
    // Illuminated Tinted-Glass Wardrobe Bank along Dressing North wall (X: 32.3..35.8, Z: 8.95..10.35)
    // Leaves X: 30.2..32.3 clear for Suite B door swing & Z: 10.35..12.5 wide clear into Master Bed 3!
    addBox(group, colliders, 32.3, Y, 8.95, 3.5, 8.8, 1.32, M.darkWood, SOLID);
    addBox(group, colliders, 32.45, Y + 0.6, 10.16, 3.2, 7.6, 0.08, M.warmGlow, NO_COL_NS);
    for (let sy = 1.6; sy <= 7.2; sy += 1.4) {
      addBox(group, colliders, 32.42, Y + sy, 9.55, 3.26, 0.1, 0.65, M.oakWood, NO_COL_NS);
    }
    addCylinder(34.05, Y + 5.8, 9.9, 0.04, 0.04, 3.15, M.brass, 0, Math.PI / 2, 10);
    addBox(group, colliders, 32.35, Y + 0.1, 10.3, 1.68, 8.6, 0.07, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 34.08, Y + 0.1, 10.3, 1.68, 8.6, 0.07, M.tintedGlass, NO_COL_NS);
    addBox(group, colliders, 32.3, Y, 10.28, 0.1, 8.8, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 34.0, Y, 10.28, 0.1, 8.8, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 35.7, Y, 10.28, 0.1, 8.8, 0.12, M.darkMetal, NO_COL);
    addBox(group, colliders, 33.86, Y + 3.0, 10.38, 0.06, 1.5, 0.06, M.brass, NO_COL_NS);
    addBox(group, colliders, 34.16, Y + 3.0, 10.38, 0.06, 1.5, 0.06, M.brass, NO_COL_NS);

    // Full-Length Backlit Dressing Mirror in North Bath-Vestibule nook (Z = 6.72, X: 36.4..38.1)
    addBox(group, colliders, 36.4, Y + 0.6, 6.7, 1.7, 7.0, 0.06, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 36.5, Y + 0.7, 6.75, 1.5, 6.8, 0.06, M.mirror, NO_COL_NS);

    // Subtle open soffit header beam framing Dressing Alcove 3 -> Master Bedroom 3 transition (Z = 12.5)
    addBox(group, colliders, 30.2, Y + 8.8, 12.35, 8.3, 1.2, 0.35, M.wallWhite, NO_COL_NS);

    // --- Master Bedroom 3 Sleeping Zone (X: 30.0..45.0, Z: 12.5..22.5) ---
    // Backlit Fluted Walnut Feature Wall on East wall (X: 44.32..44.62, Z: 13.4..21.0)
    addBox(group, colliders, 44.46, Y + 3.6, 13.4, 0.16, 6.2, 7.6, M.flutedWood, NO_COL);
    for (let sz = 13.55; sz <= 20.85; sz += 0.28) {
      addBox(group, colliders, 44.36, Y + 3.62, sz, 0.1, 6.15, 0.12, M.darkWood, NO_COL_NS);
    }
    addBox(group, colliders, 44.28, Y + 3.62, 13.5, 0.12, 0.12, 7.4, M.warmGlow, NO_COL_NS);

    // Plush cream area rug beneath King Bed
    addBox(group, colliders, 36.1, Y + 0.005, 13.1, 7.8, 0.04, 8.2, M.fabricCream, NO_COL_NS);

    // Upholstered King Bed (headboard against East wall — facing West, Vastu compliant!)
    addBox(group, colliders, 43.9, Y + 0.15, 12.9, 0.44, 3.5, 8.6, M.fabricTaupe, SOLID);
    addBox(group, colliders, 37.5, Y + 0.35, 14.2, 6.4, 1.0, 6.0, M.oakWood, SOLID);
    addBox(group, colliders, 37.65, Y, 14.35, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    addBox(group, colliders, 37.65, Y, 19.85, 0.22, 0.35, 0.22, M.darkWood, NO_COL);
    // Crisp mattress, duvet, grey throw & layered pillows
    addBox(group, colliders, 37.65, Y + 1.35, 14.32, 6.15, 0.72, 5.76, M.fabricCream, NO_COL);
    addBox(group, colliders, 37.58, Y + 1.38, 14.24, 2.0, 0.74, 5.92, M.fabricGrey, NO_COL);
    addBox(group, colliders, 43.15, Y + 2.05, 14.55, 0.62, 1.12, 2.4, M.fabricCream, NO_COL);
    addBox(group, colliders, 43.15, Y + 2.05, 17.25, 0.62, 1.12, 2.4, M.fabricCream, NO_COL);
    addBox(group, colliders, 42.58, Y + 2.05, 14.9, 0.44, 0.88, 1.85, M.fabricTaupe, NO_COL);
    addBox(group, colliders, 42.58, Y + 2.05, 17.5, 0.44, 0.88, 1.85, M.fabricTaupe, NO_COL);

    // Twin Floating Oak Nightstands + Warm Lamps & Brass Pendants
    addBox(group, colliders, 42.35, Y + 0.95, 12.75, 1.5, 0.75, 1.25, M.oakWood, SOLID);
    addBox(group, colliders, 42.35, Y + 0.95, 20.4, 1.5, 0.75, 1.25, M.oakWood, SOLID);
    for (const lz of [13.35, 21.0]) {
      addCylinder(43.1, Y + 2.0, lz, 0.14, 0.18, 0.6, M.ceramicWhite, 0, 0, 14);
      addCylinder(43.1, Y + 2.5, lz, 0.25, 0.32, 0.48, M.goldGlow, 0, 0, 14);
    }
    addPendantLamp(43.1, 13.35, Y + 4.3);
    addPendantLamp(43.1, 21.0, Y + 4.3);

    // Low Oak TV Unit + 60" Wall-Mounted TV on West wall (X: 30.25..31.75, Z: 14.6..19.4)
    addBox(group, colliders, 30.35, Y, 14.8, 1.25, 0.22, 4.4, M.darkWood, NO_COL);
    addBox(group, colliders, 30.25, Y + 0.22, 14.6, 1.5, 1.55, 4.8, M.oakWood, SOLID);
    addBox(group, colliders, 30.28, Y + 3.4, 14.95, 0.16, 2.55, 4.1, M.darkMetal, NO_COL);
    addBox(group, colliders, 30.42, Y + 3.48, 15.05, 0.06, 2.38, 3.9, tvScreenMat, NO_COL_NS);
    addBox(group, colliders, 30.7, Y + 1.77, 15.1, 0.72, 0.14, 0.9, bookMats[0], NO_COL_NS);

    // Study Desk & Chair in SW nook of Master Suite 3 (X: 30.4..34.0, Z: 20.35..22.05; clear of X: 35.0..40.4 slider!)
    addBox(group, colliders, 30.4, Y + 2.35, 20.35, 3.55, 0.15, 1.65, M.oakWood, SOLID);
    addBox(group, colliders, 30.5, Y, 20.45, 0.12, 2.35, 1.45, M.darkMetal, NO_COL);
    addBox(group, colliders, 33.75, Y, 20.45, 0.12, 2.35, 1.45, M.darkMetal, NO_COL);
    addBox(group, colliders, 31.55, Y + 2.5, 20.9, 1.05, 0.06, 0.72, M.brushedSteel, NO_COL_NS);
    addBox(group, colliders, 31.55, Y + 2.54, 21.56, 1.05, 0.68, 0.05, M.darkMetal, NO_COL_NS);
    addDeskLamp(33.2, Y + 2.5, 21.25);
    addChair(32.15, 19.55, 'S', M.fabricGrey, false);

    // Framed Wall Art on Bath 3 South wall (Z = 12.74, X: 39.4..42.4)
    addWallArt(39.4, Y + 4.1, 12.72, 3.0, 2.6, 'S', artMat3);

    // Indoor corner palm in SE balcony corner
    addPlant(group, 43.3, Y, 21.4, 0.88);

    // Coffered Tray Ceiling + warm lighting in Master Suite 3 + Dressing Alcove 3
    addBox(group, colliders, 30.3, Y + H - 0.45, 12.75, 14.3, 0.45, 0.9, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 30.3, Y + H - 0.45, 21.35, 14.3, 0.45, 0.9, M.wallWhite, NO_COL_NS);
    addBox(group, colliders, 31.2, Y + H - 0.35, 13.65, 12.5, 0.08, 0.08, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 31.2, Y + H - 0.35, 21.27, 12.5, 0.08, 0.08, M.warmGlow, NO_COL_NS);

    addPotLight(34.5, 11.2);
    addPotLight(34.0, 15.2);
    addPotLight(41.0, 15.2);
    addPotLight(34.0, 19.8);
    addPotLight(41.0, 19.8);
    addCeilingLight(group, lights, 34.5, Y + H - 0.02, 10.6, 0.65, 0xfff0d9, 14);
    addCeilingLight(group, lights, 37.5, Y + H - 0.02, 17.2, 1.0, 0xfff1dc, 22);
  }

  // =========================================================================
  // 9. ATTACHED MASTER BATH 3 (EN-SUITE EAST: X 38.5..45.0, Z 6.5..12.5)
  //    Strictly outside NE corner (Z=0..6.5) & off Floor 2 Kitchen stove!
  // =========================================================================
  {
    // Veined marble wall cladding on North, East & South walls
    addBox(group, colliders, 38.72, Y, 6.72, 5.9, H, 0.08, M.bathroomTile, NO_COL_NS);
    addBox(group, colliders, 44.58, Y, 6.75, 0.08, H, 5.55, M.bathroomTile, NO_COL_NS);
    addBox(group, colliders, 38.72, Y, 12.24, 5.9, H, 0.08, M.bathroomTile, NO_COL_NS);

    // Marble Sink Vanity & Backlit Mirror on East-North wall (X: 43.1..44.55, Z: 6.85..9.15)
    addBox(group, colliders, 43.15, Y + 1.15, 6.85, 1.4, 1.55, 2.3, M.oakWood, SOLID);
    addBox(group, colliders, 43.08, Y + 2.7, 6.8, 1.5, 0.16, 2.4, M.quartz, SOLID);
    addCylinder(43.78, Y + 3.04, 8.0, 0.48, 0.38, 0.36, M.ceramicWhite, 0, 0, 16);
    addCylinder(44.28, Y + 3.2, 8.0, 0.045, 0.05, 0.65, M.brass, 0, 0, 10);
    addBox(group, colliders, 43.9, Y + 3.48, 7.96, 0.38, 0.07, 0.08, M.brass, NO_COL_NS);
    addBox(group, colliders, 44.5, Y + 3.65, 7.0, 0.06, 2.95, 2.0, M.warmGlow, NO_COL_NS);
    addBox(group, colliders, 44.45, Y + 3.75, 7.1, 0.06, 2.75, 1.8, M.mirror, NO_COL_NS);

    // Walk-in Glass Rain Shower Enclosure in SE corner of Bath 3 (X: 41.9..44.55, Z: 9.35..12.22)
    addBox(group, colliders, 41.9, Y, 9.35, 2.65, 0.09, 2.87, M.graniteFloor, NO_COL_NS);
    addBox(group, colliders, 44.15, Y + 0.095, 9.75, 0.14, 0.02, 2.0, M.brushedSteel, NO_COL_NS);
    // Frameless glass shower screen along X=41.9 (Z: 10.45..12.22, open walk-in entry at Z: 9.35..10.45)
    addBox(group, colliders, 41.9, Y + 0.05, 10.45, 0.08, 7.15, 1.77, M.glass, SOLID);
    addBox(group, colliders, 41.88, Y + 7.18, 9.35, 0.12, 0.1, 2.87, M.brass, NO_COL);
    // Brass Overhead Rain Shower Head & Illuminated Shampoo Niche on East wall
    addBox(group, colliders, 43.4, Y + 7.2, 10.8, 1.15, 0.07, 0.07, M.brass, NO_COL_NS);
    addCylinder(43.45, Y + 7.12, 10.83, 0.38, 0.4, 0.08, M.brass, 0, 0, 14);
    addCylinder(44.48, Y + 3.8, 10.83, 0.15, 0.15, 0.1, M.brass, 0, Math.PI / 2, 12);
    addBox(group, colliders, 44.44, Y + 4.2, 11.35, 0.14, 0.95, 0.72, M.warmGlow, NO_COL_NS);

    // Wall-Hung Ceramic WC on North wall (X: 40.3..41.7, Z: 6.76..8.1, cleanly below frosted NE OTS exhaust window!)
    addBox(group, colliders, 40.15, Y, 6.76, 1.7, 3.45, 0.5, M.bathroomTile, SOLID);
    addBox(group, colliders, 40.75, Y + 2.8, 7.26, 0.5, 0.34, 0.05, M.brushedSteel, NO_COL_NS);
    addBox(group, colliders, 40.5, Y + 0.55, 7.22, 1.0, 0.95, 1.05, M.ceramicWhite, SOLID);
    addCylinder(41.0, Y + 1.52, 7.82, 0.48, 0.44, 0.14, M.ceramicWhite, 0, 0, 16);

    addPotLight(40.8, 9.6);
    addPotLight(43.2, 10.8);
    addCeilingLight(group, lights, 41.6, Y + H - 0.02, 9.5, 0.75, 0xfff7eb, 14);
  }

  // =========================================================================
  // 10. SOUTH BALCONIES FURNISHING (Z: 22.5..26.0)
  // =========================================================================
  {
    // --- SW Master Balcony 2 (X: 0..15.0, Z: 22.5..26.0) — slider at X: 5.6..11.0 clear! ---
    addChair(2.9, 24.15, 'E', M.fabricCream, true);
    addCylinder(4.35, Y + 1.25, 24.25, 0.58, 0.58, 0.1, M.travertine, 0, 0, 16);
    addCylinder(4.35, Y + 0.62, 24.25, 0.12, 0.24, 1.2, M.darkMetal, 0, 0, 12);
    addPlant(group, 1.35, Y, 24.45, 1.0);
    addPlant(group, 13.55, Y, 24.45, 0.95);

    // --- Central South Balcony (X: 15.0..30.0, Z: 22.5..26.0) — slider at X: 19.8..25.8 clear! ---
    addChair(17.4, 24.15, 'E', M.fabricGrey, true);
    addCylinder(18.8, Y + 1.25, 24.2, 0.52, 0.52, 0.1, M.oakWood, 0, 0, 16);
    addCylinder(18.8, Y + 0.62, 24.2, 0.1, 0.22, 1.2, M.darkMetal, 0, 0, 12);
    addChair(27.5, 24.15, 'W', M.fabricGrey, true);
    addPlant(group, 16.05, Y, 24.5, 0.9);
    addPlant(group, 28.85, Y, 24.5, 0.95);

    // --- SE Master Balcony 3 (X: 30.0..45.0, Z: 22.5..26.0) — slider at X: 35.0..40.4 clear! ---
    addChair(32.5, 24.15, 'E', M.fabricTaupe, true);
    addCylinder(33.95, Y + 1.25, 24.25, 0.56, 0.56, 0.1, M.travertine, 0, 0, 16);
    addCylinder(33.95, Y + 0.62, 24.25, 0.12, 0.24, 1.2, M.darkMetal, 0, 0, 12);
    addPlant(group, 31.1, Y, 24.5, 0.95);
    addPlant(group, 43.4, Y, 24.5, 1.0);

    // Exterior balcony soffit pot-lights
    addPotLight(7.5, 24.2);
    addPotLight(22.5, 24.2);
    addPotLight(37.5, 24.2);
  }

  // =========================================================================
  // 11. ACCURATE V2 ROOM ZONES FOR LIVE HUD & VASTU DETECTION
  // =========================================================================
  const roomZones = [
    {
      name: 'Master Suite 2 (Couple A · Left Wing)',
      floor: 'second',
      x: 0,
      z: 7.5,
      w: 15.0,
      d: 15.0,
      vastu: 'SW (Nairutya) ★ BEST',
    },
    {
      name: 'Master Bath 2 (En-Suite)',
      floor: 'second',
      x: 0,
      z: 0,
      w: 7.5,
      d: 7.5,
      vastu: 'NW (Vayavya) ★ BEST',
    },
    {
      name: 'Walk-in Wardrobe 2',
      floor: 'second',
      x: 11.0,
      z: 0,
      w: 3.0,
      d: 7.5,
      vastu: 'NNW / West ✓',
    },
    {
      name: 'Central Family Lounge (15\' Privacy Buffer)',
      floor: 'second',
      x: 15.0,
      z: 7.5,
      w: 15.0,
      d: 15.0,
      vastu: 'Open Brahmasthan ★ V2 FIX',
    },
    {
      name: 'NE Study / Meditation Alcove',
      floor: 'second',
      x: 33.0,
      z: 0,
      w: 6.5,
      d: 6.5,
      vastu: 'NE (Ishanya) ★ BEST',
    },
    {
      name: 'Master Suite 3 (Couple B · Right Wing)',
      floor: 'second',
      x: 30.0,
      z: 12.5,
      w: 15.0,
      d: 10.0,
      vastu: 'East / SE ★ V2 FIX',
    },
    {
      name: 'Dressing Alcove 3 (Inside Suite B)',
      floor: 'second',
      x: 30.0,
      z: 6.5,
      w: 8.5,
      d: 6.0,
      vastu: 'East ✓',
    },
    {
      name: 'Master Bath 3 (En-Suite · East)',
      floor: 'second',
      x: 38.5,
      z: 6.5,
      w: 6.5,
      d: 6.0,
      vastu: 'East (Outside NE & Off Stove) ✓',
    },
    {
      name: 'SW Master Balcony 2',
      floor: 'second',
      x: 0,
      z: 22.5,
      w: 15.0,
      d: 3.5,
      vastu: 'SW Front',
    },
    {
      name: 'Central Lounge Balcony',
      floor: 'second',
      x: 15.0,
      z: 22.5,
      w: 15.0,
      d: 3.5,
      vastu: 'South Front',
    },
    {
      name: 'SE Master Balcony 3',
      floor: 'second',
      x: 30.0,
      z: 22.5,
      w: 15.0,
      d: 3.5,
      vastu: 'SE Front',
    },
    {
      name: 'NW OTS Shaft',
      floor: 'second',
      x: 7.5,
      z: 0,
      w: 3.5,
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
