/**
 * 1st Floor 3D Builder — Vastu-Compliant Luxury Residence
 * Coordinates: 1 unit = 1 ft; X: 0..45 (West->East), Z: 0..26 (North->South Road)
 * Finished Floor Elevation: helpers.FLOOR_Y.first (11.0 ft), Clear Height: 10.0 ft
 *
 * Vastu Zoning:
 *  - Grand Living Hall / Open Brahmasthan (Center / South)
 *  - SE Open Kitchen + Breakfast Island (Agni — East-facing cooktop, NE sink)
 *  - East Dining Area + Multi-Globe Chandelier
 *  - NE Sacred Pooja / Mandir + NE OTS Daylight Courtyard (Ishanya)
 *  - SW Parents / Master Bedroom 1 + Wardrobe Alcove (Nairutya)
 *  - NW Attached Bath 1 + NW Guest Powder Room + NW OTS Shaft (Vayavya)
 *  - South Front Balconies (SW Bed 1 Balcony, Living Balcony, SE Utility Balcony)
 */

export function buildFirstFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'firstFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  const yBase = helpers.FLOOR_Y.first; // 11.0 ft
  const H = 10.0; // Clear ceiling height (11.0 -> 21.0)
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
  // 1. STRUCTURAL FLOOR SLABS (0.5 ft thick below yBase; VOIDS KEPT 100% CLEAR)
  // Voids excluded:
  //   - NW OTS Shaft:        X:  7.0..10.0, Z: 0.0..6.0
  //   - Clockwise Staircase: X: 14.5..27.0, Z: 0.0..7.0
  //   - MRL Lift Shaft:      X: 27.0..32.5, Z: 0.0..6.5
  //   - NE OTS Daylight Well:X: 39.5..45.0, Z: 0.0..6.5
  // =========================================================================
  const slabOpts = { collide: false, castShadow: false, receiveShadow: true };
  const slabY = yBase - 0.5;
  const slabT = 0.5;

  // NW Attached Bath 1 (bathroom tile)
  box(0.0, slabY, 0.0, 7.0, slabT, 6.5, M.bathroomTile, slabOpts);
  // South structural strip closing NW OTS South edge (X: 7..10, Z: 6.0..6.5)
  box(7.0, slabY, 6.0, 3.0, slabT, 0.5, M.concrete, slabOpts);
  // NW Guest Powder Room (bathroom tile)
  box(10.0, slabY, 0.0, 4.5, slabT, 7.0, M.bathroomTile, slabOpts);

  // Wardrobe / Dressing 1 (warm oak wood)
  box(0.0, slabY, 6.5, 10.0, slabT, 3.5, M.oakWood, slabOpts);
  // Powder Room Vestibule connecting Living Hall -> Powder Room (Italian marble)
  box(10.0, slabY, 7.0, 4.0, slabT, 3.0, M.marbleFloor, slabOpts);
  // SW Bedroom 1 (warm oak wood)
  box(0.0, slabY, 10.0, 14.0, slabT, 12.5, M.oakWood, slabOpts);

  // Lift Threshold Marble Strip (X: 27.0..32.5, Z: 6.5..7.0)
  box(27.0, slabY, 6.5, 5.5, slabT, 0.5, M.marbleFloor, slabOpts);
  // Grand Living Hall / Open Brahmasthan (Italian marble)
  box(14.0, slabY, 7.0, 18.5, slabT, 15.5, M.marbleFloor, slabOpts);

  // NE Sacred Pooja / Mandir (Italian marble)
  box(32.5, slabY, 0.0, 7.0, slabT, 6.5, M.marbleFloor, slabOpts);
  // East Dining Area (Italian marble)
  box(32.5, slabY, 6.5, 12.5, slabT, 7.0, M.marbleFloor, slabOpts);
  // SE Open Kitchen + Island (Italian marble)
  box(32.5, slabY, 13.5, 12.5, slabT, 9.0, M.marbleFloor, slabOpts);

  // South Balconies finish deck layers (inset sub-slab + top plank/tile finish to prevent any Z-fighting with exterior shell)
  box(0.15, yBase - 0.44, 22.55, 44.7, 0.4, 3.25, M.concrete, slabOpts);
  // Wooden deck planks across SW Bedroom 1 Balcony & Living Hall Balcony (X: 0.25..32.3)
  const deckPlankCount = 9;
  const plankD = 3.0 / deckPlankCount;
  for (let i = 0; i < deckPlankCount; i++) {
    const pz = 22.65 + i * plankD;
    box(0.25, yBase + 0.01, pz, 13.6, 0.04, plankD - 0.04, M.oakWood, slabOpts);
    box(14.15, yBase + 0.01, pz, 18.15, 0.04, plankD - 0.04, M.oakWood, slabOpts);
  }
  // Anti-skid tile finish for SE Kitchen Utility / Wash Balcony (X: 32.65..44.6)
  box(32.65, yBase + 0.01, 22.6, 11.95, 0.04, 3.1, M.graniteFloor, slabOpts);

  // =========================================================================
  // 2. INTERNAL PARTITION WALLS & SOUTH FACADE GLAZING
  // (West X=0, East X=45, North Z=0 exterior shell walls are built by engine)
  // =========================================================================

  // --- South Facade Glazing along Z = 22.5 ---
  // Bedroom 1 South Wall with wide open sliding glass doorway to SW Balcony
  wall({
    x1: 0.4, z1: 22.5, x2: 14.0, z2: 22.5,
    openings: [
      { offset: 2.6, width: 8.4, bottom: 0, height: 8.2, kind: 'door' }, // X: 3.0..11.4
    ],
  });
  // Sliding glass door frame & pushed-aside left glass leaf (leaves X=6.8..11.4 wide walkable!)
  box(3.0, yBase + 8.15, 22.32, 8.4, 0.14, 0.36, M.darkMetal, { collide: false });
  box(3.0, yBase, 22.34, 0.12, 8.2, 0.32, M.darkMetal, { collide: false });
  box(11.28, yBase, 22.34, 0.12, 8.2, 0.32, M.darkMetal, { collide: false });
  box(3.12, yBase + 0.06, 22.42, 3.5, 8.08, 0.08, M.glass, { collide: true });
  box(6.55, yBase + 0.06, 22.38, 0.1, 8.08, 0.16, M.darkMetal, { collide: false });
  // Sheer cream curtains flanking Bedroom 1 balcony opening
  box(2.3, yBase + 0.15, 22.05, 0.85, 8.4, 0.22, M.fabricCream, { collide: false });
  box(11.25, yBase + 0.15, 22.05, 0.85, 8.4, 0.22, M.fabricCream, { collide: false });

  // Living Hall South Glazing (X: 14.0..32.5, Z=22.5) with wide 6.6 ft open walkable gap!
  wall({
    x1: 14.0, z1: 22.5, x2: 32.5, z2: 22.5,
    openings: [
      { offset: 0.8, width: 4.6, bottom: 0, height: 8.5, kind: 'glass' }, // X: 14.8..19.4
      { offset: 5.8, width: 6.6, bottom: 0, height: 8.5, kind: 'door' },  // X: 19.8..26.4 OPEN!
      { offset: 12.8, width: 4.8, bottom: 0, height: 8.5, kind: 'glass' }, // X: 26.8..31.6
    ],
  });
  // Sleek dark-metal sliding track & mullions for Living Hall South glazing
  box(14.8, yBase + 8.45, 22.3, 16.8, 0.16, 0.4, M.darkMetal, { collide: false });
  box(19.65, yBase, 22.32, 0.16, 8.5, 0.36, M.darkMetal, { collide: false });
  box(26.4, yBase, 22.32, 0.16, 8.5, 0.36, M.darkMetal, { collide: false });
  // Floor-to-ceiling warm linen curtains flanking Living Hall glass wall
  box(14.25, yBase + 0.12, 22.0, 0.9, 8.7, 0.28, M.fabricCream, { collide: false });
  box(31.2, yBase + 0.12, 22.0, 0.9, 8.7, 0.28, M.fabricCream, { collide: false });

  // SE Kitchen South Wall (X: 32.5..44.6, Z=22.5) with walkable door to SE Utility Balcony + window
  wall({
    x1: 32.5, z1: 22.5, x2: 44.6, z2: 22.5,
    openings: [
      { offset: 1.8, width: 4.2, bottom: 0, height: 7.8, kind: 'door' },    // X: 34.3..38.5 OPEN!
      { offset: 6.8, width: 4.0, bottom: 3.4, height: 4.4, kind: 'window' }, // X: 39.3..43.3
    ],
  });
  box(34.3, yBase + 7.75, 22.32, 4.2, 0.14, 0.36, M.darkMetal, { collide: false });

  // --- Bedroom 1 / Living Hall Partition (X = 14.0, Z: 10.0..22.5) ---
  wall({
    x1: 14.0, z1: 10.0, x2: 14.0, z2: 22.5,
    openings: [
      { offset: 0.8, width: 3.5, bottom: 0, height: 7.6, kind: 'door' }, // Z: 10.8..14.3 OPEN!
    ],
  });
  // Full-height rich walnut doorway surround (matching interior render 02_first_floor.jpg!)
  box(13.72, yBase, 10.45, 0.56, H - 0.1, 0.35, M.darkWood, { collide: false });
  box(13.72, yBase, 14.3, 0.56, H - 0.1, 0.35, M.darkWood, { collide: false });
  box(13.72, yBase + 7.6, 10.45, 0.56, H - 7.7, 4.2, M.darkWood, { collide: false });
  // Open walnut Bedroom 1 door leaf swung neatly inward into Bedroom 1 (non-blocking)
  box(10.85, yBase + 0.04, 14.12, 3.05, 7.5, 0.16, M.darkWood, { collide: false });
  addMesh(new THREE.SphereGeometry(0.11, 10, 10), M.brass, 11.2, yBase + 3.4, 14.0, 0, 0, 0, false, false);

  // --- Staircase South Partition Wall (backs TV Feature Wall; leaves X=23.2..27.0 OPEN for stairs!) ---
  wall({
    x1: 14.5, z1: 7.0, x2: 23.2, z2: 7.0,
    openings: [],
  });

  // --- Wardrobe, Attached Bath 1, NW OTS & Guest Powder Room Partitions ---
  // Bedroom 1 / Powder Vestibule divider (Z = 10.0, X: 10.0..14.0)
  wall({ x1: 10.0, z1: 10.0, x2: 14.0, z2: 10.0, openings: [] });
  // Decorative walnut archway beam between Bedroom 1 and Wardrobe/Dressing 1 (Z=10.0, X=0.4..10.0)
  box(0.4, yBase + 8.3, 9.8, 9.6, 1.7, 0.4, M.wallWarm, { collide: false });
  box(0.4, yBase + 8.22, 9.76, 9.6, 0.12, 0.48, M.darkWood, { collide: false });

  // Dressing 1 / Powder Room + Vestibule divider (X = 10.0, Z: 6.0..10.0)
  wall({ x1: 10.0, z1: 6.0, x2: 10.0, z2: 10.0, openings: [] });
  // Powder Room East Wall separating from Staircase (X = 14.5, Z: 0.4..7.0)
  wall({ x1: 14.5, z1: 0.4, x2: 14.5, z2: 7.0, material: M.wallWhite, openings: [] });

  // Attached Bath 1 South Wall (Z = 6.5, X: 0.4..7.0) with walkable doorway from Dressing 1
  wall({
    x1: 0.4, z1: 6.5, x2: 7.0, z2: 6.5,
    openings: [
      { offset: 3.2, width: 3.0, bottom: 0, height: 7.4, kind: 'door' }, // X: 3.6..6.6 OPEN!
    ],
  });
  box(3.52, yBase, 6.26, 0.12, 7.5, 0.48, M.darkWood, { collide: false });
  box(6.58, yBase, 6.26, 0.12, 7.5, 0.48, M.darkWood, { collide: false });
  box(3.52, yBase + 7.4, 6.26, 3.18, 0.14, 0.48, M.darkWood, { collide: false });

  // NW OTS Enclosure Walls (X: 7.0..10.0, Z: 0.4..6.0) with frosted exhaust windows
  wall({
    x1: 7.0, z1: 0.4, x2: 7.0, z2: 6.5, material: M.wallWhite,
    openings: [
      { offset: 1.5, width: 2.8, bottom: 4.6, height: 3.0, kind: 'window' },
    ],
  });
  wall({
    x1: 10.0, z1: 0.4, x2: 10.0, z2: 6.0, material: M.wallWhite,
    openings: [
      { offset: 1.4, width: 2.6, bottom: 4.6, height: 3.0, kind: 'window' },
    ],
  });
  wall({ x1: 7.0, z1: 6.0, x2: 10.0, z2: 6.0, material: M.wallWhite, openings: [] });

  // Guest Powder Room South Wall (Z = 7.0, X: 10.0..14.5) opening South into Living Hall vestibule
  wall({
    x1: 10.0, z1: 7.0, x2: 14.5, z2: 7.0,
    openings: [
      { offset: 1.0, width: 2.8, bottom: 0, height: 7.4, kind: 'door' }, // X: 11.0..13.8 OPEN!
    ],
  });
  box(10.92, yBase, 6.76, 0.12, 7.5, 0.48, M.darkWood, { collide: false });
  box(13.78, yBase, 6.76, 0.12, 7.5, 0.48, M.darkWood, { collide: false });
  box(10.92, yBase + 7.4, 6.76, 2.98, 0.14, 0.48, M.darkWood, { collide: false });

  // --- NE Pooja & NE OTS Daylight Courtyard Partitions ---
  // Clear glass partition between NE Pooja Room & NE OTS Courtyard (X = 39.5, Z: 0.4..6.5)
  wall({
    x1: 39.5, z1: 0.4, x2: 39.5, z2: 6.5, material: M.wallWarm,
    openings: [
      { offset: 0.6, width: 4.8, bottom: 0.3, height: 8.5, kind: 'glass' },
    ],
  });
  box(39.36, yBase + 0.3, 1.0, 0.28, 8.5, 0.1, M.darkMetal, { collide: false });
  box(39.36, yBase + 0.3, 3.4, 0.28, 8.5, 0.08, M.darkMetal, { collide: false });
  box(39.36, yBase + 0.3, 5.75, 0.28, 8.5, 0.1, M.darkMetal, { collide: false });

  // Full-height clear glass curtain wall between East Dining Area & NE OTS Courtyard (Z = 6.5, X: 39.5..44.6)
  wall({
    x1: 39.5, z1: 6.5, x2: 44.6, z2: 6.5, material: M.wallWarm,
    openings: [
      { offset: 0.5, width: 4.1, bottom: 0.2, height: 8.6, kind: 'glass' },
    ],
  });
  // Perimeter safety glass balustrade & top handrail along NE OTS openings
  box(40.0, yBase + 3.45, 6.32, 4.1, 0.1, 0.16, M.darkMetal, { collide: false });
  box(39.32, yBase + 3.45, 1.0, 0.16, 0.1, 4.8, M.darkMetal, { collide: false });

  // Balcony privacy screens
  // Fluted wood low divider between Bedroom 1 SW Balcony and Living Balcony (X = 14.0)
  box(13.88, yBase + 0.05, 22.65, 0.24, 4.4, 2.95, M.flutedWood, { collide: true });
  // Full-height privacy wall shielding SE Kitchen Utility Balcony from Living Balcony (X = 32.5)
  wall({ x1: 32.5, z1: 22.6, x2: 32.5, z2: 25.6, thickness: 0.35, height: 9.8, openings: [] });

  // =========================================================================
  // 3. GRAND LIVING HALL / OPEN BRAHMASTHAN (X: 14.0..32.5, Z: 7.0..22.5)
  // =========================================================================

  // --- Fluted-Wood & Travertine TV Feature Wall (along Z = 7.2, X: 14.7..23.0) ---
  // Top & bottom vertical fluted walnut panels
  box(14.7, yBase + 6.75, 7.22, 8.3, 3.15, 0.18, M.flutedWood, { collide: false });
  box(14.7, yBase, 7.22, 8.3, 2.25, 0.18, M.flutedWood, { collide: false });
  // Vertical walnut accent trim flanking travertine stone
  box(14.7, yBase + 2.25, 7.22, 0.55, 4.5, 0.2, M.flutedWood, { collide: false });
  box(22.45, yBase + 2.25, 7.22, 0.55, 4.5, 0.2, M.flutedWood, { collide: false });
  // Book-matched travertine stone center slabs (3 subtly grooved bays)
  box(15.25, yBase + 2.3, 7.24, 2.1, 4.4, 0.24, M.travertine, { collide: false });
  box(17.42, yBase + 2.3, 7.26, 2.86, 4.4, 0.24, M.travertine, { collide: false });
  box(20.35, yBase + 2.3, 7.24, 2.1, 4.4, 0.24, M.travertine, { collide: false });
  // Warm LED backlight cove strips top & bottom of travertine feature wall
  box(15.2, yBase + 6.72, 7.28, 7.3, 0.08, 0.12, M.warmGlow, { collide: false, castShadow: false });
  box(15.2, yBase + 2.22, 7.28, 7.3, 0.08, 0.12, M.warmGlow, { collide: false, castShadow: false });

  // Sleek 65" OLED Flatscreen TV + Soundbar
  box(16.85, yBase + 3.1, 7.52, 4.0, 2.35, 0.12, M.darkMetal, { collide: false });
  box(16.95, yBase + 3.2, 7.62, 3.8, 2.15, 0.04, M.tintedGlass, { collide: false });
  box(17.45, yBase + 2.18, 7.7, 2.8, 0.22, 0.32, M.darkMetal, { collide: false });

  // Floating Walnut & Marble TV Console (X: 15.1..22.6, Z: 7.4..8.7)
  box(15.1, yBase + 1.05, 7.42, 7.5, 0.92, 1.25, M.darkWood, { collide: true, tag: 'tv-console' });
  box(15.05, yBase + 1.97, 7.38, 7.6, 0.1, 1.32, M.quartz, { collide: false });
  // Recessed dark media bay in center of console
  box(17.7, yBase + 1.22, 8.62, 2.3, 0.56, 0.08, M.darkMetal, { collide: false });
  // Decorative ceramic vases & brass sculpture on TV console
  addMesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 12), M.ceramicWhite, 15.7, yBase + 2.43, 8.0);
  addMesh(new THREE.SphereGeometry(0.22, 12, 10), M.terracotta, 16.3, yBase + 2.28, 8.05);
  addMesh(new THREE.CylinderGeometry(0.12, 0.16, 0.58, 12), M.brass, 21.8, yBase + 2.36, 8.0);

  // --- Plush Woven Area Rug ---
  box(16.2, yBase + 0.01, 10.6, 9.2, 0.04, 8.4, M.fabricTaupe, { collide: false, castShadow: false });
  box(16.4, yBase + 0.02, 10.8, 8.8, 0.035, 8.0, M.fabricCream, { collide: false, castShadow: false });

  // --- Plush Cream L-Shaped Sectional Sofa (facing North toward TV Wall) ---
  // Main 3-seater body (X: 16.8..24.8, Z: 15.6..18.4)
  box(16.8, yBase + 0.28, 15.6, 8.0, 0.65, 2.8, M.fabricCream, { collide: true, tag: 'sofa' });
  // 3 sculpted plush seat cushions
  box(17.0, yBase + 0.93, 15.65, 2.55, 0.5, 2.15, M.fabricCream, { collide: false });
  box(19.62, yBase + 0.93, 15.65, 2.55, 0.5, 2.15, M.fabricCream, { collide: false });
  box(22.24, yBase + 0.93, 15.65, 2.46, 0.5, 2.15, M.fabricCream, { collide: false });
  // Padded backrest along South side of sofa (Z: 17.75..18.4)
  box(16.8, yBase + 0.93, 17.78, 8.0, 1.65, 0.62, M.fabricCream, { collide: false });
  // Back pillows
  box(17.2, yBase + 1.4, 17.35, 2.35, 1.18, 0.45, M.fabricCream, { collide: false });
  box(19.7, yBase + 1.4, 17.35, 2.35, 1.18, 0.45, M.fabricCream, { collide: false });
  box(22.2, yBase + 1.4, 17.35, 2.3, 1.18, 0.45, M.fabricCream, { collide: false });
  // East armrest
  box(24.25, yBase + 0.93, 15.6, 0.55, 1.15, 2.8, M.fabricCream, { collide: false });

  // L-Chaise Extension on West side (X: 16.8..19.7, Z: 12.9..15.6)
  box(16.8, yBase + 0.28, 12.9, 2.9, 0.65, 2.7, M.fabricCream, { collide: true, tag: 'sofa-chaise' });
  box(17.0, yBase + 0.93, 12.95, 2.65, 0.5, 2.68, M.fabricCream, { collide: false });
  // West armrest along chaise & corner
  box(16.8, yBase + 0.93, 14.8, 0.55, 1.15, 3.6, M.fabricCream, { collide: false });

  // Tapered dark walnut sofa legs
  const sofaLegs = [
    [17.0, 13.1], [19.4, 13.1], [17.0, 18.2], [20.8, 18.2], [24.6, 18.2], [24.6, 15.8],
  ];
  for (const [lx, lz] of sofaLegs) {
    box(lx - 0.08, yBase, lz - 0.08, 0.16, 0.28, 0.16, M.darkWood, { collide: false });
  }

  // Accent Throw Cushions (terracotta & warm leather brown)
  addMesh(new THREE.BoxGeometry(0.95, 0.9, 0.32), M.leatherBrown, 17.9, yBase + 1.82, 17.1, -0.15, 0.25, 0.08);
  addMesh(new THREE.BoxGeometry(0.85, 0.82, 0.3), M.terracotta, 18.6, yBase + 1.78, 16.9, -0.18, -0.2, -0.05);
  addMesh(new THREE.BoxGeometry(0.95, 0.9, 0.32), M.leatherBrown, 23.6, yBase + 1.82, 17.05, -0.15, -0.3, 0.06);
  addMesh(new THREE.BoxGeometry(0.85, 0.82, 0.3), M.terracotta, 22.9, yBase + 1.78, 16.95, -0.16, 0.2, -0.06);

  // --- Walnut & Marble Coffee Table (X: 20.5..24.1, Z: 11.7..13.9) ---
  box(20.6, yBase + 0.55, 11.8, 3.4, 0.65, 2.0, M.darkWood, { collide: true, tag: 'coffee-table' });
  box(20.5, yBase + 1.2, 11.7, 3.6, 0.14, 2.2, M.quartz, { collide: false });
  // Brass table legs
  for (const [lx, lz] of [[20.8, 12.0], [23.8, 12.0], [20.8, 13.6], [23.8, 13.6]]) {
    addMesh(new THREE.CylinderGeometry(0.05, 0.04, 0.55, 8), M.brass, lx, yBase + 0.275, lz);
  }
  // Coffee table decor: art book, brass tray, ceramic bud vase
  box(21.1, yBase + 1.34, 12.4, 0.95, 0.1, 0.72, M.fabricTaupe, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), M.brass, 22.8, yBase + 1.37, 12.8);
  addMesh(new THREE.CylinderGeometry(0.11, 0.16, 0.48, 12), M.ceramicWhite, 22.8, yBase + 1.62, 12.8);
  addMesh(new THREE.SphereGeometry(0.22, 10, 8), M.foliage, 22.8, yBase + 1.98, 12.8);

  // --- Recessed Cove Ceiling Tray & 3-Blade Wooden Ceiling Fan ---
  const ceilY = yBase + H; // 21.0
  const coveOpts = { collide: false, castShadow: false, receiveShadow: true };
  // Perimeter drop soffit framing Living Hall tray (inner recess X: 16.0..28.5, Z: 9.0..20.5)
  box(14.0, ceilY - 0.75, 7.0, 18.5, 0.7, 2.0, M.wallWhite, coveOpts);   // North soffit
  box(14.0, ceilY - 0.75, 20.5, 18.5, 0.7, 2.0, M.wallWhite, coveOpts);  // South soffit
  box(14.0, ceilY - 0.75, 9.0, 2.0, 0.7, 11.5, M.wallWhite, coveOpts);   // West soffit
  box(28.5, ceilY - 0.75, 9.0, 4.0, 0.7, 11.5, M.wallWhite, coveOpts);   // East soffit
  // Warm cove LED strip glowing inside the recessed tray rim
  box(16.02, ceilY - 0.65, 9.02, 12.46, 0.08, 0.08, M.warmGlow, { collide: false, castShadow: false });
  box(16.02, ceilY - 0.65, 20.4, 12.46, 0.08, 0.08, M.warmGlow, { collide: false, castShadow: false });
  box(16.02, ceilY - 0.65, 9.02, 0.08, 0.08, 11.46, M.warmGlow, { collide: false, castShadow: false });
  box(28.4, ceilY - 0.65, 9.02, 0.08, 0.08, 11.46, M.warmGlow, { collide: false, castShadow: false });

  // Sculpted 3-Blade Wooden Ceiling Fan (centered at X=21.2, Z=14.4)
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
  buildCeilingFan(21.2, 14.4);

  // Indoor accent potted palms in Living Hall corners (out of walkways)
  helpers.addPlant(group, 14.9, yBase, 21.3, 1.15);
  helpers.addPlant(group, 31.8, yBase, 21.4, 1.05);

  // Warm recessed spotlights in Living Hall & Lift Foyer
  helpers.addCeilingLight(group, lights, 20.5, ceilY - 0.18, 14.2, 1.1, 0xfff0d6, 24);
  helpers.addCeilingLight(group, lights, 28.5, ceilY - 0.78, 11.5, 0.85, 0xfff2dc, 20);
  helpers.addCeilingLight(group, lights, 27.5, ceilY - 0.78, 19.5, 0.75, 0xfff0d6, 18);

  // =========================================================================
  // 4. SE OPEN KITCHEN + BREAKFAST ISLAND (X: 32.5..45.0, Z: 13.5..22.5)
  //    Vastu Agni: Cooktop on East wall (cook faces East), Sink on NE counter
  // =========================================================================

  // --- Tall Walnut Built-in Oven / Microwave & Fridge Tower (NE Kitchen Corner: X=42.2..44.6, Z=13.6..15.8) ---
  box(42.2, yBase, 13.6, 2.35, 9.2, 2.2, M.darkWood, { collide: true, tag: 'kitchen-tower' });
  // Built-in Matte-Black Oven & Microwave faces (facing West into kitchen)
  box(42.14, yBase + 2.5, 13.85, 0.08, 1.65, 1.7, M.darkMetal, { collide: false });
  box(42.12, yBase + 2.75, 14.02, 0.05, 1.05, 1.36, M.tintedGlass, { collide: false });
  box(42.1, yBase + 3.92, 14.05, 0.08, 0.07, 1.3, M.brushedSteel, { collide: false }); // Oven handle
  box(42.14, yBase + 4.35, 13.85, 0.08, 1.15, 1.7, M.darkMetal, { collide: false });
  box(42.12, yBase + 4.5, 14.02, 0.05, 0.8, 1.25, M.tintedGlass, { collide: false });

  // --- East Wall Lower Cabinets & Quartz Countertop (X: 42.35..44.55, Z: 15.8..22.2) ---
  box(42.35, yBase, 15.8, 2.2, 2.86, 6.4, M.darkWood, { collide: true, tag: 'kitchen-counter-e' });
  // Sleek recessed horizontal darkMetal drawer channel grooves
  box(42.32, yBase + 1.9, 15.9, 0.04, 0.07, 6.2, M.darkMetal, { collide: false });
  box(42.32, yBase + 0.95, 15.9, 0.04, 0.07, 6.2, M.darkMetal, { collide: false });
  // Quartz countertop & backsplash
  box(42.26, yBase + 2.86, 15.8, 2.3, 0.14, 6.45, M.quartz, { collide: false });
  box(44.48, yBase + 3.0, 15.8, 0.08, 2.4, 6.3, M.quartz, { collide: false });

  // South Counter Return under SE Utility Window (X: 39.2..42.35, Z: 20.1..22.2)
  box(39.2, yBase, 20.1, 3.15, 2.86, 2.1, M.darkWood, { collide: true, tag: 'kitchen-counter-s' });
  box(39.15, yBase + 2.86, 20.02, 3.2, 0.14, 2.2, M.quartz, { collide: false });
  // Prep decor on South counter: wooden cutting board & canisters
  box(40.1, yBase + 3.0, 20.55, 1.1, 0.08, 0.78, M.oakWood, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 10), M.ceramicWhite, 41.5, yBase + 3.21, 21.5);
  addMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 10), M.ceramicWhite, 41.9, yBase + 3.17, 21.5);

  // --- NE Counter Edge Stainless Steel Sink & Swan-Neck Faucet (X: 43.3, Z: 16.0..17.6) ---
  box(42.68, yBase + 2.98, 16.05, 1.45, 0.06, 1.55, M.brushedSteel, { collide: false });
  box(42.82, yBase + 2.96, 16.18, 1.18, 0.07, 1.28, M.darkMetal, { collide: false }); // Basin interior depth illusion
  addMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.85, 10), M.brushedSteel, 44.22, yBase + 3.42, 16.82);
  addMesh(new THREE.TorusGeometry(0.24, 0.04, 8, 14, Math.PI), M.brushedSteel, 43.98, yBase + 3.84, 16.82);

  // --- EAST WALL Induction Cooktop & Brushed-Steel Chimney Hood (X: 43.3, Z: 17.9..20.1 — Cook faces East!) ---
  box(42.65, yBase + 3.0, 17.95, 1.45, 0.06, 2.15, M.darkMetal, { collide: false });
  // 4 subtle induction burner rings
  for (const [bx, bz, r] of [
    [43.05, 18.45, 0.24], [43.7, 18.45, 0.2], [43.05, 19.55, 0.28], [43.7, 19.55, 0.22],
  ]) {
    addMesh(new THREE.TorusGeometry(r, 0.02, 6, 18), M.warmGlow, bx, yBase + 3.07, bz, Math.PI / 2, 0, 0, false, false);
  }
  // Brushed-Steel Chimney Hood above East Induction Cooktop
  box(42.7, yBase + 5.45, 17.85, 1.85, 0.35, 2.35, M.brushedSteel, { collide: false });
  box(43.45, yBase + 5.8, 18.55, 1.1, 4.1, 0.95, M.brushedSteel, { collide: false });
  box(42.8, yBase + 5.41, 18.1, 1.5, 0.04, 1.85, M.warmGlow, { collide: false, castShadow: false }); // Under-hood task light

  // Matte-White Upper Wall Cabinets + Upper Loft Trim (flanking chimney hood)
  box(43.3, yBase + 5.4, 15.85, 1.25, 2.6, 1.95, M.wallWhite, { collide: false });
  box(43.3, yBase + 5.4, 20.25, 1.25, 2.6, 1.85, M.wallWhite, { collide: false });
  // Upper taupe/white loft fascia & warm wood top cornice
  box(43.25, yBase + 8.02, 15.85, 1.3, 1.55, 6.25, M.fabricTaupe, { collide: false });
  box(43.22, yBase + 9.57, 15.8, 1.34, 0.22, 6.35, M.darkWood, { collide: false });
  // Under-cabinet warm LED strip
  box(43.4, yBase + 5.36, 15.9, 0.1, 0.05, 1.85, M.warmGlow, { collide: false, castShadow: false });
  box(43.4, yBase + 5.36, 20.3, 0.1, 0.05, 1.75, M.warmGlow, { collide: false, castShadow: false });

  // --- 7 ft Quartz Waterfall Breakfast Island (X: 35.0..37.6, Z: 14.3..21.2) ---
  // Recessed walnut cabinet core on East/under side (leaves knee space on West for stools!)
  box(35.85, yBase, 14.55, 1.65, 2.9, 6.4, M.darkWood, { collide: true, tag: 'kitchen-island' });
  // Crisp white waterfall quartz top + North & South vertical waterfall legs
  box(34.95, yBase + 2.9, 14.3, 2.7, 0.18, 6.9, M.quartz, { collide: true, tag: 'island-top' });
  box(34.95, yBase, 14.3, 2.7, 2.9, 0.22, M.quartz, { collide: true });
  box(34.95, yBase, 20.98, 2.7, 2.9, 0.22, M.quartz, { collide: true });
  // Island tabletop styling: fruit bowl & wooden serving tray
  addMesh(new THREE.CylinderGeometry(0.46, 0.28, 0.24, 14), M.darkWood, 36.3, yBase + 3.2, 16.4);
  addMesh(new THREE.SphereGeometry(0.14, 10, 8), M.terracotta, 36.2, yBase + 3.34, 16.32);
  addMesh(new THREE.SphereGeometry(0.13, 10, 8), M.goldGlow, 36.44, yBase + 3.34, 16.45);
  box(35.8, yBase + 3.08, 18.4, 0.95, 0.07, 1.25, M.oakWood, { collide: false });

  // --- 3 Upholstered Bar Stools facing EAST along West side of Breakfast Island ---
  const buildBarStool = (sx, sz) => {
    const sg = new THREE.Group();
    sg.position.set(sx, yBase, sz);
    // 4 tapered walnut legs
    for (const [lx, lz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 2.15, 8), M.darkWood);
      leg.position.set(lx, 1.075, lz);
      leg.castShadow = true;
      sg.add(leg);
    }
    // Footrest bars
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.05), M.darkWood);
    f1.position.set(0, 0.68, 0.45);
    sg.add(f1);
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.05), M.darkWood);
    f2.position.set(0, 0.68, -0.45);
    sg.add(f2);
    const f3 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.92), M.brass);
    f3.position.set(0.45, 0.68, 0);
    sg.add(f3);
    // Upholstered cream seat + curved backrest on West (-X) so sitter faces East (+X)
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.15), M.fabricCream);
    seat.position.set(0, 2.2, 0);
    seat.castShadow = true;
    sg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.95, 1.12), M.fabricCream);
    back.position.set(-0.5, 2.72, 0);
    back.castShadow = true;
    sg.add(back);
    group.add(sg);
  };
  for (const sz of [15.5, 17.75, 20.0]) {
    buildBarStool(33.9, sz);
    colliders.push({
      minX: 33.4, maxX: 34.4,
      minY: yBase, maxY: yBase + 3.0,
      minZ: sz - 0.55, maxZ: sz + 0.55,
      tag: 'bar-stool',
    });
  }

  // Kitchen ceiling lights
  helpers.addCeilingLight(group, lights, 39.5, ceilY - 0.15, 17.8, 1.0, 0xfff4e0, 20);
  helpers.addCeilingLight(group, lights, 36.2, ceilY - 0.15, 17.8, 0.75, 0xfff0d4, 16);

  // =========================================================================
  // 5. SE UTILITY / WASH BALCONY (X: 32.5..45.0, Z: 22.5..26.0)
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
  // 6. EAST DINING AREA (X: 32.5..45.0, Z: 6.5..13.5)
  // =========================================================================
  // Recessed Dining Ceiling Tray
  box(33.5, ceilY - 0.55, 6.8, 10.8, 0.5, 1.1, M.wallWhite, coveOpts);
  box(33.5, ceilY - 0.55, 12.6, 10.8, 0.5, 1.1, M.wallWhite, coveOpts);
  box(33.5, ceilY - 0.55, 7.9, 1.1, 0.5, 4.7, M.wallWhite, coveOpts);
  box(43.2, ceilY - 0.55, 7.9, 1.1, 0.5, 4.7, M.wallWhite, coveOpts);

  // 6-Seater Teak & Marble Dining Table (X: 35.4..41.8, Z: 8.6..11.8)
  const dtX = 38.6;
  const dtZ = 10.2;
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
    for (const [lx, lz] of [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.5, 8), M.darkWood);
      leg.position.set(lx, 0.75, lz);
      leg.castShadow = true;
      cg.add(leg);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.2, 1.42), M.fabricCream);
    seat.position.set(0, 1.55, 0);
    seat.castShadow = true;
    cg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.45, 0.2), M.fabricCream);
    back.position.set(0, 2.38, -0.62);
    back.castShadow = true;
    cg.add(back);
    group.add(cg);
    colliders.push({
      minX: cx - 0.65, maxX: cx + 0.65,
      minY: yBase, maxY: yBase + 3.0,
      minZ: cz - 0.65, maxZ: cz + 0.65,
      tag: 'dining-chair',
    });
  };
  for (const cx of [dtX - 2.0, dtX, dtX + 2.0]) {
    buildDiningChair(cx, dtZ - 2.15, 1);  // North side facing South
    buildDiningChair(cx, dtZ + 2.15, -1); // South side facing North
  }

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
  helpers.addCeilingLight(group, lights, dtX, ceilY - 2.6, dtZ, 1.1, 0xffe4b2, 22);

  // =========================================================================
  // 7. NE SACRED POOJA / MANDIR (X: 32.5..39.5, Z: 0.0..6.5) + NE OTS COURTYARD
  // =========================================================================

  // Decorative warm-toned lining along Lift shaft East face (X = 32.6, Z: 0.5..6.4)
  box(32.55, yBase, 0.45, 0.12, H, 6.0, M.wallWarm, { collide: false });

  // Carved Dark-Wood Archway Frame marking entrance into Sacred NE Pooja Alcove (Z = 6.5)
  box(32.65, yBase, 6.28, 0.55, H, 0.42, M.darkWood, { collide: true });
  box(38.9, yBase, 6.28, 0.55, H, 0.42, M.darkWood, { collide: true });
  box(32.65, yBase + 8.35, 6.28, 6.8, 1.65, 0.42, M.darkWood, { collide: false });

  // Carved Dark-Wood Pooja Mandir Pavilion (against North Wall: X=33.3..38.7, Z=0.5..2.5)
  // Base storage credenza with drawers
  box(33.35, yBase, 0.5, 5.3, 2.35, 1.95, M.darkWood, { collide: true, tag: 'pooja-mandir' });
  box(33.28, yBase + 2.35, 0.48, 5.44, 0.14, 2.05, M.quartz, { collide: false });
  // Brass drawer knobs
  for (const kx of [34.2, 36.0, 37.8]) {
    addMesh(new THREE.SphereGeometry(0.08, 8, 8), M.brass, kx, yBase + 1.55, 2.48, 0, 0, 0, false, false);
  }
  // Stepped marble altar tiers
  box(34.1, yBase + 2.49, 0.65, 3.8, 0.36, 1.2, M.quartz, { collide: false });
  box(34.6, yBase + 2.85, 0.72, 2.8, 0.32, 0.85, M.quartz, { collide: false });

  // Glowing golden backlit jaali backdrop (goldGlow)
  box(34.05, yBase + 2.5, 0.56, 3.9, 4.6, 0.08, M.goldGlow, { collide: false, castShadow: false });
  // Decorative dark-wood jaali lattice strips over golden backlight
  for (let gx = 34.4; gx <= 37.6; gx += 0.64) {
    box(gx, yBase + 2.5, 0.65, 0.06, 4.5, 0.05, M.darkWood, { collide: false });
  }
  // 4 Carved Mandir Pillars + Ornate Gopuram/Canopy Roof
  for (const [px, pz] of [[33.55, 0.68], [38.3, 0.68], [33.55, 2.15], [38.3, 2.15]]) {
    box(px, yBase + 2.49, pz, 0.28, 4.65, 0.28, M.darkWood, { collide: false });
    addMesh(new THREE.CylinderGeometry(0.18, 0.18, 0.35, 10), M.brass, px + 0.14, yBase + 6.9, pz + 0.14);
  }
  // Carved side jaali screens (goldGlow core + wood trim)
  box(33.58, yBase + 2.7, 0.96, 0.08, 4.1, 1.15, M.goldGlow, { collide: false, castShadow: false });
  box(38.34, yBase + 2.7, 0.96, 0.08, 4.1, 1.15, M.goldGlow, { collide: false, castShadow: false });
  // Stepped Mandir Dome / Canopy (Y: yBase + 7.1..8.75)
  box(33.25, yBase + 7.1, 0.45, 5.5, 0.45, 2.15, M.darkWood, { collide: false });
  box(33.75, yBase + 7.55, 0.62, 4.5, 0.45, 1.8, M.darkWood, { collide: false });
  box(34.55, yBase + 8.0, 0.82, 2.9, 0.42, 1.4, M.darkWood, { collide: false });
  addMesh(new THREE.ConeGeometry(0.42, 0.55, 8), M.brass, 36.0, yBase + 8.68, 1.5);

  // Brass Idols, Kalash & Glowing Diyas on Stepped Altar
  addMesh(new THREE.CylinderGeometry(0.18, 0.26, 0.85, 12), M.brass, 36.0, yBase + 3.6, 1.12);
  addMesh(new THREE.SphereGeometry(0.22, 12, 10), M.brass, 36.0, yBase + 4.15, 1.12);
  addMesh(new THREE.CylinderGeometry(0.14, 0.2, 0.65, 10), M.brass, 35.15, yBase + 3.5, 1.18);
  addMesh(new THREE.CylinderGeometry(0.14, 0.2, 0.65, 10), M.brass, 36.85, yBase + 3.5, 1.18);
  // Twin glowing brass standing diyas
  for (const dx of [34.45, 37.55]) {
    addMesh(new THREE.CylinderGeometry(0.05, 0.16, 0.72, 10), M.brass, dx, yBase + 2.86, 1.92);
    addMesh(new THREE.SphereGeometry(0.09, 8, 8), M.goldGlow, dx, yBase + 3.3, 1.92, 0, 0, 0, false, false);
  }
  // Hanging brass temple bells from canopy
  for (const bx of [34.6, 37.4]) {
    addMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), M.brass, bx, yBase + 6.65, 2.22, 0, 0, 0, false, false);
    addMesh(new THREE.ConeGeometry(0.14, 0.26, 10), M.brass, bx, yBase + 6.1, 2.22, 0, 0, 0, false, false);
  }
  // Silk prayer rug in front of Mandir
  box(34.6, yBase + 0.01, 3.25, 2.8, 0.035, 1.85, M.terracotta, { collide: false, castShadow: false });

  // Warm sacred golden glow inside Pooja Room
  helpers.addCeilingLight(group, lights, 36.0, yBase + 6.5, 2.3, 1.0, 0xffd27a, 14);
  helpers.addCeilingLight(group, lights, 36.0, ceilY - 0.2, 4.2, 0.65, 0xfff0cc, 14);

  // --- NE OTS Daylight Courtyard Vertical Greenery (X: 39.5..45.0, Z: 0.0..6.5, NO SOLID FLOOR!) ---
  // Slim wall-mounted planter ledges along inner East & North edges of the light well
  box(43.65, yBase - 0.15, 0.5, 0.9, 0.75, 5.75, M.terracotta, { collide: false });
  box(39.75, yBase - 0.15, 0.45, 3.9, 0.75, 0.85, M.terracotta, { collide: false });
  // Vertical green garden foliage panels & lush tropical palms visible from Pooja & Dining!
  box(44.32, yBase + 0.6, 0.8, 0.22, 7.8, 5.1, M.foliage, { collide: false });
  helpers.addPlant(group, 44.0, yBase + 0.6, 1.8, 1.35);
  helpers.addPlant(group, 44.0, yBase + 0.6, 4.6, 1.45);
  helpers.addPlant(group, 41.4, yBase + 0.6, 0.9, 1.25);

  // =========================================================================
  // 8. SW PARENTS / MASTER BEDROOM 1 (X: 0..14.0, Z: 10.0..22.5)
  //    + WARDROBE / DRESSING ALCOVE (X: 0..10.0, Z: 6.5..10.0)
  // =========================================================================

  // --- King-Size Bed (Vastu Nairutya: Headboard against West wall X=0.45) ---
  // Upholstered headboard + vertical fluted walnut accent wings
  box(0.46, yBase, 11.4, 0.28, 7.8, 1.2, M.flutedWood, { collide: false });
  box(0.46, yBase, 18.8, 0.28, 7.8, 1.2, M.flutedWood, { collide: false });
  box(0.46, yBase + 0.5, 12.6, 0.45, 3.85, 6.2, M.fabricTaupe, { collide: true, tag: 'bed-headboard' });
  box(0.48, yBase + 4.38, 12.6, 0.14, 0.08, 6.2, M.warmGlow, { collide: false, castShadow: false }); // Headboard cove LED

  // Bed Frame, Plush Cream Mattress, Taupe Duvet Throw & 4 Pillows
  box(0.9, yBase + 0.22, 12.75, 6.65, 0.95, 5.9, M.oakWood, { collide: true, tag: 'king-bed' });
  box(1.0, yBase + 1.17, 12.88, 6.45, 0.72, 5.64, M.fabricCream, { collide: false });
  // Folded taupe blanket/duvet on lower half of bed
  box(4.2, yBase + 1.88, 12.82, 3.3, 0.18, 5.76, M.fabricTaupe, { collide: false });
  // 4 plump pillows
  box(1.2, yBase + 1.88, 13.3, 1.15, 0.42, 2.1, M.ceramicWhite, { collide: false });
  box(1.2, yBase + 1.88, 15.9, 1.15, 0.42, 2.1, M.ceramicWhite, { collide: false });
  box(2.05, yBase + 1.88, 13.7, 0.7, 0.48, 1.5, M.fabricTaupe, { collide: false });
  box(2.05, yBase + 1.88, 16.1, 0.7, 0.48, 1.5, M.fabricTaupe, { collide: false });
  // Soft woven bedside rug
  box(1.5, yBase + 0.01, 11.4, 7.2, 0.04, 8.6, M.fabricGrey, { collide: false, castShadow: false });

  // Twin Nightstands with Warm Brass Lamps (North & South of King Bed)
  const buildNightstand = (nz) => {
    box(0.65, yBase, nz, 1.65, 1.78, 1.65, M.darkWood, { collide: true, tag: 'nightstand' });
    box(0.62, yBase + 1.78, nz - 0.03, 1.71, 0.08, 1.71, M.quartz, { collide: false });
    const lx = 1.42;
    const lz = nz + 0.82;
    addMesh(new THREE.CylinderGeometry(0.16, 0.22, 0.12, 12), M.brass, lx, yBase + 1.92, lz);
    addMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 8), M.brass, lx, yBase + 2.3, lz);
    addMesh(new THREE.CylinderGeometry(0.26, 0.36, 0.56, 14), M.warmGlow, lx, yBase + 2.82, lz, 0, 0, 0, false, false);
  };
  buildNightstand(10.65);
  buildNightstand(19.05);

  // Bedroom 1 TV Dresser & Wall-Mounted TV on East Wall (X: 12.25..13.75, Z: 15.0..20.2 — clear of doorway!)
  box(12.3, yBase, 15.0, 1.45, 2.55, 5.2, M.oakWood, { collide: true, tag: 'bed1-dresser' });
  box(12.25, yBase + 2.55, 14.95, 1.52, 0.1, 5.3, M.quartz, { collide: false });
  box(13.68, yBase + 3.55, 15.85, 0.12, 2.1, 3.5, M.darkMetal, { collide: false });
  box(13.64, yBase + 3.65, 15.95, 0.04, 1.9, 3.3, M.tintedGlass, { collide: false });
  helpers.addPlant(group, 12.7, yBase, 21.1, 0.95);

  // Bedroom 1 Ceiling Fan & Warm Lights
  buildCeilingFan(6.8, 15.8);
  helpers.addCeilingLight(group, lights, 6.8, ceilY - 0.18, 15.8, 0.95, 0xfff0d4, 20);
  helpers.addCeilingLight(group, lights, 5.0, ceilY - 0.18, 8.2, 0.65, 0xfff2dc, 12);

  // --- Wardrobe / Dressing 1 Built-in Wardrobes (X: 0..10.0, Z: 6.5..10.0) ---
  // West full-height wooden wardrobe (X: 0.45..2.45, Z: 6.7..9.9)
  box(0.45, yBase, 6.7, 2.0, 8.6, 3.2, M.oakWood, { collide: true, tag: 'wardrobe-w' });
  box(2.46, yBase + 3.2, 7.85, 0.08, 2.4, 0.06, M.brass, { collide: false });
  box(2.46, yBase + 3.2, 8.75, 0.08, 2.4, 0.06, M.brass, { collide: false });
  // East full-height wooden wardrobe with full-length dressing mirror (X: 7.75..9.75, Z: 6.45..9.75)
  box(7.75, yBase, 6.45, 2.0, 8.6, 3.3, M.oakWood, { collide: true, tag: 'wardrobe-e' });
  box(7.71, yBase + 1.0, 7.1, 0.05, 6.2, 2.0, M.mirror, { collide: false });

  // =========================================================================
  // 9. NW ATTACHED BATH 1 (X: 0.0..7.0, Z: 0.0..6.5)
  // =========================================================================
  // Wet Glass Shower Enclosure in NW Corner (X: 0.45..3.35, Z: 0.45..3.35)
  box(0.45, yBase + 0.02, 0.45, 2.9, 0.08, 2.9, M.graniteFloor, { collide: false }); // Anti-skid shower floor tray
  box(3.32, yBase, 0.45, 0.08, 7.2, 2.5, M.glass, { collide: true, tag: 'shower-glass' });
  box(3.3, yBase + 7.15, 0.45, 0.12, 0.08, 2.55, M.brushedSteel, { collide: false });
  // Rain Showerhead & Mixer on West Wall
  box(0.46, yBase + 6.8, 1.82, 0.95, 0.06, 0.06, M.brushedSteel, { collide: false });
  box(1.15, yBase + 6.72, 1.5, 0.7, 0.08, 0.7, M.brushedSteel, { collide: false });
  box(0.46, yBase + 3.4, 1.65, 0.18, 0.55, 0.4, M.brushedSteel, { collide: false });

  // Floating Walnut & Marble Vanity + Backlit Mirror (West Wall: X=0.45..2.1, Z=3.85..6.15)
  box(0.45, yBase + 1.25, 3.85, 1.65, 1.45, 2.3, M.darkWood, { collide: true, tag: 'bath1-vanity' });
  box(0.45, yBase + 2.7, 3.8, 1.72, 0.14, 2.4, M.quartz, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.55, 0.42, 0.36, 16), M.ceramicWhite, 1.32, yBase + 3.02, 5.0);
  addMesh(new THREE.CylinderGeometry(0.04, 0.045, 0.52, 8), M.brushedSteel, 0.78, yBase + 3.1, 5.0);
  box(0.46, yBase + 3.65, 4.05, 0.08, 2.8, 1.9, M.mirror, { collide: false });
  box(0.44, yBase + 3.6, 4.0, 0.05, 2.9, 2.0, M.warmGlow, { collide: false, castShadow: false });

  // Wall-Hung Ceramic WC (NE Bath 1: X=4.4..5.9, Z=0.5..2.45)
  box(4.2, yBase, 0.45, 1.9, 3.4, 0.55, M.wallWhite, { collide: true, tag: 'bath1-cistern' });
  box(4.85, yBase + 2.6, 1.0, 0.6, 0.42, 0.05, M.brushedSteel, { collide: false });
  box(4.55, yBase + 0.5, 1.0, 1.2, 0.92, 1.45, M.ceramicWhite, { collide: true, tag: 'bath1-wc' });
  box(4.6, yBase + 1.42, 1.05, 1.1, 0.08, 1.35, M.ceramicWhite, { collide: false });

  helpers.addCeilingLight(group, lights, 3.6, ceilY - 0.18, 3.2, 0.8, 0xfff8ee, 14);

  // =========================================================================
  // 10. NW GUEST POWDER ROOM (X: 10.0..14.5, Z: 0.0..7.0)
  // =========================================================================
  // Ceramic WC against North Wall (X: 11.45..12.95, Z: 0.5..2.45)
  box(11.3, yBase, 0.45, 1.8, 3.2, 0.52, M.wallWhite, { collide: true, tag: 'powder-cistern' });
  box(11.6, yBase + 0.48, 0.97, 1.2, 0.92, 1.45, M.ceramicWhite, { collide: true, tag: 'powder-wc' });
  box(11.65, yBase + 1.4, 1.02, 1.1, 0.08, 1.35, M.ceramicWhite, { collide: false });

  // Compact Marble Corner/Side Basin Vanity & Mirror (East Wall: X=12.85..14.25, Z=3.3..5.2)
  box(12.85, yBase + 1.35, 3.3, 1.4, 1.35, 1.9, M.darkWood, { collide: true, tag: 'powder-vanity' });
  box(12.78, yBase + 2.7, 3.25, 1.48, 0.12, 2.0, M.quartz, { collide: false });
  addMesh(new THREE.CylinderGeometry(0.46, 0.36, 0.32, 14), M.ceramicWhite, 13.48, yBase + 2.98, 4.25);
  addMesh(new THREE.CylinderGeometry(0.035, 0.04, 0.46, 8), M.brushedSteel, 13.98, yBase + 3.05, 4.25);
  box(14.18, yBase + 3.65, 3.45, 0.08, 2.5, 1.6, M.mirror, { collide: false });
  box(14.2, yBase + 3.6, 3.4, 0.05, 2.6, 1.7, M.warmGlow, { collide: false, castShadow: false });

  helpers.addCeilingLight(group, lights, 12.2, ceilY - 0.18, 3.5, 0.65, 0xfff8ee, 12);

  // =========================================================================
  // 11. SOUTH FRONT BALCONY FURNITURE (Z: 22.5..26.0)
  //     Cane lounge chairs, round wooden coffee tables, lush potted palms
  // =========================================================================
  const buildCaneChair = (cx, cz, rotY) => {
    const cg = new THREE.Group();
    cg.position.set(cx, yBase + 0.05, cz);
    cg.rotation.y = rotY;
    // Wooden cane frame legs & armrests
    for (const [lx, lz] of [[-0.85, -0.75], [0.85, -0.75], [-0.85, 0.75], [0.85, 0.75]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 1.25, 8), M.oakWood);
      leg.position.set(lx, 0.625, lz);
      leg.castShadow = true;
      cg.add(leg);
    }
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.6), M.oakWood);
    armL.position.set(-0.85, 1.55, 0);
    cg.add(armL);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.6), M.oakWood);
    armR.position.set(0.85, 1.55, 0);
    cg.add(armR);
    // Low slanted lounge seat & cane backrest
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 1.52), M.fabricCream);
    seat.position.set(0, 1.15, 0.05);
    seat.rotation.x = -0.08;
    seat.castShadow = true;
    cg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.35, 0.18), M.fabricTaupe);
    back.position.set(0, 1.85, -0.68);
    back.rotation.x = -0.24;
    back.castShadow = true;
    cg.add(back);
    group.add(cg);
    colliders.push({
      minX: cx - 0.85, maxX: cx + 0.85,
      minY: yBase, maxY: yBase + 2.5,
      minZ: cz - 0.85, maxZ: cz + 0.85,
      tag: 'cane-chair',
    });
  };

  const buildRoundBalconyTable = (tx, tz) => {
    addMesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 18), M.oakWood, tx, yBase + 1.4, tz);
    addMesh(new THREE.CylinderGeometry(0.08, 0.14, 1.32, 10), M.oakWood, tx, yBase + 0.72, tz);
    addMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 14), M.oakWood, tx, yBase + 0.08, tz);
    colliders.push({
      minX: tx - 0.65, maxX: tx + 0.65,
      minY: yBase, maxY: yBase + 1.6,
      minZ: tz - 0.65, maxZ: tz + 0.65,
      tag: 'balcony-table',
    });
  };

  // SW Bedroom 1 Balcony Seating (West half, leaving X=6.8..11.4 door open!)
  buildCaneChair(2.3, 24.3, 0.65);
  buildRoundBalconyTable(3.9, 24.35);
  buildCaneChair(5.45, 24.3, -0.65);
  helpers.addPlant(group, 1.0, yBase + 0.05, 23.45, 1.1);
  helpers.addPlant(group, 12.85, yBase + 0.05, 24.55, 1.15);

  // South Living Hall Balcony Seating (flanking central 6.6 ft open doorway X=19.8..26.4!)
  buildCaneChair(16.6, 24.3, 0.55);
  buildRoundBalconyTable(18.2, 24.35);
  buildCaneChair(27.5, 24.3, 0.6);
  buildRoundBalconyTable(29.1, 24.35);
  buildCaneChair(30.65, 24.3, -0.6);
  helpers.addPlant(group, 14.95, yBase + 0.05, 24.6, 1.2);
  helpers.addPlant(group, 31.75, yBase + 0.05, 23.4, 1.1);

  // Warm balcony soffit downlights
  helpers.addCeilingLight(group, lights, 7.0, ceilY - 0.25, 24.2, 0.55, 0xffe8c2, 14);
  helpers.addCeilingLight(group, lights, 23.2, ceilY - 0.25, 24.2, 0.65, 0xffe8c2, 16);

  // =========================================================================
  // 12. ROOM ZONES FOR LIVE HUD & VASTU COMPASS DETECTION
  // =========================================================================
  const roomZones = [
    { name: 'Attached Bath 1', floor: 'first', x: 0, z: 0, w: 7.0, d: 6.5, vastu: 'NW (Vayavya) ★ BEST' },
    { name: 'NW OTS Shaft', floor: 'first', x: 7.0, z: 0, w: 3.0, d: 6.0, vastu: 'NW ✓' },
    { name: 'Guest Powder Room', floor: 'first', x: 10.0, z: 0, w: 4.5, d: 7.0, vastu: 'WNW / NW ★ BEST' },
    { name: 'Wardrobe / Dressing 1', floor: 'first', x: 0, z: 6.5, w: 10.0, d: 3.5, vastu: 'West ✓' },
    { name: 'Bedroom 1 (Parents / Master)', floor: 'first', x: 0, z: 10.0, w: 14.0, d: 12.5, vastu: 'SW (Nairutya) ★ BEST' },
    { name: 'Clockwise Staircase', floor: 'first', x: 14.5, z: 0, w: 12.5, d: 7.0, vastu: 'N-NW (Clockwise UP) ✓' },
    { name: 'MRL Lift', floor: 'first', x: 27.0, z: 0, w: 5.5, d: 6.5, vastu: 'North-Center ✓' },
    { name: 'Grand Living Hall (Brahmasthan)', floor: 'first', x: 14.0, z: 7.0, w: 18.5, d: 15.5, vastu: 'Center / South (Open Brahmasthan) ★ BEST' },
    { name: 'NE Pooja / Mandir', floor: 'first', x: 32.5, z: 0, w: 7.0, d: 6.5, vastu: 'NE (Ishanya) ★ BEST' },
    { name: 'NE OTS Daylight Well', floor: 'first', x: 39.5, z: 0, w: 5.5, d: 6.5, vastu: 'NE (Ishanya) ★ BEST' },
    { name: 'Dining Area', floor: 'first', x: 32.5, z: 6.5, w: 12.5, d: 7.0, vastu: 'East ✓' },
    { name: 'Open Kitchen + Island (Agni)', floor: 'first', x: 32.5, z: 13.5, w: 12.5, d: 9.0, vastu: 'SE (Agni Corner) ★ BEST' },
    { name: 'Bedroom 1 Balcony', floor: 'first', x: 0, z: 22.5, w: 14.0, d: 3.5, vastu: 'SW Front' },
    { name: 'Living Hall Balcony', floor: 'first', x: 14.0, z: 22.5, w: 18.5, d: 3.5, vastu: 'South Front' },
    { name: 'Kitchen Utility / Wash Balcony', floor: 'first', x: 32.5, z: 22.5, w: 12.5, d: 3.5, vastu: 'SE Front' },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
