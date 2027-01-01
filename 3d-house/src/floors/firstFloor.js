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

import {
  addCupboard,
  addCrockeryCupboard,
  addShoeCupboard,
  addCeilingFan,
  addSplitAC,
  addCurtains,
  addWallArt,
  addLamp,
  addBathroomDetails,
  addTableCenterpiece,
  addKitchenDetails,
} from '../interiorDecor.js';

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
  // 3. SPACIOUS, UNCLUTTERED V3 INTERIORS WITH REALISTIC CUPBOARDS & HOME ITEMS
  // =========================================================================
  // Enclosed 1F Foyer Shoe Cupboard & Welcome Artwork (X: 25.6..29.2, Z = 2.75)
  addShoeCupboard(THREE, group, colliders, helpers, { x: 25.6, y: yBase, z: 2.75, w: 3.6, d: 1.1 });
  addWallArt(THREE, group, helpers, { x: 27.4, y: yBase + 5.2, z: 2.76, w: 2.8, h: 2.2, facing: 'south', accentHex: 0xd97706 });

  // --- A. GRAND LIVING HALL (X: 13.5..30.5, Z: 10.0..26.0 = 17' x 16' = 272 sq.ft.) ---
  // Feature Fluted-Wood & Travertine TV Wall along West wall (X = 13.7, Z = 11.2..20.2)
  box(13.72, yBase, 11.2, 0.18, 9.4, 9.0, M.flutedWood, { collide: false });
  box(13.86, yBase + 1.4, 12.2, 0.22, 5.2, 7.0, M.travertine, { collide: false });
  // 75" Smart TV + Soundbar + Low floating walnut media console with brass drawer pulls & decor
  box(14.08, yBase + 3.0, 13.3, 0.14, 3.0, 5.2, M.darkMetal, { collide: false });
  box(14.22, yBase + 3.12, 13.45, 0.04, 2.74, 4.9, M.tintedGlass, { collide: false, castShadow: false });
  box(14.1, yBase + 2.55, 14.3, 0.28, 0.24, 3.2, M.darkMetal, { collide: false }); // Soundbar
  box(13.9, yBase + 0.7, 11.8, 1.5, 1.1, 7.8, M.darkWood, { collide: true });
  for (let d = 0; d < 4; d++) {
    box(15.4, yBase + 0.85, 12.0 + d * 1.9, 0.06, 0.82, 1.76, M.oakWood, { collide: false, castShadow: false });
    box(15.46, yBase + 1.42, 12.6 + d * 1.9, 0.05, 0.06, 0.5, M.brass, { collide: false, castShadow: false });
  }
  // Decorative vases & art books on media console
  box(14.4, yBase + 1.82, 12.1, 0.4, 0.95, 0.4, M.ceramicWhite, { collide: false, castShadow: false });
  box(14.4, yBase + 1.82, 18.8, 0.42, 0.75, 0.42, M.terracotta, { collide: false, castShadow: false });

  // Plush Cream L-Shaped Sectional Sofa with Accent Throw Pillows & Brass Floor Lamp
  box(21.2, yBase + 0.02, 13.5, 7.8, 0.06, 9.2, M.fabricTaupe, { collide: false }); // Textured woven rug
  box(25.2, yBase, 14.0, 3.0, 1.45, 8.2, M.fabricCream, { collide: true });
  box(27.5, yBase + 1.45, 14.0, 0.7, 1.45, 8.2, M.fabricCream, { collide: true });
  box(21.6, yBase, 14.0, 3.6, 1.45, 3.0, M.fabricCream, { collide: true });
  box(21.6, yBase + 1.45, 14.0, 3.6, 1.45, 0.7, M.fabricCream, { collide: true });
  // Colorful accent throw pillows along sofa backrest
  const sofaPillowHex = [0xc26d4a, 0xd4a348, 0x3b6e5c, 0xc26d4a, 0x3b5978];
  const sofaPillowCoords = [[26.9, 15.2], [26.9, 17.5], [26.9, 19.8], [26.9, 21.2], [23.2, 14.9]];
  sofaPillowCoords.forEach(([px, pz], idx) => {
    const pMat = new THREE.MeshStandardMaterial({ color: sofaPillowHex[idx], roughness: 0.85 });
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 1.05), pMat);
    p.position.set(px, yBase + 1.98, pz);
    p.rotation.z = 0.22;
    group.add(p);
  });
  // Tall brass floor lamp beside sofa + indoor palm
  addLamp(THREE, group, helpers, 28.5, yBase, 22.8, { tall: true });
  helpers.addPlant(group, 14.9, yBase, 20.6, 0.88);

  // Sculptural Italian Marble Coffee Table with Tray, Vase, Brass Bowl & Hardcover Books
  box(20.6, yBase + 0.0, 18.4, 2.8, 1.15, 2.6, M.brass, { collide: true });
  box(20.4, yBase + 1.15, 18.2, 3.2, 0.14, 3.0, M.quartz, { collide: false });
  addTableCenterpiece(THREE, group, helpers, 22.0, yBase + 1.29, 19.7, { isDining: false });

  // Living Hall Ceiling Fan, Split AC, Framed Artwork & Floor-to-Ceiling Balcony Curtains
  addCeilingFan(THREE, group, helpers, 21.8, ceilY, 18.0, 2.45);
  addSplitAC(THREE, group, helpers, { x: 19.0, y: yBase + 8.4, z: 10.22, facing: 'south' });
  addWallArt(THREE, group, helpers, { x: 19.0, y: yBase + 5.2, z: 10.24, w: 4.4, h: 2.8, facing: 'south', accentHex: 0xc26d4a });
  addCurtains(THREE, group, helpers, { x: 22.0, y: yBase, z: 26.0, width: 12.0, height: 8.8, axis: 'x', offset: -0.4 });

  // Recessed modern ceiling cove border in Living Hall
  box(14.5, ceilY - 0.35, 11.0, 15.0, 0.35, 0.6, M.wallWhite, { collide: false });
  box(14.5, ceilY - 0.35, 24.4, 15.0, 0.35, 0.6, M.wallWhite, { collide: false });

  // --- B. OPEN DINING AREA (X: 30.5..45.0, Z: 8.5..16.0 = 14'-6" x 7'-6") ---
  // Backlit Glass-Front Crockery & Showcase Cupboard built cleanly against Lift South wall (X: 30.8..35.8, Z: 8.55..10.0)
  addCrockeryCupboard(THREE, group, colliders, helpers, {
    x: 30.8, y: yBase, z: 8.55, w: 5.0, d: 1.4, facing: 'south',
  });
  // Single Spacious 6-Seater Marble Dining Table with Place Settings, Vase & Brass Bowl
  box(35.0, yBase + 2.45, 10.7, 6.2, 0.16, 3.2, M.quartz, { collide: true });
  box(35.8, yBase, 11.6, 0.45, 2.45, 1.4, M.darkWood, { collide: false });
  box(39.95, yBase, 11.6, 0.45, 2.45, 1.4, M.darkWood, { collide: false });
  addTableCenterpiece(THREE, group, helpers, 38.1, yBase + 2.61, 12.3, { isDining: true });
  for (const cx of [35.6, 37.6, 39.6]) {
    box(cx, yBase, 9.6, 1.35, 1.55, 1.3, M.fabricCream, { collide: false });
    box(cx, yBase + 1.55, 9.6, 1.35, 1.45, 0.22, M.oakWood, { collide: false });
    box(cx, yBase, 13.8, 1.35, 1.55, 1.3, M.fabricCream, { collide: false });
    box(cx, yBase + 1.55, 14.88, 1.35, 1.45, 0.22, M.oakWood, { collide: false });
  }
  box(36.0, ceilY - 2.3, 12.2, 4.2, 0.14, 0.24, M.brass, { collide: false });
  box(36.2, ceilY - 2.36, 12.24, 3.8, 0.08, 0.14, M.warmGlow, { collide: false });
  addWallArt(THREE, group, helpers, { x: 44.7, y: yBase + 5.2, z: 12.3, w: 3.6, h: 2.4, facing: 'west', accentHex: 0x0f766e });

  // --- C. NE SACRED POOJA MANDIR (X: 36.0..45.0, Z: 2.5..8.5) ---
  box(41.8, yBase, 3.6, 2.6, 1.8, 4.0, M.darkWood, { collide: true });
  // Lower Pooja storage cupboard doors with brass knobs
  box(41.74, yBase + 0.2, 3.75, 0.06, 1.4, 1.75, M.oakWood, { collide: false, castShadow: false });
  box(41.74, yBase + 0.2, 5.65, 0.06, 1.4, 1.75, M.oakWood, { collide: false, castShadow: false });
  box(42.2, yBase + 1.8, 3.9, 2.2, 5.2, 3.4, M.flutedWood, { collide: false });
  box(42.0, yBase + 6.9, 3.7, 2.5, 0.45, 3.8, M.darkWood, { collide: false });
  // Stepped temple shikhar spire + hanging brass bells + glowing diyas
  box(42.5, yBase + 7.35, 4.5, 1.5, 0.55, 2.2, M.darkWood, { collide: false });
  box(42.9, yBase + 7.9, 5.1, 0.7, 0.5, 1.0, M.brass, { collide: false });
  box(44.2, yBase + 2.3, 4.5, 0.1, 3.8, 2.2, M.goldGlow, { collide: false });
  box(42.8, yBase + 1.85, 5.3, 0.5, 0.9, 0.5, M.brass, { collide: false });
  box(42.4, yBase + 1.85, 4.3, 0.3, 0.25, 0.3, M.goldGlow, { collide: false }); // Diya 1
  box(42.4, yBase + 1.85, 6.7, 0.3, 0.25, 0.3, M.goldGlow, { collide: false }); // Diya 2
  helpers.addPlant(group, 37.2, yBase, 3.6, 0.72);

  // --- D. SPACIOUS L-SHAPED SE OPEN KITCHEN WITH FULL MODULAR CUPBOARDS & APPLIANCES ---
  box(42.3, yBase, 18.8, 2.4, 2.85, 6.8, M.oakWood, { collide: true });
  box(42.22, yBase + 2.85, 18.75, 2.5, 0.15, 6.85, M.quartz, { collide: false });
  box(38.2, yBase, 23.4, 4.1, 2.85, 2.2, M.oakWood, { collide: true });
  box(38.15, yBase + 2.85, 23.32, 4.15, 0.15, 2.3, M.quartz, { collide: false });
  box(42.1, yBase, 16.1, 2.55, 7.2, 2.6, M.brushedSteel, { collide: true }); // Double-door Fridge
  box(42.75, yBase + 3.01, 21.7, 1.45, 0.08, 2.3, M.darkMetal, { collide: false }); // 4-Burner Glass Hob
  box(42.6, yBase + 5.6, 21.5, 1.9, 0.75, 2.7, M.darkMetal, { collide: false }); // Black Chimney Hood
  box(43.2, yBase + 6.35, 22.3, 1.2, 3.6, 1.1, M.darkMetal, { collide: false });
  box(42.7, yBase + 2.98, 19.3, 1.5, 0.08, 1.8, M.brushedSteel, { collide: false }); // Sink
  // SE Utility Balcony Front-Load Washing Machine
  box(41.5, yBase, 26.4, 2.6, 2.8, 2.1, M.ceramicWhite, { collide: true });
  // Complete modular drawers, glass upper cupboards, ceiling lofts, cookware, RO, microwave & washer details!
  addKitchenDetails(THREE, group, helpers, { yBase, ceilY });

  // --- E. SW BEDROOM 1 SUITE WITH BUILT-IN CUPBOARD, WALK-IN WARDROBE & HOME ITEMS ---
  // Built-in 4-Door Full-Height Bedroom Cupboard with Loft & Lit Display Niche along North wall (X: 0.35..8.55, Z: 10.22)
  addCupboard(THREE, group, colliders, helpers, {
    x: 0.35, y: yBase, z: 10.22, w: 8.2, d: 1.95, height: 9.4,
    facing: 'south', doors: 4, bodyMat: M.oakWood, doorMat: M.wallWarm, loft: true, openNicheIdx: 2,
  });
  // Fluted Walnut Accent Headboard + Framed Wall Art along West Wall (X = 0.25, Z = 14.4..22.6)
  box(0.25, yBase, 14.4, 0.2, 4.4, 8.2, M.flutedWood, { collide: false });
  addWallArt(THREE, group, helpers, { x: 0.3, y: yBase + 6.2, z: 18.5, w: 3.4, h: 2.2, facing: 'east', accentHex: 0x3b6e5c });
  // Plush area rug + King Bed with layered pillows & folded duvet runner
  box(0.5, yBase + 0.02, 13.6, 8.6, 0.06, 9.6, M.fabricTaupe, { collide: false });
  box(0.45, yBase, 15.2, 6.75, 1.55, 6.2, M.fabricCream, { collide: true });
  box(0.6, yBase + 1.55, 15.4, 6.45, 0.45, 5.8, M.ceramicWhite, { collide: false });
  box(4.8, yBase + 2.0, 15.35, 2.2, 0.14, 5.9, M.fabricTaupe, { collide: false }); // Folded bed runner
  box(0.75, yBase + 2.0, 15.8, 1.2, 0.48, 2.4, M.fabricCream, { collide: false });
  box(0.75, yBase + 2.0, 18.4, 1.2, 0.48, 2.4, M.fabricCream, { collide: false });
  box(1.5, yBase + 2.05, 17.2, 0.65, 0.55, 1.6, M.terracotta, { collide: false }); // Accent cushion
  // Floating walnut nightstands + warm bedside table lamps
  box(0.45, yBase + 1.1, 13.6, 1.5, 0.75, 1.4, M.darkWood, { collide: false });
  box(0.45, yBase + 1.1, 21.6, 1.5, 0.75, 1.4, M.darkWood, { collide: false });
  addLamp(THREE, group, helpers, 1.1, yBase + 1.85, 14.3, { tall: false });
  addLamp(THREE, group, helpers, 1.1, yBase + 1.85, 22.3, { tall: false });
  // Sleek TV, Dresser Console with drawers, Split AC, Ceiling Fan & Balcony Curtains
  box(12.0, yBase, 14.8, 1.3, 1.8, 5.6, M.oakWood, { collide: true });
  box(13.15, yBase + 3.0, 15.6, 0.14, 2.6, 4.2, M.darkMetal, { collide: false });
  addCeilingFan(THREE, group, helpers, 6.8, ceilY, 18.3, 2.25);
  addSplitAC(THREE, group, helpers, { x: 13.25, y: yBase + 8.4, z: 17.6, facing: 'west' });
  addCurtains(THREE, group, helpers, { x: 6.5, y: yBase, z: 26.0, width: 8.0, height: 8.6, axis: 'x', offset: -0.4 });
  helpers.addPlant(group, 1.4, yBase, 24.4, 0.78);

  // Walk-in Wardrobe 1 (X: 8.5..13.5, Z: 2.5..10.0) — Detailed 4-Door Wardrobe with Hanging Clothes & Loft!
  addCupboard(THREE, group, colliders, helpers, {
    x: 11.3, y: yBase, z: 2.8, w: 1.95, d: 6.9, height: 9.2,
    facing: 'west', doors: 4, bodyMat: M.oakWood, doorMat: M.flutedWood, loft: true, openNicheIdx: 1,
  });

  // NW En-Suite Attached Bath 1 (X: 0..8.5, Z: 2.5..10.0) with Full Vanity, Faucet, Towels & Shower Fittings
  box(3.8, yBase, 2.8, 0.1, 7.6, 3.4, M.glass, { collide: true });
  box(0.4, yBase + 7.2, 4.5, 1.4, 0.12, 0.8, M.brushedSteel, { collide: false });
  box(1.2, yBase + 0.8, 8.0, 4.6, 2.0, 1.75, M.oakWood, { collide: true });
  box(1.15, yBase + 2.8, 7.95, 4.7, 0.12, 1.85, M.quartz, { collide: false });
  box(1.6, yBase + 3.6, 9.65, 3.8, 3.0, 0.08, M.mirror, { collide: false });
  box(0.4, yBase + 0.5, 6.6, 1.9, 1.25, 1.4, M.ceramicWhite, { collide: true });
  addBathroomDetails(THREE, group, helpers, {
    vanityX: 1.2, vanityY: yBase + 2.8, vanityZ: 8.0, vanityW: 4.6,
    showerX: 0.35, showerZ: 3.9,
    wcX: 0.32, wcZ: 6.95,
  });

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
