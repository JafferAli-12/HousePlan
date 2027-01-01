/**
 * V3 3rd Floor (Floor 4 — SW Penthouse Master & Lush Terrace Garden) 3D Builder
 * Coordinates: 1 unit = 1 ft; X: 0..45 (West->East), Z: 2.5..29.0 (Indoor 2.5..26.0 + 3' Cantilever Terrace Edge 26.0..29.0)
 * Finished Floor Elevation: helpers.FLOOR_Y.third (32.0 ft), Penthouse Ceiling: 42.0 ft
 *
 * V3 Highlights:
 *  - LAYER 3 SECURITY: Enclosed 3F Arrival Foyer (X: 24.5..30.5, Z: 2.5..10.0) sealed by a weather-tight
 *    4'-6" Lockable Terrace Entry Double Door (f3_terrace_door at X=27.5, Z=10.0).
 *  - Spacious 18'-0" x 16'-0" (288 sq.ft.) Enclosed SW Penthouse Master Bedroom + NW Luxury Bath (8'-6"x7'-6") +
 *    Walk-in Closet (5'x7'-6") + Elevated 2,500L Water Tank on SW Penthouse Roof (heaviest & tallest Vastu corner!).
 *  - Wide 10'-0" East Glass Sliders opening straight onto the Lush Grass Terrace Lawn (12'-6"x15'-6") with white
 *    stone stepping pavers, Shaded Outdoor Bar & Arrival Veranda, East/SE Slatted Teak Wooden Pergola (14'-6"x20'-6")
 *    with 6-seater outdoor dining, hanging swing & Edison string lights, and Open-to-Sky NE Zen Garden Deck!
 */

import {
  addCupboard,
  addCrockeryCupboard,
  addCeilingFan,
  addSplitAC,
  addCurtains,
  addWallArt,
  addLamp,
  addBathroomDetails,
  addTableCenterpiece,
} from '../interiorDecor.js';

export function buildThirdFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'thirdFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  const yBase = helpers.FLOOR_Y.third; // 32.0 ft
  const H = 10.0;
  const ceilY = yBase + H; // 42.0 ft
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
      floor: 'third',
      startOpen: false,
      ...cfg,
    });

  // =========================================================================
  // 1. STRUCTURAL FLOOR SLABS & TERRACE FINISHES (Z: 2.5..29.0)
  // Excludes ONLY Staircase (X: 13.5..24.5, Z: 2.5..10.0) & Lift (X: 30.5..36.0, Z: 2.5..8.5)
  // =========================================================================
  const slabOpts = { collide: false, castShadow: false, receiveShadow: true };
  const slabY = yBase - 0.5;
  const slabT = 0.5;

  // Penthouse NW Bath & Walk-in Closet
  box(0.0, slabY, 2.5, 8.5, slabT, 7.5, M.bathroomTile, slabOpts);
  box(8.5, slabY, 2.5, 5.0, slabT, 7.5, M.oakWood, slabOpts);
  // Enclosed 3F Arrival Foyer
  box(24.5, slabY, 2.5, 6.0, slabT, 7.5, M.marbleFloor, slabOpts);
  // NE Open Zen Garden Deck (X: 36.0..45.0, Z: 2.5..8.5)
  box(36.0, slabY, 2.5, 9.0, slabT, 6.0, M.sidewalk, slabOpts);

  // SW Penthouse Master Bedroom (X: 0..18.0, Z: 10.0..26.0 = 288 sq.ft.)
  box(0.0, slabY, 10.0, 18.0, slabT, 16.0, M.oakWood, slabOpts);
  // SW Penthouse Front Deck (X: 0..18.0, Z: 26.0..29.0)
  const deckPlanks = 8;
  const dp = 2.75 / deckPlanks;
  for (let i = 0; i < deckPlanks; i++) {
    box(0.25, yBase + 0.01, 26.08 + i * dp, 17.6, 0.04, dp - 0.04, M.oakWood, slabOpts);
  }

  // Shaded Terrace Bar & Arrival Veranda (X: 18.0..30.5, Z: 10.0..13.5)
  box(18.0, slabY, 10.0, 12.5, slabT, 3.5, M.travertine, slabOpts);

  // Lush Grass Terrace Lawn (X: 18.0..30.5, Z: 13.5..29.0 = 194 sq.ft.)
  box(18.0, slabY, 13.5, 12.5, slabT, 15.5, M.concrete, slabOpts);
  box(18.2, yBase + 0.01, 13.7, 12.1, 0.08, 14.9, M.grassTurf, slabOpts);
  // White stone stepping pavers curving from Penthouse slider to SE Wooden Pergola
  const pavers = [
    [19.2, 19.2], [21.2, 19.0], [23.3, 18.6], [25.4, 18.3], [27.5, 18.0], [29.5, 17.8],
    [24.2, 15.2], [24.2, 16.8], [24.2, 21.0], [24.2, 23.2], [24.2, 25.4],
  ];
  for (const [px, pz] of pavers) {
    box(px, yBase + 0.08, pz, 1.5, 0.05, 1.2, M.sidewalk, slabOpts);
  }

  // East / SE Wooden Pergola Deck & Terrace (X: 30.5..45.0, Z: 8.5..29.0 = 297 sq.ft.)
  box(30.5, slabY, 8.5, 14.5, slabT, 20.5, M.concrete, slabOpts);
  box(30.7, yBase + 0.01, 8.7, 14.0, 0.06, 19.9, M.oakWood, slabOpts);

  // =========================================================================
  // 2. ENCLOSED 3F FOYER, PENTHOUSE SHELL, ROOF & SW OVERHEAD WATER TANK
  // =========================================================================
  // A. LAYER 3 SECURITY: ENCLOSED 3F ARRIVAL FOYER TERRACE DOOR (Z = 10.0, X = 24.5..30.5)
  wall({
    x1: 24.5, z1: 10.0, x2: 30.5, z2: 10.0, height: 8.5, thickness: 0.42, material: M.wallWhite,
    openings: [{ offset: 0.75, width: 4.5, bottom: 0, height: 7.5, kind: 'door' }],
  });
  door({
    id: 'f3_terrace_door',
    label: '3rd Floor Lockable Terrace Double Door',
    x: 27.5,
    z: 10.0,
    width: 4.5,
    height: 7.5,
    axis: 'x',
    style: 'double',
    swingDir: 1,
    material: M.glass,
    startOpen: false,
  });

  // B. SW PENTHOUSE MASTER ENCLOSURE (X: 0..18.0, Z: 10.0..26.0)
  // North Penthouse Partition (Z = 10.0, X = 0..13.5 -> Closet/Bath; X = 13.5..18.0 -> Solid behind Stairs)
  wall({
    x1: 0.0, z1: 10.0, x2: 13.5, z2: 10.0,
    openings: [{ offset: 9.3, width: 3.2, bottom: 0, height: 7.4, kind: 'door' }],
  });
  door({ id: 'f3_closet_door', label: 'Penthouse Walk-in Closet Door', x: 10.9, z: 10.0, width: 3.2, height: 7.4, axis: 'x', style: 'single', swingDir: -1, material: M.oakWood });
  wall({
    x1: 8.5, z1: 2.5, x2: 8.5, z2: 10.0,
    openings: [{ offset: 2.6, width: 3.0, bottom: 0, height: 7.2, kind: 'door' }],
  });
  door({ id: 'f3_bath_door', label: 'Penthouse Luxury Bath Door', x: 8.5, z: 6.6, width: 3.0, height: 7.2, axis: 'z', style: 'single', swingDir: -1, material: M.oakWood });

  // East Penthouse Terrace Wall (X = 18.0, Z = 10.0..26.0) — Private Lockable Door + Wide 10'-0" Lawn Glass Slider!
  wall({
    x1: 18.0, z1: 10.0, x2: 18.0, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [
      { offset: 0.8, width: 3.2, bottom: 0, height: 7.5, kind: 'door' }, // Z: 10.8..14.0 (private lockable entry)
      { offset: 5.0, width: 10.0, bottom: 0, height: 8.4, kind: 'door' }, // Z: 15.0..25.0 (wide indoor-outdoor slider!)
    ],
  });
  door({
    id: 'f3_ph_door',
    label: 'Penthouse Master Lockable Door',
    x: 18.0,
    z: 12.4,
    width: 3.2,
    height: 7.5,
    axis: 'z',
    style: 'single',
    swingDir: -1,
    material: M.darkWood,
    startOpen: false,
  });
  door({
    id: 'f3_ph_terrace_slider',
    label: 'Penthouse to Grass Terrace Glass Slider',
    x: 18.0,
    z: 20.0,
    width: 10.0,
    height: 8.4,
    axis: 'z',
    style: 'sliding',
    swingDir: 1,
    material: M.glass,
    startOpen: true,
  });

  // South Penthouse Front Wall (Z = 26.0, X = 0..18.0) — Wide 10'-0" Front Deck Slider!
  wall({
    x1: 0.0, z1: 26.0, x2: 18.0, z2: 26.0, thickness: 0.42, material: M.wallWhite,
    openings: [{ offset: 4.0, width: 10.0, bottom: 0, height: 8.4, kind: 'door' }],
  });
  door({
    id: 'f3_ph_deck_slider',
    label: 'Penthouse Front Deck Slider',
    x: 9.0,
    z: 26.0,
    width: 10.0,
    height: 8.4,
    axis: 'x',
    style: 'sliding',
    swingDir: 1,
    material: M.glass,
  });

  // Solid Insulated Penthouse Roof Slab (covering SW Penthouse + NW Bath/Closet) with warm interior teak ceiling!
  box(-0.35, ceilY, 2.2, 13.85, 0.65, 7.8, M.wallWhite, { collide: false });
  box(-0.35, ceilY, 10.0, 18.7, 0.65, 16.4, M.wallWhite, { collide: false });
  // Interior warm teakwood ceiling cladding inside Penthouse Master
  box(0.3, ceilY - 0.06, 10.3, 17.4, 0.06, 15.4, M.oakWood, { collide: false, castShadow: false });
  // Roof charcoal coping trim
  box(-0.4, ceilY + 0.65, 26.25, 18.8, 0.16, 0.25, M.darkMetal, { collide: false });

  // === VASTU STRICT SW ELEVATED 2,500L OVERHEAD WATER TANK (Tallest & Heaviest SW Corner!) ===
  const tankBaseY = ceilY + 0.65;
  // RCC raised tank platform & 4 stub columns (X: 1.5..7.5, Z: 18.0..24.0)
  for (const tx of [1.8, 6.8]) {
    for (const tz of [18.3, 23.3]) {
      box(tx, tankBaseY, tz, 0.65, 2.2, 0.65, M.concrete, { collide: false });
    }
  }
  box(1.5, tankBaseY + 2.2, 18.0, 6.2, 0.45, 6.2, M.concrete, { collide: false });
  // Twin 1,250L Insulated White Tanks (= 2,500L total)
  const tankGeo = new THREE.CylinderGeometry(1.45, 1.45, 4.2, 16);
  for (const tx of [3.1, 6.1]) {
    const tMesh = new THREE.Mesh(tankGeo, M.ceramicWhite);
    tMesh.position.set(tx, tankBaseY + 4.75, 21.1);
    tMesh.castShadow = true;
    group.add(tMesh);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.3, 12), M.darkMetal);
    lid.position.set(tx, tankBaseY + 6.95, 21.1);
    group.add(lid);
  }

  // Front Glass Safety Railing along Entire 3rd Floor South Cantilever Edge (Z = 28.82)
  box(0.25, yBase + 0.1, 28.78, 44.5, 3.5, 0.12, M.glass, { collide: true, castShadow: false, tag: 'terrace-front-railing' });
  box(0.2, yBase + 3.56, 28.72, 44.6, 0.14, 0.22, M.darkMetal, { collide: false });
  for (let rx = 0.4; rx <= 44.6; rx += 7.3) {
    box(rx - 0.06, yBase, 28.76, 0.12, 3.6, 0.14, M.darkMetal, { collide: false });
  }

  // =========================================================================
  // 3. PENTHOUSE INTERIORS WITH CUPBOARDS + SHADED BAR + SE PERGOLA + NE ZEN
  // =========================================================================
  // --- A. SW PENTHOUSE MASTER BEDROOM (X: 0..18.0, Z: 10.0..26.0 = 288 sq.ft.) ---
  // Built-in 4-Door Luxury Penthouse Wardrobe Cupboard with Loft & Boutique Display (X: 0.35..8.75, Z: 10.22)
  addCupboard(THREE, group, colliders, helpers, {
    x: 0.35, y: yBase, z: 10.22, w: 8.4, d: 1.95, height: 9.4,
    facing: 'south', doors: 4, bodyMat: M.darkWood, doorMat: M.wallWarm, loft: true, openNicheIdx: 1,
  });
  // Built-in Penthouse Coffee & Mini-Bar Glass Showcase Cupboard along North-East Penthouse wall (X: 13.0..16.8, Z: 10.22)
  addCrockeryCupboard(THREE, group, colliders, helpers, {
    x: 13.0, y: yBase, z: 10.22, w: 3.8, d: 1.3, facing: 'south',
  });
  // Fluted walnut headboard + Framed Wall Art along West Wall (X = 0.25, Z = 13.8..22.8)
  box(0.25, yBase, 13.8, 0.2, 5.2, 9.0, M.flutedWood, { collide: false });
  addWallArt(THREE, group, helpers, { x: 0.3, y: yBase + 6.4, z: 18.3, w: 3.6, h: 2.2, facing: 'east', accentHex: 0xd97706 });
  // Plush area rug + Luxury King Bed facing East Terrace Garden Sliders!
  box(0.5, yBase + 0.02, 13.6, 9.0, 0.06, 9.8, M.fabricTaupe, { collide: false });
  box(0.45, yBase, 15.0, 7.0, 1.6, 6.6, M.fabricCream, { collide: true });
  box(0.6, yBase + 1.6, 15.2, 6.7, 0.5, 6.2, M.ceramicWhite, { collide: false });
  box(5.0, yBase + 2.1, 15.15, 2.3, 0.14, 6.3, M.fabricTaupe, { collide: false });
  box(0.8, yBase + 2.1, 15.6, 1.3, 0.48, 2.6, M.fabricCream, { collide: false });
  box(0.8, yBase + 2.1, 18.4, 1.3, 0.48, 2.6, M.fabricCream, { collide: false });
  box(1.6, yBase + 2.15, 17.2, 0.65, 0.55, 1.6, M.terracotta, { collide: false });
  box(0.45, yBase + 1.1, 13.3, 1.6, 0.75, 1.5, M.darkWood, { collide: false });
  box(0.45, yBase + 1.1, 21.8, 1.6, 0.75, 1.5, M.darkWood, { collide: false });
  addLamp(THREE, group, helpers, 1.15, yBase + 1.85, 14.0, { tall: false });
  addLamp(THREE, group, helpers, 1.15, yBase + 1.85, 22.5, { tall: false });
  // Cozy Penthouse Reading Sofa, Throw Pillows, Coffee Table Centerpiece & Brass Floor Lamp
  box(11.6, yBase, 21.2, 4.4, 1.45, 2.8, M.fabricTaupe, { collide: true });
  box(11.6, yBase + 1.45, 23.3, 4.4, 1.4, 0.7, M.fabricTaupe, { collide: true });
  box(12.6, yBase, 18.6, 2.2, 1.1, 1.6, M.oakWood, { collide: true });
  addTableCenterpiece(THREE, group, helpers, 13.7, yBase + 1.1, 19.4, { isDining: false });
  addLamp(THREE, group, helpers, 16.5, yBase, 23.0, { tall: true });
  addCeilingFan(THREE, group, helpers, 9.0, ceilY, 18.0, 2.5);
  addSplitAC(THREE, group, helpers, { x: 10.8, y: yBase + 8.4, z: 10.24, facing: 'south' });
  addCurtains(THREE, group, helpers, { x: 9.0, y: yBase, z: 26.0, width: 10.0, height: 8.8, axis: 'x', offset: -0.4 });
  addCurtains(THREE, group, helpers, { x: 18.0, y: yBase, z: 20.0, width: 10.0, height: 8.8, axis: 'z', offset: 0.4 });

  // Penthouse Walk-in Closet (Detailed 4-Door Hanging Wardrobe with Loft) & NW Luxury Bath with fittings!
  addCupboard(THREE, group, colliders, helpers, {
    x: 11.3, y: yBase, z: 2.8, w: 1.95, d: 6.9, height: 9.2,
    facing: 'west', doors: 4, bodyMat: M.oakWood, doorMat: M.flutedWood, loft: true, openNicheIdx: 1,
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

  // --- B. SHADED TERRACE BAR & ARRIVAL VERANDA (X: 18.0..30.5, Z: 10.0..13.5) ---
  box(18.0, yBase + 8.1, 10.0, 12.5, 0.35, 3.8, M.darkWood, { collide: false });
  // Outdoor bar counter with lower cabinet doors, sink, glassware & 3 bar stools
  box(19.0, yBase, 10.3, 5.0, 3.1, 1.8, M.travertine, { collide: true });
  box(18.95, yBase + 3.1, 10.25, 5.1, 0.14, 1.9, M.quartz, { collide: false });
  box(20.0, yBase + 3.2, 10.7, 1.4, 0.06, 1.0, M.brushedSteel, { collide: false });
  // Bar faucet, ice bucket & cocktail glasses
  box(20.7, yBase + 3.24, 10.45, 0.1, 0.85, 0.1, M.brushedSteel, { collide: false, castShadow: false });
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.45, 10), M.brushedSteel);
  bucket.position.set(22.6, yBase + 3.45, 11.1);
  group.add(bucket);
  for (const sx of [19.8, 21.5, 23.2]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.2, 8), M.darkMetal);
    leg.position.set(sx, yBase + 1.1, 12.75);
    group.add(leg);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.52, 0.22, 12), M.leatherBrown);
    seat.position.set(sx, yBase + 2.25, 12.75);
    group.add(seat);
  }

  // --- C. EAST / SE SLATTED TEAK WOODEN PERGOLA, OUTDOOR DINING & SWING (X: 31.5..44.0, Z: 10.5..26.5) ---
  const pergH = 9.4;
  for (const px of [31.8, 43.4]) {
    for (const pz of [11.2, 25.8]) {
      box(px, yBase, pz, 0.5, pergH, 0.5, M.darkWood, { collide: true });
    }
  }
  box(31.5, yBase + pergH - 0.5, 11.1, 12.6, 0.55, 0.65, M.darkWood, { collide: false });
  box(31.5, yBase + pergH - 0.5, 25.7, 12.6, 0.55, 0.65, M.darkWood, { collide: false });
  box(31.7, yBase + pergH - 0.5, 11.1, 0.65, 0.55, 15.2, M.darkWood, { collide: false });
  box(43.3, yBase + pergH - 0.5, 11.1, 0.65, 0.55, 15.2, M.darkWood, { collide: false });
  for (let rz = 12.0; rz <= 25.0; rz += 1.3) {
    box(31.5, yBase + pergH, rz, 12.6, 0.35, 0.25, M.oakWood, { collide: false });
  }
  for (const bz of [14.5, 18.5, 22.5]) {
    for (let bx = 33.2; bx <= 42.2; bx += 2.2) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), M.goldGlow);
      bulb.position.set(bx, yBase + pergH - 0.7, bz);
      group.add(bulb);
    }
  }
  // 6-Seater Outdoor Teak Dining Table with Tableware Centerpiece & Warm Lanterns
  box(34.8, yBase + 2.45, 13.5, 6.0, 0.16, 3.3, M.oakWood, { collide: true });
  box(35.3, yBase, 13.8, 0.32, 2.45, 2.7, M.darkWood, { collide: false });
  box(40.0, yBase, 13.8, 0.32, 2.45, 2.7, M.darkWood, { collide: false });
  addTableCenterpiece(THREE, group, helpers, 37.8, yBase + 2.61, 15.15, { isDining: true });
  for (const cx of [35.4, 37.3, 39.2]) {
    box(cx, yBase, 12.2, 1.3, 1.5, 1.25, M.fabricCream, { collide: false });
    box(cx, yBase, 17.0, 1.3, 1.5, 1.25, M.fabricCream, { collide: false });
  }
  // Hanging Wooden Porch Swing with Cushions & Throw Pillows
  box(35.2, yBase + 1.5, 21.8, 5.2, 0.25, 2.4, M.darkWood, { collide: true });
  box(35.4, yBase + 1.75, 22.0, 4.8, 0.45, 2.0, M.fabricCream, { collide: false });
  box(35.2, yBase + 1.75, 23.95, 5.2, 1.7, 0.25, M.darkWood, { collide: false });
  box(35.8, yBase + 2.2, 23.1, 1.1, 1.0, 0.45, M.terracotta, { collide: false, castShadow: false });
  box(38.8, yBase + 2.2, 23.1, 1.1, 1.0, 0.45, M.brass, { collide: false, castShadow: false });
  for (const sx of [35.4, 40.2]) {
    for (const sz of [22.0, 24.0]) {
      box(sx, yBase + 1.75, sz, 0.06, pergH - 2.1, 0.06, M.brass, { collide: false });
    }
  }

  // --- D. NE OPEN ZEN GARDEN DECK (X: 36.0..45.0, Z: 2.5..8.5) ---
  // Serene stone water fountain bowl + tropical planters keeping NE 100% open, lowest & lightest!
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 1.1, 14), M.travertine);
  bowl.position.set(41.2, yBase + 0.55, 5.4);
  bowl.castShadow = true;
  group.add(bowl);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 14), M.glass);
  water.position.set(41.2, yBase + 1.05, 5.4);
  group.add(water);

  // Lush terrace tropical greenery
  helpers.addPlant(group, 19.2, yBase, 27.2, 1.05);
  helpers.addPlant(group, 29.0, yBase, 27.2, 1.05);
  helpers.addPlant(group, 37.5, yBase, 4.0, 0.95);
  helpers.addPlant(group, 43.2, yBase, 4.0, 1.0);
  helpers.addPlant(group, 43.2, yBase, 27.2, 1.05);
  helpers.addPlant(group, 1.8, yBase, 27.4, 0.9);

  // Lights
  helpers.addCeilingLight(group, lights, 9.0, ceilY, 18.0, 1.0, 0xfff1da, 24);
  helpers.addCeilingLight(group, lights, 4.2, ceilY, 6.2, 0.85, 0xfff6e8, 14);
  helpers.addCeilingLight(group, lights, 27.5, yBase + 8.0, 6.2, 0.85, 0xfff0d4, 15);
  helpers.addCeilingLight(group, lights, 24.0, yBase + 7.9, 11.8, 0.9, 0xffe4b3, 18);
  helpers.addCeilingLight(group, lights, 37.8, yBase + pergH - 0.5, 18.5, 1.15, 0xffd794, 24);

  const roomZones = [
    { name: 'Penthouse Luxury Bath (NW)', floor: 'third', x: 0, z: 2.5, w: 8.5, d: 7.5, vastu: 'NW (Vayavya) ★ BEST' },
    { name: 'Penthouse Walk-in Closet', floor: 'third', x: 8.5, z: 2.5, w: 5.0, d: 7.5, vastu: 'NNW ✓' },
    { name: 'Enclosed 3F Arrival Foyer (Terrace Door)', floor: 'third', x: 24.5, z: 2.5, w: 6.0, d: 7.5, vastu: 'Layer 3 Security ★ V3' },
    { name: 'NE Open Zen Garden Deck', floor: 'third', x: 36.0, z: 2.5, w: 9.0, d: 6.0, vastu: 'NE Lowest & Lightest ★ BEST' },
    { name: 'SW Penthouse Master Suite (288 sq.ft.)', floor: 'third', x: 0, z: 10.0, w: 18.0, d: 16.0, vastu: 'SW Tallest + 2500L Tank ★ V3' },
    { name: 'SW Penthouse Private Deck (3\')', floor: 'third', x: 0, z: 26.0, w: 18.0, d: 3.0, vastu: 'SW Front' },
    { name: 'Shaded Terrace Bar & Veranda', floor: 'third', x: 18.0, z: 10.0, w: 12.5, d: 3.5, vastu: 'Center Arrival ✓' },
    { name: 'Lush Grass Terrace Lawn', floor: 'third', x: 18.0, z: 13.5, w: 12.5, d: 15.5, vastu: 'Open South / Center ★ BEST' },
    { name: 'SE Wooden Pergola & Swing', floor: 'third', x: 30.5, z: 8.5, w: 14.5, d: 20.5, vastu: 'East / SE Open ★ BEST' },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
