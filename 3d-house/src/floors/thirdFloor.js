/**
 * V2 3rd Floor (Floor 4) — Proper 262 sq.ft. Enclosed SW Master Penthouse Bedroom Suite,
 * NW Penthouse Attached Bath & Walk-in Closet, Elevated 2,500L SW Overhead Water Tank,
 * Wide Covered Arrival Deck & Terrace Bar, Lush Grass Terrace Lawn, Handcrafted Wooden
 * Pergola with Edison String Lights + 6-Seater Teak Dining + Hanging Jhoola Swing,
 * and NE Open Zen Garden Deck (Vastu-Compliant 45' x 26' V2 Residence).
 *
 * Coordinate System: 1 unit = 1 ft
 *   X: 0..45 (West -> East)
 *   Z: 0..26 (North -> South Road)
 *   Y: finished 3rd floor elevation = helpers.FLOOR_Y.third (32.0)
 */

export function buildThirdFloor(THREE, helpers) {
  const group = new THREE.Group();
  group.name = 'ThirdFloor';

  const colliders = [];
  const interactables = [];
  const lights = [];
  const roomZones = [];

  const Y = helpers.FLOOR_Y?.third ?? 32.0;
  const M = helpers.MATERIALS;
  const PENT_H = 10.0; // Clear penthouse height (ceiling at Y+10.0 = 42.0, roof top at 42.5)
  const ROOF_Y = Y + PENT_H; // 42.0
  const ROOF_TOP = ROOF_Y + 0.5; // 42.5

  // Local convenience wrapper around helpers.addBox (min-corner x, y, z)
  const box = (x, y, z, w, h, d, mat, opts = {}) =>
    helpers.addBox(group, colliders, x, y, z, w, h, d, mat, opts);

  // Local convenience wrapper for V2 dynamic doors
  const addDoor = (cfg) => {
    if (typeof helpers.addDynamicDoor === 'function') {
      return helpers.addDynamicDoor(group, colliders, interactables, {
        y: Y,
        floor: 'third',
        startOpen: false,
        ...cfg,
      });
    }
    return null;
  };

  // Local cylinder helper (centered at cx, cy, cz)
  const cyl = (cx, cy, cz, rTop, rBot, h, mat, segs = 16, opts = {}) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, h, segs),
      mat
    );
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    group.add(mesh);
    return mesh;
  };

  // Local sphere helper
  const sphere = (cx, cy, cz, r, mat, segs = 12, opts = {}) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, segs, Math.max(8, Math.floor(segs * 0.75))),
      mat
    );
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = opts.castShadow ?? false;
    mesh.receiveShadow = opts.receiveShadow ?? false;
    if (opts.sy) mesh.scale.y = opts.sy;
    if (opts.sx) mesh.scale.x = opts.sx;
    if (opts.sz) mesh.scale.z = opts.sz;
    group.add(mesh);
    return mesh;
  };

  const floorOpts = { collide: false, castShadow: false, receiveShadow: true };
  const decorOpts = { collide: false, castShadow: true, receiveShadow: true };
  const noShadowDecor = { collide: false, castShadow: false, receiveShadow: true };

  // =========================================================================
  // 1. STRUCTURAL TERRACE SLAB (Y = 31.5 .. 32.0, thickness 0.5 ft below Y)
  //    Keeps ALL 4 V2 Voids 100% CLEAR:
  //      - NW OTS:     X:  7.5..11.0, Z: 0..6.0
  //      - Staircase:  X: 14.0..26.5, Z: 0..7.5
  //      - MRL Lift:   X: 27.5..33.0, Z: 0..6.5
  //      - NE OTS:     X: 39.5..45.0, Z: 0..6.5
  // =========================================================================
  const SLAB_Y = Y - 0.5;
  const SLAB_H = 0.5;

  // Piece 1: NW Penthouse Bath slab (X: 0..7.5, Z: 0..7.5)
  box(0, SLAB_Y, 0, 7.5, SLAB_H, 7.5, M.concrete, floorOpts);
  // Piece 2: Bridge strip south of NW OTS (X: 7.5..11.0, Z: 6.0..7.5)
  box(7.5, SLAB_Y, 6.0, 3.5, SLAB_H, 1.5, M.concrete, floorOpts);
  // Piece 3: Penthouse Walk-in Closet slab (X: 11.0..14.0, Z: 0..7.5)
  box(11.0, SLAB_Y, 0, 3.0, SLAB_H, 7.5, M.concrete, floorOpts);
  // Piece 4: Structural pillar strip between Staircase & Lift (X: 26.5..27.5, Z: 0..7.5)
  box(26.5, SLAB_Y, 0, 1.0, SLAB_H, 7.5, M.concrete, floorOpts);
  // Piece 5: Main full-width South/Center slab (X: 0..45.0, Z: 7.5..26.0)
  box(0, SLAB_Y, 7.5, 45.0, SLAB_H, 18.5, M.concrete, floorOpts);
  // Piece 6: Lift threshold & East North strip (X: 27.5..45.0, Z: 6.5..7.5)
  box(27.5, SLAB_Y, 6.5, 17.5, SLAB_H, 1.0, M.concrete, floorOpts);
  // Piece 7: NE Open Zen Garden Deck slab (X: 33.0..39.5, Z: 0..6.5)
  box(33.0, SLAB_Y, 0, 6.5, SLAB_H, 6.5, M.concrete, floorOpts);

  // =========================================================================
  // 2. FLOOR FINISHES (Penthouse Master Bedroom, Bath, Closet, Deck, Arrival)
  // =========================================================================
  // SW Master Penthouse Bedroom warm luxury oak plank floor (X: 0.35..17.5, Z: 7.5..22.5)
  box(0.35, Y, 7.5, 17.15, 0.04, 15.0, M.oakWood, floorOpts);

  // NW Penthouse Attached Bath marble tile floor (X: 0.35..7.5, Z: 0.35..7.5)
  box(0.35, Y, 0.35, 7.15, 0.04, 7.15, M.bathroomTile, floorOpts);

  // Penthouse Walk-in Closet warm oak wood floor (X: 11.0..13.85, Z: 0.35..7.5)
  box(11.0, Y, 0.35, 2.85, 0.04, 7.15, M.oakWood, floorOpts);

  // Covered Arrival Deck & Terrace Bar stone paving (X: 17.5..33.0, Z: 7.5..11.0 + Lift threshold)
  box(17.5, Y, 7.5, 15.5, 0.05, 3.5, M.travertine, floorOpts);
  box(27.5, Y, 6.5, 5.5, 0.05, 1.0, M.travertine, floorOpts);

  // SW Penthouse WPC Outdoor Front Deck (X: 0.4..17.5, Z: 22.5..25.6) with warm plank grooves
  box(0.4, Y, 22.5, 17.1, 0.05, 3.1, M.darkWood, floorOpts);
  for (let pz = 22.58; pz < 25.5; pz += 0.48) {
    box(0.45, Y + 0.045, pz, 17.0, 0.025, 0.4, M.oakWood, floorOpts);
  }

  // =========================================================================
  // 3. PROPER ENCLOSED SW MASTER PENTHOUSE BEDROOM ARCHITECTURE
  //    Suite: X: 0..17.5, Z: 7.5..22.5 (262.5 sq.ft.!)
  //    NW Bath: X: 0..7.5, Z: 0..7.5 | Walk-in Closet: X: 11.0..14.0, Z: 0..7.5
  // =========================================================================
  // Solid insulated perimeter West wall (X=0.25, Z: 0.25..22.5)
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.25, z1: 0.25, x2: 0.25, z2: 22.5,
    yBase: Y, height: PENT_H, thickness: 0.45, material: M.wallWarm, openings: [],
  });
  // Solid North wall of NW Bath (Z=0.25, X: 0.25..7.5)
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.25, z1: 0.25, x2: 7.5, z2: 0.25,
    yBase: Y, height: PENT_H, thickness: 0.45, material: M.wallWarm, openings: [],
  });
  // Solid North wall of Walk-in Closet (Z=0.25, X: 11.0..14.0)
  helpers.addWallWithOpening(group, colliders, {
    x1: 11.0, z1: 0.25, x2: 14.0, z2: 0.25,
    yBase: Y, height: PENT_H, thickness: 0.45, material: M.wallWarm, openings: [],
  });
  // East wall of Walk-in Closet bordering Staircase shaft (X=13.85, clears X>=14.0)
  helpers.addWallWithOpening(group, colliders, {
    x1: 13.85, z1: 0.25, x2: 13.85, z2: 7.5,
    yBase: Y, height: PENT_H, thickness: 0.3, material: M.wallWarm, openings: [],
  });

  // NW OTS enclosing walls (X: 7.5..11.0, Z: 0..6.0)
  // Bath -> NW OTS wall (X=7.5) with high exhaust window
  helpers.addWallWithOpening(group, colliders, {
    x1: 7.5, z1: 0.25, x2: 7.5, z2: 7.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [{ offset: 1.8, width: 2.2, bottom: 5.8, height: 2.2, kind: 'window' }],
  });
  // Closet -> NW OTS wall (X=11.0)
  helpers.addWallWithOpening(group, colliders, {
    x1: 11.0, z1: 0.25, x2: 11.0, z2: 7.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm, openings: [],
  });
  // South shaft wall of NW OTS (Z=6.05) enclosing shaft cleanly
  helpers.addWallWithOpening(group, colliders, {
    x1: 7.5, z1: 6.05, x2: 11.0, z2: 6.05,
    yBase: Y, height: PENT_H, thickness: 0.3, material: M.wallWarm, openings: [],
  });

  // NORTH INTERIOR WALL OF PENTHOUSE MASTER BEDROOM (Z = 7.5)
  // Segment A: NW Bath <-> Penthouse Bedroom (X: 0.4..7.5), dynamic bath door at X=3.8 (width 2.8)
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 7.5, x2: 7.5, z2: 7.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [{ offset: 2.0, width: 2.8, bottom: 0, height: 7.4, kind: 'door' }],
  });
  addDoor({
    id: 'f3_penthouse_bath_door',
    label: 'Penthouse Bath Door',
    x: 3.8,
    z: 7.5,
    width: 2.8,
    height: 7.4,
    axis: 'x',
    style: 'single',
    swingDir: -1,
    material: M.darkWood,
    startOpen: false,
  });

  // Segment B: Solid TV Media Wall south of NW OTS (X: 7.5..11.0, Z = 7.5)
  helpers.addWallWithOpening(group, colliders, {
    x1: 7.5, z1: 7.5, x2: 11.0, z2: 7.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm, openings: [],
  });

  // Segment C: Walk-in Closet <-> Penthouse Bedroom (X: 11.0..14.0, Z = 7.5), dynamic closet door at X=12.45 (width 2.3)
  helpers.addWallWithOpening(group, colliders, {
    x1: 11.0, z1: 7.5, x2: 14.0, z2: 7.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [{ offset: 0.3, width: 2.3, bottom: 0, height: 7.4, kind: 'door' }],
  });
  addDoor({
    id: 'f3_penthouse_closet_door',
    label: 'Penthouse Walk-in Closet',
    x: 12.45,
    z: 7.5,
    width: 2.3,
    height: 7.4,
    axis: 'x',
    style: 'single',
    swingDir: -1,
    material: M.oakWood,
    startOpen: false,
  });

  // Segment D: Insulated North Bedroom Wall backing Staircase Mumty (X: 14.0..17.5, Z = 7.66)
  // Full 10 ft height seals Penthouse ceiling above the 8.5 ft Mumty roof cleanly!
  helpers.addWallWithOpening(group, colliders, {
    x1: 14.0, z1: 7.66, x2: 17.5, z2: 7.66,
    yBase: Y, height: PENT_H, thickness: 0.22, material: M.wallWarm, openings: [],
  });

  // EAST INSULATED WALL OF PENTHOUSE MASTER BEDROOM (X = 17.5, Z: 7.5..22.5)
  // 1) Proper Lockable Wooden Entry Door at Z=9.5 (width 3.4 -> Z: 7.8..11.2)
  // 2) Solid insulated wall pier at Z: 11.2..14.5
  // 3) Dynamic Sliding Glass Terrace Door at Z=17.5 (width 6.0 -> Z: 14.5..20.5)
  // 4) Solid SE corner pier at Z: 20.5..22.5
  helpers.addWallWithOpening(group, colliders, {
    x1: 17.5, z1: 7.5, x2: 17.5, z2: 22.5,
    yBase: Y, height: PENT_H, thickness: 0.4, material: M.wallWarm,
    openings: [
      { offset: 0.3, width: 3.4, bottom: 0, height: 7.5, kind: 'door' },
      { offset: 7.0, width: 6.0, bottom: 0, height: 8.4, kind: 'door' },
    ],
  });
  addDoor({
    id: 'f3_penthouse_door',
    label: 'Penthouse Master Door',
    x: 17.5,
    z: 9.5,
    width: 3.4,
    height: 7.5,
    axis: 'z',
    style: 'single',
    swingDir: -1,
    material: M.darkWood,
    startOpen: false,
  });
  addDoor({
    id: 'f3_penthouse_terrace_slider',
    label: 'Penthouse Terrace Slider',
    x: 17.5,
    z: 17.5,
    width: 6.0,
    height: 8.4,
    axis: 'z',
    style: 'sliding',
    swingDir: 1,
    material: M.glass,
    startOpen: false,
  });
  // Sleek metal floor & header track details + sheer cream curtain accent at East slider
  box(17.28, Y + 0.01, 14.45, 0.44, 0.04, 6.1, M.darkMetal, floorOpts);
  box(17.28, Y + 8.38, 14.45, 0.44, 0.14, 6.1, M.darkMetal, noShadowDecor);
  box(16.92, Y + 0.1, 14.3, 0.32, 8.3, 0.45, M.fabricCream, noShadowDecor);
  box(16.92, Y + 0.1, 20.25, 0.32, 8.3, 0.45, M.fabricCream, noShadowDecor);

  // Exterior warm sconce on the solid East bedroom pier facing the Grass Lawn
  box(17.7, Y + 5.2, 12.6, 0.18, 0.72, 0.24, M.darkMetal, noShadowDecor);
  box(17.76, Y + 5.12, 12.64, 0.12, 0.88, 0.16, M.warmGlow, noShadowDecor);

  // SOUTH INSULATED WALL OF PENTHOUSE MASTER BEDROOM (Z = 22.5, X: 0.4..17.5)
  // Designed cleanly around structural column at X=13.0, Z=22.5:
  //   - Picture window beside King Bed: X=1.6..5.2 (offset 1.2, width 3.6, sill 2.2)
  //   - Dynamic Sliding Front Deck Door: X=6.2..12.2 (offset 5.8, width 6.0, center X=9.2)
  //   - Solid structural pier encasing column: X=12.2..14.0
  //   - Modern East picture window: X=14.0..16.5 (offset 13.6, width 2.5, sill 2.2)
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 22.5, x2: 17.5, z2: 22.5,
    yBase: Y, height: PENT_H, thickness: 0.4, material: M.wallWarm,
    openings: [
      { offset: 1.2, width: 3.6, bottom: 2.2, height: 6.0, kind: 'window' },
      { offset: 5.8, width: 6.0, bottom: 0, height: 8.4, kind: 'door' },
      { offset: 13.6, width: 2.5, bottom: 2.2, height: 6.0, kind: 'window' },
    ],
  });
  addDoor({
    id: 'f3_penthouse_deck_slider',
    label: 'Penthouse Front Deck Slider',
    x: 9.2,
    z: 22.5,
    width: 6.0,
    height: 8.4,
    axis: 'x',
    style: 'sliding',
    swingDir: 1,
    material: M.glass,
    startOpen: false,
  });
  // Sleek metal floor & header track details for South front deck slider
  box(6.15, Y + 0.01, 22.28, 6.1, 0.04, 0.44, M.darkMetal, floorOpts);
  box(6.15, Y + 8.38, 22.28, 6.1, 0.14, 0.44, M.darkMetal, noShadowDecor);

  // =========================================================================
  // 4. PENTHOUSE RCC ROOF SLAB (Y = 42.0 .. 42.5) & RECESSED WOODEN CEILING
  //    Leaves NW OTS (X:7.5..11.0, Z:0..6.0) & Staircase (X:14.0..26.5, Z:0..7.5) CLEAR!
  // =========================================================================
  // Over NW Bath (X: 0..7.5, Z: 0..7.5)
  box(0, ROOF_Y, 0, 7.5, 0.5, 7.5, M.concrete, decorOpts);
  // South strip of NW OTS (X: 7.5..11.0, Z: 6.0..7.5)
  box(7.5, ROOF_Y, 6.0, 3.5, 0.5, 1.5, M.concrete, decorOpts);
  // Over Walk-in Closet (X: 11.0..14.0, Z: 0..7.5)
  box(11.0, ROOF_Y, 0, 3.0, 0.5, 7.5, M.concrete, decorOpts);
  // Over SW Master Penthouse Bedroom (X: 0..17.5, Z: 7.5..22.5) + sleek architectural concrete eave
  box(0, ROOF_Y, 7.5, 18.4, 0.5, 16.0, M.concrete, decorOpts);

  // Crisp low roof parapet coping around Penthouse roof (Y = 42.5 .. 43.25)
  box(0, ROOF_TOP, 0, 0.45, 0.75, 23.5, M.wallWarm, decorOpts); // West edge
  box(0, ROOF_TOP, 23.05, 18.4, 0.75, 0.45, M.concrete, decorOpts); // South fascia coping
  box(17.95, ROOF_TOP, 7.5, 0.45, 0.75, 16.0, M.concrete, decorOpts); // East fascia coping
  box(0, ROOF_TOP, 0, 7.5, 0.75, 0.45, M.wallWarm, decorOpts); // North Bath coping
  box(11.0, ROOF_TOP, 0, 3.0, 0.75, 0.45, M.wallWarm, decorOpts); // North Closet coping
  box(14.0, ROOF_TOP, 7.5, 4.4, 0.75, 0.4, M.wallWarm, decorOpts); // North Penthouse coping over Mumty

  // Recessed Warm Wooden Ceiling Soffit + Perimeter LED Cove inside Master Penthouse Bedroom
  const CEIL_Y = ROOF_Y - 0.18;
  box(0.5, ROOF_Y - 0.06, 7.8, 16.7, 0.06, 14.4, M.darkWood, noShadowDecor);
  // Dropped plaster perimeter tray soffit framing the fluted wood centerpiece
  box(0.55, CEIL_Y - 0.14, 7.85, 16.6, 0.16, 0.6, M.wallWarm, noShadowDecor);
  box(0.55, CEIL_Y - 0.14, 21.55, 16.6, 0.16, 0.6, M.wallWarm, noShadowDecor);
  box(0.55, CEIL_Y - 0.14, 8.45, 0.6, 0.16, 13.1, M.wallWarm, noShadowDecor);
  box(16.55, CEIL_Y - 0.14, 8.45, 0.6, 0.16, 13.1, M.wallWarm, noShadowDecor);
  // Warm glowing recessed LED cove strips
  box(1.15, CEIL_Y - 0.04, 8.45, 15.4, 0.05, 0.08, M.warmGlow, noShadowDecor);
  box(1.15, CEIL_Y - 0.04, 21.47, 15.4, 0.05, 0.08, M.warmGlow, noShadowDecor);
  box(1.15, CEIL_Y - 0.04, 8.53, 0.08, 0.05, 12.94, M.warmGlow, noShadowDecor);
  box(16.47, CEIL_Y - 0.04, 8.53, 0.08, 0.05, 12.94, M.warmGlow, noShadowDecor);

  // Parallel warm fluted wood ceiling slats inside the recessed tray
  for (let sz = 8.75; sz < 21.35; sz += 0.6) {
    box(1.3, CEIL_Y - 0.05, sz, 15.05, 0.12, 0.28, M.flutedWood, noShadowDecor);
  }
  // Exterior downlights tucked under East & South penthouse roof eaves
  for (const ez of [12.0, 16.5, 21.0]) {
    cyl(18.0, ROOF_Y - 0.14, ez, 0.13, 0.13, 0.28, M.darkMetal, 10, { castShadow: false });
    cyl(18.0, ROOF_Y - 0.29, ez, 0.1, 0.1, 0.03, M.warmGlow, 10, { castShadow: false });
  }
  for (const ex of [3.5, 9.2, 15.0]) {
    cyl(ex, ROOF_Y - 0.14, 23.05, 0.13, 0.13, 0.28, M.darkMetal, 10, { castShadow: false });
    cyl(ex, ROOF_Y - 0.29, 23.05, 0.1, 0.1, 0.03, M.warmGlow, 10, { castShadow: false });
  }

  // =========================================================================
  // 5. FULL LUXURY MASTER PENTHOUSE BEDROOM FURNISHINGS (X: 0..17.5, Z: 7.5..22.5)
  // =========================================================================
  // --- A. KING-SIZE BED WITH FLUTED-WOOD BACKLIT HEADBOARD (West Wall: X: 0.6..7.6, Z: 12.0..19.0) ---
  // Architectural fluted-wood feature wall paneling behind King bed + warm vertical LED backlights
  box(0.48, Y + 0.04, 10.0, 0.16, 9.5, 11.0, M.flutedWood, noShadowDecor);
  box(0.5, Y + 0.4, 9.92, 0.08, 8.9, 0.09, M.warmGlow, noShadowDecor);
  box(0.5, Y + 0.4, 21.0, 0.08, 8.9, 0.09, M.warmGlow, noShadowDecor);
  // Warm subtle horizontal backlit header above headboard
  box(0.62, Y + 4.3, 11.8, 0.08, 0.1, 7.4, M.warmGlow, noShadowDecor);

  // Soft woven cream/taupe bedroom rug framing King Bed
  box(1.8, Y + 0.04, 10.6, 7.4, 0.04, 9.8, M.fabricTaupe, floorOpts);
  box(2.05, Y + 0.05, 10.85, 6.9, 0.035, 9.3, M.fabricCream, floorOpts);

  // Upholstered King Bed platform base & padded walnut surround (X: 0.65..7.55, Z: 12.1..18.9)
  box(0.65, Y + 0.06, 12.1, 6.9, 0.95, 6.8, M.darkWood, { collide: true });
  // Tall tufted upholstered taupe headboard (X: 0.65..1.18, Z: 12.0..19.0)
  box(0.65, Y + 1.0, 12.0, 0.52, 3.3, 7.0, M.fabricTaupe, { collide: true });
  // Deep luxury King mattress + crisp white hotel-grade duvet
  box(1.18, Y + 1.0, 12.25, 6.25, 0.92, 6.5, M.wallWhite, { collide: true });
  box(2.35, Y + 1.9, 12.18, 5.15, 0.2, 6.64, M.fabricCream, noShadowDecor);
  // Folded taupe luxury bed runner across the foot of the bed
  box(5.65, Y + 2.06, 12.14, 1.88, 0.12, 6.72, M.fabricTaupe, noShadowDecor);
  // 4 Plush sleeping pillows + 2 cognac leather accent pillows
  for (const pz of [12.6, 14.2, 15.8, 17.4]) {
    box(1.28, Y + 1.92, pz, 1.05, 0.52, 1.4, M.wallWhite, noShadowDecor);
  }
  box(1.88, Y + 1.92, 13.6, 0.62, 0.68, 1.05, M.leatherBrown, noShadowDecor);
  box(1.88, Y + 1.92, 16.3, 0.62, 0.68, 1.05, M.leatherBrown, noShadowDecor);

  // Framed Minimalist Abstract Artwork above King headboard
  box(0.64, Y + 5.15, 13.5, 0.12, 2.75, 4.0, M.darkWood, noShadowDecor);
  box(0.72, Y + 5.32, 13.68, 0.06, 2.4, 3.64, M.fabricCream, noShadowDecor);
  box(0.76, Y + 5.65, 14.1, 0.05, 1.45, 1.35, M.terracotta, noShadowDecor);
  box(0.76, Y + 5.9, 15.65, 0.05, 1.25, 1.3, M.fabricTaupe, noShadowDecor);

  // --- B. FLOATING NIGHTSTANDS + WARM BEDSIDE LAMPS ---
  for (const nz of [10.15, 19.25]) {
    // Floating walnut drawer cabinet
    box(0.65, Y + 1.1, nz, 1.55, 0.85, 1.65, M.darkWood, { collide: true });
    box(0.65, Y + 1.95, nz, 1.6, 0.1, 1.7, M.quartz, decorOpts);
    box(2.2, Y + 1.52, nz + 0.55, 0.06, 0.06, 0.55, M.brass, noShadowDecor);
    // Ceramic & brass table lamp with warm glowing shade
    const lampZ = nz + 0.82;
    cyl(1.45, Y + 2.35, lampZ, 0.22, 0.3, 0.58, M.ceramicWhite, 12);
    cyl(1.45, Y + 2.7, lampZ, 0.06, 0.06, 0.22, M.brass, 8, { castShadow: false });
    cyl(1.45, Y + 3.05, lampZ, 0.38, 0.52, 0.72, M.warmGlow, 14, { castShadow: false });
  }

  // Indoor potted fiddle-leaf fig in SW corner beside picture window
  helpers.addPlant(group, 1.35, Y + 0.04, 21.45, 1.0);

  // --- C. COZY 2-SEATER READING SOFA + OAK COFFEE TABLE (X: 10.5..16.0, Z: 12.5..16.0) ---
  // Leaves generous clear aisles around King Bed (X:7.6..10.5), Entry Door (Z:7.8..11.2),
  // East Terrace Slider (X=17.5, Z=14.5..20.5), and South Front Deck Slider (Z=22.5, X=6.2..12.2)!
  // Accent reading lounge rug
  box(10.2, Y + 0.04, 12.0, 5.2, 0.04, 4.4, M.fabricTaupe, floorOpts);
  box(10.4, Y + 0.05, 12.2, 4.8, 0.035, 4.0, M.fabricCream, floorOpts);

  // Cozy 2-Seater Reading Sofa facing North toward TV & media wall (X: 10.5..15.1, Z: 14.1..16.0)
  box(10.5, Y + 0.06, 14.15, 4.6, 0.45, 1.85, M.oakWood, { collide: true }); // Oak plinth
  // 2 Deep cream upholstered seat cushions
  box(10.75, Y + 0.51, 14.2, 2.02, 0.62, 1.65, M.fabricCream, { collide: true });
  box(12.83, Y + 0.51, 14.2, 2.02, 0.62, 1.65, M.fabricCream, { collide: true });
  // Upholstered backrest (South edge of sofa) & slim side armrests
  box(10.5, Y + 0.51, 15.5, 4.6, 1.95, 0.52, M.fabricCream, { collide: true });
  box(10.5, Y + 0.51, 14.15, 0.34, 1.35, 1.85, M.fabricCream, { collide: true });
  box(14.76, Y + 0.51, 14.15, 0.34, 1.35, 1.85, M.fabricCream, { collide: true });
  // Soft backrest pillows & cognac throw cushions
  box(10.95, Y + 1.13, 15.15, 1.75, 1.1, 0.38, M.fabricCream, noShadowDecor);
  box(12.9, Y + 1.13, 15.15, 1.75, 1.1, 0.38, M.fabricCream, noShadowDecor);
  box(11.0, Y + 1.13, 14.88, 0.72, 0.75, 0.28, M.leatherBrown, noShadowDecor);
  box(13.9, Y + 1.13, 14.88, 0.72, 0.75, 0.28, M.fabricTaupe, noShadowDecor);

  // Brass Arc / Standing Reading Floor Lamp beside Reading Sofa (X: 15.55, Z: 15.45)
  cyl(15.55, Y + 0.1, 15.45, 0.45, 0.48, 0.12, M.brass, 14);
  cyl(15.55, Y + 2.9, 15.45, 0.05, 0.06, 5.5, M.brass, 10);
  cyl(15.45, Y + 5.65, 15.35, 0.42, 0.56, 0.68, M.warmGlow, 14, { castShadow: false });

  // Sculptural Low Oak Coffee Table in front of Reading Sofa (X: 11.2..14.4, Z: 12.35..13.65)
  box(11.2, Y + 1.05, 12.35, 3.2, 0.18, 1.3, M.oakWood, { collide: true });
  box(11.55, Y + 0.06, 12.5, 0.24, 0.99, 1.0, M.oakWood, decorOpts);
  box(13.81, Y + 0.06, 12.5, 0.24, 0.99, 1.0, M.oakWood, decorOpts);
  // Styling accents on coffee table: brass tray, ceramic bowl, stacked coffee-table books
  cyl(12.2, Y + 1.26, 13.0, 0.44, 0.44, 0.05, M.brass, 14, { castShadow: false });
  cyl(12.2, Y + 1.42, 13.0, 0.22, 0.16, 0.28, M.ceramicWhite, 12, { castShadow: false });
  box(13.05, Y + 1.23, 12.68, 0.88, 0.11, 0.68, M.fabricTaupe, noShadowDecor);
  box(13.14, Y + 1.34, 12.74, 0.72, 0.09, 0.56, M.wallWhite, noShadowDecor);

  // --- D. WALL-MOUNTED TV CONSOLE ON NORTH WALL (Z = 7.9, X: 7.4..11.1) ---
  // Floating fluted-wood TV credenza with white quartz top
  box(7.45, Y + 1.0, 7.68, 3.6, 1.25, 1.25, M.flutedWood, { collide: true });
  box(7.4, Y + 2.25, 7.68, 3.7, 0.12, 1.32, M.quartz, decorOpts);
  // Wall-mounted 60" Smart OLED TV + soundbar + subtle warm LED halo at Z = 7.85
  box(7.65, Y + 3.45, 7.72, 3.2, 2.05, 0.06, M.warmGlow, noShadowDecor);
  box(7.72, Y + 3.52, 7.78, 3.06, 1.92, 0.12, M.darkMetal, noShadowDecor);
  box(7.8, Y + 3.6, 7.89, 2.9, 1.76, 0.04, M.tintedGlass, noShadowDecor);
  box(8.3, Y + 2.38, 8.05, 1.9, 0.2, 0.28, M.darkMetal, noShadowDecor);
  // Sleek indoor split AC unit mounted high on North wall above TV
  box(7.65, Y + 8.15, 7.72, 3.2, 0.9, 0.72, M.ceramicWhite, noShadowDecor);
  box(7.85, Y + 8.24, 8.42, 2.8, 0.15, 0.06, M.darkMetal, noShadowDecor);

  // =========================================================================
  // 6. EN-SUITE NW PENTHOUSE ATTACHED BATH (X: 0..7.5, Z: 0..7.5)
  //    & WALK-IN CLOSET (X: 11.0..14.0, Z: 0..7.5)
  // =========================================================================
  // --- NW PENTHOUSE ATTACHED BATH ---
  // Walk-in Glass Rain Shower Enclosure in NW corner (X: 0.48..3.35, Z: 0.48..3.5)
  box(0.48, Y + 0.04, 0.48, 2.87, 0.08, 3.02, M.graniteFloor, floorOpts);
  // Frameless glass shower screen (X=3.35, Z: 0.48..2.55 — leaves wide open entry Z: 2.55..3.5)
  box(3.31, Y + 0.1, 0.48, 0.08, 7.2, 2.07, M.glass, { collide: true, castShadow: false });
  box(3.28, Y + 7.26, 0.48, 0.14, 0.08, 2.95, M.brushedSteel, noShadowDecor);
  // Rain shower column, mixer & overhead rain disc on North wall
  cyl(1.88, Y + 4.8, 0.65, 0.06, 0.06, 5.2, M.brushedSteel, 10, { castShadow: false });
  box(1.81, Y + 7.35, 0.65, 0.14, 0.1, 1.2, M.brushedSteel, noShadowDecor);
  cyl(1.88, Y + 7.28, 1.76, 0.48, 0.44, 0.08, M.brushedSteel, 14, { castShadow: false });

  // Luxury Marble Floating Vanity along North Wall (X: 3.8..7.15, Z: 0.48..2.15)
  box(3.8, Y + 1.0, 0.48, 3.35, 1.65, 1.6, M.darkWood, { collide: true });
  box(3.75, Y + 2.65, 0.48, 3.45, 0.14, 1.68, M.quartz, decorOpts);
  // Ceramic vessel basin + brass gooseneck tap
  cyl(5.48, Y + 3.02, 1.32, 0.64, 0.48, 0.48, M.ceramicWhite, 16);
  cyl(5.48, Y + 3.18, 0.86, 0.05, 0.06, 0.72, M.brass, 10, { castShadow: false });
  // Backlit vanity mirror
  box(4.1, Y + 3.85, 0.52, 2.75, 3.1, 0.08, M.warmGlow, noShadowDecor);
  box(4.18, Y + 3.93, 0.58, 2.59, 2.94, 0.06, M.mirror, noShadowDecor);

  // Wall-hung Ceramic WC on West wall (X: 0.48..2.35, Z: 4.5..6.2)
  box(0.48, Y + 0.04, 4.3, 0.52, 3.4, 2.0, M.travertine, { collide: true }); // Concealed cistern ledge
  box(1.0, Y + 0.65, 4.65, 1.35, 0.82, 1.25, M.ceramicWhite, { collide: true });
  box(1.02, Y + 1.48, 4.7, 1.3, 0.1, 1.15, M.ceramicWhite, noShadowDecor);
  box(0.98, Y + 2.65, 5.05, 0.05, 0.42, 0.62, M.brushedSteel, noShadowDecor); // Dual-flush plate

  // --- PENTHOUSE WALK-IN CLOSET (X: 11.0..13.85, Z: 0.45..7.5) ---
  // North full-height walnut & tinted-glass wardrobe (X: 11.2..13.65, Z: 0.48..2.2)
  box(11.2, Y + 0.04, 0.48, 2.45, 8.6, 1.72, M.darkWood, { collide: true });
  box(11.3, Y + 0.4, 2.18, 2.25, 7.8, 0.06, M.tintedGlass, noShadowDecor);
  box(12.4, Y + 0.4, 2.18, 0.06, 7.8, 0.08, M.darkMetal, noShadowDecor);
  box(12.22, Y + 3.6, 2.25, 0.05, 1.1, 0.06, M.brass, noShadowDecor);
  box(12.58, Y + 3.6, 2.25, 0.05, 1.1, 0.06, M.brass, noShadowDecor);
  // West open illuminated shelving & luggage bay (X: 11.2..12.15, Z: 2.3..4.7 — keeps Z:4.7..7.3 clear for door!)
  box(11.2, Y + 0.04, 2.3, 0.95, 7.8, 2.4, M.oakWood, { collide: true });
  box(11.32, Y + 2.2, 2.6, 0.72, 0.4, 0.95, M.fabricCream, noShadowDecor);
  box(11.32, Y + 2.65, 2.7, 0.68, 0.34, 0.82, M.fabricTaupe, noShadowDecor);
  box(11.32, Y + 4.4, 2.65, 0.72, 0.42, 0.95, M.leatherBrown, noShadowDecor);

  // =========================================================================
  // 7. ELEVATED 2,500L SW OVERHEAD WATER TANK (VASTU TALLEST & HEAVIEST CORNER!)
  //    Mounted cleanly ON TOP of SW Penthouse Roof (X: 1.5..8.5, Z: 14.0..21.0, Y: 42.5..48.5+)
  // =========================================================================
  const PED_H = 2.0; // +2.0 ft RCC pedestal legs -> platform slab at Y = 44.5..45.0
  const PLAT_Y = ROOF_TOP + PED_H; // 44.5
  const TANK_BASE_Y = PLAT_Y + 0.5; // 45.0

  // 4 Sturdy RCC Pedestal Legs (0.75 x 2.0 x 0.75) + mid cross tie beams
  const legCoords = [
    [1.9, 14.4],
    [7.35, 14.4],
    [1.9, 19.85],
    [7.35, 19.85],
  ];
  for (const [lx, lz] of legCoords) {
    box(lx, ROOF_TOP, lz, 0.75, PED_H, 0.75, M.concrete, decorOpts);
  }
  // Horizontal RCC bracing beams connecting the 4 legs
  box(1.9, ROOF_TOP + 0.9, 14.55, 6.2, 0.42, 0.42, M.concrete, decorOpts);
  box(1.9, ROOF_TOP + 0.9, 20.0, 6.2, 0.42, 0.42, M.concrete, decorOpts);
  box(2.05, ROOF_TOP + 0.9, 14.4, 0.42, 0.42, 6.2, M.concrete, decorOpts);
  box(7.5, ROOF_TOP + 0.9, 14.4, 0.42, 0.42, 6.2, M.concrete, decorOpts);

  // Elevated RCC Concrete Platform Slab (X: 1.5..8.5, Z: 14.0..21.0, Y: 44.5..45.0)
  box(1.5, PLAT_Y, 14.0, 7.0, 0.5, 7.0, M.concrete, decorOpts);
  // Crisp perimeter safety edge curb on tank platform
  box(1.5, TANK_BASE_Y, 14.0, 7.0, 0.24, 0.24, M.travertine, decorOpts);
  box(1.5, TANK_BASE_Y, 20.76, 7.0, 0.24, 0.24, M.travertine, decorOpts);
  box(1.5, TANK_BASE_Y, 14.24, 0.24, 0.24, 6.52, M.travertine, decorOpts);
  box(8.26, TANK_BASE_Y, 14.24, 0.24, 0.24, 6.52, M.travertine, decorOpts);

  // Cylindrical Insulated 2,500L Overhead Water Tank (Y: 45.0..49.2, centered at X=5.0, Z=17.5)
  const TANK_CX = 5.0;
  const TANK_CZ = 17.5;
  const TANK_R = 2.55;
  const TANK_H = 3.8;
  cyl(TANK_CX, TANK_BASE_Y + TANK_H / 2, TANK_CZ, TANK_R, TANK_R, TANK_H, M.ceramicWhite, 28);
  // Domed insulated shoulder + dark-metal inspection manhole lid
  cyl(TANK_CX, TANK_BASE_Y + TANK_H + 0.18, TANK_CZ, TANK_R * 0.72, TANK_R, 0.36, M.wallWhite, 24);
  cyl(TANK_CX, TANK_BASE_Y + TANK_H + 0.45, TANK_CZ, 0.85, 0.85, 0.28, M.darkMetal, 18);
  // Horizontal reinforcing rib rings around the tank cylinder
  for (const ry of [0.75, 1.65, 2.55, 3.35]) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(TANK_R + 0.04, 0.085, 8, 28),
      M.wallAccent
    );
    rib.rotation.x = Math.PI / 2;
    rib.position.set(TANK_CX, TANK_BASE_Y + ry, TANK_CZ);
    rib.castShadow = true;
    group.add(rib);
  }
  // Dark slate capacity band
  cyl(TANK_CX, TANK_BASE_Y + 2.1, TANK_CZ, TANK_R + 0.03, TANK_R + 0.03, 0.38, M.darkMetal, 28);

  // Outlet Supply Piping, Brass Valve Wheel & Overflow Heading North to NW OTS Plumbing Shaft
  cyl(TANK_CX, TANK_BASE_Y + 0.48, 13.75, 0.14, 0.14, 2.6, M.brushedSteel, 10, { rx: Math.PI / 2 });
  cyl(TANK_CX, ROOF_TOP + 1.5, 12.48, 0.14, 0.14, 3.0, M.brushedSteel, 10);
  cyl(TANK_CX, ROOF_TOP + 0.25, 9.25, 0.14, 0.14, 6.5, M.brushedSteel, 10, { rx: Math.PI / 2 });
  // Brass shut-off valve wheel
  const valveWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.05, 8, 14),
    M.brass
  );
  valveWheel.position.set(TANK_CX + 0.24, TANK_BASE_Y + 0.48, 13.5);
  valveWheel.rotation.y = Math.PI / 2;
  group.add(valveWheel);
  // Upper overflow vent pipe
  cyl(TANK_CX - 1.2, TANK_BASE_Y + TANK_H - 0.4, 14.55, 0.09, 0.09, 1.5, M.brushedSteel, 8, { rx: Math.PI / 2 });
  cyl(TANK_CX - 1.2, ROOF_TOP + 3.05, 13.8, 0.09, 0.09, 6.1, M.brushedSteel, 8);

  // Steel Inspection Ladder on East side of platform (X=8.58, Z=16.85..18.15, Y=42.5..48.9)
  const LAD_X = 8.58;
  cyl(LAD_X, ROOF_TOP + 3.2, 16.85, 0.07, 0.07, 6.4, M.darkMetal, 8);
  cyl(LAD_X, ROOF_TOP + 3.2, 18.15, 0.07, 0.07, 6.4, M.darkMetal, 8);
  for (let ry = ROOF_TOP + 0.75; ry <= TANK_BASE_Y + TANK_H - 0.1; ry += 0.88) {
    cyl(LAD_X, ry, 17.5, 0.05, 0.05, 1.32, M.brushedSteel, 8, { rx: Math.PI / 2 });
  }

  // =========================================================================
  // 8. WIDE COVERED ARRIVAL DECK & COMPACT TERRACE BAR (X: 17.5..33.0, Z: 7.5..11.0)
  //    + DYNAMIC STAIRCASE MUMTY DOOR AT Z = 7.5!
  // =========================================================================
  // Dynamic Staircase Mumty Door opening from Clockwise Stairs onto Covered Arrival Deck
  addDoor({
    id: 'f3_mumty_door',
    label: 'Staircase Mumty Door',
    x: 24.95,
    z: 7.42,
    width: 3.0,
    height: 7.4,
    axis: 'x',
    style: 'single',
    swingDir: 1,
    material: M.darkWood,
    startOpen: false,
  });

  // Protective Cantilevered Arrival Deck Shade Canopy (X: 17.5..33.0, Z: 7.82..11.2, Y: 40.2..40.65)
  box(17.5, Y + 8.2, 7.82, 15.5, 0.45, 3.38, M.concrete, decorOpts);
  box(17.7, Y + 8.08, 7.95, 15.0, 0.12, 3.05, M.flutedWood, noShadowDecor);
  // Single slim charcoal steel support column at East edge (X=32.55, Z=10.65 — keeps Lift & Stairs wide open!)
  box(32.55, Y + 0.05, 10.65, 0.34, 8.15, 0.34, M.darkMetal, { collide: true });

  // Compact Dark-Wood Terrace Bar Counter (X: 20.0..23.2, Z: 7.62..9.10)
  // Leaves a wide 2.5 ft unobstructed arrival landing directly outside f3_penthouse_door (X=17.5, Z=9.5)
  // while staying completely clear of f3_mumty_door (X=23.45..26.45) and MRL Lift (X=27.5..33.0)!
  // Decorative travertine bar backsplash mounted cleanly on Mumty South wall face
  box(20.0, Y + 0.05, 7.62, 3.2, 7.6, 0.08, M.travertine, noShadowDecor);
  // Dark-wood base cabinetry (X: 20.05..23.15, Z: 7.70..9.02, h=2.95)
  box(20.05, Y + 0.05, 7.7, 3.1, 2.95, 1.32, M.darkWood, { collide: true });
  // Slim brass cabinet door pull
  box(20.5, Y + 2.35, 9.04, 0.35, 0.06, 0.04, M.brass, noShadowDecor);
  // White quartz bar countertop + vertical backsplash (Z: 7.70..9.10)
  box(20.0, Y + 3.0, 7.7, 3.2, 0.15, 1.4, M.quartz, { collide: true });
  box(20.04, Y + 3.15, 7.7, 3.12, 0.95, 0.08, M.quartz, noShadowDecor);

  // Recessed Stainless Steel Bar Sink & Brass Gooseneck Faucet (X: 20.2..21.35)
  box(20.2, Y + 3.04, 7.98, 1.15, 0.12, 0.92, M.brushedSteel, noShadowDecor);
  box(20.3, Y + 3.08, 8.08, 0.95, 0.09, 0.72, M.darkMetal, noShadowDecor);
  cyl(20.78, Y + 3.6, 7.86, 0.045, 0.055, 0.92, M.brass, 10, { castShadow: false });
  cyl(20.78, Y + 4.02, 8.1, 0.04, 0.04, 0.5, M.brass, 10, { rx: Math.PI / 2, castShadow: false });
  cyl(20.78, Y + 3.9, 8.34, 0.04, 0.04, 0.24, M.brass, 10, { castShadow: false });

  // Under-counter Glass-Front Mini-Fridge (X: 21.55..23.05, Z: 7.78..9.04)
  box(21.55, Y + 0.15, 7.78, 1.5, 2.75, 1.24, M.darkMetal, noShadowDecor);
  box(21.63, Y + 0.28, 9.0, 1.34, 2.48, 0.06, M.tintedGlass, noShadowDecor);
  box(21.7, Y + 0.44, 8.9, 1.2, 2.1, 0.06, M.warmGlow, noShadowDecor);
  for (let fx = 21.86; fx <= 22.8; fx += 0.31) {
    cyl(fx, Y + 1.05, 8.96, 0.075, 0.085, 0.5, M.glass, 8, { castShadow: false });
    cyl(fx, Y + 1.92, 8.96, 0.075, 0.085, 0.48, M.terracotta, 8, { castShadow: false });
  }

  // Two Floating Dark-Wood Bar Shelves with Glassware & Decanters
  box(20.05, Y + 4.95, 7.7, 3.1, 0.13, 0.78, M.darkWood, noShadowDecor);
  box(20.05, Y + 6.45, 7.7, 3.1, 0.13, 0.78, M.darkWood, noShadowDecor);
  for (let gx = 20.32; gx <= 21.6; gx += 0.42) {
    cyl(gx, Y + 5.32, 8.08, 0.12, 0.1, 0.45, M.glass, 10, { castShadow: false });
  }
  cyl(22.15, Y + 5.45, 8.08, 0.12, 0.16, 0.68, M.brushedSteel, 12, { castShadow: false });
  cyl(22.72, Y + 5.3, 8.08, 0.3, 0.2, 0.36, M.terracotta, 12, { castShadow: false });
  cyl(20.75, Y + 6.92, 8.08, 0.19, 0.24, 0.66, M.ceramicWhite, 12, { castShadow: false });
  cyl(22.45, Y + 6.8, 8.08, 0.38, 0.26, 0.36, M.darkWood, 12, { castShadow: false });
  // Oak serving board leaning on counter
  box(21.58, Y + 3.18, 7.82, 0.72, 1.0, 0.09, M.oakWood, noShadowDecor);

  // =========================================================================
  // 9. LUSH GRASS TERRACE LAWN (X: 17.5..33.0, Z: 11.0..26.0)
  //    + EAST PERGOLA LAWN (X: 33.0..45.0, Z: 6.5..26.0) + STEPPING PAVERS
  // =========================================================================
  // Vibrant green textured turf carpet raised 0.12 ft above slab
  box(17.55, Y, 11.0, 26.95, 0.12, 14.55, M.grassTurf, floorOpts);
  box(33.0, Y, 6.6, 11.5, 0.12, 4.4, M.grassTurf, floorOpts);

  // Crisp concrete garden curbing along lawn edges
  box(17.46, Y, 11.0, 0.16, 0.15, 14.55, M.concrete, floorOpts);
  box(17.5, Y, 10.92, 15.5, 0.15, 0.16, M.concrete, floorOpts);

  // Travertine Stone Stepping Pavers across Grass Terrace (h=0.15, collide:false)
  const pavers = [
    // Stepping stones leading East from Penthouse Terrace Slider (X=17.5, Z=17.5) to Pergola!
    [18.6, 16.5, 2.0, 1.6], [21.3, 16.9, 2.1, 1.6], [24.0, 16.4, 2.1, 1.6],
    [26.7, 16.8, 2.1, 1.6], [29.4, 16.4, 2.1, 1.6], [32.1, 16.6, 2.0, 1.6],
    // Stepping stones leading South from Lift & Mumty Arrival Deck to central lawn path
    [29.1, 11.6, 1.9, 1.5], [29.3, 13.9, 1.9, 1.5],
    // Stepping stones leading East from Lift toward NE Open Zen Garden & Pergola North
    [33.6, 7.6, 1.8, 1.5], [36.0, 7.9, 1.8, 1.5],
  ];
  for (const [px, pz, pw, pd] of pavers) {
    box(px, Y + 0.01, pz, pw, 0.15, pd, M.travertine, floorOpts);
  }

  // =========================================================================
  // 10. HANDCRAFTED WOODEN SLATTED PERGOLA (X: 33.5..44.2, Z: 10.5..24.0, H: 9.0)
  //     + GLOWING EDISON STRING LIGHTS + 6-SEATER TEAK DINING + HANGING SWING
  // =========================================================================
  const PERG_X1 = 33.5;
  const PERG_X2 = 44.2;
  const PERG_Z1 = 10.5;
  const PERG_Z2 = 24.0;
  const PERG_H = 9.0;
  const BEAM_Y = Y + PERG_H - 0.7; // 40.3

  // Sturdy timber pergola columns with dark-metal base anchor shoes
  const pergCols = [
    [PERG_X1, PERG_Z1],
    [PERG_X2 - 0.6, PERG_Z1],
    [PERG_X1, PERG_Z2 - 0.6],
    [PERG_X2 - 0.6, PERG_Z2 - 0.6],
    [PERG_X2 - 0.6, 17.0], // East mid-support (keeps West lawn side wide open!)
  ];
  for (const [cx, cz] of pergCols) {
    box(cx - 0.06, Y + 0.05, cz - 0.06, 0.72, 0.45, 0.72, M.darkMetal, { collide: true });
    box(cx, Y + 0.5, cz, 0.6, PERG_H - 0.5, 0.6, M.darkWood, { collide: true });
  }

  // Primary Perimeter Timber Beams with cantilevered overhang tails
  box(PERG_X1 - 0.6, BEAM_Y, PERG_Z1, (PERG_X2 - PERG_X1) + 1.0, 0.72, 0.58, M.darkWood, decorOpts);
  box(PERG_X1 - 0.6, BEAM_Y, PERG_Z2 - 0.58, (PERG_X2 - PERG_X1) + 1.0, 0.72, 0.58, M.darkWood, decorOpts);
  // Heavy intermediate swing-support beam at Z=21.85 (suspends SE Jhoola swing!)
  box(PERG_X1 - 0.2, BEAM_Y, 21.85, (PERG_X2 - PERG_X1) + 0.4, 0.72, 0.55, M.darkWood, decorOpts);
  // West & East longitudinal headers
  box(PERG_X1, BEAM_Y, PERG_Z1 - 0.5, 0.58, 0.68, (PERG_Z2 - PERG_Z1) + 1.0, M.darkWood, decorOpts);
  box(PERG_X2 - 0.58, BEAM_Y, PERG_Z1 - 0.5, 0.58, 0.68, (PERG_Z2 - PERG_Z1) + 1.0, M.darkWood, decorOpts);

  // Overhead Timber Louver Slats casting dappled shade across outdoor dining & swing
  for (let sz = PERG_Z1 - 0.1; sz <= PERG_Z2 + 0.1; sz += 0.58) {
    box(PERG_X1 - 0.5, BEAM_Y + 0.62, sz, (PERG_X2 - PERG_X1) + 0.85, 0.42, 0.18, M.oakWood, decorOpts);
  }

  // GLOWING WARM EDISON STRING LIGHTS draped in gentle catenary arcs across Pergola
  const festoonRows = [
    { x1: PERG_X1 + 0.3, z1: 11.4, x2: PERG_X2 - 0.5, z2: 12.6, sag: 0.85, bulbs: 7 },
    { x1: PERG_X1 + 0.3, z1: 15.6, x2: PERG_X2 - 0.5, z2: 14.8, sag: 0.95, bulbs: 7 },
    { x1: PERG_X1 + 0.3, z1: 18.8, x2: PERG_X2 - 0.5, z2: 19.6, sag: 0.85, bulbs: 7 },
    { x1: PERG_X1 + 0.3, z1: 23.1, x2: PERG_X2 - 0.5, z2: 22.4, sag: 0.78, bulbs: 7 },
  ];
  for (const row of festoonRows) {
    const pts = [];
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = row.x1 + (row.x2 - row.x1) * t;
      const z = row.z1 + (row.z2 - row.z1) * t;
      const y = BEAM_Y - 0.05 - Math.sin(Math.PI * t) * row.sag;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const cableMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.025, 5, false),
      M.darkMetal
    );
    group.add(cableMesh);

    for (let b = 1; b <= row.bulbs; b++) {
      const t = b / (row.bulbs + 1);
      const p = curve.getPoint(t);
      cyl(p.x, p.y - 0.1, p.z, 0.045, 0.045, 0.18, M.darkMetal, 6, { castShadow: false });
      sphere(p.x, p.y - 0.25, p.z, 0.13, M.goldGlow, 10, { sy: 1.25 });
    }
  }

  // --- 6-SEATER TEAK OUTDOOR DINING TABLE & CHAIRS ---
  const DT_CX = 38.2;
  const DT_CZ = 15.2;
  const DT_W = 3.6;
  const DT_D = 6.2;
  box(DT_CX - DT_W / 2, Y + 2.42, DT_CZ - DT_D / 2, DT_W, 0.18, DT_D, M.oakWood, { collide: true });
  box(DT_CX - DT_W / 2 + 0.18, Y + 2.15, DT_CZ - DT_D / 2 + 0.18, DT_W - 0.36, 0.28, DT_D - 0.36, M.darkWood, decorOpts);
  for (const [lx, lz] of [
    [DT_CX - DT_W / 2 + 0.16, DT_CZ - DT_D / 2 + 0.16],
    [DT_CX + DT_W / 2 - 0.42, DT_CZ - DT_D / 2 + 0.16],
    [DT_CX - DT_W / 2 + 0.16, DT_CZ + DT_D / 2 - 0.42],
    [DT_CX + DT_W / 2 - 0.42, DT_CZ + DT_D / 2 - 0.42],
  ]) {
    box(lx, Y + 0.12, lz, 0.26, 2.32, 0.26, M.oakWood, { collide: true });
  }
  // Centerpiece vase + greenery + terracotta fruit bowl
  cyl(DT_CX, Y + 2.9, DT_CZ - 0.2, 0.24, 0.32, 0.62, M.ceramicWhite, 12, { castShadow: false });
  sphere(DT_CX, Y + 3.45, DT_CZ - 0.2, 0.45, M.foliage, 10, { sy: 0.85 });
  cyl(DT_CX + 0.15, Y + 2.74, DT_CZ + 0.9, 0.44, 0.26, 0.28, M.terracotta, 12, { castShadow: false });

  const addDiningChair = (cx, cz, facing) => {
    const cg = new THREE.Group();
    cg.position.set(cx, Y + 0.12, cz);
    const rotMap = { E: Math.PI / 2, W: -Math.PI / 2, S: 0, N: Math.PI };
    cg.rotation.y = rotMap[facing] ?? 0;

    const addPart = (x, y, z, w, h, d, mat, cast = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      cg.add(m);
    };
    addPart(-0.72, 0.72, -0.68, 0.13, 1.44, 0.13, M.oakWood);
    addPart(0.72, 0.72, -0.68, 0.13, 1.44, 0.13, M.oakWood);
    addPart(-0.72, 0.72, 0.68, 0.13, 1.44, 0.13, M.oakWood);
    addPart(0.72, 0.72, 0.68, 0.13, 1.44, 0.13, M.oakWood);
    addPart(0, 1.42, 0, 1.56, 0.14, 1.48, M.oakWood);
    addPart(0, 1.62, 0.04, 1.44, 0.26, 1.36, M.fabricCream, false);
    addPart(-0.72, 2.15, -0.68, 0.13, 1.45, 0.13, M.oakWood);
    addPart(0.72, 2.15, -0.68, 0.13, 1.45, 0.13, M.oakWood);
    addPart(0, 2.75, -0.68, 1.56, 0.24, 0.12, M.oakWood);
    addPart(0, 2.22, -0.68, 1.48, 0.22, 0.1, M.oakWood);
    addPart(-0.72, 2.05, 0, 0.14, 0.1, 1.48, M.oakWood);
    addPart(0.72, 2.05, 0, 0.14, 0.1, 1.48, M.oakWood);
    addPart(-0.72, 1.75, 0.68, 0.12, 0.58, 0.12, M.oakWood);
    addPart(0.72, 1.75, 0.68, 0.12, 0.58, 0.12, M.oakWood);

    group.add(cg);
  };

  addDiningChair(35.65, 13.7, 'E');
  addDiningChair(35.65, 16.7, 'E');
  addDiningChair(40.75, 13.7, 'W');
  addDiningChair(40.75, 16.7, 'W');
  addDiningChair(38.2, 11.4, 'S');
  addDiningChair(38.2, 19.0, 'N');

  // --- CUSHIONED HANGING WOODEN SWING (JHOOLA) ---
  const SW_X1 = 35.8;
  const SW_W = 5.4;
  const SW_Z1 = 21.0;
  const SW_D = 2.2;
  const SW_SEAT_Y = Y + 1.85;

  box(SW_X1, SW_SEAT_Y, SW_Z1, SW_W, 0.24, SW_D, M.oakWood, { collide: true });
  box(SW_X1, SW_SEAT_Y + 0.24, SW_Z1 + SW_D - 0.24, SW_W, 1.65, 0.22, M.flutedWood, decorOpts);
  box(SW_X1, SW_SEAT_Y + 0.24, SW_Z1, 0.22, 1.15, SW_D, M.oakWood, decorOpts);
  box(SW_X1 + SW_W - 0.22, SW_SEAT_Y + 0.24, SW_Z1, 0.22, 1.15, SW_D, M.oakWood, decorOpts);
  box(SW_X1 + 0.26, SW_SEAT_Y + 0.24, SW_Z1 + 0.12, SW_W - 0.52, 0.44, SW_D - 0.36, M.fabricCream, noShadowDecor);
  box(SW_X1 + 0.55, SW_SEAT_Y + 0.68, SW_Z1 + 1.4, 1.15, 1.0, 0.45, M.fabricCream, noShadowDecor);
  box(SW_X1 + 2.1, SW_SEAT_Y + 0.68, SW_Z1 + 1.4, 1.15, 1.0, 0.45, M.fabricTaupe, noShadowDecor);
  box(SW_X1 + 3.65, SW_SEAT_Y + 0.68, SW_Z1 + 1.4, 1.15, 1.0, 0.45, M.fabricCream, noShadowDecor);

  // 4 Suspension chains rising to heavy pergola beam at Z=22.12, Y=40.3
  const ropeTopY = BEAM_Y + 0.05;
  const ropeBotY = SW_SEAT_Y + 0.85;
  const ropeAnchors = [
    [SW_X1 + 0.12, SW_Z1 + 0.22, SW_X1 + 0.28, 22.12],
    [SW_X1 + 0.12, SW_Z1 + SW_D - 0.22, SW_X1 + 0.28, 22.12],
    [SW_X1 + SW_W - 0.12, SW_Z1 + 0.22, SW_X1 + SW_W - 0.28, 22.12],
    [SW_X1 + SW_W - 0.12, SW_Z1 + SW_D - 0.22, SW_X1 + SW_W - 0.28, 22.12],
  ];
  for (const [bx, bz, tx, tz] of ropeAnchors) {
    const start = new THREE.Vector3(bx, ropeBotY, bz);
    const end = new THREE.Vector3(tx, ropeTopY, tz);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, len, 6),
      M.darkMetal
    );
    rope.position.copy(mid);
    rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    group.add(rope);
  }
  cyl(SW_X1 + 0.28, ropeTopY - 0.08, 22.12, 0.09, 0.09, 0.22, M.brass, 8, { castShadow: false });
  cyl(SW_X1 + SW_W - 0.28, ropeTopY - 0.08, 22.12, 0.09, 0.09, 0.22, M.brass, 8, { castShadow: false });

  // =========================================================================
  // 11. NE OPEN ZEN GARDEN DECK (X: 33.0..39.5, Z: 0..6.5) — 100% OPEN SKY!
  //     Vastu Ishanya: Lowest, Lightest, Most Serene Corner
  // =========================================================================
  box(33.05, Y, 0.45, 6.4, 0.08, 6.1, M.travertine, floorOpts);
  box(33.15, Y + 0.06, 0.55, 6.2, 0.04, 1.55, M.graniteFloor, floorOpts);
  box(38.15, Y + 0.06, 2.1, 1.2, 0.04, 4.3, M.graniteFloor, floorOpts);
  // Decorative river pebbles scattered along border channel
  for (let i = 0; i < 16; i++) {
    const px = 33.4 + ((i * 0.36) % 5.4);
    const pz = 0.8 + ((i * 1.17) % 0.9);
    sphere(px, Y + 0.14, pz, 0.14, i % 2 === 0 ? M.concrete : M.wallWhite, 7, { sy: 0.55 });
  }

  // Low Wooden Zen Planter Bench along North Wall (X: 33.6..38.2, Z: 0.65..2.05)
  box(33.6, Y + 0.08, 0.65, 4.6, 1.35, 1.4, M.concrete, { collide: true });
  box(33.5, Y + 1.42, 0.6, 4.8, 0.18, 1.5, M.oakWood, decorOpts);
  box(34.15, Y + 1.6, 0.72, 3.5, 0.25, 1.25, M.fabricCream, noShadowDecor);

  // Serene Tall Bamboo Stalks in slim stone trough planter bordering NE OTS
  box(38.3, Y + 0.08, 2.3, 1.0, 1.1, 3.8, M.concrete, { collide: true });
  for (let bz = 2.65; bz <= 5.75; bz += 0.52) {
    const h = 5.4 + ((bz * 1.7) % 1.8);
    cyl(38.8 + ((bz * 0.3) % 0.22 - 0.11), Y + 1.15 + h / 2, bz, 0.075, 0.095, h, M.foliage, 8);
    sphere(38.8, Y + 1.15 + h, bz, 0.42, M.foliage, 8, { sy: 0.65 });
  }

  // Calm Zen Basalt Water Bowl / Garden Lantern Feature (X: 36.4, Z: 4.5)
  cyl(36.4, Y + 0.55, 4.5, 0.78, 0.52, 0.95, M.concrete, 16);
  cyl(36.4, Y + 0.98, 4.5, 0.68, 0.68, 0.1, M.tintedGlass, 14, { castShadow: false });
  sphere(36.4, Y + 1.12, 4.5, 0.18, M.warmGlow, 10);

  // =========================================================================
  // 12. SW FRONT WPC DECK LOUNGE SEATING (X: 0.4..17.5, Z: 22.5..25.6)
  //     Placed neatly on West side (X: 1.5..5.6) so South Front Deck Slider
  //     (X: 6.2..12.2) & walk to Grass Lawn (X=17.5) are 100% open!
  // =========================================================================
  for (const cx of [1.55, 4.15]) {
    box(cx, Y + 0.06, 23.3, 1.85, 1.05, 1.75, M.oakWood, { collide: true });
    box(cx + 0.12, Y + 1.11, 23.4, 1.61, 0.3, 1.55, M.fabricCream, noShadowDecor);
    box(cx + 0.12, Y + 1.4, 24.58, 1.61, 0.95, 0.35, M.fabricCream, noShadowDecor);
  }
  cyl(3.78, Y + 0.72, 24.15, 0.44, 0.44, 0.1, M.brass, 14, { castShadow: false });
  cyl(3.78, Y + 0.38, 24.15, 0.08, 0.14, 0.64, M.darkMetal, 8, { castShadow: false });

  // =========================================================================
  // 13. PERIMETER TERRACE SAFETY PARAPETS (3.5 ft tall — Toughened Glass & Masonry)
  // =========================================================================
  const PARA_H = 3.5;

  // SOUTH ROAD EDGE (Z=25.55..26.0, X:0..45.0): Low concrete curb + 3.5 ft toughened glass parapet!
  box(0, Y, 25.55, 45.0, 0.55, 0.45, M.concrete, { collide: true });
  box(0.4, Y + 0.55, 25.72, 44.2, 2.95, 0.14, M.glass, { collide: true, castShadow: false });
  box(0.3, Y + 3.46, 25.66, 44.4, 0.12, 0.26, M.darkMetal, decorOpts);
  for (let px = 0.5; px <= 44.6; px += 4.4) {
    box(px, Y + 0.52, 25.68, 0.14, 2.98, 0.2, M.darkMetal, noShadowDecor);
  }

  // EAST PERIMETER MASONRY PARAPET WALL (X=44.55, Z:0..25.95) + coping cap
  box(44.55, Y, 0, 0.45, PARA_H, 25.95, M.wallWarm, { collide: true });
  box(44.48, Y + PARA_H, 0, 0.56, 0.16, 26.0, M.concrete, decorOpts);

  // NORTH PERIMETER MASONRY PARAPET WALL (Z=0, X:33.0..45.0 — NE Zen Garden & NE OTS)
  box(33.0, Y, 0, 12.0, PARA_H, 0.45, M.wallWarm, { collide: true });
  box(33.0, Y + PARA_H, 0, 12.0, 0.16, 0.55, M.concrete, decorOpts);

  // WEST PERIMETER PARAPET ALONG SW FRONT DECK (X=0, Z:22.5..25.95)
  box(0, Y, 22.5, 0.45, PARA_H, 3.45, M.wallWarm, { collide: true });
  box(0, Y + PARA_H, 22.5, 0.55, 0.16, 3.5, M.concrete, decorOpts);

  // Built-in architectural planter ledges along East Terrace Wall (X: 43.35..44.55)
  box(43.35, Y + 0.12, 7.2, 1.2, 1.35, 3.1, M.concrete, { collide: true });
  box(43.35, Y + 0.12, 12.0, 1.2, 1.35, 4.4, M.concrete, { collide: true });
  box(43.35, Y + 0.12, 18.2, 1.2, 1.35, 4.6, M.concrete, { collide: true });
  const addPlanterShrubs = (x, zStart, zEnd) => {
    for (let z = zStart + 0.5; z < zEnd - 0.3; z += 0.95) {
      sphere(x, Y + 1.85, z, 0.62, M.foliage, 9, { sy: 0.8 });
      sphere(x - 0.22, Y + 2.22, z + 0.15, 0.18, M.terracotta, 7);
      sphere(x + 0.14, Y + 2.15, z - 0.2, 0.15, M.ceramicWhite, 7);
    }
  };
  addPlanterShrubs(43.95, 7.2, 10.3);
  addPlanterShrubs(43.95, 12.0, 16.4);
  addPlanterShrubs(43.95, 18.2, 22.8);

  // =========================================================================
  // 14. RAISED 18" (1.5 ft) OTS CURBS + ANGLED LOUVERED GLASS RAIN-HOODS
  //     NW OTS: X:  7.5..11.0, Z: 0..6.0 (at Penthouse Roof Y = 42.5)
  //     NE OTS: X: 39.5..45.0, Z: 0..6.5 (at Terrace Level Y = 32.0)
  // =========================================================================
  const buildOtsRainHood = (x1, z1, w, d, baseY, addWalkableCurb) => {
    const curbH = 1.5; // 18" waterproof curb
    const t = 0.35;
    const curbOpts = { collide: addWalkableCurb };
    box(x1, baseY, z1, w, curbH, t, M.concrete, curbOpts);
    box(x1, baseY, z1 + d - t, w, curbH, t, M.concrete, curbOpts);
    box(x1, baseY, z1 + t, t, curbH, d - 2 * t, M.concrete, curbOpts);
    box(x1 + w - t, baseY, z1 + t, t, curbH, d - 2 * t, M.concrete, curbOpts);
    box(x1 - 0.05, baseY + curbH, z1 - 0.05, w + 0.1, 0.12, t + 0.1, M.travertine, noShadowDecor);
    box(x1 - 0.05, baseY + curbH, z1 + d - t - 0.05, w + 0.1, 0.12, t + 0.1, M.travertine, noShadowDecor);

    const postLow = 1.25;
    const postHigh = 2.05;
    const postY = baseY + curbH + 0.1;
    box(x1 + 0.12, postY, z1 + 0.12, 0.16, postLow, 0.16, M.darkMetal, noShadowDecor);
    box(x1 + w - 0.28, postY, z1 + 0.12, 0.16, postLow, 0.16, M.darkMetal, noShadowDecor);
    box(x1 + 0.12, postY, z1 + d - 0.28, 0.16, postHigh, 0.16, M.darkMetal, noShadowDecor);
    box(x1 + w - 0.28, postY, z1 + d - 0.28, 0.16, postHigh, 0.16, M.darkMetal, noShadowDecor);

    const slopeAngle = Math.atan2(postHigh - postLow, d);
    const roofLen = Math.hypot(d + 0.7, postHigh - postLow);
    const hoodGroup = new THREE.Group();
    hoodGroup.position.set(x1 + w / 2, postY + (postLow + postHigh) / 2, z1 + d / 2);
    hoodGroup.rotation.x = slopeAngle;

    const frameW = w + 0.6;
    const addHoodBar = (x, y, z, bw, bh, bd, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(x, y, z);
      hoodGroup.add(m);
    };
    addHoodBar(-frameW / 2 + 0.08, 0, 0, 0.16, 0.16, roofLen, M.darkMetal);
    addHoodBar(frameW / 2 - 0.08, 0, 0, 0.16, 0.16, roofLen, M.darkMetal);
    addHoodBar(0, 0, -roofLen / 2 + 0.08, frameW, 0.16, 0.16, M.darkMetal);
    addHoodBar(0, 0, roofLen / 2 - 0.08, frameW, 0.16, 0.16, M.darkMetal);

    const louverCount = 5;
    const bladeD = (roofLen - 0.3) / louverCount;
    for (let i = 0; i < louverCount; i++) {
      const lz = -roofLen / 2 + 0.18 + (i + 0.5) * bladeD;
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(frameW - 0.24, 0.06, bladeD * 1.08),
        M.glass
      );
      pane.position.set(0, 0.05, lz);
      pane.rotation.x = 0.14;
      hoodGroup.add(pane);
    }
    group.add(hoodGroup);
  };

  // NW OTS Skylight Curb & Rain-Hood (X: 7.5..11.0, Z: 0.25..6.0 on Penthouse Roof at Y=42.5)
  buildOtsRainHood(7.5, 0.25, 3.5, 5.75, ROOF_TOP, false);

  // NE OTS Glass Skylight Curb & Rain-Hood (X: 39.5..44.55, Z: 0.45..6.5 at Terrace Y=32.0)
  buildOtsRainHood(39.5, 0.45, 5.05, 6.05, Y, true);

  // =========================================================================
  // 15. TROPICAL POTTED PALMS & TERRACOTTA FLOWERING PLANTERS
  // =========================================================================
  const plantPlacements = [
    // Statement Areca palm framing Penthouse East pier & terrace slider
    [18.4, 12.6, 1.35],
    // Lush potted palms lining the South toughened-glass parapet
    [18.5, 24.4, 1.1],
    [24.0, 24.5, 0.95],
    [30.2, 24.5, 1.15],
    [34.2, 24.5, 1.05],
    [43.1, 24.3, 1.3],
    // Framing the Pergola columns
    [33.8, 9.5, 1.2],
    [43.1, 10.9, 1.05],
    // Serene palms in NE Open Zen Garden
    [33.6, 1.4, 1.0],
    [38.6, 1.2, 0.92],
    // SW WPC Front Deck corner planters (well clear of sliding door!)
    [0.95, 24.75, 0.95],
    [16.2, 24.75, 1.05],
  ];
  for (const [px, pz, scale] of plantPlacements) {
    helpers.addPlant(group, px, Y + 0.12, pz, scale);
  }

  // Sculpted terracotta flowering planters near Pergola Swing & Lawn edge
  const flowerPots = [
    [34.6, 23.6],
    [42.4, 23.6],
    [21.2, 24.6],
  ];
  for (const [fx, fz] of flowerPots) {
    cyl(fx, Y + 0.65, fz, 0.58, 0.42, 1.05, M.terracotta, 12);
    sphere(fx, Y + 1.45, fz, 0.65, M.foliage, 9, { sy: 0.85 });
    sphere(fx - 0.25, Y + 1.85, fz + 0.12, 0.2, M.terracotta, 7);
    sphere(fx + 0.2, Y + 1.9, fz - 0.15, 0.18, M.ceramicWhite, 7);
  }

  // =========================================================================
  // 16. WARM ARCHITECTURAL & EDISON LIGHTING (Lean Pooled Rig for WebGL)
  // =========================================================================
  // SW Master Penthouse Bedroom warm recessed ceiling lights
  helpers.addCeilingLight(group, lights, 5.2, Y + 9.4, 15.5, 0.95, 0xffe8c6, 22);
  helpers.addCeilingLight(group, lights, 12.8, Y + 9.4, 15.0, 0.88, 0xffe8c6, 20);
  // NW Penthouse Attached Bath ceiling light
  helpers.addCeilingLight(group, lights, 3.75, Y + 9.4, 3.6, 0.7, 0xfff4e4, 13);
  // Covered Arrival Deck & Terrace Bar warm under-canopy accent light
  helpers.addCeilingLight(group, lights, 24.5, Y + 8.02, 9.5, 0.85, 0xffdfb0, 18);
  // Pergola glowing Edison festoon dining & Jhoola swing lights
  helpers.addCeilingLight(group, lights, 38.2, Y + 8.2, 15.2, 1.1, 0xffd28a, 22);
  helpers.addCeilingLight(group, lights, 38.5, Y + 8.0, 21.8, 0.9, 0xffd28a, 20);

  // =========================================================================
  // 17. ACCURATE V2 ROOM ZONES & VASTU METADATA (45' x 26' 3rd Floor)
  // =========================================================================
  roomZones.push(
    {
      name: 'Proper SW Penthouse Bedroom (+ 2,500L Tank Above)',
      floor: 'third',
      x: 0, z: 7.5, w: 17.5, d: 15.0,
      vastu: 'SW (Nairutya — Tallest & Heaviest Corner!) ★ V2 FIX',
    },
    {
      name: 'Penthouse Attached Bath',
      floor: 'third',
      x: 0, z: 0, w: 7.5, d: 7.5,
      vastu: 'NW (Vayavya) ★ BEST',
    },
    {
      name: 'NW OTS Skylight Curb',
      floor: 'third',
      x: 7.5, z: 0, w: 3.5, d: 6.0,
      vastu: 'NW ✓',
    },
    {
      name: 'Penthouse Walk-in Closet',
      floor: 'third',
      x: 11.0, z: 0, w: 3.0, d: 7.5,
      vastu: 'NNW ✓',
    },
    {
      name: 'SW Penthouse Front Deck',
      floor: 'third',
      x: 0, z: 22.5, w: 17.5, d: 3.5,
      vastu: 'SW Front',
    },
    {
      name: 'Staircase Mumty',
      floor: 'third',
      x: 14.0, z: 0, w: 12.5, d: 7.5,
      vastu: 'N-NW (Clockwise) ✓',
    },
    {
      name: 'MRL Lift Arrival',
      floor: 'third',
      x: 27.5, z: 0, w: 5.5, d: 6.5,
      vastu: 'North-Center ✓',
    },
    {
      name: 'Terrace Bar & Covered Arrival Deck',
      floor: 'third',
      x: 17.5, z: 7.5, w: 15.5, d: 3.5,
      vastu: 'Center-North ★ UPGRADED',
    },
    {
      name: 'Lush Grass Terrace Lawn',
      floor: 'third',
      x: 17.5, z: 11.0, w: 15.5, d: 15.0,
      vastu: 'South / Center Open ★ BEST',
    },
    {
      name: 'East / SE Wooden Pergola & Lawn',
      floor: 'third',
      x: 33.0, z: 6.5, w: 12.0, d: 19.5,
      vastu: 'East / SE Open ★ BEST',
    },
    {
      name: 'NE Open Zen Garden Deck',
      floor: 'third',
      x: 33.0, z: 0, w: 6.5, d: 6.5,
      vastu: 'NE (Ishanya — Lowest & Lightest!) ★ BEST',
    },
    {
      name: 'NE OTS Glass Skylight Curb',
      floor: 'third',
      x: 39.5, z: 0, w: 5.5, d: 6.5,
      vastu: 'NE (Ishanya) ✓',
    }
  );

  return { group, colliders, interactables, lights, roomZones };
}
