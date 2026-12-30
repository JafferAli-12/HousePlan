/**
 * 3rd Floor — SW Glass Penthouse, Elevated 2,500L SW Overhead Water Tank,
 * Terrace Bar/Pantry, Lush Grass Terrace Lawn, Handcrafted Wooden Pergola
 * with Edison String Lights + 6-Seater Dining + Hanging Jhoola Swing,
 * and NE Open Zen Garden Deck (Vastu-Compliant 45' x 26' Residence).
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
  const ROOF_TOP = Y + PENT_H + 0.5; // 42.5

  // Local convenience wrapper around helpers.addBox (min-corner x, y, z)
  const box = (x, y, z, w, h, d, mat, opts = {}) =>
    helpers.addBox(group, colliders, x, y, z, w, h, d, mat, opts);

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
  // 1. STRUCTURAL TERRACE SLAB (0.5 ft thick: Y - 0.5 .. Y)
  //    Leaves Staircase (X:14.5..27, Z:0..7), Lift (X:27..32.5, Z:0..6.5),
  //    NW OTS (X:7..10, Z:0..6), and NE OTS (X:39.5..45, Z:0..6.5) CLEAR!
  // =========================================================================
  const SLAB_Y = Y - 0.5;
  const SLAB_H = 0.5;

  // Piece 1: NW Bath slab (X: 0..7.0, Z: 0..6.5)
  box(0, SLAB_Y, 0, 7.0, SLAB_H, 6.5, M.concrete, floorOpts);
  // Piece 2: Bridge strip south of NW OTS (X: 7.0..10.0, Z: 6.0..6.5)
  box(7.0, SLAB_Y, 6.0, 3.0, SLAB_H, 0.5, M.concrete, floorOpts);
  // Piece 3: NW Closet slab (X: 10.0..14.5, Z: 0..6.5)
  box(10.0, SLAB_Y, 0, 4.5, SLAB_H, 6.5, M.concrete, floorOpts);
  // Piece 4: SW Penthouse + SW Deck west slab (X: 0..14.5, Z: 6.5..26.0)
  box(0, SLAB_Y, 6.5, 14.5, SLAB_H, 19.5, M.concrete, floorOpts);
  // Piece 5: Main South/Center/East Terrace slab (X: 14.5..45.0, Z: 7.0..26.0)
  box(14.5, SLAB_Y, 7.0, 30.5, SLAB_H, 19.0, M.concrete, floorOpts);
  // Piece 6: Lift threshold & East North strip (X: 27.0..45.0, Z: 6.5..7.0)
  box(27.0, SLAB_Y, 6.5, 18.0, SLAB_H, 0.5, M.concrete, floorOpts);
  // Piece 7: NE Open Zen Garden Deck slab (X: 32.5..39.5, Z: 0..6.5)
  box(32.5, SLAB_Y, 0, 7.0, SLAB_H, 6.5, M.concrete, floorOpts);

  // =========================================================================
  // 2. FLOOR FINISHES (Penthouse, Bath, Closet, SW WPC Deck, Arrival Foyer)
  // =========================================================================
  // Penthouse Studio warm travertine stone floor
  box(0.35, Y, 6.5, 14.15, 0.04, 16.0, M.travertine, floorOpts);
  box(14.5, Y, 7.0, 0.55, 0.04, 15.5, M.travertine, floorOpts);

  // NW Penthouse Bath marble tile floor
  box(0.35, Y, 0.35, 6.65, 0.04, 6.15, M.bathroomTile, floorOpts);

  // NW Closet warm oak wood floor
  box(10.0, Y, 0.35, 4.4, 0.04, 6.15, M.oakWood, floorOpts);

  // Terrace Arrival Foyer & Bar stone paving (X: 15.0..33.0, Z: 6.5..10.0, avoiding stairs)
  box(15.0, Y, 7.0, 18.0, 0.05, 3.0, M.travertine, floorOpts);
  box(27.0, Y, 6.5, 6.0, 0.05, 0.5, M.travertine, floorOpts);

  // SW Penthouse WPC Outdoor Deck (X: 0.4..15.0, Z: 22.5..25.6) with plank grooves
  box(0.4, Y, 22.5, 14.6, 0.05, 3.1, M.darkWood, floorOpts);
  for (let pz = 22.58; pz < 25.5; pz += 0.48) {
    box(0.45, Y + 0.045, pz, 14.5, 0.025, 0.4, M.oakWood, floorOpts);
  }

  // =========================================================================
  // 3. SW GLASS PENTHOUSE ARCHITECTURE, NW BATH, CLOSET & SLATTED SOFFIT
  // =========================================================================
  // Solid perimeter exterior walls on West (adjoining neighbor) & North of Bath/Closet
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.25, z1: 0.25, x2: 0.25, z2: 22.5,
    yBase: Y, height: PENT_H, thickness: 0.45, material: M.wallWarm, openings: [],
  });
  // North wall of NW Bath
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.25, z1: 0.25, x2: 7.0, z2: 0.25,
    yBase: Y, height: PENT_H, thickness: 0.45, material: M.wallWarm, openings: [],
  });
  // North wall of Closet
  helpers.addWallWithOpening(group, colliders, {
    x1: 10.0, z1: 0.25, x2: 14.5, z2: 0.25,
    yBase: Y, height: PENT_H, thickness: 0.45, material: M.wallWarm, openings: [],
  });
  // East wall of Closet (bordering Staircase shaft at X=14.5)
  helpers.addWallWithOpening(group, colliders, {
    x1: 14.4, z1: 0.25, x2: 14.4, z2: 7.0,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm, openings: [],
  });

  // NW OTS enclosing walls inside Penthouse
  // Bath -> NW OTS wall (with high exhaust window)
  helpers.addWallWithOpening(group, colliders, {
    x1: 7.0, z1: 0.25, x2: 7.0, z2: 6.3,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [{ offset: 1.8, width: 2.2, bottom: 5.8, height: 2.2, kind: 'window' }],
  });
  // Closet -> NW OTS wall
  helpers.addWallWithOpening(group, colliders, {
    x1: 10.0, z1: 0.25, x2: 10.0, z2: 6.3,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm, openings: [],
  });
  // South wall of NW OTS facing Penthouse studio (with high frosted daylight vent)
  helpers.addWallWithOpening(group, colliders, {
    x1: 7.0, z1: 6.2, x2: 10.0, z2: 6.2,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [{ offset: 0.5, width: 2.0, bottom: 6.8, height: 1.8, kind: 'window' }],
  });

  // Partition: NW Bath <-> SW Penthouse Studio (Z=6.5, walkable door at X=3.8..6.6)
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 6.5, x2: 7.0, z2: 6.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [{ offset: 3.4, width: 2.8, bottom: 0, height: 7.4, kind: 'door' }],
  });
  // Sleek wood door frame trim for Bath door
  box(3.72, Y, 6.3, 0.12, 7.45, 0.42, M.darkWood, noShadowDecor);
  box(6.58, Y, 6.3, 0.12, 7.45, 0.42, M.darkWood, noShadowDecor);
  box(3.72, Y + 7.4, 6.3, 2.98, 0.12, 0.42, M.darkWood, noShadowDecor);

  // Partition: Closet <-> SW Penthouse Studio (Z=6.5, walkable door at X=11.0..13.8)
  helpers.addWallWithOpening(group, colliders, {
    x1: 10.0, z1: 6.5, x2: 14.5, z2: 6.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [{ offset: 1.0, width: 2.8, bottom: 0, height: 7.4, kind: 'door' }],
  });
  box(10.92, Y, 6.3, 0.12, 7.45, 0.42, M.darkWood, noShadowDecor);
  box(13.78, Y, 6.3, 0.12, 7.45, 0.42, M.darkWood, noShadowDecor);
  box(10.92, Y + 7.4, 6.3, 2.98, 0.12, 0.42, M.darkWood, noShadowDecor);

  // SW PENTHOUSE EAST GLASS WALL (X=15.0, Z=7.0..22.5)
  // Wide 11 ft OPEN walkable sliding glass transition (Z=10.5..21.5) straight onto Grass Terrace!
  helpers.addWallWithOpening(group, colliders, {
    x1: 15.0, z1: 7.0, x2: 15.0, z2: 22.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [
      { offset: 0.4, width: 2.7, bottom: 0.1, height: 9.2, kind: 'glass' },
      { offset: 3.5, width: 11.0, bottom: 0, height: 9.2, kind: 'door' },
    ],
  });
  // Dark metal sliding door floor track, top track, mullions & retracted stacked glass leaf
  box(14.78, Y + 0.01, 7.3, 0.44, 0.04, 14.6, M.darkMetal, floorOpts);
  box(14.78, Y + 9.15, 7.3, 0.44, 0.16, 14.6, M.darkMetal, decorOpts);
  // Retracted glass sliding panel tucked neatly on North end (Z=7.4..10.6, non-blocking)
  box(14.88, Y + 0.08, 7.45, 0.08, 9.05, 3.05, M.tintedGlass, noShadowDecor);
  box(14.84, Y + 0.05, 7.4, 0.16, 9.1, 0.12, M.darkMetal, noShadowDecor);
  box(14.84, Y + 0.05, 10.45, 0.16, 9.1, 0.12, M.darkMetal, noShadowDecor);
  // Soft sheer cream drape gathered beside sliding glass jamb (like 04_third_floor_terrace.jpg)
  box(14.42, Y + 0.1, 10.35, 0.35, 9.0, 0.55, M.fabricCream, noShadowDecor);

  // SW PENTHOUSE SOUTH GLASS WALL (Z=22.5, X=0.4..15.0)
  // Wide 7.5 ft OPEN walkable sliding glass transition (X=6.4..13.9) onto SW WPC Front Deck!
  helpers.addWallWithOpening(group, colliders, {
    x1: 0.4, z1: 22.5, x2: 15.0, z2: 22.5,
    yBase: Y, height: PENT_H, thickness: 0.35, material: M.wallWarm,
    openings: [
      { offset: 0.9, width: 4.5, bottom: 0.1, height: 9.0, kind: 'glass' },
      { offset: 6.0, width: 7.5, bottom: 0, height: 9.0, kind: 'door' },
    ],
  });
  // Dark metal sliding tracks & retracted panel along South glazing
  box(1.2, Y + 0.01, 22.28, 13.0, 0.04, 0.44, M.darkMetal, floorOpts);
  box(1.2, Y + 8.95, 22.28, 13.0, 0.16, 0.44, M.darkMetal, decorOpts);
  box(1.4, Y + 0.08, 22.38, 4.3, 8.85, 0.08, M.tintedGlass, noShadowDecor);
  box(1.3, Y + 0.05, 22.34, 0.12, 8.9, 0.16, M.darkMetal, noShadowDecor);
  box(5.75, Y + 0.05, 22.34, 0.12, 8.9, 0.16, M.darkMetal, noShadowDecor);

  // PENTHOUSE FLAT RCC ROOF SLAB (Y=42.0..42.5) with sleek overhanging concrete eave
  // Leaves NW OTS (X:7..10, Z:0..6) and Staircase Mumty (X:14.5..27, Z:0..7) completely CLEAR!
  const ROOF_Y = Y + PENT_H; // 42.0
  // Over NW Bath
  box(0, ROOF_Y, 0, 7.0, 0.5, 6.5, M.concrete, decorOpts);
  // South strip of NW OTS
  box(7.0, ROOF_Y, 6.0, 3.0, 0.5, 0.5, M.concrete, decorOpts);
  // Over Closet
  box(10.0, ROOF_Y, 0, 4.5, 0.5, 6.5, M.concrete, decorOpts);
  // Over SW Penthouse North band (Z=6.5..7.0, X=0..14.5 — clears Staircase at X=14.5)
  box(0, ROOF_Y, 6.5, 14.5, 0.5, 0.5, M.concrete, decorOpts);
  // Over SW Penthouse Main Studio + sleek cantilevered concrete eave (1.3 ft East, 1.2 ft South)
  box(0, ROOF_Y, 7.0, 16.3, 0.5, 16.7, M.concrete, decorOpts);

  // Sleek low roof parapet edge coping around SW Penthouse roof (Y=42.5..43.25)
  box(0, ROOF_TOP, 0, 0.45, 0.75, 23.7, M.wallWarm, decorOpts); // West parapet
  box(0, ROOF_TOP, 23.25, 16.3, 0.75, 0.45, M.concrete, decorOpts); // South fascia edge
  box(15.85, ROOF_TOP, 7.0, 0.45, 0.75, 16.7, M.concrete, decorOpts); // East fascia edge
  box(0, ROOF_TOP, 0, 7.0, 0.75, 0.45, M.wallWarm, decorOpts); // North Bath edge
  box(10.0, ROOF_TOP, 0, 4.5, 0.75, 0.45, M.wallWarm, decorOpts); // North Closet edge

  // WOODEN SLATTED CEILING SOFFIT inside SW Penthouse + recessed warm LED cove
  const CEIL_Y = ROOF_Y - 0.18;
  // Recessed warm ceiling backing panel
  box(0.5, ROOF_Y - 0.06, 6.7, 14.3, 0.06, 15.6, M.darkWood, noShadowDecor);
  // Warm perimeter recessed LED cove border
  box(0.7, CEIL_Y - 0.12, 6.9, 13.8, 0.14, 0.45, M.wallWarm, noShadowDecor);
  box(0.7, CEIL_Y - 0.12, 21.65, 13.8, 0.14, 0.45, M.wallWarm, noShadowDecor);
  box(0.7, CEIL_Y - 0.12, 7.35, 0.45, 0.14, 14.3, M.wallWarm, noShadowDecor);
  box(14.05, CEIL_Y - 0.12, 7.35, 0.45, 0.14, 14.3, M.wallWarm, noShadowDecor);
  // Warm glowing cove strips tucked inside the ceiling tray
  box(1.15, CEIL_Y - 0.04, 7.35, 12.9, 0.05, 0.08, M.warmGlow, noShadowDecor);
  box(1.15, CEIL_Y - 0.04, 21.57, 12.9, 0.05, 0.08, M.warmGlow, noShadowDecor);
  box(1.15, CEIL_Y - 0.04, 7.43, 0.08, 0.05, 14.14, M.warmGlow, noShadowDecor);
  box(13.97, CEIL_Y - 0.04, 7.43, 0.08, 0.05, 14.14, M.warmGlow, noShadowDecor);

  // Parallel warm fluted wooden ceiling slats across the Penthouse soffit
  for (let sz = 7.55; sz < 21.45; sz += 0.55) {
    box(1.25, CEIL_Y - 0.06, sz, 12.65, 0.14, 0.28, M.flutedWood, noShadowDecor);
  }
  // Sleek exterior dark-metal cylinder downlights under the East concrete eave overhang
  for (const ez of [10.0, 14.5, 19.0, 22.8]) {
    cyl(15.65, ROOF_Y - 0.15, ez, 0.14, 0.14, 0.3, M.darkMetal, 10, { castShadow: false });
    cyl(15.65, ROOF_Y - 0.31, ez, 0.11, 0.11, 0.03, M.warmGlow, 10, { castShadow: false });
  }
  // Recessed interior downlight trim discs on Penthouse ceiling
  for (const [lx, lz] of [[4.5, 11.5], [10.5, 11.5], [4.5, 18.5], [10.5, 18.5]]) {
    cyl(lx, CEIL_Y - 0.08, lz, 0.22, 0.22, 0.05, M.warmGlow, 12, { castShadow: false });
  }

  // =========================================================================
  // 4. SW PENTHOUSE STUDIO LUXURY INTERIOR FURNISHINGS
  // =========================================================================
  // Warm textured woven jute / taupe area rug
  box(3.4, Y + 0.04, 11.4, 8.2, 0.04, 8.4, M.fabricTaupe, floorOpts);
  box(3.65, Y + 0.05, 11.65, 7.7, 0.035, 7.9, M.fabricCream, floorOpts);

  // Plush Luxury Lounge Sofa-Bed along West Wall (X: 1.0..4.3, Z: 11.8..19.4)
  // Solid oak plinth base + low wooden feet
  box(1.1, Y + 0.04, 11.8, 3.1, 0.55, 7.6, M.oakWood, { collide: true });
  // Deep upholstered seat cushions (3-seat wide)
  for (let i = 0; i < 3; i++) {
    box(1.3, Y + 0.6, 12.0 + i * 2.42, 2.85, 0.68, 2.34, M.fabricCream, { collide: true });
  }
  // Plush upholstered backrest & wide armrests
  box(1.05, Y + 0.6, 11.85, 0.72, 2.15, 7.5, M.fabricCream, { collide: true });
  box(1.15, Y + 0.6, 11.75, 3.05, 1.45, 0.55, M.fabricCream, { collide: true });
  box(1.15, Y + 0.6, 18.95, 3.05, 1.45, 0.55, M.fabricCream, { collide: true });
  // Back pillows & textured accent throw cushions (taupe & cognac leather)
  for (let i = 0; i < 3; i++) {
    box(1.75, Y + 1.28, 12.2 + i * 2.35, 0.45, 1.32, 2.1, M.fabricCream, decorOpts);
  }
  box(2.05, Y + 1.28, 12.45, 0.36, 0.95, 0.95, M.fabricTaupe, decorOpts);
  box(2.08, Y + 1.28, 13.45, 0.34, 0.88, 0.88, M.leatherBrown, decorOpts);
  box(2.05, Y + 1.28, 17.75, 0.36, 0.95, 0.95, M.fabricTaupe, decorOpts);
  // Folded throw blanket draped over South armrest
  box(2.2, Y + 1.28, 18.85, 1.6, 0.85, 0.72, M.fabricTaupe, noShadowDecor);

  // Side End-Table & Warm Brass Table Lamp (North of Sofa, X: 1.2..2.9, Z: 9.8..11.4)
  box(1.2, Y + 0.04, 9.9, 1.65, 1.6, 1.5, M.oakWood, { collide: true });
  cyl(2.0, Y + 1.9, 10.65, 0.24, 0.32, 0.55, M.ceramicWhite, 12);
  cyl(2.0, Y + 2.55, 10.65, 0.42, 0.55, 0.75, M.warmGlow, 14, { castShadow: false });

  // Framed Minimalist Abstract Canvas Art & Split AC Unit on West Wall
  box(0.48, Y + 4.3, 13.2, 0.12, 3.2, 4.6, M.darkWood, noShadowDecor);
  box(0.56, Y + 4.48, 13.38, 0.06, 2.84, 4.24, M.fabricCream, noShadowDecor);
  box(0.60, Y + 4.85, 13.8, 0.05, 1.75, 1.6, M.terracotta, noShadowDecor);
  box(0.60, Y + 5.2, 15.6, 0.05, 1.5, 1.6, M.fabricTaupe, noShadowDecor);
  // Sleek indoor split AC unit mounted high on West wall
  box(0.48, Y + 8.1, 13.8, 0.72, 0.92, 3.2, M.ceramicWhite, noShadowDecor);
  box(1.16, Y + 8.2, 14.0, 0.06, 0.16, 2.8, M.darkMetal, noShadowDecor);

  // Sculptural Low Oak Coffee Table (X: 5.5..8.4, Z: 13.5..17.7 — matches 04_third_floor_terrace.jpg!)
  box(5.5, Y + 1.15, 13.5, 2.9, 0.2, 4.2, M.oakWood, { collide: true });
  box(5.85, Y + 0.08, 14.1, 2.2, 1.07, 0.26, M.oakWood, decorOpts);
  box(5.85, Y + 0.08, 16.85, 2.2, 1.07, 0.26, M.oakWood, decorOpts);
  // Coffee table styling: ceramic bowl, brass tray, stacked design books
  cyl(6.9, Y + 1.55, 15.1, 0.55, 0.34, 0.4, M.ceramicWhite, 14, { castShadow: false });
  cyl(7.35, Y + 1.38, 16.4, 0.62, 0.62, 0.06, M.brass, 16, { castShadow: false });
  cyl(7.25, Y + 1.52, 16.3, 0.16, 0.16, 0.24, M.terracotta, 10, { castShadow: false });
  box(6.1, Y + 1.35, 16.05, 0.85, 0.12, 1.1, M.fabricTaupe, noShadowDecor);
  box(6.18, Y + 1.47, 16.15, 0.72, 0.1, 0.95, M.wallWhite, noShadowDecor);

  // Accent Leather Lounge Armchair (X: 9.2..11.6, Z: 18.0..20.4) — leaves wide clear paths to East & South glass!
  box(9.3, Y + 0.08, 18.1, 2.2, 0.22, 2.2, M.darkWood, { collide: true });
  box(9.35, Y + 0.3, 18.15, 2.1, 0.85, 2.0, M.leatherBrown, { collide: true });
  box(9.35, Y + 1.15, 19.7, 2.1, 1.45, 0.5, M.leatherBrown, decorOpts);
  box(9.25, Y + 0.3, 18.15, 0.28, 1.5, 2.1, M.darkWood, decorOpts);
  box(11.27, Y + 0.3, 18.15, 0.28, 1.5, 2.1, M.darkWood, decorOpts);

  // Minimalist Floating TV / Media Console on North Wall (tucked cleanly against NW OTS wall, X: 6.9..10.4, Z: 6.5..8.0)
  box(6.9, Y + 1.0, 6.45, 3.5, 1.35, 1.45, M.flutedWood, { collide: true });
  box(6.85, Y + 2.35, 6.42, 3.6, 0.12, 1.52, M.quartz, decorOpts);
  // Wall-mounted 55" Smart OLED TV + soundbar
  box(7.15, Y + 3.55, 6.45, 3.0, 2.05, 0.14, M.darkMetal, noShadowDecor);
  box(7.23, Y + 3.63, 6.56, 2.84, 1.89, 0.05, M.tintedGlass, noShadowDecor);
  box(7.7, Y + 2.48, 6.75, 1.9, 0.22, 0.32, M.darkMetal, noShadowDecor);

  // Indoor potted fiddle-leaf plant in SW corner (X=1.3, Z=21.1)
  helpers.addPlant(group, 1.35, Y + 0.04, 21.1, 1.05);

  // =========================================================================
  // 5. NW PENTHOUSE BATH (X: 0..7.0, Z: 0..6.5) & CLOSET (X: 10.0..14.5, Z: 0..6.5)
  // =========================================================================
  // --- NW PENTHOUSE BATH ---
  // Walk-in Glass Shower Enclosure in NW corner (X: 0.45..3.1, Z: 0.45..3.2)
  box(0.45, Y + 0.04, 0.45, 2.65, 0.08, 2.75, M.graniteFloor, floorOpts);
  // Frameless glass shower screen (X=3.1, Z=0.45..2.35 — leaves open entry at Z=2.35..3.2)
  box(3.06, Y + 0.1, 0.45, 0.08, 7.2, 1.9, M.glass, { collide: true, castShadow: false });
  box(3.03, Y + 7.25, 0.45, 0.14, 0.08, 2.65, M.brushedSteel, noShadowDecor);
  // Rain shower column & overhead disc on North wall
  cyl(1.75, Y + 4.8, 0.62, 0.06, 0.06, 5.2, M.brushedSteel, 10, { castShadow: false });
  box(1.68, Y + 7.35, 0.62, 0.14, 0.1, 1.15, M.brushedSteel, noShadowDecor);
  cyl(1.75, Y + 7.28, 1.68, 0.45, 0.42, 0.08, M.brushedSteel, 14, { castShadow: false });

  // Floating Vanity Counter along North Wall (X: 3.55..6.65, Z: 0.45..2.1)
  box(3.55, Y + 1.0, 0.48, 3.1, 1.65, 1.6, M.darkWood, { collide: true });
  box(3.5, Y + 2.65, 0.48, 3.2, 0.14, 1.68, M.quartz, decorOpts);
  // Vessel ceramic basin + brass faucet
  cyl(5.1, Y + 3.02, 1.32, 0.62, 0.48, 0.48, M.ceramicWhite, 16);
  cyl(5.1, Y + 3.18, 0.85, 0.05, 0.06, 0.72, M.brass, 10, { castShadow: false });
  // Backlit vanity mirror
  box(3.85, Y + 3.85, 0.52, 2.5, 3.1, 0.08, M.warmGlow, noShadowDecor);
  box(3.93, Y + 3.93, 0.58, 2.34, 2.94, 0.06, M.mirror, noShadowDecor);

  // Wall-hung Ceramic WC on West wall (X: 0.5..2.3, Z: 4.1..5.5)
  box(0.48, Y + 0.04, 3.9, 0.52, 3.4, 1.9, M.travertine, { collide: true }); // Concealed cistern ledge
  box(1.0, Y + 0.65, 4.2, 1.35, 0.82, 1.25, M.ceramicWhite, { collide: true });
  box(1.02, Y + 1.48, 4.25, 1.3, 0.1, 1.15, M.ceramicWhite, noShadowDecor);
  box(0.98, Y + 2.65, 4.65, 0.05, 0.42, 0.62, M.brushedSteel, noShadowDecor); // Flush plate

  // --- NW PENTHOUSE WALK-IN CLOSET (X: 10.0..14.4, Z: 0.4..6.5) ---
  // North full-height walnut wardrobe
  box(10.22, Y + 0.04, 0.48, 3.95, 8.4, 1.85, M.darkWood, { collide: true });
  // Subtle wardrobe door grooves & brass pulls
  for (let wx = 10.9; wx <= 13.8; wx += 0.95) {
    box(wx, Y + 3.4, 2.34, 0.05, 1.2, 0.07, M.brass, noShadowDecor);
  }
  // West open shelving & linen rack (X: 10.22..11.6, Z: 2.4..5.6)
  box(10.22, Y + 0.04, 2.4, 1.35, 7.6, 3.2, M.oakWood, { collide: true });
  // Folded linen/luggage accents on lower shelf niche
  box(10.45, Y + 2.2, 2.8, 0.9, 0.45, 1.0, M.fabricCream, noShadowDecor);
  box(10.45, Y + 2.7, 2.9, 0.85, 0.35, 0.85, M.fabricTaupe, noShadowDecor);

  // =========================================================================
  // 6. ELEVATED 2,500L OVERHEAD WATER TANK IN SOUTH-WEST (VASTU TALLEST!)
  //    On top of SW Penthouse Roof Slab (X: 1.5..8.5, Z: 14.5..21.5, Y: 42.5..51.2)
  // =========================================================================
  const PED_H = 3.0; // +3.0 ft RCC pedestal legs -> platform at Y = 45.5..46.0
  const PLAT_Y = ROOF_TOP + PED_H; // 45.5
  const TANK_BASE_Y = PLAT_Y + 0.5; // 46.0

  // 4 Neat RCC Pedestal Legs (0.75 x 3.0 x 0.75) + cross tie beams
  const legCoords = [
    [2.0, 15.0],
    [7.25, 15.0],
    [2.0, 20.25],
    [7.25, 20.25],
  ];
  for (const [lx, lz] of legCoords) {
    box(lx, ROOF_TOP, lz, 0.75, PED_H, 0.75, M.concrete, decorOpts);
  }
  // Horizontal RCC tie beams bracing the 4 legs at mid-height
  box(2.0, ROOF_TOP + 1.4, 15.15, 6.0, 0.45, 0.45, M.concrete, decorOpts);
  box(2.0, ROOF_TOP + 1.4, 20.4, 6.0, 0.45, 0.45, M.concrete, decorOpts);
  box(2.15, ROOF_TOP + 1.4, 15.0, 0.45, 0.45, 6.0, M.concrete, decorOpts);
  box(7.4, ROOF_TOP + 1.4, 15.0, 0.45, 0.45, 6.0, M.concrete, decorOpts);

  // Elevated Concrete Platform Slab (X: 1.5..8.5, Z: 14.5..21.5, Y: 45.5..46.0)
  box(1.5, PLAT_Y, 14.5, 7.0, 0.5, 7.0, M.concrete, decorOpts);
  // Subtle perimeter safety edge curb on tank platform
  box(1.5, TANK_BASE_Y, 14.5, 7.0, 0.25, 0.25, M.travertine, decorOpts);
  box(1.5, TANK_BASE_Y, 21.25, 7.0, 0.25, 0.25, M.travertine, decorOpts);
  box(1.5, TANK_BASE_Y, 14.75, 0.25, 0.25, 6.5, M.travertine, decorOpts);
  box(8.25, TANK_BASE_Y, 14.75, 0.25, 0.25, 6.5, M.travertine, decorOpts);

  // Large Cylindrical Insulated 2,500L Overhead Water Tank (Dia ~5.2 ft, Height ~5.2 ft)
  const TANK_CX = 5.0;
  const TANK_CZ = 18.0;
  const TANK_R = 2.55;
  const TANK_H = 5.2;
  cyl(TANK_CX, TANK_BASE_Y + TANK_H / 2, TANK_CZ, TANK_R, TANK_R, TANK_H, M.ceramicWhite, 28);
  // Domed insulated top shoulder & threaded inspection manhole lid
  cyl(TANK_CX, TANK_BASE_Y + TANK_H + 0.18, TANK_CZ, TANK_R * 0.72, TANK_R, 0.36, M.wallWhite, 24);
  cyl(TANK_CX, TANK_BASE_Y + TANK_H + 0.45, TANK_CZ, 0.85, 0.85, 0.3, M.darkMetal, 18);
  // Horizontal reinforcing rib rings around the insulated tank body
  for (const ry of [0.9, 2.0, 3.2, 4.3]) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(TANK_R + 0.04, 0.09, 8, 28),
      M.wallAccent
    );
    rib.rotation.x = Math.PI / 2;
    rib.position.set(TANK_CX, TANK_BASE_Y + ry, TANK_CZ);
    rib.castShadow = true;
    group.add(rib);
  }
  // Decorative dark slate capacity identification band
  cyl(TANK_CX, TANK_BASE_Y + 2.6, TANK_CZ, TANK_R + 0.03, TANK_R + 0.03, 0.42, M.darkMetal, 28);

  // Outlet Supply Header, Valve Wheel & Overflow Piping heading North toward NW Plumbing Shaft
  // Main horizontal outlet from bottom of tank heading North
  cyl(TANK_CX, TANK_BASE_Y + 0.5, 14.3, 0.14, 0.14, 2.8, M.brushedSteel, 10, { rx: Math.PI / 2 });
  // Vertical drop down to roof slab
  cyl(TANK_CX, ROOF_TOP + 2.0, 12.95, 0.14, 0.14, 4.1, M.brushedSteel, 10);
  // Horizontal roof run heading to NW OTS plumbing shaft (Z: 12.95 -> 6.1)
  cyl(TANK_CX, ROOF_TOP + 0.25, 9.5, 0.14, 0.14, 6.9, M.brushedSteel, 10, { rx: Math.PI / 2 });
  // Brass isolation shut-off valve wheel
  const valveWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.05, 8, 14),
    M.brass
  );
  valveWheel.position.set(TANK_CX + 0.24, TANK_BASE_Y + 0.5, 14.0);
  valveWheel.rotation.y = Math.PI / 2;
  group.add(valveWheel);
  // Upper overflow vent pipe
  cyl(TANK_CX - 1.2, TANK_BASE_Y + TANK_H - 0.55, 15.1, 0.09, 0.09, 1.5, M.brushedSteel, 8, { rx: Math.PI / 2 });
  cyl(TANK_CX - 1.2, ROOF_TOP + 4.1, 14.35, 0.09, 0.09, 8.2, M.brushedSteel, 8);

  // Steel Inspection Ladder on East side of platform (X=8.55, Z=17.3..18.7, Y=42.5..51.2)
  const LAD_X = 8.58;
  cyl(LAD_X, ROOF_TOP + 4.35, 17.35, 0.07, 0.07, 8.7, M.darkMetal, 8);
  cyl(LAD_X, ROOF_TOP + 4.35, 18.65, 0.07, 0.07, 8.7, M.darkMetal, 8);
  for (let ry = ROOF_TOP + 0.8; ry <= TANK_BASE_Y + TANK_H - 0.2; ry += 0.92) {
    cyl(LAD_X, ry, 18.0, 0.05, 0.05, 1.32, M.brushedSteel, 8, { rx: Math.PI / 2 });
  }

  // =========================================================================
  // 7. TERRACE BAR / PANTRY COUNTER (X: 15.0..23.0, Z: 7.0..10.0)
  //    Tucked cleanly against the Staircase Mumty South wall (leaves X:23..32.5 open!)
  // =========================================================================
  // Solid backing wall against Mumty south face + protective cantilevered shade canopy
  box(15.0, Y, 7.0, 8.0, 9.2, 0.35, M.wallWarm, { collide: true });
  box(15.0, Y + 9.2, 7.0, 8.3, 0.45, 3.3, M.concrete, decorOpts);
  // Warm fluted wood ceiling soffit under the Terrace Bar canopy
  box(15.2, Y + 9.05, 7.35, 7.9, 0.14, 2.8, M.flutedWood, noShadowDecor);

  // Dark-wood base cabinetry (X: 15.3..22.6, Z: 7.35..9.55, h=3.0)
  box(15.3, Y + 0.05, 7.35, 7.3, 2.95, 2.2, M.darkWood, { collide: true });
  // Cabinet door reveals & slim brass handles
  for (let bx = 15.5; bx < 20.1; bx += 1.48) {
    box(bx + 0.65, Y + 2.35, 9.57, 0.35, 0.06, 0.06, M.brass, noShadowDecor);
  }
  // Dark quartz bar countertop + vertical quartz backsplash
  box(15.2, Y + 3.0, 7.35, 7.5, 0.16, 2.45, M.quartz, { collide: true });
  box(15.25, Y + 3.16, 7.35, 7.4, 1.15, 0.12, M.quartz, noShadowDecor);

  // Recessed Stainless Steel Bar Sink & Curved Brass Gooseneck Faucet (X: 16.5..18.4)
  box(16.5, Y + 3.05, 7.95, 1.9, 0.13, 1.35, M.brushedSteel, noShadowDecor);
  box(16.65, Y + 3.09, 8.1, 1.6, 0.1, 1.05, M.darkMetal, noShadowDecor);
  cyl(17.45, Y + 3.65, 7.75, 0.05, 0.06, 1.0, M.brass, 10, { castShadow: false });
  cyl(17.45, Y + 4.12, 8.05, 0.045, 0.045, 0.65, M.brass, 10, { rx: Math.PI / 2, castShadow: false });
  cyl(17.45, Y + 3.98, 8.35, 0.045, 0.045, 0.28, M.brass, 10, { castShadow: false });

  // Under-counter Glass-Front Mini-Fridge (X: 20.3..22.3, Z: 7.55..9.62)
  box(20.3, Y + 0.15, 7.55, 1.95, 2.75, 2.02, M.darkMetal, noShadowDecor);
  box(20.42, Y + 0.28, 9.52, 1.71, 2.48, 0.08, M.tintedGlass, noShadowDecor);
  box(20.52, Y + 0.45, 9.35, 1.5, 2.1, 0.08, M.warmGlow, noShadowDecor); // Soft fridge glow
  // Mini beverage bottles visible inside fridge
  for (let fx = 20.72; fx <= 21.85; fx += 0.36) {
    cyl(fx, Y + 1.05, 9.42, 0.09, 0.1, 0.55, M.glass, 8, { castShadow: false });
    cyl(fx, Y + 1.95, 9.42, 0.09, 0.1, 0.52, M.terracotta, 8, { castShadow: false });
  }

  // Two Floating Dark-Wood Shelves with Glassware, Decanter & Serving Board (matches 04_third_floor_terrace.jpg!)
  box(15.5, Y + 5.1, 7.35, 6.9, 0.14, 0.95, M.darkWood, noShadowDecor);
  box(15.5, Y + 6.75, 7.35, 6.9, 0.14, 0.95, M.darkWood, noShadowDecor);
  // Glassware row on lower floating shelf
  for (let gx = 15.95; gx <= 19.6; gx += 0.52) {
    cyl(gx, Y + 5.48, 7.82, 0.14, 0.12, 0.48, M.glass, 10, { castShadow: false });
  }
  // Cocktail shaker & ceramic bowls on shelves
  cyl(20.5, Y + 5.62, 7.82, 0.14, 0.18, 0.72, M.brushedSteel, 12, { castShadow: false });
  cyl(21.4, Y + 5.45, 7.82, 0.38, 0.25, 0.42, M.terracotta, 12, { castShadow: false });
  cyl(16.6, Y + 7.25, 7.82, 0.22, 0.28, 0.72, M.ceramicWhite, 12, { castShadow: false });
  cyl(20.8, Y + 7.12, 7.82, 0.48, 0.3, 0.42, M.darkWood, 12, { castShadow: false });
  // Wooden chopping/serving board leaning on quartz counter
  box(19.3, Y + 3.2, 7.55, 0.95, 1.2, 0.12, M.oakWood, noShadowDecor);

  // Two Sleek Outdoor Bar Stools tucked cleanly in front of the Bar
  for (const sx of [17.4, 20.0]) {
    cyl(sx, Y + 1.05, 10.35, 0.08, 0.08, 2.0, M.darkMetal, 8);
    cyl(sx, Y + 0.1, 10.35, 0.55, 0.62, 0.1, M.darkMetal, 12);
    box(sx - 0.65, Y + 2.05, 9.75, 1.3, 0.22, 1.2, M.oakWood, { collide: true });
    box(sx - 0.58, Y + 2.27, 9.82, 1.16, 0.14, 1.06, M.fabricCream, noShadowDecor);
  }

  // =========================================================================
  // 8. LUSH GRASS TERRACE LAWN + STONE STEPPING PAVERS
  //    Lawn: X:15.0..33.0, Z:10.0..26.0 + East Pergola Lawn: X:33.0..45.0, Z:6.5..26.0
  // =========================================================================
  // Vibrant textured green grass turf carpet raised 0.12 ft above slab
  box(15.05, Y, 10.0, 29.4, 0.12, 15.5, M.grassTurf, floorOpts);
  box(33.0, Y, 6.6, 11.45, 0.12, 3.4, M.grassTurf, floorOpts);

  // Subtle concrete garden curbing along lawn edges
  box(14.95, Y, 10.0, 0.16, 0.15, 15.55, M.concrete, floorOpts);
  box(15.0, Y, 9.9, 18.0, 0.15, 0.16, M.concrete, floorOpts);

  // Concrete / Travertine Stepping Pavers (h=0.16 -> slightly proud of 0.12 grass, collide:false)
  const pavers = [
    // Paired pavers leading East out of SW Penthouse open glass wall (just like 04_third_floor_terrace.jpg!)
    [16.2, 14.5, 2.0, 1.6], [16.4, 16.9, 2.1, 1.6], [16.0, 19.3, 2.0, 1.6],
    [19.1, 15.6, 2.1, 1.6], [22.0, 15.3, 2.1, 1.6], [24.9, 15.7, 2.1, 1.6],
    [27.8, 15.4, 2.1, 1.6], [30.7, 15.6, 2.1, 1.6], [33.4, 15.5, 2.0, 1.6],
    // Stepping stones from Lift & Staircase Arrival Foyer South to main path
    [28.6, 10.6, 1.9, 1.5], [28.9, 12.9, 1.9, 1.5],
    // Stepping stones branching East from Lift toward NE Zen Garden & Pergola North
    [33.6, 7.6, 1.8, 1.5], [36.0, 7.9, 1.8, 1.5],
  ];
  for (const [px, pz, pw, pd] of pavers) {
    box(px, Y + 0.01, pz, pw, 0.15, pd, M.travertine, floorOpts);
  }

  // =========================================================================
  // 9. HANDCRAFTED WOODEN SLATTED PERGOLA (X: 33.5..44.2, Z: 10.5..24.0, H: 9.0)
  //    + GLOWING EDISON STRING LIGHTS + 6-SEATER DINING + HANGING JHOOLA SWING
  // =========================================================================
  const PERG_X1 = 33.5;
  const PERG_X2 = 44.2;
  const PERG_Z1 = 10.5;
  const PERG_Z2 = 24.0;
  const PERG_H = 9.0;
  const BEAM_Y = Y + PERG_H - 0.7; // 40.3

  // Sturdy timber pergola columns with dark metal base anchor shoes
  const pergCols = [
    [PERG_X1, PERG_Z1],
    [PERG_X2 - 0.6, PERG_Z1],
    [PERG_X1, PERG_Z2 - 0.6],
    [PERG_X2 - 0.6, PERG_Z2 - 0.6],
    [PERG_X2 - 0.6, 17.0], // East mid-support (keeps West side wide open!)
  ];
  for (const [cx, cz] of pergCols) {
    box(cx - 0.06, Y + 0.05, cz - 0.06, 0.72, 0.45, 0.72, M.darkMetal, { collide: true });
    box(cx, Y + 0.5, cz, 0.6, PERG_H - 0.5, 0.6, M.darkWood, { collide: true });
  }

  // Primary Perimeter Timber Beams with sleek cantilevered overhang tails
  // North & South main girders (spanning East-West)
  box(PERG_X1 - 0.6, BEAM_Y, PERG_Z1, (PERG_X2 - PERG_X1) + 1.0, 0.72, 0.58, M.darkWood, decorOpts);
  box(PERG_X1 - 0.6, BEAM_Y, PERG_Z2 - 0.58, (PERG_X2 - PERG_X1) + 1.0, 0.72, 0.58, M.darkWood, decorOpts);
  // Heavy intermediate swing-support crossbeam at Z=21.9 (suspends the SE Jhoola swing!)
  box(PERG_X1 - 0.2, BEAM_Y, 21.85, (PERG_X2 - PERG_X1) + 0.4, 0.72, 0.55, M.darkWood, decorOpts);
  // West & East longitudinal headers (spanning North-South)
  box(PERG_X1, BEAM_Y, PERG_Z1 - 0.5, 0.58, 0.68, (PERG_Z2 - PERG_Z1) + 1.0, M.darkWood, decorOpts);
  box(PERG_X2 - 0.58, BEAM_Y, PERG_Z1 - 0.5, 0.58, 0.68, (PERG_Z2 - PERG_Z1) + 1.0, M.darkWood, decorOpts);

  // Overhead Timber Louver Slats (24 evenly spaced slats casting warm striped shadows!)
  for (let sz = PERG_Z1 - 0.1; sz <= PERG_Z2 + 0.1; sz += 0.58) {
    box(PERG_X1 - 0.5, BEAM_Y + 0.62, sz, (PERG_X2 - PERG_X1) + 0.85, 0.42, 0.18, M.oakWood, decorOpts);
  }

  // GLOWING WARM EDISON STRING LIGHTS draped in gentle catenary arcs across the Pergola!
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

    // Hang Edison bulbs along each festoon cable
    for (let b = 1; b <= row.bulbs; b++) {
      const t = b / (row.bulbs + 1);
      const p = curve.getPoint(t);
      // Small black pendant socket
      cyl(p.x, p.y - 0.1, p.z, 0.045, 0.045, 0.18, M.darkMetal, 6, { castShadow: false });
      // Glowing warm Edison bulb globe
      sphere(p.x, p.y - 0.25, p.z, 0.13, M.goldGlow, 10, { sy: 1.25 });
    }
  }

  // --- 6-SEATER TEAK OUTDOOR DINING TABLE & CHAIRS UNDER PERGOLA ---
  const DT_CX = 38.2;
  const DT_CZ = 15.2;
  const DT_W = 3.6;
  const DT_D = 6.2;
  // Slatted teak tabletop
  box(DT_CX - DT_W / 2, Y + 2.42, DT_CZ - DT_D / 2, DT_W, 0.18, DT_D, M.oakWood, { collide: true });
  // Apron rails & 4 sturdy timber legs
  box(DT_CX - DT_W / 2 + 0.18, Y + 2.15, DT_CZ - DT_D / 2 + 0.18, DT_W - 0.36, 0.28, DT_D - 0.36, M.darkWood, decorOpts);
  for (const [lx, lz] of [
    [DT_CX - DT_W / 2 + 0.16, DT_CZ - DT_D / 2 + 0.16],
    [DT_CX + DT_W / 2 - 0.42, DT_CZ - DT_D / 2 + 0.16],
    [DT_CX - DT_W / 2 + 0.16, DT_CZ + DT_D / 2 - 0.42],
    [DT_CX + DT_W / 2 - 0.42, DT_CZ + DT_D / 2 - 0.42],
  ]) {
    box(lx, Y + 0.12, lz, 0.26, 2.32, 0.26, M.oakWood, { collide: true });
  }
  // Table centerpiece: rustic ceramic vase + foliage sprigs + fruit bowl
  cyl(DT_CX, Y + 2.9, DT_CZ - 0.2, 0.24, 0.32, 0.62, M.ceramicWhite, 12, { castShadow: false });
  sphere(DT_CX, Y + 3.45, DT_CZ - 0.2, 0.45, M.foliage, 10, { sy: 0.85 });
  cyl(DT_CX + 0.15, Y + 2.74, DT_CZ + 0.9, 0.44, 0.26, 0.28, M.terracotta, 12, { castShadow: false });

  // Helper to build a detailed teak outdoor dining armchair facing dir ('E'|'W'|'N'|'S')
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
    // 4 legs
    addPart(-0.72, 0.72, -0.68, 0.13, 1.44, 0.13, M.oakWood);
    addPart(0.72, 0.72, -0.68, 0.13, 1.44, 0.13, M.oakWood);
    addPart(-0.72, 0.72, 0.68, 0.13, 1.44, 0.13, M.oakWood);
    addPart(0.72, 0.72, 0.68, 0.13, 1.44, 0.13, M.oakWood);
    // Seat frame + plush cream seat cushion
    addPart(0, 1.42, 0, 1.56, 0.14, 1.48, M.oakWood);
    addPart(0, 1.62, 0.04, 1.44, 0.26, 1.36, M.fabricCream, false);
    // Slatted backrest (on -Z in local space so facing +Z)
    addPart(-0.72, 2.15, -0.68, 0.13, 1.45, 0.13, M.oakWood);
    addPart(0.72, 2.15, -0.68, 0.13, 1.45, 0.13, M.oakWood);
    addPart(0, 2.75, -0.68, 1.56, 0.24, 0.12, M.oakWood);
    addPart(0, 2.22, -0.68, 1.48, 0.22, 0.1, M.oakWood);
    // Armrests
    addPart(-0.72, 2.05, 0, 0.14, 0.1, 1.48, M.oakWood);
    addPart(0.72, 2.05, 0, 0.14, 0.1, 1.48, M.oakWood);
    addPart(-0.72, 1.75, 0.68, 0.12, 0.58, 0.12, M.oakWood);
    addPart(0.72, 1.75, 0.68, 0.12, 0.58, 0.12, M.oakWood);

    group.add(cg);
    // Lightweight footprint collider via addBox (invisible — wait: don't add visible box;
    // table collider already protects center, and chairs sit tightly tucked at table edges)
  };

  // Place 6 chairs neatly around the teak table
  addDiningChair(35.65, 13.7, 'E');
  addDiningChair(35.65, 16.7, 'E');
  addDiningChair(40.75, 13.7, 'W');
  addDiningChair(40.75, 16.7, 'W');
  addDiningChair(38.2, 11.4, 'S');
  addDiningChair(38.2, 19.0, 'N');

  // --- CUSHIONED HANGING WOODEN SWING (JHOOLA) ON SOUTH-EAST PERGOLA EDGE ---
  // Suspended cleanly from the pergola swing beam at Z=21.9, X=35.8..41.4, facing North into lawn!
  const SW_X1 = 35.8;
  const SW_W = 5.4;
  const SW_Z1 = 21.0;
  const SW_D = 2.2;
  const SW_SEAT_Y = Y + 1.85; // Hovers 1.85 ft off grass!

  // Wooden slatted swing deck & armrests & backrest (back on South side Z=23.0, facing North)
  box(SW_X1, SW_SEAT_Y, SW_Z1, SW_W, 0.24, SW_D, M.oakWood, { collide: true });
  // Slatted backrest along South edge of swing
  box(SW_X1, SW_SEAT_Y + 0.24, SW_Z1 + SW_D - 0.24, SW_W, 1.65, 0.22, M.flutedWood, decorOpts);
  // Slatted side armrests
  box(SW_X1, SW_SEAT_Y + 0.24, SW_Z1, 0.22, 1.15, SW_D, M.oakWood, decorOpts);
  box(SW_X1 + SW_W - 0.22, SW_SEAT_Y + 0.24, SW_Z1, 0.22, 1.15, SW_D, M.oakWood, decorOpts);
  // Thick plush cream swing mattress cushion & 3 cozy throw pillows
  box(SW_X1 + 0.26, SW_SEAT_Y + 0.24, SW_Z1 + 0.12, SW_W - 0.52, 0.44, SW_D - 0.36, M.fabricCream, noShadowDecor);
  box(SW_X1 + 0.55, SW_SEAT_Y + 0.68, SW_Z1 + 1.4, 1.15, 1.0, 0.45, M.fabricCream, noShadowDecor);
  box(SW_X1 + 2.1, SW_SEAT_Y + 0.68, SW_Z1 + 1.4, 1.15, 1.0, 0.45, M.fabricTaupe, noShadowDecor);
  box(SW_X1 + 3.65, SW_SEAT_Y + 0.68, SW_Z1 + 1.4, 1.15, 1.0, 0.45, M.fabricCream, noShadowDecor);

  // 4 Suspension chains/ropes rising from swing corners up to the heavy pergola beam (Y = 40.3)
  const ropeTopY = BEAM_Y + 0.05;
  const ropeBotY = SW_SEAT_Y + 0.85;
  const ropeLen = ropeTopY - ropeBotY;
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
  // Brass suspension hooks on beam
  cyl(SW_X1 + 0.28, ropeTopY - 0.08, 22.12, 0.09, 0.09, 0.22, M.brass, 8, { castShadow: false });
  cyl(SW_X1 + SW_W - 0.28, ropeTopY - 0.08, 22.12, 0.09, 0.09, 0.22, M.brass, 8, { castShadow: false });
  void ropeLen;

  // =========================================================================
  // 10. NE OPEN ZEN GARDEN DECK (X: 32.5..39.5, Z: 0..6.5) — 100% OPEN SKY!
  //     Vastu Ishanya: Lowest, Lightest, Most Serene Corner
  // =========================================================================
  // Light travertine zen stone deck + recessed dark river-pebble border channel
  box(32.55, Y, 0.45, 6.85, 0.08, 6.1, M.travertine, floorOpts);
  box(32.65, Y + 0.06, 0.55, 6.65, 0.04, 1.55, M.graniteFloor, floorOpts);
  box(38.1, Y + 0.06, 2.1, 1.2, 0.04, 4.3, M.graniteFloor, floorOpts);
  // Decorative Zen river pebbles scattered in border channel
  for (let i = 0; i < 16; i++) {
    const px = 33.0 + (i * 0.38) % 5.8;
    const pz = 0.8 + ((i * 1.17) % 0.9);
    sphere(px, Y + 0.14, pz, 0.14, i % 2 === 0 ? M.concrete : M.wallWhite, 7, { sy: 0.55 });
  }

  // Low Wooden Zen Planter Bench along North Wall (X: 33.5..38.3, Z: 0.65..2.1)
  box(33.5, Y + 0.08, 0.65, 4.8, 1.35, 1.4, M.concrete, { collide: true });
  box(33.4, Y + 1.42, 0.6, 5.0, 0.18, 1.5, M.oakWood, decorOpts);
  box(34.1, Y + 1.6, 0.72, 3.6, 0.25, 1.25, M.fabricCream, noShadowDecor);

  // Serene Tall Bamboo Stalks in slim stone trough planters (North-East & North-West of Zen deck)
  box(38.25, Y + 0.08, 2.3, 1.0, 1.1, 3.8, M.concrete, { collide: true });
  for (let bz = 2.65; bz <= 5.75; bz += 0.52) {
    const h = 5.4 + ((bz * 1.7) % 1.8);
    cyl(38.75 + ((bz * 0.3) % 0.24 - 0.12), Y + 1.15 + h / 2, bz, 0.075, 0.095, h, M.foliage, 8);
    sphere(38.75, Y + 1.15 + h, bz, 0.42, M.foliage, 8, { sy: 0.65 });
  }

  // Calm Zen Basalt Water Bowl / Garden Lantern Feature (X: 36.8, Z: 4.5)
  cyl(36.8, Y + 0.55, 4.5, 0.78, 0.52, 0.95, M.concrete, 16);
  cyl(36.8, Y + 0.98, 4.5, 0.68, 0.68, 0.1, M.tintedGlass, 14, { castShadow: false });
  sphere(36.8, Y + 1.12, 4.5, 0.18, M.warmGlow, 10);

  // =========================================================================
  // 11. SW FRONT WPC DECK LOUNGE SEATING (X: 0.4..15.0, Z: 22.5..25.6)
  //     Placed on West side (X:1.4..5.2) so South sliding door (X:6.4..13.9) is 100% open!
  // =========================================================================
  // Two low modern WPC deck lounge chairs + small round brass side table
  for (const cx of [1.7, 4.2]) {
    box(cx, Y + 0.06, 23.35, 1.85, 1.05, 1.75, M.oakWood, { collide: true });
    box(cx + 0.12, Y + 1.11, 23.45, 1.61, 0.3, 1.55, M.fabricCream, noShadowDecor);
    box(cx + 0.12, Y + 1.4, 24.62, 1.61, 0.95, 0.35, M.fabricCream, noShadowDecor);
  }
  cyl(3.85, Y + 0.72, 24.2, 0.45, 0.45, 0.1, M.brass, 14, { castShadow: false });
  cyl(3.85, Y + 0.38, 24.2, 0.08, 0.14, 0.64, M.darkMetal, 8, { castShadow: false });

  // =========================================================================
  // 12. PERIMETER TERRACE SAFETY PARAPETS (3.5 ft tall — cannot fall off!)
  // =========================================================================
  const PARA_H = 3.5;

  // SOUTH ROAD EDGE (Z=25.65, X:0..45.0): Low concrete curb + sleek toughened-glass parapet!
  box(0, Y, 25.55, 45.0, 0.55, 0.45, M.concrete, { collide: true });
  box(0.4, Y + 0.55, 25.72, 44.2, 2.95, 0.14, M.glass, { collide: true, castShadow: false });
  // Slim dark-metal top handrail cap along full 45 ft South glass railing
  box(0.3, Y + 3.46, 25.66, 44.4, 0.12, 0.26, M.darkMetal, decorOpts);
  // Sleek vertical brushed-steel stanchion posts every ~4.5 ft along South glass parapet
  for (let px = 0.5; px <= 44.6; px += 4.4) {
    box(px, Y + 0.52, 25.68, 0.14, 2.98, 0.2, M.darkMetal, noShadowDecor);
  }

  // EAST PERIMETER MASONRY PARAPET WALL (X=44.55, Z:0..25.8) + coping cap
  box(44.55, Y, 0, 0.45, PARA_H, 25.95, M.wallWarm, { collide: true });
  box(44.48, Y + PARA_H, 0, 0.56, 0.16, 26.0, M.concrete, decorOpts);

  // NORTH PERIMETER MASONRY PARAPET WALL (Z=0, X:32.5..45.0 — NE Zen Garden & NE OTS)
  box(32.5, Y, 0, 12.5, PARA_H, 0.45, M.wallWarm, { collide: true });
  box(32.5, Y + PARA_H, 0, 12.5, 0.16, 0.55, M.concrete, decorOpts);

  // WEST PERIMETER PARAPET ALONG SW FRONT DECK (X=0, Z:22.5..25.9)
  box(0, Y, 22.5, 0.45, PARA_H, 3.45, M.wallWarm, { collide: true });
  box(0, Y + PARA_H, 22.5, 0.55, 0.16, 3.5, M.concrete, decorOpts);

  // Built-in architectural planter ledges along East Terrace Wall (X:43.3..44.5)
  box(43.35, Y + 0.12, 7.2, 1.2, 1.35, 3.1, M.concrete, { collide: true });
  box(43.35, Y + 0.12, 12.0, 1.2, 1.35, 4.4, M.concrete, { collide: true });
  box(43.35, Y + 0.12, 18.2, 1.2, 1.35, 4.6, M.concrete, { collide: true });
  // Lush greenery mounds & tropical flowering clusters in East planter boxes
  const addPlanterShrubs = (x, zStart, zEnd) => {
    for (let z = zStart + 0.5; z < zEnd - 0.3; z += 0.95) {
      sphere(x, Y + 1.85, z, 0.62, M.foliage, 9, { sy: 0.8 });
      // Bougainvillea / frangipani blossom pops
      sphere(x - 0.22, Y + 2.22, z + 0.15, 0.18, M.terracotta, 7);
      sphere(x + 0.14, Y + 2.15, z - 0.2, 0.15, M.ceramicWhite, 7);
    }
  };
  addPlanterShrubs(43.95, 7.2, 10.3);
  addPlanterShrubs(43.95, 12.0, 16.4);
  addPlanterShrubs(43.95, 18.2, 22.8);

  // =========================================================================
  // 13. RAISED 18" (1.5 ft) OTS CURBS + ANGLED LOUVERED GLASS RAIN-HOODS
  //     NW OTS: X:7.0..10.0, Z:0..6.0 (at Penthouse Roof Y=42.5)
  //     NE OTS: X:39.5..45.0, Z:0..6.5 (at Terrace Level Y=32.0)
  // =========================================================================
  const buildOtsRainHood = (x1, z1, w, d, baseY, addWalkableCurb) => {
    const curbH = 1.5; // 18" waterproof curb
    const t = 0.35;
    const curbOpts = { collide: addWalkableCurb };
    // 4-sided 18" waterproof concrete curb
    box(x1, baseY, z1, w, curbH, t, M.concrete, curbOpts);
    box(x1, baseY, z1 + d - t, w, curbH, t, M.concrete, curbOpts);
    box(x1, baseY, z1 + t, t, curbH, d - 2 * t, M.concrete, curbOpts);
    box(x1 + w - t, baseY, z1 + t, t, curbH, d - 2 * t, M.concrete, curbOpts);
    // Crisp travertine coping trim on top of curb
    box(x1 - 0.05, baseY + curbH, z1 - 0.05, w + 0.1, 0.12, t + 0.1, M.travertine, noShadowDecor);
    box(x1 - 0.05, baseY + curbH, z1 + d - t - 0.05, w + 0.1, 0.12, t + 0.1, M.travertine, noShadowDecor);

    // 4 slim dark-metal corner posts holding angled louvered glass rain-hood above exhaust gap
    const postLow = 1.25;
    const postHigh = 2.05;
    const postY = baseY + curbH + 0.1;
    box(x1 + 0.12, postY, z1 + 0.12, 0.16, postLow, 0.16, M.darkMetal, noShadowDecor);
    box(x1 + w - 0.28, postY, z1 + 0.12, 0.16, postLow, 0.16, M.darkMetal, noShadowDecor);
    box(x1 + 0.12, postY, z1 + d - 0.28, 0.16, postHigh, 0.16, M.darkMetal, noShadowDecor);
    box(x1 + w - 0.28, postY, z1 + d - 0.28, 0.16, postHigh, 0.16, M.darkMetal, noShadowDecor);

    // Sloped dark-metal hood frame + overlapping louvered clear glass panes
    const slopeAngle = Math.atan2(postHigh - postLow, d);
    const roofLen = Math.hypot(d + 0.7, postHigh - postLow);
    const hoodGroup = new THREE.Group();
    hoodGroup.position.set(x1 + w / 2, postY + (postLow + postHigh) / 2, z1 + d / 2);
    hoodGroup.rotation.x = slopeAngle;

    // Perimeter dark-metal hood frame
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

    // Louvered clear glass blades letting daylight in and warm air out while shedding rain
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

  // NW OTS Skylight Curb & Rain-Hood (mounted cleanly on Penthouse Roof at Y=42.5)
  buildOtsRainHood(7.0, 0.25, 3.0, 5.75, ROOF_TOP, false);

  // NE OTS Glass Skylight Curb & Rain-Hood (mounted on Terrace at Y=32.0 with collidable 18" curb!)
  buildOtsRainHood(39.5, 0.45, 5.05, 6.05, Y, true);

  // =========================================================================
  // 14. ABUNDANT TROPICAL POTTED PALMS & TERRACOTTA FLOWERING PLANTERS
  // =========================================================================
  const plantPlacements = [
    // Statement tall Areca palm right beside Penthouse open glass doorway (like 04_third_floor_terrace.jpg!)
    [16.0, 10.6, 1.45],
    // Palm framing Terrace Bar & Arrival Foyer
    [23.6, 7.6, 1.15],
    // Lush potted palms & planters lining the South toughened-glass parapet
    [16.0, 24.4, 1.1],
    [22.4, 24.5, 0.95],
    [29.8, 24.5, 1.15],
    [34.2, 24.5, 1.05],
    [43.1, 24.3, 1.3],
    // Framing the Pergola columns
    [33.8, 9.5, 1.2],
    [43.1, 10.9, 1.05],
    // Serene palms in NE Open Zen Garden
    [33.2, 1.4, 1.05],
    [38.6, 1.2, 0.95],
    // SW WPC Front Deck corner planter
    [1.1, 24.7, 1.0],
  ];
  for (const [px, pz, scale] of plantPlacements) {
    helpers.addPlant(group, px, Y + 0.12, pz, scale);
  }

  // Extra sculpted terracotta flowering pots near Pergola Swing & Lawn edge
  const flowerPots = [
    [34.6, 23.6],
    [42.4, 23.6],
    [18.8, 24.6],
  ];
  for (const [fx, fz] of flowerPots) {
    cyl(fx, Y + 0.65, fz, 0.58, 0.42, 1.05, M.terracotta, 12);
    sphere(fx, Y + 1.45, fz, 0.65, M.foliage, 9, { sy: 0.85 });
    sphere(fx - 0.25, Y + 1.85, fz + 0.12, 0.2, M.terracotta, 7);
    sphere(fx + 0.2, Y + 1.9, fz - 0.15, 0.18, M.ceramicWhite, 7);
  }

  // =========================================================================
  // 15. WARM ARCHITECTURAL & EDISON LIGHTING (Lean 6-Light Rig for WebGL)
  // =========================================================================
  // Penthouse Studio warm recessed lights
  helpers.addCeilingLight(group, lights, 5.5, Y + 9.4, 15.0, 0.95, 0xffe8c6, 20);
  helpers.addCeilingLight(group, lights, 11.5, Y + 9.4, 16.5, 0.85, 0xffe8c6, 18);
  // NW Penthouse Bath ceiling light
  helpers.addCeilingLight(group, lights, 3.6, Y + 9.4, 3.4, 0.65, 0xfff4e4, 12);
  // Terrace Bar warm under-canopy accent light
  helpers.addCeilingLight(group, lights, 19.0, Y + 8.8, 8.8, 0.85, 0xffdfb0, 16);
  // Pergola glowing Edison festoon dining & swing lights
  helpers.addCeilingLight(group, lights, 38.2, Y + 8.2, 15.2, 1.1, 0xffd28a, 22);
  helpers.addCeilingLight(group, lights, 38.5, Y + 8.0, 21.8, 0.9, 0xffd28a, 20);

  // =========================================================================
  // 16. ROOM ZONES & VASTU METADATA (Covers entire 45' x 26' 3rd Floor)
  // =========================================================================
  roomZones.push(
    {
      name: 'SW Glass Penthouse Studio (+ 2,500L Tank Above)',
      floor: 'third',
      x: 0, z: 6.5, w: 15.0, d: 16.0,
      vastu: 'SW (Nairutya — Tallest & Heaviest Corner!) ★ BEST',
    },
    {
      name: 'Penthouse Bath',
      floor: 'third',
      x: 0, z: 0, w: 7.0, d: 6.5,
      vastu: 'NW (Vayavya) ★ BEST',
    },
    {
      name: 'NW OTS Skylight Curb',
      floor: 'third',
      x: 7.0, z: 0, w: 3.0, d: 6.0,
      vastu: 'NW ✓',
    },
    {
      name: 'Penthouse Closet / Store',
      floor: 'third',
      x: 10.0, z: 0, w: 4.5, d: 6.5,
      vastu: 'NNW ✓',
    },
    {
      name: 'SW Penthouse WPC Deck',
      floor: 'third',
      x: 0, z: 22.5, w: 15.0, d: 3.5,
      vastu: 'SW Front',
    },
    {
      name: 'Staircase Mumty',
      floor: 'third',
      x: 14.5, z: 0, w: 12.5, d: 7.0,
      vastu: 'N-NW (Clockwise) ✓',
    },
    {
      name: 'MRL Lift Arrival',
      floor: 'third',
      x: 27.0, z: 0, w: 5.5, d: 6.5,
      vastu: 'North-Center ✓',
    },
    {
      name: 'Terrace Bar / Pantry',
      floor: 'third',
      x: 15.0, z: 7.0, w: 8.0, d: 3.0,
      vastu: 'Center-North ✓',
    },
    {
      name: 'Terrace Arrival Foyer',
      floor: 'third',
      x: 23.0, z: 6.5, w: 10.0, d: 3.5,
      vastu: 'North-Center ✓',
    },
    {
      name: 'Grass Terrace Lawn',
      floor: 'third',
      x: 15.0, z: 10.0, w: 18.0, d: 16.0,
      vastu: 'South / Center Open ★ BEST',
    },
    {
      name: 'East / SE Pergola Lounge & Lawn',
      floor: 'third',
      x: 33.0, z: 6.5, w: 12.0, d: 19.5,
      vastu: 'East / SE Open ★ BEST',
    },
    {
      name: 'NE Open Zen Garden Deck',
      floor: 'third',
      x: 32.5, z: 0, w: 7.0, d: 6.5,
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
