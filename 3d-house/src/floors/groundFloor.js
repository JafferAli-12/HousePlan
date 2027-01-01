/**
 * V3 Ground Floor (Floor 1) 3D Builder — Spacious, Ventilated & 3-Layer Secure Vastu Plan
 * Coordinates: 1 unit = 1 ft; X: 0..45 (West->East), Z: 0..26 (North->South Road)
 * Finished Floor Elevation: helpers.FLOOR_Y.ground (0.0 ft), Clear Height: 10.5 ft
 *
 * V3 Highlights:
 *  - Full-length 45'-0" x 2'-6" North Open-to-Sky Ventilation Passage (Z: 0.0..2.5) with lockable NE maintenance gate.
 *  - 2 Isolated Commercial Shops Left (Shop 1: 13'-6"x14'-6", Shop 2: 11'-0"x14'-6") + isolated NW Shop WC & Back Stores.
 *  - 100% SOLID 9" masonry wall at X = 24.5 (Z: 10.0..26.0) separating Shops from Residential Parking.
 *  - LAYER 2 SECURITY: Grand 4'-6" Lockable Ground Main Security Door (g_main_security_door at X=27.5, Z=10.0)
 *    enclosing BOTH the Clockwise Staircase and the West-opening MRL Lift inside a 6'-0" x 7'-6" Locked Entry Foyer!
 *  - Spacious 20'-6" wide SE Parking Bay (X: 24.5..45.0): 5'-0" Private Landscaped Pedestrian Walkway (X: 24.5..29.5)
 *    leading straight to the Locked Main Door + two unobstructed 7'-9" x 17'-6" SUV bays + NE Sump & 2-Wheeler Bay.
 */

import {
  addCupboard,
  addBookcaseCupboard,
  addShoeCupboard,
  addCeilingFan,
  addSplitAC,
  addWallArt,
} from '../interiorDecor.js';

export function buildGroundFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'groundFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];

  const yBase = helpers.FLOOR_Y.ground; // 0.0 ft
  const H = 10.5;
  const ceilY = yBase + H;
  const M = helpers.MATERIALS;

  const box = (x, y, z, w, h, d, mat, opts) =>
    helpers.addBox(group, colliders, x, y, z, w, h, d, mat, opts);

  const wall = (cfg) =>
    helpers.addWallWithOpening(group, colliders, {
      yBase,
      height: H,
      thickness: 0.4,
      material: M.wallWhite,
      ...cfg,
    });

  const door = (cfg) =>
    helpers.addDynamicDoor(group, colliders, interactables, {
      y: yBase,
      floor: 'ground',
      startOpen: false,
      ...cfg,
    });

  const slabOpts = { collide: false, castShadow: false, receiveShadow: true };
  const slabY = -0.45;
  const slabT = 0.45;

  // =========================================================================
  // 1. FLOOR FINISHES (Including 2'-6" North Ventilation Passage!)
  // =========================================================================
  // Full-length 45' x 2'-6" North Open-to-Sky Ventilation Passage (Z: 0.0..2.5)
  box(0.0, slabY, 0.0, 45.0, slabT, 2.5, M.concrete, slabOpts);
  for (let px = 1.5; px < 43.5; px += 3.2) {
    box(px, 0.01, 0.55, 2.0, 0.05, 1.3, M.sidewalk, slabOpts);
  }
  // Potted vertical greenery inside the bright North ventilation passage
  for (const gx of [4.0, 15.0, 27.5, 36.5]) {
    helpers.addPlant(group, gx, 0.02, 1.15, 0.62);
  }

  // NW Shop WC (X: 0..5.5, Z: 2.5..10.0) & Shop Back Stores (X: 5.5..13.5, Z: 2.5..10.0)
  box(0.0, slabY, 2.5, 5.5, slabT, 7.5, M.bathroomTile, slabOpts);
  box(5.5, slabY, 2.5, 8.0, slabT, 7.5, M.concrete, slabOpts);

  // Locked Residential Arrival Foyer (X: 24.5..30.5, Z: 2.5..10.0) — Italian Marble
  box(24.5, slabY, 2.5, 6.0, slabT, 7.5, M.marbleFloor, slabOpts);

  // Shop 1 & Shop 2 Floors (X: 0..24.5, Z: 10.0..24.5) + 1'-6" Customer Apron (Z: 24.5..26.0)
  box(0.0, slabY, 10.0, 24.5, slabT, 14.5, M.marbleFloor, slabOpts);
  box(0.0, slabY + 0.02, 24.5, 24.5, slabT, 1.5, M.graniteFloor, slabOpts);

  // 5'-0" Private Landscaped Pedestrian Entry Walkway (X: 24.5..29.5, Z: 10.0..26.0)
  box(24.5, slabY + 0.03, 10.0, 5.0, slabT, 16.0, M.marbleFloor, slabOpts);
  // Subtle bronze border trim separating pedestrian walkway from car bay
  box(29.42, 0.02, 10.0, 0.14, 0.04, 16.0, M.brass, slabOpts);

  // 2-Car Parking Bay (X: 29.5..45.0, Z: 8.5..26.0) & NE Sump / Scooter Bay (X: 36.0..45.0, Z: 2.5..8.5)
  box(29.5, slabY, 8.5, 15.5, slabT, 17.5, M.graniteFloor, slabOpts);
  box(36.0, slabY, 2.5, 9.0, slabT, 6.0, M.graniteFloor, slabOpts);

  // =========================================================================
  // 2. INTERNAL WALLS, 100% SOLID SHOP SEPARATION & 3-LAYER SECURITY DOORS
  // =========================================================================
  // A. 100% SOLID 9" MASONRY WALL separating Shop 2 from Residential Entry & Parking (X = 24.5, Z = 10.0..26.0)
  box(24.12, yBase, 10.0, 0.76, H, 16.0, M.wallWhite, { collide: true, tag: 'solid-shop-wall' });
  // Warm travertine cladding along residential walkway side of solid wall
  box(24.88, yBase, 10.2, 0.12, H, 15.4, M.travertine, { collide: false });

  // B. Shop 1 / Shop 2 dividing wall (X = 13.5, Z = 10.0..24.5)
  box(13.3, yBase, 10.0, 0.4, H, 14.5, M.wallWhite, { collide: true, tag: 'shop-divider' });

  // C. Shop Rear Wall (Z = 10.0, X = 0..13.5) with private rear doors to Shop WC & Stores
  wall({
    x1: 0.0, z1: 10.0, x2: 13.5, z2: 10.0,
    openings: [
      { offset: 1.8, width: 2.8, bottom: 0, height: 7.0, kind: 'door' }, // Shop 1 -> WC/Store
      { offset: 8.8, width: 2.8, bottom: 0, height: 7.0, kind: 'door' }, // Shop 2 -> Back Store
    ],
  });
  door({ id: 'g_shop_wc_door', label: 'Shop Staff WC Door', x: 3.2, z: 10.0, width: 2.8, height: 7.0, axis: 'x', style: 'single', swingDir: -1, material: M.oakWood });
  door({ id: 'g_shop_store_door', label: 'Shop Back Store Door', x: 10.2, z: 10.0, width: 2.8, height: 7.0, axis: 'x', style: 'single', swingDir: -1, material: M.oakWood });
  // Wall dividing Shop WC (0..5.5) from Back Stores (5.5..13.5)
  box(5.35, yBase, 2.5, 0.32, H, 7.5, M.wallWhite, { collide: true, tag: 'wc-store-wall' });

  // D. Shop 1 & Shop 2 Glazed Road-Facing Storefronts (Z = 24.5)
  wall({
    x1: 0.0, z1: 24.5, x2: 13.5, z2: 24.5, thickness: 0.35,
    openings: [
      { offset: 0.8, width: 3.6, bottom: 1.2, height: 7.2, kind: 'glass' },
      { offset: 4.8, width: 4.0, bottom: 0, height: 7.6, kind: 'door' },
      { offset: 9.2, width: 3.6, bottom: 1.2, height: 7.2, kind: 'glass' },
    ],
  });
  door({ id: 'g_shop1_door', label: 'Shop 1 Glass Door', x: 6.8, z: 24.5, width: 4.0, height: 7.6, axis: 'x', style: 'double', swingDir: -1, material: M.glass });

  wall({
    x1: 13.5, z1: 24.5, x2: 24.5, z2: 24.5, thickness: 0.35,
    openings: [
      { offset: 0.8, width: 2.8, bottom: 1.2, height: 7.2, kind: 'glass' },
      { offset: 3.8, width: 3.8, bottom: 0, height: 7.6, kind: 'door' },
      { offset: 7.8, width: 2.4, bottom: 1.2, height: 7.2, kind: 'glass' },
    ],
  });
  door({ id: 'g_shop2_door', label: 'Shop 2 Glass Door', x: 19.2, z: 24.5, width: 3.8, height: 7.6, axis: 'x', style: 'double', swingDir: -1, material: M.glass });

  // E. LAYER 2 SECURITY: GRAND LOCKABLE GROUND MAIN SECURITY DOOR (Z = 10.0, X = 24.5..30.5)
  // Completely seals BOTH the Clockwise Staircase and the MRL Lift behind a locked door!
  wall({
    x1: 24.5, z1: 10.0, x2: 30.5, z2: 10.0, thickness: 0.48, material: M.wallWarm,
    openings: [{ offset: 0.75, width: 4.5, bottom: 0, height: 7.6, kind: 'door' }], // X: 25.25..29.75
  });
  door({
    id: 'g_main_security_door',
    label: 'Ground Main Security Door (Lift & Stairs)',
    x: 27.5,
    z: 10.0,
    width: 4.5,
    height: 7.6,
    axis: 'x',
    style: 'double',
    swingDir: -1, // Swings North into the Locked Foyer
    material: M.darkWood,
    startOpen: false,
  });
  // Architectural carved portal frame + biometric video intercom beside Ground Main Door
  box(24.95, yBase, 9.72, 0.35, 8.2, 0.62, M.flutedWood, { collide: false });
  box(29.72, yBase, 9.72, 0.35, 8.2, 0.62, M.flutedWood, { collide: false });
  box(24.95, yBase + 7.65, 9.72, 5.12, 0.55, 0.62, M.darkWood, { collide: false });
  box(25.05, yBase + 7.62, 10.32, 4.92, 0.08, 0.06, M.brass, { collide: false });
  // Biometric smart lock / video doorbell panel on East jamb
  box(29.85, yBase + 4.2, 10.35, 0.35, 0.75, 0.1, M.darkMetal, { collide: false });
  box(29.93, yBase + 4.48, 10.44, 0.18, 0.25, 0.04, M.goldGlow, { collide: false });

  // F. LAYER 1 SECURITY: SE STREET GATES ALONG Z = 26.0 (X = 24.5..45.0)
  // Pedestrian Wicket Gate aligned with 5'-0" walkway (X: 25.0..29.0) + Main 2-Car Driveway Gate (X: 30.0..44.4)
  box(29.1, yBase, 25.65, 0.8, 7.2, 0.7, M.travertine, { collide: true, tag: 'gate-pillar-mid' });
  box(44.45, yBase, 25.65, 0.65, 7.2, 0.7, M.travertine, { collide: true, tag: 'gate-pillar-east' });
  door({
    id: 'g_wicket_gate',
    label: 'Pedestrian Entry Gate',
    x: 27.0,
    z: 26.0,
    width: 4.0,
    height: 6.4,
    axis: 'x',
    style: 'gate',
    swingDir: -1,
    startOpen: true,
  });
  door({
    id: 'g_main_gate',
    label: 'SE Main 2-Car Driveway Gate',
    x: 37.2,
    z: 26.0,
    width: 14.2,
    height: 6.4,
    axis: 'x',
    style: 'gate',
    swingDir: -1,
    startOpen: true,
  });

  // G. NE Rear Ventilation Passage Lockable Maintenance Gate (X: 38.5..42.0, Z: 2.5)
  door({
    id: 'g_vent_gate',
    label: 'North Ventilation Passage Gate',
    x: 40.25,
    z: 2.5,
    width: 3.5,
    height: 7.2,
    axis: 'x',
    style: 'gate',
    swingDir: 1,
    startOpen: false,
  });

  // =========================================================================
  // 3. INTERIORS: LOCKED FOYER, SHOPS WITH CUPBOARDS, 2 SUVs, NE SUMP & LIGHTING
  // =========================================================================
  // Locked Entry Foyer Shoe Cupboard, Mirror & Artwork along North wall (Z = 2.75, X = 25.6..29.2)
  addShoeCupboard(THREE, group, colliders, helpers, { x: 25.6, y: yBase, z: 2.75, w: 3.6, d: 1.1 });
  box(26.3, yBase + 3.4, 2.74, 2.2, 3.2, 0.08, M.mirror, { collide: false });
  helpers.addPlant(group, 25.05, yBase, 3.3, 0.65);

  // Pedestrian walkway wall planters & warm brass sconces
  for (const wz of [13.5, 18.0, 22.5]) {
    helpers.addPlant(group, 25.55, yBase, wz, 0.72);
    box(25.0, yBase + 5.8, wz - 0.12, 0.16, 0.65, 0.24, M.darkMetal, { collide: false });
    box(25.08, yBase + 5.72, wz - 0.08, 0.1, 0.82, 0.16, M.warmGlow, { collide: false });
  }

  // Shop 1 Retail Boutique Counter, Glass Display, Espresso Machine & Full-Height Cupboards
  box(1.8, yBase, 15.0, 7.0, 3.0, 2.0, M.oakWood, { collide: true });
  box(1.75, yBase + 3.0, 14.95, 7.1, 0.12, 2.1, M.quartz, { collide: false });
  // Glass pastry/display showcase + POS terminal + coffee machine on Shop 1 counter
  box(2.1, yBase + 3.12, 15.2, 2.4, 1.35, 1.4, M.glass, { collide: false, castShadow: false });
  box(5.0, yBase + 3.12, 15.4, 1.1, 1.0, 0.9, M.darkMetal, { collide: false }); // POS register
  box(6.6, yBase + 3.12, 15.3, 1.6, 1.3, 1.2, M.brushedSteel, { collide: false }); // Espresso machine
  // Full-height 5-door Retail Storage & Showcase Cupboard along West wall (X: 0.3..1.7, Z: 11.0..23.2)
  addCupboard(THREE, group, colliders, helpers, {
    x: 0.3, y: yBase, z: 11.0, w: 1.4, d: 12.2, height: 9.2,
    facing: 'east', doors: 5, bodyMat: M.oakWood, doorMat: M.wallWarm, loft: true, openNicheIdx: 2,
  });
  addCeilingFan(THREE, group, helpers, 7.2, ceilY, 18.0, 2.2);
  addSplitAC(THREE, group, helpers, { x: 13.25, y: yBase + 8.5, z: 17.5, facing: 'west' });
  addWallArt(THREE, group, helpers, { x: 13.25, y: yBase + 5.2, z: 18.0, w: 3.4, h: 2.2, facing: 'west', accentHex: 0xb45309 });

  // Shop 2 Design Studio Desk, Monitors & Floor-to-Ceiling File Cupboards
  box(15.2, yBase, 15.2, 5.8, 2.8, 2.2, M.darkWood, { collide: true });
  box(15.15, yBase + 2.8, 15.15, 5.9, 0.12, 2.3, M.quartz, { collide: false });
  // Dual monitors on studio desk
  box(16.4, yBase + 2.95, 15.9, 1.5, 1.0, 0.1, M.darkMetal, { collide: false });
  box(18.1, yBase + 2.95, 15.9, 1.5, 1.0, 0.1, M.darkMetal, { collide: false });
  // Visitor chairs in front of studio desk
  box(16.2, yBase, 18.2, 1.5, 1.5, 1.5, M.fabricTaupe, { collide: false });
  box(18.6, yBase, 18.2, 1.5, 1.5, 1.5, M.fabricTaupe, { collide: false });
  // Floor-to-ceiling Bookcase + Closed Storage Cupboard along East wall (X: 22.5..24.0)
  addBookcaseCupboard(THREE, group, colliders, helpers, { x: 22.6, y: yBase, z: 11.2, w: 1.4, d: 5.2, height: 8.8, facing: 'west' });
  addCupboard(THREE, group, colliders, helpers, {
    x: 22.5, y: yBase, z: 16.6, w: 1.5, d: 6.2, height: 8.8,
    facing: 'west', doors: 3, bodyMat: M.darkWood, doorMat: M.oakWood, loft: true,
  });
  addCeilingFan(THREE, group, helpers, 18.8, ceilY, 18.0, 2.1);
  addSplitAC(THREE, group, helpers, { x: 13.75, y: yBase + 8.5, z: 17.5, facing: 'east' });

  // Shop WC fixtures (NW corner)
  box(0.8, yBase, 3.2, 1.5, 1.5, 2.2, M.ceramicWhite, { collide: true });
  box(3.5, yBase + 2.4, 3.0, 1.5, 0.6, 1.2, M.ceramicWhite, { collide: false });

  // NE Underground Sump (10,000L) Brass Inspection Hatch + Borewell + Electric Scooter
  box(37.5, 0.02, 4.5, 2.4, 0.08, 2.4, M.brass, { collide: false });
  box(37.8, 0.06, 4.8, 1.8, 0.06, 1.8, M.darkMetal, { collide: false });
  // Compact parked scooter in NE corner (X = 42.5, Z = 5.5)
  box(42.0, yBase + 0.5, 4.4, 1.4, 2.4, 4.6, M.ceramicWhite, { collide: true });
  box(42.1, yBase + 2.4, 4.7, 1.2, 0.35, 1.8, M.leatherBrown, { collide: false });

  // Electrical DB Cabinet strictly on SE East wall (Vastu Agni corner)
  box(44.2, yBase + 4.0, 21.5, 0.5, 2.6, 2.0, M.darkMetal, { collide: false });

  // Two Sleek Modern SUVs cleanly parked inside Bay 1 (X=33.3) & Bay 2 (X=40.8), leaving X=24.5..29.5 100% clear!
  function buildCar(cx, cz, bodyColorHex) {
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColorHex, roughness: 0.25, metalness: 0.65 });
    const cg = new THREE.Group();
    cg.position.set(cx, yBase, cz);
    group.add(cg);

    const addPart = (w, h, d, lx, ly, lz, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(lx, ly, lz);
      m.castShadow = true;
      m.receiveShadow = true;
      cg.add(m);
    };
    // Lower chassis (5.8' wide x 14.2' long)
    addPart(5.8, 2.1, 14.2, 0, 1.75, 0, bodyMat);
    // Upper cabin greenhouse
    addPart(5.1, 1.7, 7.6, 0, 3.6, -0.5, bodyMat);
    addPart(4.8, 1.35, 7.8, 0, 3.55, -0.5, M.tintedGlass);
    // Headlights & Taillights
    addPart(1.1, 0.45, 0.14, -2.0, 1.9, 7.12, M.warmGlow);
    addPart(1.1, 0.45, 0.14, 2.0, 1.9, 7.12, M.warmGlow);
    // 4 Wheels
    const wheelGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.65, 14);
    for (const wx of [-2.75, 2.75]) {
      for (const wz of [-4.4, 4.4]) {
        const w = new THREE.Mesh(wheelGeo, M.darkMetal);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 1.1, wz);
        w.castShadow = true;
        cg.add(w);
      }
    }
    // Collider for car footprint
    colliders.push({
      minX: cx - 3.0, maxX: cx + 3.0,
      minY: yBase, maxY: yBase + 4.8,
      minZ: cz - 7.2, maxZ: cz + 7.2,
      tag: 'parked-car',
    });
  }
  buildCar(33.4, 17.5, 0xd9dee4); // Pearl Silver SUV
  buildCar(40.9, 17.5, 0x2c3e50); // Midnight Blue SUV

  // Ceiling Lights
  helpers.addCeilingLight(group, lights, 6.75, ceilY, 17.0, 0.9, 0xfff3de, 20);
  helpers.addCeilingLight(group, lights, 19.0, ceilY, 17.0, 0.9, 0xfff3de, 20);
  helpers.addCeilingLight(group, lights, 27.5, ceilY, 6.2, 0.95, 0xfff0d4, 16);
  helpers.addCeilingLight(group, lights, 27.0, ceilY, 17.5, 0.85, 0xfff0d4, 20);
  helpers.addCeilingLight(group, lights, 37.5, ceilY, 17.5, 0.85, 0xfff0d4, 22);
  helpers.addCeilingLight(group, lights, 40.5, ceilY, 5.5, 0.75, 0xfff0d4, 16);

  const roomZones = [
    { name: '2\'-6" North Ventilation Passage', floor: 'ground', x: 0, z: 0, w: 45, d: 2.5, vastu: 'North Open-to-Sky ★ BEST' },
    { name: 'Shop Staff WC (Isolated)', floor: 'ground', x: 0, z: 2.5, w: 5.5, d: 7.5, vastu: 'NW (Vayavya) ★ BEST' },
    { name: 'Shop 1 & 2 Back Stores', floor: 'ground', x: 5.5, z: 2.5, w: 8.0, d: 7.5, vastu: 'NNW ✓' },
    { name: 'Locked Ground Entry Foyer (Lift & Stairs)', floor: 'ground', x: 24.5, z: 2.5, w: 6.0, d: 7.5, vastu: 'Layer 2 Security ★ V3' },
    { name: 'NE Underground Sump & 2-Wheeler Bay', floor: 'ground', x: 36.0, z: 2.5, w: 9.0, d: 6.0, vastu: 'NE (Ishanya) ★ BEST' },
    { name: 'Shop 1 (Left / SW)', floor: 'ground', x: 0, z: 10.0, w: 13.5, d: 16.0, vastu: 'SW Solid Mass ✓' },
    { name: 'Shop 2 (Walled Off from Parking)', floor: 'ground', x: 13.5, z: 10.0, w: 11.0, d: 16.0, vastu: 'South-Center ✓' },
    { name: 'Private Walkway to Locked Main Door', floor: 'ground', x: 24.5, z: 10.0, w: 5.0, d: 16.0, vastu: 'SE Entry Approach ★ V3' },
    { name: 'SE Main Gate & 2-Car Parking Bay', floor: 'ground', x: 29.5, z: 8.5, w: 15.5, d: 17.5, vastu: 'SE (S3-S4 Uchcha Pada) ★ BEST' },
  ];

  return { group, colliders, interactables, lights, roomZones };
}
