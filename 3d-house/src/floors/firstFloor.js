/**
 * V3 1st Floor (Floor 2 — Main Residence) 3D Builder — Spacious, Ventilated & Secure Vastu Plan
 * Coordinates: 1 unit = 1 ft; X: 0..45 (West->East), Z: 2.5..29.0 (Indoor 2.5..26.0 + 3' Cantilever Balcony 26.0..29.0)
 * Finished Floor Elevation: helpers.FLOOR_Y.first (11.0 ft), Clear Height: 10.0 ft
 *
 * V3 Highlights:
 *  - ZERO OTS cutouts! Direct North windows into the 2'-6" North Open-to-Sky Ventilation Passage (Z: 0..2.5).
 *  - Enclosed 6'-0" x 7'-6" Lift/Stair Foyer (X: 24.5..30.5, Z: 2.5..10.0) sealed by a Grand 4'-6" Lockable
 *    Teak Main Entrance Double Door (f1_main_door at X=27.5, Z=10.0) — lift never opens directly into the hall!
 *  - +40% Larger Grand Living Hall (17'-0" x 16'-0" = 272 sq.ft.) flowing openly into 14'-6" x 7'-6" Dining
 *    and 14'-6" x 10'-0" SE Open Kitchen (31'-6" x 16'-0" Open Great Room!).
 *  - Spacious 13'-6" x 16'-0" SW Bedroom 1 Suite + 5'x7'-6" Walk-in Wardrobe + 8'-6"x7'-6" NW En-Suite Bath.
 *  - Glowing NE Pooja Mandir (9'-0" x 6'-0") bathed in North morning daylight, 100% toilet-free!
 *  - 3'-0" outward cantilevered front balconies (Z: 26.0..29.0) with telescopic glass sliders.
 */

export function buildFirstFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'firstFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  const yBase = helpers.FLOOR_Y.first; // 11.0 ft
  const H = 10.0;
  const ceilY = yBase + H;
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

  const door = (cfg) =>
    helpers.addDynamicDoor(group, colliders, interactables, {
      y: yBase,
      floor: 'first',
      startOpen: false,
      ...cfg,
    });

  // =========================================================================
  // 1. STRUCTURAL FLOOR SLABS (Z: 2.5..26.0 Indoor + Z: 26.0..29.0 Cantilever)
  // Excludes ONLY Staircase (X: 13.5..24.5, Z: 2.5..10.0) & Lift (X: 30.5..36.0, Z: 2.5..8.5)
  // =========================================================================
  const slabOpts = { collide: false, castShadow: false, receiveShadow: true };
  const slabY = yBase - 0.5;
  const slabT = 0.5;

  // NW Attached Bath 1 (X: 0..8.5, Z: 2.5..10.0) & Walk-in Wardrobe 1 (X: 8.5..13.5, Z: 2.5..10.0)
  box(0.0, slabY, 2.5, 8.5, slabT, 7.5, M.bathroomTile, slabOpts);
  box(8.5, slabY, 2.5, 5.0, slabT, 7.5, M.oakWood, slabOpts);
  // Enclosed 1F Lift/Stair Foyer (X: 24.5..30.5, Z: 2.5..10.0)
  box(24.5, slabY, 2.5, 6.0, slabT, 7.5, M.marbleFloor, slabOpts);
  // NE Sacred Pooja Mandir (X: 36.0..45.0, Z: 2.5..8.5)
  box(36.0, slabY, 2.5, 9.0, slabT, 6.0, M.marbleFloor, slabOpts);

  // SW Bedroom 1 (X: 0..13.5, Z: 10.0..26.0)
  box(0.0, slabY, 10.0, 13.5, slabT, 16.0, M.oakWood, slabOpts);
  // Grand Open Living Hall (X: 13.5..30.5, Z: 10.0..26.0)
  box(13.5, slabY, 10.0, 17.0, slabT, 16.0, M.marbleFloor, slabOpts);
  // Open Dining Area (X: 30.5..45.0, Z: 8.5..16.0) & SE Open Kitchen (X: 30.5..45.0, Z: 16.0..26.0)
  box(30.5, slabY, 8.5, 14.5, slabT, 17.5, M.marbleFloor, slabOpts);

  // 3'-0" Outward Cantilevered South Balconies (Z: 26.0..29.0)
  const plankCount = 8;
  const plankD = 2.75 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const pz = 26.08 + i * plankD;
    box(0.25, yBase + 0.01, pz, 13.05, 0.04, plankD - 0.04, M.oakWood, slabOpts);
    box(13.7, yBase + 0.01, pz, 16.6, 0.04, plankD - 0.04, M.oakWood, slabOpts);
  }
  box(30.7, yBase + 0.01, 26.08, 13.9, 0.04, 2.7, M.graniteFloor, slabOpts);

  // =========================================================================
  // 2. INTERNAL WALLS, LOCKABLE 1F MAIN DOOR & BALCONY SLIDERS
  // =========================================================================
  // A. LAYER 3 SECURITY: ENCLOSED 1F FOYER MAIN ENTRANCE DOOR (Z = 10.0, X = 24.5..30.5)
  wall({
    x1: 24.5, z1: 10.0, x2: 30.5, z2: 10.0, thickness: 0.45,
    openings: [{ offset: 0.75, width: 4.5, bottom: 0, height: 7.6, kind: 'door' }], // X: 25.25..29.75
  });
  door({
    id: 'f1_main_door',
    label: '1st Floor Main Teak Double Door',
    x: 27.5,
    z: 10.0,
    width: 4.5,
    height: 7.6,
    axis: 'x',
    style: 'double',
    swingDir: 1, // Swings South into Grand Living Hall
    material: M.darkWood,
    startOpen: false,
  });
  // Carved teak portal surround + brass threshold bar
  box(24.92, yBase, 9.72, 0.36, 8.2, 0.56, M.flutedWood, { collide: false });
  box(29.72, yBase, 9.72, 0.36, 8.2, 0.56, M.flutedWood, { collide: false });
  box(24.92, yBase + 7.65, 9.72, 5.16, 0.55, 0.56, M.darkWood, { collide: false });
  box(25.25, yBase + 0.01, 9.9, 4.5, 0.04, 0.2, M.brass, { collide: false });

  // B. SW Bedroom 1 East Wall (X = 13.5, Z = 10.0..26.0) — discreet South-side door hidden from Main Door!
  wall({
    x1: 13.5, z1: 10.0, x2: 13.5, z2: 26.0,
    openings: [{ offset: 11.3, width: 3.4, bottom: 0, height: 7.4, kind: 'door' }], // Z: 21.3..24.7
  });
  door({
    id: 'f1_bed1_door',
    label: 'Bedroom 1 Suite Door',
    x: 13.5,
    z: 23.0,
    width: 3.4,
    height: 7.4,
    axis: 'z',
    style: 'single',
    swingDir: -1,
    material: M.oakWood,
  });

  // C. Bedroom 1 -> Walk-in Wardrobe 1 (Z = 10.0, X = 0..13.5) & Wardrobe -> NW En-Suite Bath 1 (X = 8.5)
  wall({
    x1: 0.0, z1: 10.0, x2: 13.5, z2: 10.0,
    openings: [{ offset: 9.3, width: 3.2, bottom: 0, height: 7.4, kind: 'door' }], // X: 9.3..12.5
  });
  door({
    id: 'f1_ward1_door',
    label: 'Walk-in Wardrobe 1 Door',
    x: 10.9,
    z: 10.0,
    width: 3.2,
    height: 7.4,
    axis: 'x',
    style: 'single',
    swingDir: -1,
    material: M.oakWood,
  });

  wall({
    x1: 8.5, z1: 2.5, x2: 8.5, z2: 10.0,
    openings: [{ offset: 2.6, width: 3.0, bottom: 0, height: 7.2, kind: 'door' }], // Z: 5.1..8.1
  });
  door({
    id: 'f1_bath1_door',
    label: 'Attached Bath 1 Door',
    x: 8.5,
    z: 6.6,
    width: 3.0,
    height: 7.2,
    axis: 'z',
    style: 'single',
    swingDir: -1,
    material: M.oakWood,
  });

  // D. NE Sacred Pooja Carved Teak Entry Arch (Z = 8.5, X = 36.0..45.0 — wide 6' sacred portal)
  box(36.0, yBase, 8.3, 1.4, H, 0.38, M.flutedWood, { collide: true });
  box(43.6, yBase, 8.3, 1.4, H, 0.38, M.flutedWood, { collide: true });
  box(37.4, yBase + 8.0, 8.3, 6.2, 2.0, 0.38, M.darkWood, { collide: false });
  box(37.4, yBase + 7.95, 8.28, 6.2, 0.08, 0.42, M.brass, { collide: false });

  // E. South Facade Glazing along Z = 26.0 (Opening to 3'-0" Cantilevered Balconies!)
  // SW Bedroom 1 Slider (X: 2.5..10.5)
  wall({
    x1: 0.0, z1: 26.0, x2: 13.5, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [{ offset: 2.5, width: 8.0, bottom: 0, height: 8.2, kind: 'door' }],
  });
  door({
    id: 'f1_bed1_slider',
    label: 'SW Bedroom 1 Balcony Slider',
    x: 6.5,
    z: 26.0,
    width: 8.0,
    height: 8.2,
    axis: 'x',
    style: 'sliding',
    swingDir: 1,
    material: M.glass,
  });

  // Grand Living Hall 12'-0" Floor-to-Ceiling Slider (X: 16.0..28.0)
  wall({
    x1: 13.5, z1: 26.0, x2: 30.5, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [{ offset: 2.5, width: 12.0, bottom: 0, height: 8.4, kind: 'door' }],
  });
  door({
    id: 'f1_living_slider',
    label: 'Living Hall Balcony Slider',
    x: 22.0,
    z: 26.0,
    width: 12.0,
    height: 8.4,
    axis: 'x',
    style: 'sliding',
    swingDir: 1,
    material: M.glass,
  });

  // SE Open Kitchen Utility Balcony Slider (X: 31.5..37.5) + Kitchen Window (X: 39.2..43.8)
  wall({
    x1: 30.5, z1: 26.0, x2: 45.0, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [
      { offset: 1.0, width: 6.0, bottom: 0, height: 8.0, kind: 'door' },
      { offset: 8.7, width: 4.6, bottom: 3.4, height: 4.4, kind: 'window' },
    ],
  });
  door({
    id: 'f1_kitchen_slider',
    label: 'SE Utility Balcony Slider',
    x: 34.5,
    z: 26.0,
    width: 6.0,
    height: 8.0,
    axis: 'x',
    style: 'sliding',
    swingDir: -1,
    material: M.glass,
  });

  // Balcony privacy glass dividers along cantilever (Z = 26.0..28.8)
  box(13.42, yBase, 26.05, 0.16, 6.2, 2.75, M.tintedGlass, { collide: true });
  box(30.42, yBase, 26.05, 0.16, 6.2, 2.75, M.tintedGlass, { collide: true });

  // =========================================================================
  // 3. SPACIOUS, UNCLUTTERED V3 INTERIORS
  // =========================================================================
  // --- A. GRAND LIVING HALL (X: 13.5..30.5, Z: 10.0..26.0 = 17' x 16' = 272 sq.ft.) ---
  // Feature Fluted-Wood & Travertine TV Wall along West wall (X = 13.7, Z = 11.2..20.2)
  box(13.72, yBase, 11.2, 0.18, 9.4, 9.0, M.flutedWood, { collide: false });
  box(13.86, yBase + 1.4, 12.2, 0.22, 5.2, 7.0, M.travertine, { collide: false });
  // 75" Smart TV + Low floating walnut media console
  box(14.08, yBase + 3.0, 13.3, 0.14, 3.0, 5.2, M.darkMetal, { collide: false });
  box(13.9, yBase + 0.7, 11.8, 1.5, 1.1, 7.8, M.darkWood, { collide: true });

  // Plush Cream L-Shaped Sectional Sofa facing West TV Wall (generous 5' walking clearance everywhere!)
  box(21.2, yBase + 0.02, 13.5, 7.8, 0.06, 9.2, M.fabricTaupe, { collide: false }); // Textured woven rug
  // Main sofa backrest & seat (X: 25.0..28.2, Z: 14.0..22.2)
  box(25.2, yBase, 14.0, 3.0, 1.45, 8.2, M.fabricCream, { collide: true });
  box(27.5, yBase + 1.45, 14.0, 0.7, 1.45, 8.2, M.fabricCream, { collide: true });
  // Chaise / L-return along North-East edge (X: 21.6..25.2, Z: 14.0..17.0)
  box(21.6, yBase, 14.0, 3.6, 1.45, 3.0, M.fabricCream, { collide: true });
  box(21.6, yBase + 1.45, 14.0, 3.6, 1.45, 0.7, M.fabricCream, { collide: true });
  // Sculptural Italian marble coffee table (X: 20.5..23.5, Z: 18.2..21.2)
  box(20.6, yBase + 0.0, 18.4, 2.8, 1.15, 2.6, M.brass, { collide: true });
  box(20.4, yBase + 1.15, 18.2, 3.2, 0.14, 3.0, M.quartz, { collide: false });

  // Recessed modern ceiling cove lighting border in Living Hall
  box(14.5, ceilY - 0.35, 11.0, 15.0, 0.35, 0.6, M.wallWhite, { collide: false });
  box(14.5, ceilY - 0.35, 24.4, 15.0, 0.35, 0.6, M.wallWhite, { collide: false });

  // --- B. OPEN DINING AREA (X: 30.5..45.0, Z: 8.5..16.0 = 14'-6" x 7'-6") ---
  // Single Spacious 6-Seater Marble Dining Table (X: 35.0..41.2, Z: 10.7..13.9)
  box(35.0, yBase + 2.45, 10.7, 6.2, 0.16, 3.2, M.quartz, { collide: true });
  box(35.8, yBase, 11.6, 0.45, 2.45, 1.4, M.darkWood, { collide: false });
  box(39.95, yBase, 11.6, 0.45, 2.45, 1.4, M.darkWood, { collide: false });
  // 6 Dining Chairs (3 North, 3 South)
  for (const cx of [35.6, 37.6, 39.6]) {
    box(cx, yBase, 9.6, 1.35, 1.55, 1.3, M.fabricCream, { collide: false });
    box(cx, yBase + 1.55, 9.6, 1.35, 1.45, 0.22, M.oakWood, { collide: false });
    box(cx, yBase, 13.8, 1.35, 1.55, 1.3, M.fabricCream, { collide: false });
    box(cx, yBase + 1.55, 14.88, 1.35, 1.45, 0.22, M.oakWood, { collide: false });
  }
  // Brass linear pendant chandelier above dining table
  box(36.0, ceilY - 2.3, 12.2, 4.2, 0.14, 0.24, M.brass, { collide: false });
  box(36.2, ceilY - 2.36, 12.24, 3.8, 0.08, 0.14, M.warmGlow, { collide: false });

  // --- C. NE SACRED POOJA MANDIR (X: 36.0..45.0, Z: 2.5..8.5) ---
  // Carved teak Pooja altar on East wall facing West/North-East
  box(41.8, yBase, 3.6, 2.6, 1.8, 4.0, M.darkWood, { collide: true });
  box(42.2, yBase + 1.8, 3.9, 2.2, 5.2, 3.4, M.flutedWood, { collide: false });
  box(42.0, yBase + 6.9, 3.7, 2.5, 0.45, 3.8, M.darkWood, { collide: false });
  // Brass kalash & warm backlit sacred panel
  box(44.2, yBase + 2.3, 4.5, 0.1, 3.8, 2.2, M.goldGlow, { collide: false });
  box(42.8, yBase + 1.85, 5.3, 0.5, 0.9, 0.5, M.brass, { collide: false });

  // --- D. SPACIOUS L-SHAPED SE OPEN KITCHEN (X: 30.5..45.0, Z: 16.0..26.0 = 145 sq.ft.) ---
  // East Counter Leg (X: 42.3..44.7, Z: 16.2..25.6) — Agni Stove on East wall so cook faces EAST!
  box(42.3, yBase, 18.8, 2.4, 2.85, 6.8, M.oakWood, { collide: true });
  box(42.22, yBase + 2.85, 18.75, 2.5, 0.15, 6.85, M.quartz, { collide: false });
  // South-East Counter Return (X: 38.2..42.3, Z: 23.4..25.6) — clear of SE Utility Slider (31.5..37.5)!
  box(38.2, yBase, 23.4, 4.1, 2.85, 2.2, M.oakWood, { collide: true });
  box(38.15, yBase + 2.85, 23.32, 4.15, 0.15, 2.3, M.quartz, { collide: false });
  // Tall Double-Door Fridge & Built-in Oven Pantry Unit at North end of East wall (X: 42.1..44.7, Z: 16.1..18.7)
  box(42.1, yBase, 16.1, 2.55, 7.2, 2.6, M.brushedSteel, { collide: true });
  // 4-Burner Glass Cooking Hob (East wall, Z = 21.8..24.0) + Black Chimney Hood above!
  box(42.75, yBase + 3.01, 21.7, 1.45, 0.08, 2.3, M.darkMetal, { collide: false });
  box(42.6, yBase + 5.6, 21.5, 1.9, 0.75, 2.7, M.darkMetal, { collide: false });
  box(43.2, yBase + 6.35, 22.3, 1.2, 3.6, 1.1, M.darkMetal, { collide: false });
  // Stainless Sink on NE counter side (Z = 19.3..21.1)
  box(42.7, yBase + 2.98, 19.3, 1.5, 0.08, 1.8, M.brushedSteel, { collide: false });
  // Sleek overhead modular cabinets along East wall
  box(43.3, yBase + 6.4, 18.8, 1.35, 2.8, 2.5, M.wallWarm, { collide: false });
  box(43.3, yBase + 6.4, 24.3, 1.35, 2.8, 1.3, M.wallWarm, { collide: false });

  // SE Utility Balcony Washer & Wet Sink (Z = 26.5..28.5, X = 40.5..44.2)
  box(41.5, yBase, 26.4, 2.6, 2.8, 2.1, M.ceramicWhite, { collide: true });

  // --- E. SW BEDROOM 1 SUITE (X: 0..13.5, Z: 10.0..26.0 = 216 sq.ft.) ---
  // Fluted Walnut Accent Headboard along West Wall (X = 0.25, Z = 14.0..22.2)
  box(0.25, yBase, 14.0, 0.2, 4.4, 8.2, M.flutedWood, { collide: false });
  // Low-profile Upholstered King Bed (X: 0.45..7.2, Z: 15.0..21.2) — huge open floor clearance all around!
  box(0.45, yBase, 15.0, 6.75, 1.55, 6.2, M.fabricCream, { collide: true });
  box(0.6, yBase + 1.55, 15.2, 6.45, 0.45, 5.8, M.ceramicWhite, { collide: false });
  // Pillows & warm throw
  box(0.75, yBase + 2.0, 15.6, 1.2, 0.45, 2.4, M.fabricTaupe, { collide: false });
  box(0.75, yBase + 2.0, 18.2, 1.2, 0.45, 2.4, M.fabricTaupe, { collide: false });
  // Floating walnut nightstands
  box(0.45, yBase + 1.1, 13.4, 1.5, 0.75, 1.4, M.darkWood, { collide: false });
  box(0.45, yBase + 1.1, 21.4, 1.5, 0.75, 1.4, M.darkWood, { collide: false });
  // Sleek TV & Console on East wall (clear of South door Z: 21.3..24.7)
  box(12.0, yBase, 14.8, 1.3, 1.8, 5.6, M.oakWood, { collide: true });
  box(13.15, yBase + 3.0, 15.6, 0.14, 2.6, 4.2, M.darkMetal, { collide: false });

  // Walk-in Wardrobe 1 (X: 8.5..13.5, Z: 2.5..10.0) — Full-height oak closets along East wall (X = 11.4..13.2)
  box(11.4, yBase, 2.9, 1.85, 8.8, 6.8, M.oakWood, { collide: true });

  // NW En-Suite Attached Bath 1 (X: 0..8.5, Z: 2.5..10.0 = 64 sq.ft.)
  // Frameless Glass Walk-in Rain Shower on West/North corner (X: 0.3..3.8, Z: 2.8..6.2)
  box(3.8, yBase, 2.8, 0.1, 7.6, 3.4, M.glass, { collide: true });
  box(0.4, yBase + 7.2, 4.5, 1.4, 0.12, 0.8, M.brushedSteel, { collide: false });
  // Floating Quartz Vanity & Backlit Mirror on South wall (Z = 8.0..9.7, X = 1.2..5.8)
  box(1.2, yBase + 0.8, 8.0, 4.6, 2.0, 1.75, M.oakWood, { collide: true });
  box(1.15, yBase + 2.8, 7.95, 4.7, 0.12, 1.85, M.quartz, { collide: false });
  box(1.6, yBase + 3.6, 9.65, 3.8, 3.0, 0.08, M.mirror, { collide: false });
  // Wall-hung WC on West wall (Z = 6.8..8.2)
  box(0.4, yBase + 0.5, 6.6, 1.9, 1.25, 1.4, M.ceramicWhite, { collide: true });

  // Balcony lush planter pots
  helpers.addPlant(group, 1.5, yBase, 27.6, 0.82);
  helpers.addPlant(group, 14.8, yBase, 27.6, 0.85);
  helpers.addPlant(group, 29.0, yBase, 27.6, 0.85);

  // Ceiling Downlights
  helpers.addCeilingLight(group, lights, 6.8, ceilY, 18.0, 0.9, 0xfff2dc, 20);
  helpers.addCeilingLight(group, lights, 4.2, ceilY, 6.2, 0.85, 0xfff6e8, 14);
  helpers.addCeilingLight(group, lights, 11.0, ceilY, 6.2, 0.7, 0xfff2dc, 12);
  helpers.addCeilingLight(group, lights, 27.5, ceilY, 6.2, 0.85, 0xfff0d4, 15);
  helpers.addCeilingLight(group, lights, 21.8, ceilY, 18.0, 1.0, 0xfff2dc, 24);
  helpers.addCeilingLight(group, lights, 38.0, ceilY, 12.2, 0.95, 0xfff2dc, 20);
  helpers.addCeilingLight(group, lights, 37.8, ceilY, 20.5, 0.95, 0xfff6ea, 20);
  helpers.addCeilingLight(group, lights, 40.5, ceilY, 5.5, 0.85, 0xffe4ad, 14);

  const roomZones = [
    { name: 'En-Suite Attached Bath 1', floor: 'first', x: 0, z: 2.5, w: 8.5, d: 7.5, vastu: 'NW (Vayavya) ★ BEST' },
    { name: 'Walk-in Wardrobe 1', floor: 'first', x: 8.5, z: 2.5, w: 5.0, d: 7.5, vastu: 'NNW ✓' },
    { name: 'Enclosed 1F Foyer (Main Door)', floor: 'first', x: 24.5, z: 2.5, w: 6.0, d: 7.5, vastu: 'Layer 3 Security ★ V3' },
    { name: 'NE Sacred Pooja Mandir', floor: 'first', x: 36.0, z: 2.5, w: 9.0, d: 6.0, vastu: 'NE (Ishanya) ★ BEST' },
    { name: 'SW Bedroom 1 (Parents Suite)', floor: 'first', x: 0, z: 10.0, w: 13.5, d: 16.0, vastu: 'SW (Nairutya) ★ BEST' },
    { name: 'Grand Open Living Hall (272 sq.ft.)', floor: 'first', x: 13.5, z: 10.0, w: 17.0, d: 16.0, vastu: 'Open Brahmasthan ★ V3' },
    { name: 'Open Dining Area (6-8 Seater)', floor: 'first', x: 30.5, z: 8.5, w: 14.5, d: 7.5, vastu: 'East ★ BEST' },
    { name: 'SE Open Kitchen (145 sq.ft.)', floor: 'first', x: 30.5, z: 16.0, w: 14.5, d: 10.0, vastu: 'SE (Agni Corner) ★ BEST' },
    { name: 'SW Cantilevered Balcony (3\')', floor: 'first', x: 0, z: 26.0, w: 13.5, d: 3.0, vastu: 'SW Front' },
    { name: 'Living Cantilevered Balcony (3\')', floor: 'first', x: 13.5, z: 26.0, w: 17.0, d: 3.0, vastu: 'South Front' },
    { name: 'SE Louvered Utility Balcony (3\')', floor: 'first', x: 30.5, z: 26.0, w: 14.5, d: 3.0, vastu: 'SE Front' },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
