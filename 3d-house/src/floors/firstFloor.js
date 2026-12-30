/**
 * V2 1st Floor (Floor 2 — Main Residence) 3D Builder — Spacious & Private Vastu Plan
 * Coordinates: 1 unit = 1 ft; X: 0..45 (West->East), Z: 0..26 (North->South Road)
 * Finished Floor Elevation: helpers.FLOOR_Y.first (11.0 ft), Clear Height: 10.0 ft
 *
 * V2 Architectural Upgrades:
 *  - Wide 4'-6" deep External Lift & Stair Arrival Lobby (X: 14.5..33.0, Z: 7.5..12.0)
 *    enclosed by solid wall at X=33.0 (Z: 6.5..12.0) & Z=12.0 with a lockable 4'-6"
 *    Grand Dynamic Double Teak Main Entrance Door (f1_main_door at X=28.25, Z=12.0).
 *  - NO Common Bathroom / Powder Room — X: 11.0..14.0, Z: 0..7.5 reclaimed as
 *    Bedroom 1's dedicated Walk-in Wardrobe Closet.
 *  - Grand Spacious Open Living Hall (X: 14.5..33.0, Z: 12.0..22.5) + Single 6-Seater
 *    East Dining Area (X: 33.0..45.0, Z: 6.5..14.0) + Sleek L-Shaped SE Open Kitchen
 *    (X: 33.0..45.0, Z: 14.0..22.5) with ZERO bulky island / 2nd dining table.
 *  - Private SW Bedroom 1 (X: 0..14.5, Z: 7.5..22.5, 217 sq.ft.) with dynamic door at
 *    front-South (X=14.5, Z=19.5) away from stairs, fluted-wood privacy screen shielding
 *    the SW King bed from sightlines, and direct en-suite NW Attached Bath 1 (X: 0..7.5, Z: 0..7.5).
 *  - Dynamic sliding glass balcony doors along Z=22.5 to SW, Living, and SE Utility Balconies.
 */

export function buildFirstFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'firstFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  const yBase = helpers.FLOOR_Y.first; // 11.0 ft
  const H = 10.0; // Clear ceiling height (11.0 -> 21.0)
  const ceilY = yBase + H; // 21.0 ft
  const M = helpers.MATERIALS;

  const box = (x, y, z, w, h, d, mat, opts) =>
    helpers.addBox(group, colliders, x, y, z, w, h, d, mat, opts);

  const wall = (cfg) =>
    helpers.addWallWithOpening(group, colliders, {
      yBase,
      height: H,
      thickness: 0.4,
      material: M.wallWarm,
      ...cfg,
    });

  const door = (cfg) => {
    if (typeof helpers.addDynamicDoor === 'function') {
      return helpers.addDynamicDoor(group, colliders, interactables, {
        y: yBase,
        floor: 'first',
        startOpen: false,
        ...cfg,
      });
    }
    return null;
  };

  // Helper for placing non-colliding Three.js primitive details cleanly
  const addMesh = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = true, receive = true) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  };

  // =========================================================================
  // 1. STRUCTURAL FLOOR SLABS (0.5 ft thick below yBase; ALL 4 V2 VOIDS CLEAR!)
  // Voids excluded:
  //   - NW OTS Shaft:        X:  7.5..11.0, Z: 0.0..6.0
  //   - Clockwise Staircase: X: 14.0..26.5, Z: 0.0..7.5
  //   - MRL Lift Shaft:      X: 27.5..33.0, Z: 0.0..6.5
  //   - NE OTS Daylight Well:X: 39.5..45.0, Z: 0.0..6.5
  // =========================================================================
  const slabOpts = { collide: false, castShadow: false, receiveShadow: true };
  const slabY = yBase - 0.5;
  const slabT = 0.5;

  // NW Attached Bath 1 (X: 0..7.5, Z: 0..7.5)
  box(0.0, slabY, 0.0, 7.5, slabT, 7.5, M.bathroomTile, slabOpts);
  // South strip below NW OTS serving as Bedroom 1 Dressing Vanity Niche (X: 7.5..11.0, Z: 6.0..7.5)
  box(7.5, slabY, 6.0, 3.5, slabT, 1.5, M.oakWood, slabOpts);
  // Walk-in Wardrobe 1 (reclaimed from removed common bath: X: 11.0..14.0, Z: 0..7.5)
  box(11.0, slabY, 0.0, 3.0, slabT, 7.5, M.oakWood, slabOpts);

  // SW Bedroom 1 (X: 0..14.5, Z: 7.5..22.5)
  box(0.0, slabY, 7.5, 14.5, slabT, 15.0, M.oakWood, slabOpts);

  // 1'-0" Structural Pillar Strip between Stairs (26.5) and Lift (27.5)
  box(26.5, slabY, 0.0, 1.0, slabT, 6.5, M.concrete, slabOpts);
  // Marble Lift Arrival Threshold Strip (X: 26.5..33.0, Z: 6.5..7.5)
  box(26.5, slabY, 6.5, 6.5, slabT, 1.0, M.marbleFloor, slabOpts);

  // Wide External Lift & Stair Arrival Lobby (X: 14.5..33.0, Z: 7.5..12.0)
  box(14.5, slabY, 7.5, 18.5, slabT, 4.5, M.marbleFloor, slabOpts);
  // Grand Spacious Living Hall (X: 14.5..33.0, Z: 12.0..22.5)
  box(14.5, slabY, 12.0, 18.5, slabT, 10.5, M.marbleFloor, slabOpts);

  // NE Sacred Pooja / Mandir (X: 33.0..39.5, Z: 0..6.5)
  box(33.0, slabY, 0.0, 6.5, slabT, 6.5, M.marbleFloor, slabOpts);
  // East Dining Area — Single 6-Seater (X: 33.0..45.0, Z: 6.5..14.0)
  box(33.0, slabY, 6.5, 12.0, slabT, 7.5, M.marbleFloor, slabOpts);
  // Sleek L-Shaped SE Open Kitchen (X: 33.0..45.0, Z: 14.0..22.5)
  box(33.0, slabY, 14.0, 12.0, slabT, 8.5, M.marbleFloor, slabOpts);

  // South Balconies finish deck layers (inset sub-slab + top plank/tile finish to prevent Z-fighting)
  box(0.15, yBase - 0.44, 22.55, 44.7, 0.4, 3.25, M.concrete, slabOpts);
  const deckPlankCount = 9;
  const plankD = 3.0 / deckPlankCount;
  for (let i = 0; i < deckPlankCount; i++) {
    const pz = 22.65 + i * plankD;
    box(0.25, yBase + 0.01, pz, 14.05, 0.04, plankD - 0.04, M.oakWood, slabOpts);
    box(14.7, yBase + 0.01, pz, 18.1, 0.04, plankD - 0.04, M.oakWood, slabOpts);
  }
  // Anti-skid granite finish for SE Kitchen Utility Balcony (X: 33.2..44.6)
  box(33.2, yBase + 0.01, 22.6, 11.4, 0.04, 3.1, M.graniteFloor, slabOpts);

  // =========================================================================
  // 2. INTERNAL PARTITION WALLS, ENCLOSED MAIN ENTRANCE & DYNAMIC DOORS
  // (West X=0, East X=45, North Z=0 exterior shell walls are built by engine)
  // =========================================================================

  // --- A. EXTERNAL LIFT & STAIR ARRIVAL LOBBY ENCLOSURE (X: 14.5..33.0, Z: 7.5..12.0) ---
  // Main Entrance Wall along Z = 12.0 (X: 14.5..33.0) with 4'-6" Grand Double Door opening at X: 26.0..30.5
  wall({
    x1: 14.5,
    z1: 12.0,
    x2: 33.0,
    z2: 12.0,
    thickness: 0.45,
    openings: [
      { offset: 11.5, width: 4.5, bottom: 0, height: 7.6, kind: 'door' }, // X: 26.0..30.5
    ],
  });

  // GRAND 4'-6" WIDE DYNAMIC DOUBLE TEAK MAIN ENTRANCE DOOR (LOCKABLE FRONT DOOR!)
  door({
    id: 'f1_main_door',
    label: 'Main Entrance Double Door',
    x: 28.25,
    y: yBase,
    z: 12.0,
    width: 4.5,
    height: 7.6,
    axis: 'x',
    style: 'double',
    swingDir: 1,
    material: M.darkWood,
    startOpen: false,
    floor: 'first',
  });

  // Decorative Carved Teak Main Entrance Portal Trim & Lobby Sconces (clear of X: 26.0..30.5 doorway!)
  box(25.55, yBase, 11.72, 0.42, 8.2, 0.56, M.flutedWood, { collide: false });
  box(30.53, yBase, 11.72, 0.42, 8.2, 0.56, M.flutedWood, { collide: false });
  box(25.55, yBase + 7.65, 11.72, 5.4, 0.55, 0.56, M.darkWood, { collide: false });
  box(25.65, yBase + 7.62, 11.7, 5.2, 0.08, 0.08, M.brass, { collide: false });
  // Brass doorstep threshold bar & woven welcome mat in Lobby
  box(26.0, yBase + 0.01, 11.9, 4.5, 0.04, 0.2, M.brass, { collide: false, castShadow: false });
  box(26.65, yBase + 0.015, 10.65, 3.2, 0.04, 1.15, M.fabricTaupe, { collide: false, castShadow: false });
  box(26.8, yBase + 0.02, 10.78, 2.9, 0.035, 0.88, M.darkWood, { collide: false, castShadow: false });
  // Warm brass wall sconces flanking Main Entrance Door on Lobby side (Z = 11.68)
  for (const sx of [25.15, 31.35]) {
    box(sx - 0.14, yBase + 5.2, 11.66, 0.28, 1.05, 0.14, M.brass, { collide: false });
    box(sx - 0.08, yBase + 5.32, 11.58, 0.16, 0.82, 0.12, M.warmGlow, { collide: false, castShadow: false });
  }
  // Brass Residence Nameplate on Lobby side beside Main Entrance
  box(31.05, yBase + 4.35, 11.68, 0.95, 0.45, 0.06, M.darkWood, { collide: false });
  box(31.12, yBase + 4.42, 11.65, 0.81, 0.31, 0.04, M.brass, { collide: false });

  // 100% SOLID East Lobby Wall along X = 33.0 (Z: 6.4..12.22) — ZERO bypass gap into Dining/Pooja!
  wall({
    x1: 33.0,
    z1: 6.4,
    x2: 33.0,
    z2: 12.22,
    thickness: 0.45,
    openings: [],
  });
  // Framed architectural wall art on Lobby face of East wall (X = 32.72, non-blocking)
  box(32.7, yBase + 3.4, 8.2, 0.08, 3.2, 2.6, M.darkWood, { collide: false });
  box(32.68, yBase + 3.55, 8.35, 0.04, 2.9, 2.3, M.travertine, { collide: false });
  box(32.66, yBase + 4.2, 8.8, 0.04, 1.6, 1.4, M.brass, { collide: false });

  // Sleek Glass & Oak Stairwell Safety Railing along Z = 7.5 (X: 14.5..23.2; leaves X: 23.2..26.5 OPEN for stairs!)
  box(14.5, yBase, 7.36, 8.7, 0.35, 0.28, M.marbleFloor, { collide: true, tag: 'stair-curb' });
  box(14.55, yBase + 0.35, 7.46, 8.6, 2.85, 0.08, M.glass, { collide: true, castShadow: false, tag: 'stair-railing' });
  box(14.5, yBase + 3.2, 7.38, 8.75, 0.14, 0.24, M.oakWood, { collide: true, tag: 'stair-handrail' });
  for (const px of [14.6, 17.4, 20.2, 23.1]) {
    box(px - 0.06, yBase + 0.35, 7.42, 0.12, 2.88, 0.16, M.darkMetal, { collide: false });
  }

  // Compact Lobby Seating Bench & Potted Palm at far West end of Arrival Lobby (X: 14.78..16.25, Z: 8.3..11.2)
  box(14.8, yBase + 0.35, 8.5, 1.35, 0.95, 2.6, M.darkWood, { collide: true, tag: 'lobby-bench' });
  box(14.82, yBase + 1.3, 8.55, 1.3, 0.28, 2.5, M.fabricTaupe, { collide: false });
  helpers.addPlant(group, 15.4, yBase, 11.15, 0.85);
  // Arrival Lobby recessed ceiling lights
  helpers.addCeilingLight(group, lights, 19.0, ceilY - 0.18, 9.75, 0.85, 0xfff2dc, 18);
  helpers.addCeilingLight(group, lights, 28.25, ceilY - 0.18, 9.75, 0.95, 0xfff2dc, 20);

  // --- B. BEDROOM 1 / LIVING HALL & LOBBY PARTITION (X = 14.5, Z: 7.5..22.5) ---
  // Door placed near front-South (z = 19.5, Z: 17.9..21.1) COMPLETELY AWAY from Stairs & Main Entrance!
  wall({
    x1: 14.5,
    z1: 7.5,
    x2: 14.5,
    z2: 22.5,
    openings: [
      { offset: 10.4, width: 3.2, bottom: 0, height: 7.5, kind: 'door' }, // Z: 17.9..21.1
    ],
  });
  door({
    id: 'f1_bed1_door',
    label: 'Bedroom 1 Door',
    x: 14.5,
    y: yBase,
    z: 19.5,
    width: 3.2,
    height: 7.5,
    axis: 'z',
    style: 'single',
    swingDir: -1,
    material: M.darkWood,
    startOpen: false,
    floor: 'first',
  });
  // Full-height rich walnut doorway surround on Living Hall / Bedroom 1 threshold
  box(14.24, yBase, 17.58, 0.52, H - 0.1, 0.3, M.darkWood, { collide: false });
  box(14.24, yBase, 21.12, 0.52, H - 0.1, 0.3, M.darkWood, { collide: false });
  box(14.24, yBase + 7.54, 17.58, 0.52, H - 7.64, 3.84, M.darkWood, { collide: false });

  // Structural corner closure cap connecting Staircase West wall (X=14.0) to Bedroom 1 East wall (X=14.5) at Z=7.5
  box(13.8, yBase, 7.3, 0.9, H, 0.4, M.wallWarm, { collide: true, tag: 'wall-corner-cap' });

  // --- C. WALK-IN WARDROBE 1, NW OTS & ATTACHED BATH 1 PARTITIONS ---
  // Walk-in Wardrobe 1 East Wall separating from Staircase (X = 14.0, Z: 0.4..7.5)
  wall({ x1: 14.0, z1: 0.4, x2: 14.0, z2: 7.5, material: M.wallWarm, openings: [] });

  // NW OTS Shaft Enclosure (X: 7.5..11.0, Z: 0.4..6.0)
  // West wall (Bath 1 / NW OTS) with frosted exhaust window
  wall({
    x1: 7.5,
    z1: 0.4,
    x2: 7.5,
    z2: 7.5,
    material: M.wallWhite,
    openings: [
      { offset: 1.2, width: 2.8, bottom: 4.8, height: 2.8, kind: 'window' }, // Z: 1.6..4.4
    ],
  });
  // East wall (NW OTS / Walk-in Wardrobe 1)
  wall({ x1: 11.0, z1: 0.4, x2: 11.0, z2: 6.0, material: M.wallWhite, openings: [] });
  // South wall of NW OTS (backs Bedroom 1 Dressing Niche at Z = 6.0)
  wall({ x1: 7.5, z1: 6.0, x2: 11.0, z2: 6.0, material: M.wallWarm, openings: [] });

  // Attached Bath 1 South Wall (Z = 7.5, X: 0.4..7.5) with Dynamic Bath Door at x = 3.8!
  wall({
    x1: 0.4,
    z1: 7.5,
    x2: 7.5,
    z2: 7.5,
    openings: [
      { offset: 1.9, width: 3.0, bottom: 0, height: 7.4, kind: 'door' }, // X: 2.3..5.3
    ],
  });
  door({
    id: 'f1_bath1_door',
    label: 'Attached Bath 1 Door',
    x: 3.8,
    y: yBase,
    z: 7.5,
    width: 3.0,
    height: 7.4,
    axis: 'x',
    style: 'single',
    swingDir: -1,
    material: M.oakWood,
    startOpen: false,
    floor: 'first',
  });

  // Walk-in Wardrobe 1 Walnut Archway Header at Z = 7.5 (X: 11.0..14.0 — open walkable closet!)
  box(11.0, yBase + 7.9, 7.32, 3.0, H - 7.9, 0.36, M.wallWarm, { collide: false });
  box(11.0, yBase + 7.82, 7.28, 3.0, 0.12, 0.44, M.darkWood, { collide: false });

  // --- D. SOUTH FACADE GLAZING & DYNAMIC SLIDING GLASS BALCONY DOORS (Z = 22.5) ---
  // 1. SW Bedroom 1 South Wall + Dynamic Sliding Glass Balcony Door
  wall({
    x1: 0.4,
    z1: 22.5,
    x2: 14.5,
    z2: 22.5,
    openings: [
      { offset: 2.6, width: 6.4, bottom: 0, height: 8.2, kind: 'door' }, // X: 3.0..9.4
    ],
  });
  door({
    id: 'f1_bal1_slider',
    label: 'Bedroom 1 Balcony Sliding Door',
    x: 6.2,
    y: yBase,
    z: 22.5,
    width: 6.4,
    height: 8.2,
    axis: 'x',
    style: 'sliding',
    swingDir: 1,
    startOpen: false,
    floor: 'first',
  });
  // Sheer cream curtains flanking Bedroom 1 sliding door
  box(2.15, yBase + 0.15, 22.05, 0.85, 8.4, 0.22, M.fabricCream, { collide: false });
  box(9.45, yBase + 0.15, 22.05, 0.85, 8.4, 0.22, M.fabricCream, { collide: false });

  // 2. Living Hall South Glazing + Dynamic Sliding Glass Balcony Door
  wall({
    x1: 14.5,
    z1: 22.5,
    x2: 33.0,
    z2: 22.5,
    openings: [
      { offset: 0.8, width: 4.4, bottom: 0, height: 8.4, kind: 'glass' }, // X: 15.3..19.7
      { offset: 5.5, width: 6.6, bottom: 0, height: 8.4, kind: 'door' },  // X: 20.0..26.6
      { offset: 12.4, width: 5.2, bottom: 0, height: 8.4, kind: 'glass' }, // X: 26.9..32.1
    ],
  });
  door({
    id: 'f1_bal_living_slider',
    label: 'Living Hall Balcony Sliding Door',
    x: 23.3,
    y: yBase,
    z: 22.5,
    width: 6.6,
    height: 8.4,
    axis: 'x',
    style: 'sliding',
    swingDir: 1,
    startOpen: false,
    floor: 'first',
  });
  // Floor-to-ceiling warm linen curtains flanking Living Hall glass wall
  box(14.72, yBase + 0.12, 22.0, 0.82, 8.7, 0.26, M.fabricCream, { collide: false });
  box(31.95, yBase + 0.12, 22.0, 0.82, 8.7, 0.26, M.fabricCream, { collide: false });

  // 3. SE Kitchen South Wall + Dynamic Sliding Glass Door to SE Utility Balcony + Window
  wall({
    x1: 33.0,
    z1: 22.5,
    x2: 44.6,
    z2: 22.5,
    openings: [
      { offset: 1.0, width: 4.2, bottom: 0, height: 7.8, kind: 'door' },    // X: 34.0..38.2
      { offset: 6.0, width: 4.4, bottom: 3.4, height: 4.4, kind: 'window' }, // X: 39.0..43.4
    ],
  });
  door({
    id: 'f1_bal_utility_slider',
    label: 'Utility Balcony Sliding Door',
    x: 36.1,
    y: yBase,
    z: 22.5,
    width: 4.2,
    height: 7.8,
    axis: 'x',
    style: 'sliding',
    swingDir: 1,
    startOpen: false,
    floor: 'first',
  });

  // --- E. NE POOJA & NE OTS DAYLIGHT COURTYARD GLAZING ---
  // Clear glass partition between NE Pooja & NE OTS Courtyard (X = 39.5, Z: 0.4..6.5)
  wall({
    x1: 39.5,
    z1: 0.4,
    x2: 39.5,
    z2: 6.5,
    material: M.wallWarm,
    openings: [
      { offset: 0.6, width: 4.8, bottom: 0.3, height: 8.5, kind: 'glass' },
    ],
  });
  box(39.36, yBase + 0.3, 1.0, 0.28, 8.5, 0.1, M.darkMetal, { collide: false });
  box(39.36, yBase + 0.3, 3.4, 0.28, 8.5, 0.08, M.darkMetal, { collide: false });
  box(39.36, yBase + 0.3, 5.75, 0.28, 8.5, 0.1, M.darkMetal, { collide: false });

  // Clear glass curtain wall between East Dining Area & NE OTS Courtyard (Z = 6.5, X: 39.5..44.6)
  wall({
    x1: 39.5,
    z1: 6.5,
    x2: 44.6,
    z2: 6.5,
    material: M.wallWarm,
    openings: [
      { offset: 0.5, width: 4.1, bottom: 0.2, height: 8.6, kind: 'glass' },
    ],
  });
  box(40.0, yBase + 3.45, 6.32, 4.1, 0.1, 0.16, M.darkMetal, { collide: false });
  box(39.32, yBase + 3.45, 1.0, 0.16, 0.1, 4.8, M.darkMetal, { collide: false });

  // --- F. BALCONY PRIVACY DIVIDERS ---
  // Fluted wood divider between SW Bedroom 1 Balcony and Living Hall Balcony (X = 14.5)
  box(14.38, yBase + 0.05, 22.65, 0.24, 4.4, 2.95, M.flutedWood, { collide: true });
  // Full-height privacy wall shielding SE Kitchen Utility Balcony from Living Balcony (X = 33.0)
  wall({ x1: 33.0, z1: 22.6, x2: 33.0, z2: 25.6, thickness: 0.35, height: 9.8, openings: [] });

  // =========================================================================
  // 3. GRAND SPACIOUS LIVING HALL (X: 14.5..33.0, Z: 12.0..22.5)
  //    Flows seamlessly East into Dining & Open Kitchen (30'-6" open span!)
  // =========================================================================

  // --- Fluted-Wood & Travertine Backlit TV Unit on North Wall (Z = 12.22, X: 16.5..24.5) ---
  box(16.5, yBase + 6.75, 12.23, 8.0, 3.15, 0.16, M.flutedWood, { collide: false });
  box(16.5, yBase, 12.23, 8.0, 2.25, 0.16, M.flutedWood, { collide: false });
  box(16.5, yBase + 2.25, 12.23, 0.52, 4.5, 0.18, M.flutedWood, { collide: false });
  box(23.98, yBase + 2.25, 12.23, 0.52, 4.5, 0.18, M.flutedWood, { collide: false });
  // Book-matched travertine stone center slabs
  box(17.02, yBase + 2.3, 12.25, 2.0, 4.4, 0.22, M.travertine, { collide: false });
  box(19.08, yBase + 2.3, 12.27, 2.84, 4.4, 0.22, M.travertine, { collide: false });
  box(21.98, yBase + 2.3, 12.25, 2.0, 4.4, 0.22, M.travertine, { collide: false });
  // Warm LED backlight cove strips top & bottom of travertine feature wall
  box(16.98, yBase + 6.72, 12.3, 7.04, 0.08, 0.1, M.warmGlow, { collide: false, castShadow: false });
  box(16.98, yBase + 2.22, 12.3, 7.04, 0.08, 0.1, M.warmGlow, { collide: false, castShadow: false });

  // Sleek 65" OLED Flatscreen TV + Soundbar
  box(18.5, yBase + 3.1, 12.5, 4.0, 2.35, 0.12, M.darkMetal, { collide: false });
  box(18.6, yBase + 3.2, 12.6, 3.8, 2.15, 0.04, M.tintedGlass, { collide: false });
  box(19.1, yBase + 2.16, 12.66, 2.8, 0.2, 0.28, M.darkMetal, { collide: false });

  // Floating Walnut & Marble TV Console (X: 16.8..24.2, Z: 12.4..13.45)
  box(16.8, yBase + 1.0, 12.4, 7.4, 0.9, 1.05, M.darkWood, { collide: true, tag: 'tv-console' });
  box(16.75, yBase + 1.9, 12.36, 7.5, 0.1, 1.12, M.quartz, { collide: false });
  box(19.35, yBase + 1.18, 13.42, 2.3, 0.54, 0.06, M.darkMetal, { collide: false });
  // Decorative ceramic vases & brass sculpture on TV console
  addMesh(new THREE.CylinderGeometry(0.15, 0.2, 0.68, 12), M.ceramicWhite, 17.4, yBase + 2.34, 12.9);
  addMesh(new THREE.SphereGeometry(0.2, 12, 10), M.terracotta, 17.95, yBase + 2.2, 12.92);
  addMesh(new THREE.CylinderGeometry(0.12, 0.15, 0.55, 12), M.brass, 23.4, yBase + 2.28, 12.9);

  // --- Plush Woven Living Area Rug (X: 16.7..25.3, Z: 14.3..20.5) ---
  box(16.7, yBase + 0.01, 14.3, 8.6, 0.04, 6.2, M.fabricTaupe, { collide: false, castShadow: false });
  box(16.9, yBase + 0.02, 14.5, 8.2, 0.035, 5.8, M.fabricCream, { collide: false, castShadow: false });

  // --- Plush Cream L-Shaped Sectional Sofa (facing North toward TV Wall; clear of Bed 1 Door & Main Door!) ---
  // Main 3-seater body (X: 17.3..24.8, Z: 17.8..20.3 — leaves 2.2' behind sofa & 2.6' West walkway to Bed 1 Door!)
  box(17.3, yBase + 0.28, 17.8, 7.5, 0.65, 2.5, M.fabricCream, { collide: true, tag: 'sofa' });
  // 3 sculpted seat cushions
  box(17.48, yBase + 0.93, 17.85, 2.38, 0.48, 1.9, M.fabricCream, { collide: false });
  box(19.92, yBase + 0.93, 17.85, 2.38, 0.48, 1.9, M.fabricCream, { collide: false });
  box(22.36, yBase + 0.93, 17.85, 2.28, 0.48, 1.9, M.fabricCream, { collide: false });
  // Padded backrest along South side (Z: 19.72..20.3)
  box(17.3, yBase + 0.93, 19.72, 7.5, 1.62, 0.58, M.fabricCream, { collide: false });
  box(17.65, yBase + 1.38, 19.32, 2.22, 1.15, 0.42, M.fabricCream, { collide: false });
  box(19.98, yBase + 1.38, 19.32, 2.22, 1.15, 0.42, M.fabricCream, { collide: false });
  box(22.3, yBase + 1.38, 19.32, 2.2, 1.15, 0.42, M.fabricCream, { collide: false });
  // East armrest
  box(24.28, yBase + 0.93, 17.8, 0.52, 1.12, 2.5, M.fabricCream, { collide: false });

  // L-Chaise Extension on West side (X: 17.3..19.7, Z: 15.5..17.8)
  box(17.3, yBase + 0.28, 15.5, 2.4, 0.65, 2.3, M.fabricCream, { collide: true, tag: 'sofa-chaise' });
  box(17.46, yBase + 0.93, 15.55, 2.18, 0.48, 2.28, M.fabricCream, { collide: false });
  // West armrest
  box(17.3, yBase + 0.93, 16.9, 0.52, 1.12, 3.4, M.fabricCream, { collide: false });

  // Tapered dark walnut sofa legs
  for (const [lx, lz] of [
    [17.5, 15.7], [19.5, 15.7], [17.5, 20.1], [21.0, 20.1], [24.6, 20.1], [24.6, 18.0],
  ]) {
    box(lx - 0.08, yBase, lz - 0.08, 0.16, 0.28, 0.16, M.darkWood, { collide: false });
  }

  // Accent Throw Cushions (warm leather & terracotta)
  addMesh(new THREE.BoxGeometry(0.9, 0.85, 0.3), M.leatherBrown, 18.3, yBase + 1.78, 19.1, -0.15, 0.25, 0.08);
  addMesh(new THREE.BoxGeometry(0.82, 0.78, 0.28), M.terracotta, 19.0, yBase + 1.75, 18.92, -0.18, -0.2, -0.05);
  addMesh(new THREE.BoxGeometry(0.9, 0.85, 0.3), M.leatherBrown, 23.6, yBase + 1.78, 19.05, -0.15, -0.3, 0.06);
  addMesh(new THREE.BoxGeometry(0.82, 0.78, 0.28), M.terracotta, 22.95, yBase + 1.75, 18.95, -0.16, 0.2, -0.06);

  // --- Single Walnut & Marble Coffee Table (X: 20.5..23.7, Z: 15.1..16.8) ---
  box(20.6, yBase + 0.55, 15.2, 3.0, 0.62, 1.5, M.darkWood, { collide: true, tag: 'coffee-table' });
  box(20.5, yBase + 1.17, 15.1, 3.2, 0.13, 1.7, M.quartz, { collide: false });
  for (const [lx, lz] of [[20.8, 15.4], [23.4, 15.4], [20.8, 16.5], [23.4, 16.5]]) {
    addMesh(new THREE.CylinderGeometry(0.05, 0.04, 0.55, 8), M.brass, lx, yBase + 0.275, lz);
  }
  box(21.0, yBase + 1.3, 15.65, 0.88, 0.09, 0.66, M.fabricTaupe, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 16), M.brass, 22.65, yBase + 1.33, 15.95);
  addMesh(new THREE.CylinderGeometry(0.1, 0.14, 0.44, 12), M.ceramicWhite, 22.65, yBase + 1.56, 15.95);
  addMesh(new THREE.SphereGeometry(0.2, 10, 8), M.foliage, 22.65, yBase + 1.88, 15.95);

  // --- Recessed Cove Ceiling Tray & 3-Blade Wooden Ceiling Fan ---
  const coveOpts = { collide: false, castShadow: false, receiveShadow: true };
  // Perimeter drop soffit framing Living Hall tray (inner recess X: 16.2..31.0, Z: 13.4..21.0)
  box(14.5, ceilY - 0.72, 12.0, 18.5, 0.68, 1.4, M.wallWhite, coveOpts); // North soffit
  box(14.5, ceilY - 0.72, 21.0, 18.5, 0.68, 1.5, M.wallWhite, coveOpts); // South soffit
  box(14.5, ceilY - 0.72, 13.4, 1.7, 0.68, 7.6, M.wallWhite, coveOpts);  // West soffit
  box(31.0, ceilY - 0.72, 13.4, 2.0, 0.68, 7.6, M.wallWhite, coveOpts);  // East soffit
  // Warm cove LED strip glowing inside the recessed tray rim
  box(16.22, ceilY - 0.62, 13.42, 14.76, 0.08, 0.08, M.warmGlow, { collide: false, castShadow: false });
  box(16.22, ceilY - 0.62, 20.92, 14.76, 0.08, 0.08, M.warmGlow, { collide: false, castShadow: false });
  box(16.22, ceilY - 0.62, 13.42, 0.08, 0.08, 7.56, M.warmGlow, { collide: false, castShadow: false });
  box(30.92, ceilY - 0.62, 13.42, 0.08, 0.08, 7.56, M.warmGlow, { collide: false, castShadow: false });

  // Sculpted 3-Blade Wooden Ceiling Fan builder
  const buildCeilingFan = (fx, fz) => {
    const fanGroup = new THREE.Group();
    fanGroup.position.set(fx, ceilY - 0.05, fz);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.18, 14), M.darkMetal);
    canopy.position.y = -0.09;
    fanGroup.add(canopy);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 10), M.darkMetal);
    rod.position.y = -0.62;
    fanGroup.add(rod);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.28, 16), M.darkMetal);
    hub.position.y = -1.16;
    fanGroup.add(hub);
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3 + 0.35;
      const bladeWrap = new THREE.Group();
      bladeWrap.position.y = -1.16;
      bladeWrap.rotation.y = ang;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.06, 0.42), M.darkWood);
      blade.position.set(1.22, 0, 0);
      blade.rotation.x = 0.12;
      blade.castShadow = true;
      bladeWrap.add(blade);
      fanGroup.add(bladeWrap);
    }
    group.add(fanGroup);
  };
  buildCeilingFan(21.2, 16.5);

  // Indoor accent potted palms tucked in corners (out of walkways & door swings)
  helpers.addPlant(group, 15.35, yBase, 13.0, 1.05);
  helpers.addPlant(group, 32.15, yBase, 21.35, 1.1);

  // Living Hall warm recessed downlights
  helpers.addCeilingLight(group, lights, 21.0, ceilY - 0.18, 16.8, 1.1, 0xfff0d6, 24);
  helpers.addCeilingLight(group, lights, 28.5, ceilY - 0.18, 16.5, 0.95, 0xfff2dc, 22);

  // =========================================================================
  // 4. SLEEK L-SHAPED SE OPEN KITCHEN (X: 33.0..45.0, Z: 14.0..22.5)
  //    V2 FIX: ZERO central island / 2nd dining table! Pure L-shape along
  //    East wall (induction hob + chimney — cook faces EAST!) & South wall!
  // =========================================================================

  // --- Built-in Tall Fridge & Oven/Microwave Tower (NE Kitchen Corner: X=42.25..44.55, Z=14.0..16.2) ---
  box(42.25, yBase, 14.0, 2.3, 9.2, 2.2, M.darkWood, { collide: true, tag: 'kitchen-tower' });
  // Built-in Matte-Black Oven & Microwave + Integrated Brushed-Steel Refrigerator facing West
  box(42.2, yBase + 0.2, 14.12, 0.08, 2.1, 1.9, M.brushedSteel, { collide: false }); // Lower freezer drawer
  box(42.16, yBase + 2.05, 14.22, 0.06, 0.07, 1.7, M.darkMetal, { collide: false });
  box(42.2, yBase + 2.48, 14.2, 0.08, 1.65, 1.72, M.darkMetal, { collide: false });  // Built-in Oven
  box(42.18, yBase + 2.72, 14.36, 0.05, 1.05, 1.38, M.tintedGlass, { collide: false });
  box(42.15, yBase + 3.88, 14.38, 0.08, 0.07, 1.32, M.brushedSteel, { collide: false });
  box(42.2, yBase + 4.35, 14.2, 0.08, 1.15, 1.72, M.darkMetal, { collide: false });  // Built-in Microwave
  box(42.18, yBase + 4.5, 14.36, 0.05, 0.8, 1.28, M.tintedGlass, { collide: false });
  box(42.2, yBase + 5.7, 14.12, 0.08, 3.25, 1.9, M.brushedSteel, { collide: false }); // Tall upper fridge panel
  box(42.15, yBase + 6.4, 15.86, 0.08, 1.6, 0.07, M.darkMetal, { collide: false });

  // --- East Wall Lower Warm-Wood Cabinets & Quartz Countertop (X: 42.35..44.55, Z: 16.2..22.2) ---
  box(42.35, yBase, 16.2, 2.2, 2.86, 6.0, M.darkWood, { collide: true, tag: 'kitchen-counter-e' });
  box(42.32, yBase + 1.9, 16.3, 0.04, 0.07, 5.8, M.darkMetal, { collide: false });
  box(42.32, yBase + 0.95, 16.3, 0.04, 0.07, 5.8, M.darkMetal, { collide: false });
  // Crisp Quartz Countertop & Backsplash
  box(42.26, yBase + 2.86, 16.2, 2.3, 0.14, 6.05, M.quartz, { collide: false });
  box(44.48, yBase + 3.0, 16.2, 0.08, 2.4, 5.95, M.quartz, { collide: false });

  // --- South Wall Counter Return under SE Window (X: 38.8..42.35, Z: 20.1..22.2) ---
  box(38.8, yBase, 20.1, 3.55, 2.86, 2.1, M.darkWood, { collide: true, tag: 'kitchen-counter-s' });
  box(38.9, yBase + 1.9, 20.06, 3.4, 0.07, 0.04, M.darkMetal, { collide: false });
  box(38.9, yBase + 0.95, 20.06, 3.4, 0.07, 0.04, M.darkMetal, { collide: false });
  box(38.75, yBase + 2.86, 20.02, 3.6, 0.14, 2.2, M.quartz, { collide: false });
  // Minimalist prep accents on South counter
  box(39.7, yBase + 3.0, 20.55, 1.15, 0.08, 0.78, M.oakWood, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 10), M.ceramicWhite, 41.3, yBase + 3.21, 21.5);
  addMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 10), M.ceramicWhite, 41.7, yBase + 3.17, 21.5);
  addMesh(new THREE.CylinderGeometry(0.32, 0.2, 0.22, 12), M.terracotta, 39.2, yBase + 3.12, 21.4);

  // --- NE Counter Corner Stainless Steel Sink & Swan-Neck Faucet (X: 43.3, Z: 16.35..17.9) ---
  box(42.68, yBase + 2.98, 16.4, 1.45, 0.06, 1.5, M.brushedSteel, { collide: false });
  box(42.82, yBase + 2.96, 16.52, 1.18, 0.07, 1.24, M.darkMetal, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 10), M.brushedSteel, 44.22, yBase + 3.42, 17.15);
  addMesh(new THREE.TorusGeometry(0.24, 0.04, 8, 14, Math.PI), M.brushedSteel, 43.98, yBase + 3.84, 17.15);

  // --- EAST WALL Induction Hob & Brushed-Steel Chimney Hood (X: 43.3, Z: 18.2..20.35 — Cook faces EAST!) ---
  box(42.65, yBase + 3.0, 18.25, 1.45, 0.06, 2.1, M.darkMetal, { collide: false });
  for (const [bx, bz, r] of [
    [43.05, 18.72, 0.24], [43.7, 18.72, 0.2], [43.05, 19.82, 0.28], [43.7, 19.82, 0.22],
  ]) {
    addMesh(new THREE.TorusGeometry(r, 0.02, 6, 18), M.warmGlow, bx, yBase + 3.07, bz, Math.PI / 2, 0, 0, false, false);
  }
  // Chimney Hood above East Induction Hob
  box(42.7, yBase + 5.45, 18.15, 1.85, 0.35, 2.3, M.brushedSteel, { collide: false });
  box(43.45, yBase + 5.8, 18.82, 1.1, 4.1, 0.95, M.brushedSteel, { collide: false });
  box(42.8, yBase + 5.41, 18.35, 1.5, 0.04, 1.85, M.warmGlow, { collide: false, castShadow: false });

  // Matte-White Upper Wall Cabinets + Upper Loft Trim along East Wall
  box(43.3, yBase + 5.4, 16.25, 1.25, 2.6, 1.85, M.wallWhite, { collide: false });
  box(43.3, yBase + 5.4, 20.5, 1.25, 2.6, 1.65, M.wallWhite, { collide: false });
  box(43.25, yBase + 8.02, 16.25, 1.3, 1.55, 5.9, M.fabricTaupe, { collide: false });
  box(43.22, yBase + 9.57, 16.2, 1.34, 0.22, 6.0, M.darkWood, { collide: false });
  // Under-cabinet warm task LED strips
  box(43.4, yBase + 5.36, 16.3, 0.1, 0.05, 1.75, M.warmGlow, { collide: false, castShadow: false });
  box(43.4, yBase + 5.36, 20.55, 0.1, 0.05, 1.55, M.warmGlow, { collide: false, castShadow: false });

  // Open Kitchen warm ceiling lights
  helpers.addCeilingLight(group, lights, 39.2, ceilY - 0.15, 17.8, 1.05, 0xfff4e0, 22);

  // =========================================================================
  // 5. SE LOUVERED UTILITY / WASH BALCONY (X: 33.0..45.0, Z: 22.5..26.0)
  // =========================================================================
  // Front-Loading Washing Machine (East end: X=41.9..44.1, Z=23.0..25.0)
  box(41.9, yBase + 0.05, 23.0, 2.2, 2.85, 2.0, M.ceramicWhite, { collide: true, tag: 'washing-machine' });
  addMesh(new THREE.CylinderGeometry(0.68, 0.68, 0.12, 18), M.darkMetal, 41.88, yBase + 1.45, 24.0, 0, 0, Math.PI / 2);
  addMesh(new THREE.CylinderGeometry(0.52, 0.52, 0.14, 16), M.tintedGlass, 41.86, yBase + 1.45, 24.0, 0, 0, Math.PI / 2);
  box(41.86, yBase + 2.48, 23.15, 0.06, 0.28, 1.7, M.brushedSteel, { collide: false });

  // Utility Scrub Sink & Cabinet (X=39.2..41.5, Z=22.9..24.7)
  box(39.2, yBase + 0.05, 22.9, 2.3, 2.65, 1.8, M.wallWhite, { collide: true, tag: 'utility-sink' });
  box(39.15, yBase + 2.7, 22.86, 2.4, 0.14, 1.88, M.graniteFloor, { collide: false });
  box(39.55, yBase + 2.78, 23.15, 1.6, 0.08, 1.25, M.brushedSteel, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.045, 0.05, 0.72, 8), M.brushedSteel, 40.35, yBase + 3.16, 23.05);

  // =========================================================================
  // 6. EAST DINING AREA — SINGLE 6-SEATER TABLE (X: 33.0..45.0, Z: 6.5..14.0)
  //    V2 FIX: ONE clean 6-seater teak & marble Dining Table with wide space!
  // =========================================================================
  // Recessed Dining Ceiling Tray
  box(33.8, ceilY - 0.55, 6.8, 10.6, 0.5, 1.0, M.wallWhite, coveOpts);
  box(33.8, ceilY - 0.55, 13.0, 10.6, 0.5, 1.0, M.wallWhite, coveOpts);
  box(33.8, ceilY - 0.55, 7.8, 1.0, 0.5, 5.2, M.wallWhite, coveOpts);
  box(43.4, ceilY - 0.55, 7.8, 1.0, 0.5, 5.2, M.wallWhite, coveOpts);

  // Single 6-Seater Teak & Marble Dining Table (X: 35.8..42.2, Z: 8.9..12.1)
  const dtX = 39.0;
  const dtZ = 10.5;
  box(dtX - 3.2, yBase + 2.38, dtZ - 1.6, 6.4, 0.16, 3.2, M.quartz, { collide: true, tag: 'dining-table' });
  box(dtX - 3.05, yBase + 2.24, dtZ - 1.45, 6.1, 0.14, 2.9, M.darkWood, { collide: false });
  // Twin sculpted teak pedestal legs
  box(dtX - 2.15, yBase, dtZ - 1.0, 0.45, 2.24, 2.0, M.darkWood, { collide: true });
  box(dtX + 1.7, yBase, dtZ - 1.0, 0.45, 2.24, 2.0, M.darkWood, { collide: true });
  box(dtX - 2.0, yBase + 0.45, dtZ - 0.15, 4.0, 0.18, 0.3, M.darkWood, { collide: false });
  // Dining centerpiece: ceramic floral vase & brass runner tray
  box(dtX - 1.2, yBase + 2.54, dtZ - 0.35, 2.4, 0.04, 0.7, M.fabricTaupe, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.16, 0.24, 0.65, 12), M.ceramicWhite, dtX, yBase + 2.88, dtZ);
  addMesh(new THREE.SphereGeometry(0.32, 10, 8), M.foliage, dtX, yBase + 3.35, dtZ);

  // 6 Upholstered Teak Dining Chairs (3 North facing South, 3 South facing North)
  const buildDiningChair = (cx, cz, faceDirZ) => {
    const cg = new THREE.Group();
    cg.position.set(cx, yBase, cz);
    cg.rotation.y = faceDirZ > 0 ? 0 : Math.PI;
    for (const [lx, lz] of [[-0.56, -0.56], [0.56, -0.56], [-0.56, 0.56], [0.56, 0.56]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.5, 8), M.darkWood);
      leg.position.set(lx, 0.75, lz);
      leg.castShadow = true;
      cg.add(leg);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.2, 1.38), M.fabricCream);
    seat.position.set(0, 1.55, 0);
    seat.castShadow = true;
    cg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.34, 1.42, 0.2), M.fabricCream);
    back.position.set(0, 2.36, -0.6);
    back.castShadow = true;
    cg.add(back);
    group.add(cg);
    colliders.push({
      minX: cx - 0.62, maxX: cx + 0.62,
      minY: yBase, maxY: yBase + 3.0,
      minZ: cz - 0.62, maxZ: cz + 0.62,
      tag: 'dining-chair',
    });
  };
  for (const cx of [dtX - 2.0, dtX, dtX + 2.0]) {
    buildDiningChair(cx, dtZ - 2.05, 1);  // North side facing South (Z = 8.45)
    buildDiningChair(cx, dtZ + 2.05, -1); // South side facing North (Z = 12.55)
  }

  // Subtle decorative backlit brass wall mirror on Dining side of East Lobby Wall (X = 33.24, Z: 8.2..11.2)
  box(33.24, yBase + 3.4, 8.2, 0.06, 3.4, 2.8, M.warmGlow, { collide: false, castShadow: false });
  box(33.27, yBase + 3.48, 8.28, 0.06, 3.24, 2.64, M.mirror, { collide: false });

  // Multi-Globe Warm Brass Chandelier hanging over Dining Table
  const chanGroup = new THREE.Group();
  chanGroup.position.set(dtX, ceilY - 0.08, dtZ);
  chanGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14), M.brass));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), M.brass);
  stem.position.y = -1.2;
  chanGroup.add(stem);
  const hubOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M.brass);
  hubOrb.position.y = -2.42;
  chanGroup.add(hubOrb);
  const globeCount = 8;
  for (let i = 0; i < globeCount; i++) {
    const a = (i * Math.PI * 2) / globeCount;
    const armLen = i % 2 === 0 ? 1.55 : 1.05;
    const dy = i % 2 === 0 ? -2.35 : -2.65;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, armLen, 6), M.brass);
    arm.position.set(Math.cos(a) * armLen * 0.5, dy, Math.sin(a) * armLen * 0.5);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = -a;
    chanGroup.add(arm);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), M.warmGlow);
    globe.position.set(Math.cos(a) * armLen, dy + 0.12, Math.sin(a) * armLen);
    chanGroup.add(globe);
  }
  group.add(chanGroup);
  helpers.addCeilingLight(group, lights, dtX, ceilY - 2.6, dtZ, 1.15, 0xffe4b2, 24);

  // =========================================================================
  // 7. NE SACRED POOJA / MANDIR (X: 33.0..39.5, Z: 0.0..6.5) + NE OTS COURTYARD
  // =========================================================================

  // Decorative warm-toned lining along Lift shaft East face (X = 33.05, Z: 0.45..6.4)
  box(33.05, yBase, 0.45, 0.12, H, 5.95, M.wallWarm, { collide: false });

  // Carved Dark-Wood Archway Frame marking entrance into Sacred NE Pooja Alcove (Z = 6.5)
  box(33.18, yBase, 6.28, 0.5, H, 0.42, M.darkWood, { collide: true });
  box(38.92, yBase, 6.28, 0.5, H, 0.42, M.darkWood, { collide: true });
  box(33.18, yBase + 8.35, 6.28, 6.24, 1.65, 0.42, M.darkWood, { collide: false });

  // Carved Dark-Wood Pooja Mandir Pavilion (against North Wall: X=33.65..38.85, Z=0.5..2.45)
  const poojaCx = 36.25;
  box(33.65, yBase, 0.5, 5.2, 2.35, 1.95, M.darkWood, { collide: true, tag: 'pooja-mandir' });
  box(33.58, yBase + 2.35, 0.48, 5.34, 0.14, 2.05, M.quartz, { collide: false });
  for (const kx of [34.5, 36.25, 38.0]) {
    addMesh(new THREE.SphereGeometry(0.08, 8, 8), M.brass, kx, yBase + 1.55, 2.48, 0, 0, 0, false, false);
  }
  // Stepped marble altar tiers
  box(34.35, yBase + 2.49, 0.65, 3.8, 0.36, 1.2, M.quartz, { collide: false });
  box(34.85, yBase + 2.85, 0.72, 2.8, 0.32, 0.85, M.quartz, { collide: false });

  // Glowing golden backlit jaali backdrop (goldGlow)
  box(34.3, yBase + 2.5, 0.56, 3.9, 4.6, 0.08, M.goldGlow, { collide: false, castShadow: false });
  for (let gx = 34.65; gx <= 37.85; gx += 0.64) {
    box(gx, yBase + 2.5, 0.65, 0.06, 4.5, 0.05, M.darkWood, { collide: false });
  }
  // 4 Carved Mandir Pillars + Brass Capitals
  for (const [px, pz] of [[33.8, 0.68], [38.45, 0.68], [33.8, 2.15], [38.45, 2.15]]) {
    box(px, yBase + 2.49, pz, 0.28, 4.65, 0.28, M.darkWood, { collide: false });
    addMesh(new THREE.CylinderGeometry(0.18, 0.18, 0.35, 10), M.brass, px + 0.14, yBase + 6.9, pz + 0.14);
  }
  // Side golden jaali glow screens
  box(33.83, yBase + 2.7, 0.96, 0.08, 4.1, 1.15, M.goldGlow, { collide: false, castShadow: false });
  box(38.49, yBase + 2.7, 0.96, 0.08, 4.1, 1.15, M.goldGlow, { collide: false, castShadow: false });
  // Stepped Mandir Dome / Canopy
  box(33.55, yBase + 7.1, 0.45, 5.4, 0.45, 2.15, M.darkWood, { collide: false });
  box(34.05, yBase + 7.55, 0.62, 4.4, 0.45, 1.8, M.darkWood, { collide: false });
  box(34.8, yBase + 8.0, 0.82, 2.9, 0.42, 1.4, M.darkWood, { collide: false });
  addMesh(new THREE.ConeGeometry(0.42, 0.55, 8), M.brass, poojaCx, yBase + 8.68, 1.5);

  // Brass Idols, Kalash & Glowing Diyas on Stepped Altar
  addMesh(new THREE.CylinderGeometry(0.18, 0.26, 0.85, 12), M.brass, poojaCx, yBase + 3.6, 1.12);
  addMesh(new THREE.SphereGeometry(0.22, 12, 10), M.brass, poojaCx, yBase + 4.15, 1.12);
  addMesh(new THREE.CylinderGeometry(0.14, 0.2, 0.65, 10), M.brass, poojaCx - 0.85, yBase + 3.5, 1.18);
  addMesh(new THREE.CylinderGeometry(0.14, 0.2, 0.65, 10), M.brass, poojaCx + 0.85, yBase + 3.5, 1.18);
  for (const dx of [34.7, 37.8]) {
    addMesh(new THREE.CylinderGeometry(0.05, 0.16, 0.72, 10), M.brass, dx, yBase + 2.86, 1.92);
    addMesh(new THREE.SphereGeometry(0.09, 8, 8), M.goldGlow, dx, yBase + 3.3, 1.92, 0, 0, 0, false, false);
  }
  for (const bx of [34.85, 37.65]) {
    addMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), M.brass, bx, yBase + 6.65, 2.22, 0, 0, 0, false, false);
    addMesh(new THREE.ConeGeometry(0.14, 0.26, 10), M.brass, bx, yBase + 6.1, 2.22, 0, 0, 0, false, false);
  }
  // Silk prayer rug in front of Mandir
  box(34.85, yBase + 0.01, 3.25, 2.8, 0.035, 1.85, M.terracotta, { collide: false, castShadow: false });

  // Warm sacred golden glow inside Pooja Room
  helpers.addCeilingLight(group, lights, poojaCx, yBase + 6.5, 2.3, 1.0, 0xffd27a, 14);
  helpers.addCeilingLight(group, lights, poojaCx, ceilY - 0.2, 4.2, 0.65, 0xfff0cc, 14);

  // --- NE OTS Daylight Courtyard Vertical Greenery (X: 39.5..45.0, Z: 0.0..6.5, NO SOLID FLOOR!) ---
  box(43.65, yBase - 0.15, 0.5, 0.9, 0.75, 5.75, M.terracotta, { collide: false });
  box(39.75, yBase - 0.15, 0.45, 3.9, 0.75, 0.85, M.terracotta, { collide: false });
  box(44.32, yBase + 0.6, 0.8, 0.22, 7.8, 5.1, M.foliage, { collide: false });
  helpers.addPlant(group, 44.0, yBase + 0.6, 1.8, 1.35);
  helpers.addPlant(group, 44.0, yBase + 0.6, 4.6, 1.45);
  helpers.addPlant(group, 41.4, yBase + 0.6, 0.9, 1.25);

  // =========================================================================
  // 8. PRIVATE SW BEDROOM 1 (X: 0..14.5, Z: 7.5..22.5 — 217 sq.ft.)
  //    + WALK-IN WARDROBE 1 (X: 11.0..14.0, Z: 0..7.5)
  //    V2 FIX: Door near South front (X=14.5, Z=19.5) + fluted privacy screen
  //    at Z=17.2 so opening the door NEVER exposes the SW King bed!
  // =========================================================================

  // --- Sleek Fluted-Wood Privacy Screen Shielding Bed from Doorway Sightline ---
  // Spans X: 9.8..14.28 at Z = 17.25 (strictly North of Doorway Z: 17.9..21.1!)
  box(9.85, yBase, 17.15, 4.42, 0.22, 0.34, M.darkWood, { collide: true, tag: 'bed1-privacy-screen' });
  box(9.85, yBase + 8.35, 17.15, 4.42, 0.22, 0.34, M.darkWood, { collide: false });
  // Full-height opaque fluted walnut privacy core + vertical oak accent slats
  box(10.0, yBase + 0.22, 17.24, 4.25, 8.15, 0.16, M.flutedWood, { collide: true, tag: 'bed1-privacy-screen' });
  box(9.85, yBase + 0.22, 17.2, 0.16, 8.15, 0.24, M.brass, { collide: false });
  // Warm vertical LED strip along edge of privacy screen
  box(9.82, yBase + 0.35, 17.28, 0.05, 7.9, 0.08, M.warmGlow, { collide: false, castShadow: false });

  // --- King-Size Bed Tucked in SW/West Alcove (Headboard on West wall X=0.46, Z: 10.2..16.2) ---
  // Upholstered headboard + vertical fluted walnut wings
  box(0.46, yBase, 9.1, 0.26, 7.8, 1.1, M.flutedWood, { collide: false });
  box(0.46, yBase, 16.2, 0.26, 7.8, 1.1, M.flutedWood, { collide: false });
  box(0.46, yBase + 0.5, 10.2, 0.44, 3.85, 6.0, M.fabricTaupe, { collide: true, tag: 'bed-headboard' });
  box(0.48, yBase + 4.38, 10.2, 0.14, 0.08, 6.0, M.warmGlow, { collide: false, castShadow: false });

  // Bed Frame, Plush Cream Mattress, Taupe Duvet Throw & 4 Pillows (X: 0.9..7.55, Z: 10.3..16.1)
  box(0.9, yBase + 0.22, 10.35, 6.65, 0.95, 5.7, M.oakWood, { collide: true, tag: 'king-bed' });
  box(1.0, yBase + 1.17, 10.48, 6.45, 0.72, 5.44, M.fabricCream, { collide: false });
  box(4.2, yBase + 1.88, 10.42, 3.3, 0.18, 5.56, M.fabricTaupe, { collide: false });
  // 4 plump pillows
  box(1.2, yBase + 1.88, 10.85, 1.15, 0.42, 2.0, M.ceramicWhite, { collide: false });
  box(1.2, yBase + 1.88, 13.45, 1.15, 0.42, 2.0, M.ceramicWhite, { collide: false });
  box(2.05, yBase + 1.88, 11.2, 0.7, 0.48, 1.45, M.fabricTaupe, { collide: false });
  box(2.05, yBase + 1.88, 13.65, 0.7, 0.48, 1.45, M.fabricTaupe, { collide: false });
  // Soft woven bedside rug
  box(1.4, yBase + 0.01, 9.2, 7.2, 0.04, 8.2, M.fabricGrey, { collide: false, castShadow: false });

  // Twin Nightstands with Warm Brass Lamps (North Z=8.45..10.05 & South Z=16.35..17.95)
  const buildNightstand = (nz) => {
    box(0.62, yBase, nz, 1.6, 1.78, 1.6, M.darkWood, { collide: true, tag: 'nightstand' });
    box(0.59, yBase + 1.78, nz - 0.03, 1.66, 0.08, 1.66, M.quartz, { collide: false });
    const lx = 1.4;
    const lz = nz + 0.8;
    addMesh(new THREE.CylinderGeometry(0.16, 0.22, 0.12, 12), M.brass, lx, yBase + 1.92, lz);
    addMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 8), M.brass, lx, yBase + 2.3, lz);
    addMesh(new THREE.CylinderGeometry(0.25, 0.35, 0.54, 14), M.warmGlow, lx, yBase + 2.8, lz, 0, 0, 0, false, false);
  };
  buildNightstand(8.45);
  buildNightstand(16.35);

  // Bedroom 1 Oak TV Console & Wall-Mounted TV on East Wall (X: 12.8..14.25, Z: 10.6..15.8 — facing King Bed!)
  box(12.85, yBase, 10.6, 1.4, 2.5, 5.2, M.oakWood, { collide: true, tag: 'bed1-dresser' });
  box(12.8, yBase + 2.5, 10.55, 1.48, 0.1, 5.3, M.quartz, { collide: false });
  box(14.18, yBase + 3.55, 11.45, 0.12, 2.1, 3.5, M.darkMetal, { collide: false });
  box(14.14, yBase + 3.65, 11.55, 0.04, 1.9, 3.3, M.tintedGlass, { collide: false });

  // Cozy Accent Reading Armchair & Side Plant in SW Window Corner (X: 0.9..2.9, Z: 19.2..21.2)
  box(1.0, yBase + 0.28, 19.3, 1.9, 0.72, 1.85, M.fabricTaupe, { collide: true, tag: 'bed1-chair' });
  box(1.0, yBase + 1.0, 20.6, 1.9, 1.35, 0.55, M.fabricTaupe, { collide: false });
  helpers.addPlant(group, 11.2, yBase, 21.1, 0.95);

  // Recessed Dressing Vanity & Full-Length Mirror in NW OTS South Niche (X: 7.7..10.8, Z: 6.2..7.35)
  box(7.8, yBase + 2.3, 6.25, 2.9, 0.45, 1.05, M.oakWood, { collide: true, tag: 'bed1-dressing-niche' });
  box(7.76, yBase + 2.75, 6.22, 2.98, 0.08, 1.1, M.quartz, { collide: false });
  box(8.15, yBase + 3.1, 6.24, 2.2, 4.2, 0.06, M.mirror, { collide: false });
  box(8.1, yBase + 3.05, 6.22, 2.3, 4.3, 0.04, M.warmGlow, { collide: false, castShadow: false });

  // --- Walk-in Wardrobe 1 (Reclaimed X: 11.0..14.0, Z: 0.4..7.5 — ZERO Common Bath!) ---
  // North full-height tinted-glass wardrobe cabinet (X: 11.25..13.75, Z: 0.45..2.25)
  box(11.25, yBase, 0.45, 2.5, 8.8, 1.8, M.darkWood, { collide: true, tag: 'walkin-wardrobe-n' });
  box(11.35, yBase + 0.4, 2.24, 1.1, 7.9, 0.06, M.tintedGlass, { collide: false });
  box(12.55, yBase + 0.4, 2.24, 1.1, 7.9, 0.06, M.tintedGlass, { collide: false });
  box(12.38, yBase + 3.4, 2.3, 0.06, 1.8, 0.06, M.brass, { collide: false });
  box(12.6, yBase + 3.4, 2.3, 0.06, 1.8, 0.06, M.brass, { collide: false });
  // Slim illuminated hanging wardrobe shelving along East wall (X: 12.95..13.78, Z: 2.4..6.9)
  // Leaves clear 1.7'+ aisle along X: 11.2..12.95!
  box(12.95, yBase, 2.4, 0.82, 8.6, 4.5, M.oakWood, { collide: true, tag: 'walkin-wardrobe-e' });
  box(12.91, yBase + 0.6, 2.55, 0.05, 7.4, 4.2, M.tintedGlass, { collide: false });
  box(12.94, yBase + 8.1, 2.55, 0.08, 0.06, 4.2, M.warmGlow, { collide: false, castShadow: false });
  helpers.addCeilingLight(group, lights, 12.4, ceilY - 0.18, 4.2, 0.7, 0xfff4e0, 12);

  // Bedroom 1 Ceiling Fan & Warm Lights
  buildCeilingFan(6.8, 13.8);
  helpers.addCeilingLight(group, lights, 6.8, ceilY - 0.18, 13.8, 0.95, 0xfff0d4, 20);
  helpers.addCeilingLight(group, lights, 7.2, ceilY - 0.18, 19.6, 0.7, 0xfff2dc, 16);

  // =========================================================================
  // 9. NW ATTACHED BATH 1 (EN-SUITE: X: 0.0..7.5, Z: 0.0..7.5)
  //    Direct access via dynamic bath door at X = 3.8, Z = 7.5!
  // =========================================================================
  // Wet Glass Rain Shower Enclosure in NW Corner (X: 0.45..3.5, Z: 0.45..3.6)
  box(0.45, yBase + 0.02, 0.45, 3.05, 0.08, 3.15, M.graniteFloor, { collide: false });
  box(3.48, yBase, 0.45, 0.08, 7.3, 2.65, M.glass, { collide: true, tag: 'shower-glass' });
  box(3.46, yBase + 7.25, 0.45, 0.12, 0.08, 2.7, M.brushedSteel, { collide: false });
  // Rain Showerhead & Mixer on West Wall
  box(0.46, yBase + 6.8, 1.95, 0.95, 0.06, 0.06, M.brushedSteel, { collide: false });
  box(1.15, yBase + 6.72, 1.63, 0.72, 0.08, 0.72, M.brushedSteel, { collide: false });
  box(0.46, yBase + 3.4, 1.8, 0.18, 0.55, 0.4, M.brushedSteel, { collide: false });

  // Floating Walnut & Marble Vanity + Backlit Mirror (West Wall: X=0.45..2.05, Z=4.2..6.85 — clear of door X=2.3..5.3!)
  box(0.45, yBase + 1.25, 4.2, 1.6, 1.45, 2.65, M.darkWood, { collide: true, tag: 'bath1-vanity' });
  box(0.45, yBase + 2.7, 4.15, 1.68, 0.14, 2.75, M.quartz, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.55, 0.42, 0.36, 16), M.ceramicWhite, 1.28, yBase + 3.02, 5.52);
  addMesh(new THREE.CylinderGeometry(0.04, 0.045, 0.52, 8), M.brushedSteel, 0.76, yBase + 3.1, 5.52);
  box(0.46, yBase + 3.65, 4.4, 0.08, 2.85, 2.25, M.mirror, { collide: false });
  box(0.44, yBase + 3.6, 4.35, 0.05, 2.95, 2.35, M.warmGlow, { collide: false, castShadow: false });

  // Wall-Hung Ceramic WC & Concealed Cistern (NE Bath 1: X=4.5..6.4, Z=0.45..2.45)
  box(4.4, yBase, 0.45, 2.0, 3.4, 0.55, M.wallWhite, { collide: true, tag: 'bath1-cistern' });
  box(5.1, yBase + 2.6, 1.0, 0.6, 0.42, 0.05, M.brushedSteel, { collide: false });
  box(4.8, yBase + 0.5, 1.0, 1.2, 0.92, 1.45, M.ceramicWhite, { collide: true, tag: 'bath1-wc' });
  box(4.85, yBase + 1.42, 1.05, 1.1, 0.08, 1.35, M.ceramicWhite, { collide: false });

  // Heated brushed-steel towel rail on East wall (X = 7.18, Z: 4.8..6.2)
  box(7.16, yBase + 3.5, 4.85, 0.14, 1.8, 0.06, M.brushedSteel, { collide: false });
  box(7.16, yBase + 3.5, 6.15, 0.14, 1.8, 0.06, M.brushedSteel, { collide: false });
  for (let ty = 3.8; ty <= 5.0; ty += 0.4) {
    box(7.14, yBase + ty, 4.88, 0.05, 0.05, 1.28, M.brushedSteel, { collide: false });
  }

  helpers.addCeilingLight(group, lights, 3.8, ceilY - 0.18, 3.75, 0.85, 0xfff8ee, 15);

  // =========================================================================
  // 10. SOUTH FRONT BALCONY FURNITURE (Z: 22.5..26.0)
  //     Cane lounge chairs, round wooden tables & potted palms clear of sliders!
  // =========================================================================
  const buildCaneChair = (cx, cz, rotY) => {
    const cg = new THREE.Group();
    cg.position.set(cx, yBase + 0.05, cz);
    cg.rotation.y = rotY;
    for (const [lx, lz] of [[-0.8, -0.7], [0.8, -0.7], [-0.8, 0.7], [0.8, 0.7]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 1.25, 8), M.oakWood);
      leg.position.set(lx, 0.625, lz);
      leg.castShadow = true;
      cg.add(leg);
    }
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.5), M.oakWood);
    armL.position.set(-0.8, 1.52, 0);
    cg.add(armL);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.5), M.oakWood);
    armR.position.set(0.8, 1.52, 0);
    cg.add(armR);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.24, 1.44), M.fabricCream);
    seat.position.set(0, 1.15, 0.05);
    seat.rotation.x = -0.08;
    seat.castShadow = true;
    cg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.32, 0.18), M.fabricTaupe);
    back.position.set(0, 1.82, -0.64);
    back.rotation.x = -0.24;
    back.castShadow = true;
    cg.add(back);
    group.add(cg);
    colliders.push({
      minX: cx - 0.8, maxX: cx + 0.8,
      minY: yBase, maxY: yBase + 2.5,
      minZ: cz - 0.8, maxZ: cz + 0.8,
      tag: 'cane-chair',
    });
  };

  const buildRoundBalconyTable = (tx, tz) => {
    addMesh(new THREE.CylinderGeometry(0.68, 0.68, 0.1, 18), M.oakWood, tx, yBase + 1.4, tz);
    addMesh(new THREE.CylinderGeometry(0.08, 0.14, 1.32, 10), M.oakWood, tx, yBase + 0.72, tz);
    addMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), M.oakWood, tx, yBase + 0.08, tz);
    colliders.push({
      minX: tx - 0.62, maxX: tx + 0.62,
      minY: yBase, maxY: yBase + 1.6,
      minZ: tz - 0.62, maxZ: tz + 0.62,
      tag: 'balcony-table',
    });
  };

  // SW Bedroom 1 Balcony Seating (East half X=10.3..13.5, leaving slider X=3.0..9.4 clear!)
  buildCaneChair(10.6, 24.3, 0.6);
  buildRoundBalconyTable(12.15, 24.35);
  buildCaneChair(13.45, 24.3, -0.65);
  helpers.addPlant(group, 1.15, yBase + 0.05, 24.3, 1.15);

  // South Living Hall Balcony Seating (flanking central 6.6 ft slider X=20.0..26.6!)
  buildCaneChair(16.6, 24.3, 0.55);
  buildRoundBalconyTable(18.2, 24.35);
  buildCaneChair(27.9, 24.3, 0.6);
  buildRoundBalconyTable(29.45, 24.35);
  buildCaneChair(31.0, 24.3, -0.6);
  helpers.addPlant(group, 15.25, yBase + 0.05, 24.5, 1.15);
  helpers.addPlant(group, 32.15, yBase + 0.05, 23.4, 1.05);

  // Warm balcony soffit downlights
  helpers.addCeilingLight(group, lights, 7.2, ceilY - 0.25, 24.2, 0.55, 0xffe8c2, 14);
  helpers.addCeilingLight(group, lights, 23.7, ceilY - 0.25, 24.2, 0.65, 0xffe8c2, 16);

  // =========================================================================
  // 11. V2 ROOM ZONES FOR LIVE HUD & VASTU COMPASS DETECTION
  // =========================================================================
  const roomZones = [
    { name: 'Attached Bath 1 (En-Suite)', floor: 'first', x: 0, z: 0, w: 7.5, d: 7.5, vastu: 'NW (Vayavya) ★ BEST' },
    { name: 'NW OTS Shaft', floor: 'first', x: 7.5, z: 0, w: 3.5, d: 6.0, vastu: 'NW ✓' },
    { name: 'Walk-in Wardrobe 1', floor: 'first', x: 11.0, z: 0, w: 3.0, d: 7.5, vastu: 'NNW / West ✓' },
    { name: 'Bedroom 1 (Private SW Suite)', floor: 'first', x: 0, z: 7.5, w: 14.5, d: 15.0, vastu: 'SW (Nairutya) ★ BEST' },
    { name: 'Clockwise Staircase', floor: 'first', x: 14.0, z: 0, w: 12.5, d: 7.5, vastu: 'Clockwise Ascent ✓' },
    { name: 'MRL Lift', floor: 'first', x: 27.5, z: 0, w: 5.5, d: 6.5, vastu: 'North-Center ✓' },
    { name: 'Lift & Stair Arrival Lobby', floor: 'first', x: 14.5, z: 7.5, w: 18.5, d: 4.5, vastu: 'North-East Arrival ★ V2 FIX' },
    { name: 'Grand Spacious Living Hall', floor: 'first', x: 14.5, z: 12.0, w: 18.5, d: 10.5, vastu: 'Open Brahmasthan ★ BEST' },
    { name: 'NE Pooja / Sacred Mandir', floor: 'first', x: 33.0, z: 0, w: 6.5, d: 6.5, vastu: 'NE (Ishanya) ★ BEST' },
    { name: 'NE OTS Daylight Well', floor: 'first', x: 39.5, z: 0, w: 5.5, d: 6.5, vastu: 'NE (Ishanya) ★ BEST' },
    { name: 'Dining Area (Single 6-Seater)', floor: 'first', x: 33.0, z: 6.5, w: 12.0, d: 7.5, vastu: 'East ★ V2 FIX' },
    { name: 'Sleek L-Shaped SE Open Kitchen', floor: 'first', x: 33.0, z: 14.0, w: 12.0, d: 8.5, vastu: 'SE (Agni Corner) ★ BEST' },
    { name: 'SW Bedroom 1 Balcony', floor: 'first', x: 0, z: 22.5, w: 14.5, d: 3.5, vastu: 'SW Front' },
    { name: 'Living Hall Balcony', floor: 'first', x: 14.5, z: 22.5, w: 18.5, d: 3.5, vastu: 'South Front' },
    { name: 'SE Kitchen Utility Balcony', floor: 'first', x: 33.0, z: 22.5, w: 12.0, d: 3.5, vastu: 'SE Front' },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
