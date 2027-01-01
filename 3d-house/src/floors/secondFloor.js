/**
 * V3 2nd Floor (Floor 3 — 2 Separated Couple Master Suites) 3D Builder
 * Coordinates: 1 unit = 1 ft; X: 0..45 (West->East), Z: 2.5..29.0 (Indoor 2.5..26.0 + 3' Cantilever Balcony 26.0..29.0)
 * Finished Floor Elevation: helpers.FLOOR_Y.second (21.5 ft), Clear Height: 10.0 ft
 *
 * V3 Highlights:
 *  - LAYER 3 SECURITY: Enclosed 6'-0" x 7'-6" Lift/Stair Foyer (X: 24.5..30.5, Z: 2.5..10.0) sealed by a
 *    4'-6" Lockable Frosted-Glass & Teak Double Door (f2_main_door at X=27.5, Z=10.0) — lift riders NEVER exit into 2F!
 *  - Couple Suite A (SW Left Wing, 318 sq.ft.): 13'-6"x16'-0" Master Bed 2 + 5'x7'-6" Walk-in + 8'-6"x7'-6" NW Bath 2.
 *  - 17'-0" Wide Central Family Lounge Buffer (X: 13.5..30.5, Z: 10.0..26.0 = 272 sq.ft.) — ZERO shared bedroom walls!
 *  - Couple Suite B (SE/East Right Wing, 308 sq.ft.): 14'-6"x12'-0" Master Bed 3 (+2' deeper than V2!) +
 *    8'-6"x5'-6" Walk-in Dressing 3 + 6'-0"x5'-6" En-Suite Bath 3 (ESE, off NE & off kitchen stove!) +
 *    Private 9'-0"x6'-0" Sunlit NE Study Alcove overlooking the 2'-6" North Ventilation Passage!
 */

import {
  addCupboard,
  addBookcaseCupboard,
  addShoeCupboard,
  addCeilingFan,
  addSplitAC,
  addCurtains,
  addWallArt,
  addLamp,
  addBathroomDetails,
  addTableCenterpiece,
} from '../interiorDecor.js';

export function buildSecondFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'secondFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  const yBase = helpers.FLOOR_Y.second; // 21.5 ft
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
      floor: 'second',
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

  // NW Master Bath 2 & Walk-in Wardrobe 2 (Suite A)
  box(0.0, slabY, 2.5, 8.5, slabT, 7.5, M.bathroomTile, slabOpts);
  box(8.5, slabY, 2.5, 5.0, slabT, 7.5, M.oakWood, slabOpts);
  // Enclosed 2F Foyer
  box(24.5, slabY, 2.5, 6.0, slabT, 7.5, M.marbleFloor, slabOpts);
  // NE Sunlit Study (Suite B — directly above 1F Pooja, 100% toilet-free!)
  box(36.0, slabY, 2.5, 9.0, slabT, 6.0, M.oakWood, slabOpts);

  // Couple Suite A Master Bedroom 2 (X: 0..13.5, Z: 10.0..26.0)
  box(0.0, slabY, 10.0, 13.5, slabT, 16.0, M.oakWood, slabOpts);
  // 17'-0" Wide Central Family Lounge Buffer (X: 13.5..30.5, Z: 10.0..26.0)
  box(13.5, slabY, 10.0, 17.0, slabT, 16.0, M.marbleFloor, slabOpts);
  // Couple Suite B Dressing 3 (X: 30.5..39.0, Z: 8.5..14.0), Bath 3 (X: 39.0..45.0, Z: 8.5..14.0), Bed 3 (X: 30.5..45.0, Z: 14.0..26.0)
  box(30.5, slabY, 8.5, 8.5, slabT, 5.5, M.oakWood, slabOpts);
  box(39.0, slabY, 8.5, 6.0, slabT, 5.5, M.bathroomTile, slabOpts);
  box(30.5, slabY, 14.0, 14.5, slabT, 12.0, M.oakWood, slabOpts);

  // 3'-0" Outward Cantilevered South Balconies (Z: 26.0..29.0)
  const plankCount = 8;
  const plankD = 2.75 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const pz = 26.08 + i * plankD;
    box(0.25, yBase + 0.01, pz, 13.05, 0.04, plankD - 0.04, M.oakWood, slabOpts);
    box(13.7, yBase + 0.01, pz, 16.6, 0.04, plankD - 0.04, M.oakWood, slabOpts);
    box(30.7, yBase + 0.01, pz, 13.9, 0.04, plankD - 0.04, M.oakWood, slabOpts);
  }

  // =========================================================================
  // 2. INTERNAL WALLS, LOCKABLE 2F ENTRY DOOR & SUITE DOORS
  // =========================================================================
  // A. LAYER 3 SECURITY: ENCLOSED 2F FOYER LOCKABLE FLOOR ENTRY DOOR (Z = 10.0, X = 24.5..30.5)
  wall({
    x1: 24.5, z1: 10.0, x2: 30.5, z2: 10.0, thickness: 0.45,
    openings: [{ offset: 0.75, width: 4.5, bottom: 0, height: 7.6, kind: 'door' }],
  });
  door({
    id: 'f2_main_door',
    label: '2nd Floor Lockable Entry Double Door',
    x: 27.5,
    z: 10.0,
    width: 4.5,
    height: 7.6,
    axis: 'x',
    style: 'double',
    swingDir: 1,
    material: M.darkWood,
    startOpen: false,
  });
  box(24.92, yBase, 9.72, 0.36, 8.2, 0.56, M.flutedWood, { collide: false });
  box(29.72, yBase, 9.72, 0.36, 8.2, 0.56, M.flutedWood, { collide: false });
  box(24.92, yBase + 7.65, 9.72, 5.16, 0.55, 0.56, M.darkWood, { collide: false });

  // B. Couple Suite A Left Wing Enclosure (X = 13.5, Z = 10.0..26.0) — private discreet South-end door!
  wall({
    x1: 13.5, z1: 10.0, x2: 13.5, z2: 26.0, thickness: 0.45,
    openings: [{ offset: 11.1, width: 3.4, bottom: 0, height: 7.4, kind: 'door' }], // Z: 21.1..24.5
  });
  door({
    id: 'f2_suiteA_door',
    label: 'Couple Suite A Door (SW)',
    x: 13.5,
    z: 22.8,
    width: 3.4,
    height: 7.4,
    axis: 'z',
    style: 'single',
    swingDir: -1,
    material: M.darkWood,
  });
  // Suite A -> Walk-in Closet 2 -> NW Bath 2
  wall({
    x1: 0.0, z1: 10.0, x2: 13.5, z2: 10.0,
    openings: [{ offset: 9.3, width: 3.2, bottom: 0, height: 7.4, kind: 'door' }],
  });
  door({ id: 'f2_ward2_door', label: 'Suite A Walk-in Closet Door', x: 10.9, z: 10.0, width: 3.2, height: 7.4, axis: 'x', style: 'single', swingDir: -1, material: M.oakWood });
  wall({
    x1: 8.5, z1: 2.5, x2: 8.5, z2: 10.0,
    openings: [{ offset: 2.6, width: 3.0, bottom: 0, height: 7.2, kind: 'door' }],
  });
  door({ id: 'f2_bath2_door', label: 'Master Bath 2 Door (NW)', x: 8.5, z: 6.6, width: 3.0, height: 7.2, axis: 'z', style: 'single', swingDir: -1, material: M.oakWood });

  // C. Couple Suite B Right Wing Enclosure (X = 30.5, Z = 10.0..26.0) — 17 FULL FEET opposite Suite A!
  wall({
    x1: 30.5, z1: 10.0, x2: 30.5, z2: 26.0, thickness: 0.45,
    openings: [{ offset: 11.1, width: 3.4, bottom: 0, height: 7.4, kind: 'door' }], // Z: 21.1..24.5
  });
  door({
    id: 'f2_suiteB_door',
    label: 'Couple Suite B Door (SE/East)',
    x: 30.5,
    z: 22.8,
    width: 3.4,
    height: 7.4,
    axis: 'z',
    style: 'single',
    swingDir: 1,
    material: M.darkWood,
  });

  // Inside Suite B: Bedroom 3 <-> Walk-in Dressing 3 (Z = 14.0, X = 30.5..45.0)
  wall({
    x1: 30.5, z1: 14.0, x2: 45.0, z2: 14.0,
    openings: [{ offset: 1.8, width: 3.6, bottom: 0, height: 7.4, kind: 'door' }], // X: 32.3..35.9
  });
  door({ id: 'f2_dress3_door', label: 'Suite B Dressing Passage Door', x: 34.1, z: 14.0, width: 3.6, height: 7.4, axis: 'x', style: 'single', swingDir: -1, material: M.oakWood });

  // Inside Suite B: Dressing 3 <-> Master Bath 3 (X = 39.0, Z = 8.5..14.0)
  wall({
    x1: 39.0, z1: 8.5, x2: 39.0, z2: 14.0,
    openings: [{ offset: 1.3, width: 2.8, bottom: 0, height: 7.2, kind: 'door' }], // Z: 9.8..12.6
  });
  door({ id: 'f2_bath3_door', label: 'Master Bath 3 Door (ESE)', x: 39.0, z: 11.2, width: 2.8, height: 7.2, axis: 'z', style: 'single', swingDir: 1, material: M.oakWood });

  // Inside Suite B: North wall of Bath 3 along Z = 8.5 (X = 39.0..45.0), leaving X = 36.0..39.0 WIDE OPEN (3'-0" portal) to NE Sunlit Study!
  box(39.0, yBase, 8.32, 6.0, H, 0.36, M.wallWarm, { collide: true, tag: 'bath3-north-wall' });

  // D. South Facade Glazing along Z = 26.0 (Opening to 3'-0" Cantilevered Balconies)
  wall({
    x1: 0.0, z1: 26.0, x2: 13.5, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [{ offset: 2.5, width: 8.0, bottom: 0, height: 8.2, kind: 'door' }],
  });
  door({ id: 'f2_bed2_slider', label: 'Suite A Balcony Slider', x: 6.5, z: 26.0, width: 8.0, height: 8.2, axis: 'x', style: 'sliding', swingDir: 1, material: M.glass });

  wall({
    x1: 13.5, z1: 26.0, x2: 30.5, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [{ offset: 3.0, width: 11.0, bottom: 0, height: 8.4, kind: 'door' }],
  });
  door({ id: 'f2_lounge_slider', label: 'Family Lounge Balcony Slider', x: 22.0, z: 26.0, width: 11.0, height: 8.4, axis: 'x', style: 'sliding', swingDir: 1, material: M.glass });

  wall({
    x1: 30.5, z1: 26.0, x2: 45.0, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [{ offset: 3.0, width: 8.5, bottom: 0, height: 8.2, kind: 'door' }],
  });
  door({ id: 'f2_bed3_slider', label: 'Suite B Balcony Slider', x: 37.75, z: 26.0, width: 8.5, height: 8.2, axis: 'x', style: 'sliding', swingDir: -1, material: M.glass });

  // Balcony privacy glass dividers
  box(13.42, yBase, 26.05, 0.16, 6.2, 2.75, M.tintedGlass, { collide: true });
  box(30.42, yBase, 26.05, 0.16, 6.2, 2.75, M.tintedGlass, { collide: true });

  // =========================================================================
  // 3. SPACIOUS 2F INTERIORS WITH REALISTIC CUPBOARDS & HOME ITEMS
  // =========================================================================
  // Enclosed 2F Foyer Console Cupboard & Wall Art
  addShoeCupboard(THREE, group, colliders, helpers, { x: 25.6, y: yBase, z: 2.75, w: 3.6, d: 1.1 });
  addWallArt(THREE, group, helpers, { x: 27.4, y: yBase + 5.2, z: 2.76, w: 2.8, h: 2.2, facing: 'south', accentHex: 0x3b6e5c });

  // --- A. 17'-0" WIDE CENTRAL FAMILY LOUNGE (X: 13.5..30.5, Z: 10.0..26.0 = 272 sq.ft.) ---
  // Fluted walnut feature panel + Framed Wall Art along North wall
  box(15.2, yBase, 10.22, 8.4, 9.2, 0.18, M.flutedWood, { collide: false });
  addWallArt(THREE, group, helpers, { x: 19.4, y: yBase + 5.4, z: 10.42, w: 4.0, h: 2.6, facing: 'south', accentHex: 0xd97706 });
  // Built-in Lounge Bookcase & Linen Cupboard along East wall (X: 29.0..30.25, Z: 11.2..17.2)
  addBookcaseCupboard(THREE, group, colliders, helpers, { x: 29.05, y: yBase, z: 11.2, w: 1.2, d: 5.8, height: 8.6, facing: 'west' });
  // Plush Warm Taupe L-Shaped Lounge Sofa with Accent Pillows & Floor Lamp
  box(15.4, yBase + 0.02, 13.8, 9.4, 0.06, 7.6, M.fabricCream, { collide: false });
  box(15.8, yBase, 12.5, 8.6, 1.45, 3.0, M.fabricTaupe, { collide: true });
  box(15.8, yBase + 1.45, 12.5, 8.6, 1.45, 0.7, M.fabricTaupe, { collide: true });
  box(21.4, yBase, 15.5, 3.0, 1.45, 3.0, M.fabricTaupe, { collide: true });
  const loungePillowHex = [0xc26d4a, 0x3b6e5c, 0xd4a348, 0x3b5978];
  [17.0, 19.0, 21.0, 23.0].forEach((px, idx) => {
    const pMat = new THREE.MeshStandardMaterial({ color: loungePillowHex[idx], roughness: 0.85 });
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.0, 0.42), pMat);
    p.position.set(px, yBase + 1.95, 13.5);
    p.rotation.x = -0.22;
    group.add(p);
  });
  addLamp(THREE, group, helpers, 25.4, yBase, 13.6, { tall: true });
  // Low walnut coffee table with centerpiece tray, vase & books
  box(17.5, yBase, 17.0, 3.2, 1.2, 2.2, M.darkWood, { collide: true });
  addTableCenterpiece(THREE, group, helpers, 19.1, yBase + 1.2, 18.1, { isDining: false });
  // Sleek Media Console + Wall TV on West wall (X = 13.8, Z = 13.2..19.0)
  box(13.8, yBase + 0.6, 13.2, 1.35, 1.2, 5.8, M.oakWood, { collide: true });
  box(13.78, yBase + 3.0, 14.1, 0.14, 2.6, 4.2, M.darkMetal, { collide: false });
  addCeilingFan(THREE, group, helpers, 22.0, ceilY, 18.0, 2.4);
  addSplitAC(THREE, group, helpers, { x: 19.4, y: yBase + 8.4, z: 10.24, facing: 'south' });
  addCurtains(THREE, group, helpers, { x: 22.0, y: yBase, z: 26.0, width: 11.0, height: 8.8, axis: 'x', offset: -0.4 });
  helpers.addPlant(group, 29.0, yBase, 18.4, 0.82);

  // --- B. COUPLE SUITE A — SW MASTER 2 WITH BUILT-IN CUPBOARD & WALK-IN WARDROBE ---
  // Built-in 4-Door Full-Height Bedroom Cupboard with Loft along North wall (X: 0.35..8.55, Z: 10.22)
  addCupboard(THREE, group, colliders, helpers, {
    x: 0.35, y: yBase, z: 10.22, w: 8.2, d: 1.95, height: 9.4,
    facing: 'south', doors: 4, bodyMat: M.darkWood, doorMat: M.wallWarm, loft: true, openNicheIdx: 1,
  });
  box(0.25, yBase, 14.4, 0.2, 4.4, 8.2, M.flutedWood, { collide: false });
  addWallArt(THREE, group, helpers, { x: 0.3, y: yBase + 6.2, z: 18.5, w: 3.4, h: 2.2, facing: 'east', accentHex: 0xb45309 });
  box(0.5, yBase + 0.02, 13.6, 8.6, 0.06, 9.6, M.fabricCream, { collide: false });
  box(0.45, yBase, 15.2, 6.75, 1.55, 6.2, M.fabricTaupe, { collide: true });
  box(0.6, yBase + 1.55, 15.4, 6.45, 0.45, 5.8, M.ceramicWhite, { collide: false });
  box(4.8, yBase + 2.0, 15.35, 2.2, 0.14, 5.9, M.fabricGrey, { collide: false });
  box(0.75, yBase + 2.0, 15.8, 1.2, 0.48, 2.4, M.fabricCream, { collide: false });
  box(0.75, yBase + 2.0, 18.4, 1.2, 0.48, 2.4, M.fabricCream, { collide: false });
  box(1.5, yBase + 2.05, 17.2, 0.65, 0.55, 1.6, M.brass, { collide: false });
  box(0.45, yBase + 1.1, 13.6, 1.5, 0.75, 1.4, M.darkWood, { collide: false });
  box(0.45, yBase + 1.1, 21.6, 1.5, 0.75, 1.4, M.darkWood, { collide: false });
  addLamp(THREE, group, helpers, 1.1, yBase + 1.85, 14.3, { tall: false });
  addLamp(THREE, group, helpers, 1.1, yBase + 1.85, 22.3, { tall: false });
  box(12.0, yBase, 14.8, 1.3, 1.8, 5.6, M.oakWood, { collide: true });
  box(13.15, yBase + 3.0, 15.6, 0.14, 2.6, 4.2, M.darkMetal, { collide: false });
  addCeilingFan(THREE, group, helpers, 6.8, ceilY, 18.3, 2.25);
  addSplitAC(THREE, group, helpers, { x: 13.25, y: yBase + 8.4, z: 17.6, facing: 'west' });
  addCurtains(THREE, group, helpers, { x: 6.5, y: yBase, z: 26.0, width: 8.0, height: 8.6, axis: 'x', offset: -0.4 });
  helpers.addPlant(group, 1.4, yBase, 24.4, 0.78);

  // Walk-in Closet 2 (4-Door Hanging Wardrobe with Loft) & NW Master Bath 2 with realistic fixtures
  addCupboard(THREE, group, colliders, helpers, {
    x: 11.3, y: yBase, z: 2.8, w: 1.95, d: 6.9, height: 9.2,
    facing: 'west', doors: 4, bodyMat: M.oakWood, doorMat: M.flutedWood, loft: true, openNicheIdx: 2,
  });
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

  // --- C. COUPLE SUITE B — SE/EAST MASTER 3 WITH BUILT-IN CUPBOARD, DRESSING, BATH & STUDY ---
  // Built-in 4-Door Full-Height Bedroom Cupboard with Loft along North wall of Bed 3 (X: 36.2..44.4, Z: 14.22)
  addCupboard(THREE, group, colliders, helpers, {
    x: 36.2, y: yBase, z: 14.22, w: 8.2, d: 1.85, height: 9.4,
    facing: 'south', doors: 4, bodyMat: M.oakWood, doorMat: M.wallWarm, loft: true, openNicheIdx: 1,
  });
  // Headboard + Art along East wall (X = 44.52, Z = 16.4..24.4) with wide open floor clearance West of bed!
  box(44.52, yBase, 16.4, 0.2, 4.4, 8.0, M.flutedWood, { collide: false });
  addWallArt(THREE, group, helpers, { x: 44.45, y: yBase + 6.2, z: 20.4, w: 3.4, h: 2.2, facing: 'west', accentHex: 0x1d4ed8 });
  box(36.2, yBase + 0.02, 16.2, 8.2, 0.06, 8.4, M.fabricCream, { collide: false });
  box(37.8, yBase, 17.2, 6.72, 1.55, 6.2, M.fabricGrey, { collide: true });
  box(37.95, yBase + 1.55, 17.4, 6.4, 0.45, 5.8, M.ceramicWhite, { collide: false });
  box(38.0, yBase + 2.0, 17.35, 2.2, 0.14, 5.9, M.fabricTaupe, { collide: false });
  box(43.0, yBase + 2.0, 17.8, 1.2, 0.48, 2.4, M.fabricCream, { collide: false });
  box(43.0, yBase + 2.0, 20.4, 1.2, 0.48, 2.4, M.fabricCream, { collide: false });
  box(43.0, yBase + 1.1, 16.1, 1.4, 0.75, 1.0, M.darkWood, { collide: false });
  box(43.0, yBase + 1.1, 23.6, 1.4, 0.75, 1.2, M.darkWood, { collide: false });
  addLamp(THREE, group, helpers, 43.6, yBase + 1.85, 16.6, { tall: false });
  addLamp(THREE, group, helpers, 43.6, yBase + 1.85, 24.2, { tall: false });
  // Sleek TV & console on West wall (clear of South entry door Z: 21.1..24.5)
  box(30.8, yBase, 15.2, 1.3, 1.8, 5.2, M.oakWood, { collide: true });
  box(30.72, yBase + 3.0, 15.8, 0.14, 2.6, 4.0, M.darkMetal, { collide: false });
  addCeilingFan(THREE, group, helpers, 37.8, ceilY, 20.2, 2.2);
  addSplitAC(THREE, group, helpers, { x: 30.76, y: yBase + 8.4, z: 17.8, facing: 'east' });
  addCurtains(THREE, group, helpers, { x: 37.75, y: yBase, z: 26.0, width: 8.5, height: 8.6, axis: 'x', offset: -0.4 });

  // Walk-in Dressing 3 (X: 30.5..39.0, Z: 8.5..14.0): Detailed 3-Door Hanging Wardrobe with Loft along West wall!
  addCupboard(THREE, group, colliders, helpers, {
    x: 30.75, y: yBase, z: 8.8, w: 1.9, d: 4.8, height: 9.2,
    facing: 'east', doors: 3, bodyMat: M.oakWood, doorMat: M.flutedWood, loft: true, openNicheIdx: 1,
  });

  // En-Suite Master Bath 3 (X: 39.0..45.0, Z: 8.5..14.0) with realistic bathroom fittings
  box(42.2, yBase, 8.8, 0.1, 7.6, 2.8, M.glass, { collide: true });
  box(43.4, yBase + 7.2, 10.0, 1.1, 0.12, 0.7, M.brushedSteel, { collide: false });
  box(40.2, yBase + 0.8, 12.2, 3.8, 2.0, 1.55, M.oakWood, { collide: true });
  box(40.15, yBase + 2.8, 12.15, 3.9, 0.12, 1.65, M.quartz, { collide: false });
  box(40.6, yBase + 3.6, 13.72, 3.0, 2.8, 0.08, M.mirror, { collide: false });
  box(39.4, yBase + 0.5, 9.0, 1.8, 1.25, 1.35, M.ceramicWhite, { collide: true });
  addBathroomDetails(THREE, group, helpers, {
    vanityX: 40.2, vanityY: yBase + 2.8, vanityZ: 12.2, vanityW: 3.8,
    showerX: 44.3, showerZ: 9.5,
    wcX: 39.25, wcZ: 9.4,
  });

  // NE Sunlit Study & Reading Alcove (X: 36.0..45.0, Z: 2.5..8.5) — Bookcase Cupboard + Laptop + Desk Lamp!
  box(38.0, yBase + 2.4, 3.0, 5.2, 0.14, 2.0, M.oakWood, { collide: true });
  box(38.2, yBase, 3.1, 0.35, 2.4, 1.8, M.darkMetal, { collide: false });
  box(42.6, yBase, 3.1, 0.35, 2.4, 1.8, M.darkMetal, { collide: false });
  // Laptop (base + angled glowing screen), desk lamp & mug on study desk!
  box(40.1, yBase + 2.54, 3.7, 1.25, 0.06, 0.85, M.brushedSteel, { collide: false, castShadow: false });
  const lapScreen = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.85, 0.05), M.darkMetal);
  lapScreen.position.set(40.72, yBase + 2.95, 3.3);
  lapScreen.rotation.x = -0.18;
  group.add(lapScreen);
  addLamp(THREE, group, helpers, 38.7, yBase + 2.54, 3.6, { tall: false });
  box(40.2, yBase, 5.3, 1.6, 1.5, 1.6, M.leatherBrown, { collide: false }); // Swivel study chair
  // Full-height Bookcase Cupboard packed with colorful books along East wall
  addBookcaseCupboard(THREE, group, colliders, helpers, { x: 43.5, y: yBase, z: 4.4, w: 1.15, d: 3.8, height: 8.2, facing: 'west' });
  addCeilingFan(THREE, group, helpers, 40.5, ceilY, 5.5, 1.8);
  helpers.addPlant(group, 36.9, yBase, 3.4, 0.72);

  // Balcony planters
  helpers.addPlant(group, 1.5, yBase, 27.6, 0.82);
  helpers.addPlant(group, 15.0, yBase, 27.6, 0.85);
  helpers.addPlant(group, 32.0, yBase, 27.6, 0.82);

  // Ceiling Lights
  helpers.addCeilingLight(group, lights, 6.8, ceilY, 18.0, 0.9, 0xfff2dc, 20);
  helpers.addCeilingLight(group, lights, 4.2, ceilY, 6.2, 0.85, 0xfff6e8, 14);
  helpers.addCeilingLight(group, lights, 27.5, ceilY, 6.2, 0.85, 0xfff0d4, 15);
  helpers.addCeilingLight(group, lights, 22.0, ceilY, 18.0, 1.0, 0xfff2dc, 22);
  helpers.addCeilingLight(group, lights, 37.8, ceilY, 19.5, 0.95, 0xfff2dc, 20);
  helpers.addCeilingLight(group, lights, 35.0, ceilY, 11.2, 0.75, 0xfff2dc, 14);
  helpers.addCeilingLight(group, lights, 42.0, ceilY, 11.2, 0.85, 0xfff6ea, 12);
  helpers.addCeilingLight(group, lights, 40.5, ceilY, 5.5, 0.9, 0xfff4e0, 15);

  const roomZones = [
    { name: 'Master Bath 2 (Suite A En-Suite)', floor: 'second', x: 0, z: 2.5, w: 8.5, d: 7.5, vastu: 'NW (Vayavya) ★ BEST' },
    { name: 'Walk-in Wardrobe 2 (Suite A)', floor: 'second', x: 8.5, z: 2.5, w: 5.0, d: 7.5, vastu: 'NNW ✓' },
    { name: 'Enclosed 2F Foyer (Lockable Door)', floor: 'second', x: 24.5, z: 2.5, w: 6.0, d: 7.5, vastu: 'Layer 3 Security ★ V3' },
    { name: 'NE Sunlit Study Alcove (Suite B)', floor: 'second', x: 36.0, z: 2.5, w: 9.0, d: 6.0, vastu: 'NE (Ishanya · Pure) ★ BEST' },
    { name: 'Couple Suite A — SW Master 2', floor: 'second', x: 0, z: 10.0, w: 13.5, d: 16.0, vastu: 'SW (Nairutya) ★ BEST' },
    { name: 'Central Family Lounge (17\' Buffer!)', floor: 'second', x: 13.5, z: 10.0, w: 17.0, d: 16.0, vastu: 'Open Brahmasthan ★ V3' },
    { name: 'Walk-in Dressing 3 (Suite B)', floor: 'second', x: 30.5, z: 8.5, w: 8.5, d: 5.5, vastu: 'East ✓' },
    { name: 'Master Bath 3 (Suite B En-Suite)', floor: 'second', x: 39.0, z: 8.5, w: 6.0, d: 5.5, vastu: 'ESE (Off NE & Stove) ✓' },
    { name: 'Couple Suite B — SE Master 3', floor: 'second', x: 30.5, z: 14.0, w: 14.5, d: 12.0, vastu: 'SE / East ★ V3' },
    { name: 'SW Suite A Balcony (3\')', floor: 'second', x: 0, z: 26.0, w: 13.5, d: 3.0, vastu: 'SW Front' },
    { name: 'Family Lounge Balcony (3\')', floor: 'second', x: 13.5, z: 26.0, w: 17.0, d: 3.0, vastu: 'South Front' },
    { name: 'SE Suite B Balcony (3\')', floor: 'second', x: 30.5, z: 26.0, w: 14.5, d: 3.0, vastu: 'SE Front' },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
