import { FLOOR_Y, MATERIALS, addBox, addWallWithOpening, addPlant, addCeilingLight } from './helpers.js';

const FLOOR_KEYS = ['ground', 'first', 'second', 'third'];
const FLOOR_HEIGHTS = {
  ground: 11.0,
  first: 10.5,
  second: 10.5,
  third: 10.5,
};

// V3 Structural RCC Column Grid (100% aligned from Ground to Roof, zero room obstructions!)
// North exterior wall sits at Z = 2.5 (leaving 2'-6" North Ventilation Passage Z = 0..2.5)
// South facade wall sits at Z = 26.0 (with 3'-0" outward cantilevered balconies Z = 26..29 on upper floors)
const RCC_COLUMNS = [
  // North exterior wall line (Z = 2.65)
  { x: 0.4, z: 2.65, upToThird: true },
  { x: 13.5, z: 2.65, upToThird: true },
  { x: 24.5, z: 2.65, upToThird: true },
  { x: 30.5, z: 2.65, upToThird: true },
  { x: 36.0, z: 2.65, upToThird: true },
  { x: 44.6, z: 2.65, upToThird: false },
  // Mid core wall line (Z = 10.0 / Lift corner Z = 8.4)
  { x: 0.4, z: 10.0, upToThird: true },
  { x: 13.5, z: 10.0, upToThird: true },
  { x: 24.5, z: 10.0, upToThird: true },
  { x: 30.5, z: 8.4, upToThird: true },
  { x: 36.0, z: 8.4, upToThird: true },
  { x: 44.6, z: 10.0, upToThird: false },
  // South facade line (Z = 25.65)
  { x: 0.4, z: 25.65, upToThird: true },
  { x: 13.5, z: 25.65, floors: ['ground', 'first', 'second'], collide: false },
  { x: 24.5, z: 25.65, floors: ['ground'] },
  { x: 18.0, z: 25.65, floors: ['third'], collide: false },
  { x: 30.5, z: 25.65, floors: ['first', 'second'], collide: false },
  { x: 36.0, z: 25.65, floors: ['ground'], collide: false },
  { x: 44.6, z: 25.65, upToThird: false },
];

function addStreetTree(THREE, group, x, y, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, y, z);
  tree.scale.setScalar(scale);

  const pit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 3.2), MATERIALS.concrete);
  pit.position.y = 0.175;
  pit.receiveShadow = true;
  tree.add(pit);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 2.6), MATERIALS.soil);
  soil.position.y = 0.19;
  tree.add(soil);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 9.5, 8), MATERIALS.bark);
  trunk.position.y = 4.75;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const puffs = [
    { px: 0, py: 11.2, pz: 0, r: 4.4, mat: MATERIALS.foliage },
    { px: -2.4, py: 9.8, pz: 1.5, r: 3.1, mat: MATERIALS.foliageLight },
    { px: 2.5, py: 10.1, pz: -1.4, r: 3.2, mat: MATERIALS.foliage },
    { px: 1.4, py: 12.6, pz: 1.6, r: 2.9, mat: MATERIALS.foliageLight },
    { px: -1.8, py: 12.2, pz: -1.6, r: 2.8, mat: MATERIALS.foliage },
  ];
  for (const p of puffs) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 1), p.mat);
    m.position.set(p.px, p.py, p.pz);
    m.castShadow = true;
    m.receiveShadow = true;
    tree.add(m);
  }
  group.add(tree);
}

function addStreetLamp(THREE, group, lights, x, y, z, armDir = 1) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 16.5, 8), MATERIALS.darkMetal);
  pole.position.set(x, y + 8.25, z);
  pole.castShadow = true;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 3.2), MATERIALS.darkMetal);
  arm.position.set(x, y + 16.3, z + armDir * 1.4);
  group.add(arm);

  const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 1.4), MATERIALS.darkMetal);
  fixture.position.set(x, y + 16.25, z + armDir * 2.8);
  group.add(fixture);

  const glow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 1.1), MATERIALS.warmGlow);
  glow.position.set(x, y + 16.12, z + armDir * 2.8);
  group.add(glow);

  lights.push({
    isLightSpec: true,
    position: new THREE.Vector3(x, y + 15.2, z + armDir * 2.8),
    intensity: 1.1,
    color: 0xffd79e,
    distance: 32,
    visible: true,
    exteriorOnly: true,
    group,
  });
}

function buildNeighborHouse(THREE, group, colliders, { x, z, w, d, floors = 3, wallMat, trimMat, hasFrontFacade = true }) {
  const floorH = 10.5;
  const totalH = floors * floorH;

  addBox(group, colliders, x, 0, z, w, totalH, d, wallMat, { collide: true, tag: 'neighbor' });

  const paraH = 3.2;
  addBox(group, null, x, totalH, z, w, paraH, 0.7, wallMat);
  addBox(group, null, x, totalH, z + d - 0.7, w, paraH, 0.7, wallMat);
  addBox(group, null, x, totalH, z, 0.7, paraH, d, wallMat);
  addBox(group, null, x + w - 0.7, totalH, z, 0.7, paraH, d, wallMat);

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 4.4, 12), MATERIALS.ceramicWhite);
  tank.position.set(x + w * 0.35, totalH + 2.2, z + d * 0.3);
  tank.castShadow = true;
  group.add(tank);

  if (!hasFrontFacade) return;

  const frontZ = z + d;
  for (let f = 1; f < floors; f++) {
    const fy = f * floorH;
    addBox(group, null, x + 0.4, fy - 0.45, frontZ, w - 0.8, 0.55, 2.8, trimMat);
    addBox(group, null, x + 0.5, fy + 2.9, frontZ + 2.55, w - 1.0, 0.14, 0.14, MATERIALS.darkMetal);
    for (let bx = x + 1.0; bx < x + w - 0.8; bx += 1.4) {
      addBox(group, null, bx, fy + 0.1, frontZ + 2.58, 0.08, 2.85, 0.08, MATERIALS.darkMetal, { castShadow: false });
    }
    const winPositions = [x + w * 0.25, x + w * 0.68];
    for (const wx of winPositions) {
      addBox(group, null, wx - 2.4, fy + 2.0, frontZ - 0.15, 4.8, 5.2, 0.35, MATERIALS.darkWood);
      addBox(group, null, wx - 2.0, fy + 2.4, frontZ + 0.02, 4.0, 4.4, 0.12, MATERIALS.tintedGlass, { castShadow: false });
      addBox(group, null, wx - 2.7, fy + 7.2, frontZ, 5.4, 0.28, 1.2, trimMat);
    }
    addBox(group, null, x + w - 3.2, fy + 1.8, frontZ + 0.1, 2.3, 1.6, 1.0, MATERIALS.ceramicWhite);
    addBox(group, null, x + w - 2.8, fy + 2.1, frontZ + 1.08, 1.1, 1.0, 0.06, MATERIALS.darkMetal);
  }

  addBox(group, colliders, x, 0, frontZ + 1.0, w * 0.45, 5.0, 0.65, wallMat, { collide: true, tag: 'neighbor-wall' });
  addBox(group, colliders, x + w * 0.82, 0, frontZ + 1.0, w * 0.18, 5.0, 0.65, wallMat, { collide: true, tag: 'neighbor-wall' });
  addBox(group, colliders, x + w * 0.45, 0.2, frontZ + 1.2, w * 0.37, 4.6, 0.2, MATERIALS.darkMetal, { collide: true, tag: 'neighbor-gate' });
}

function buildStreetAndNeighbors(THREE, exteriorGroup, colliders, lights) {
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(240, 220), MATERIALS.concrete);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.set(22.5, -0.55, 25);
  groundPlane.receiveShadow = true;
  exteriorGroup.add(groundPlane);

  // South paved sidewalk (Z = 26.0 .. 31.4)
  addBox(exteriorGroup, null, -38, -0.45, 26.0, 122, 0.3, 5.4, MATERIALS.sidewalk, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
  });

  // Concrete curb along Z = 31.4 .. 31.8
  addBox(exteriorGroup, null, -38, -0.45, 31.4, 122, 0.38, 0.45, MATERIALS.concrete, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
  });

  // Driveway ramp across curb at V3 SE Parking Gate (X = 24.5..45.0)
  addBox(exteriorGroup, null, 24.5, -0.35, 30.8, 20.5, 0.26, 1.4, MATERIALS.graniteFloor, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
  });

  // South 45 ft Main Road Asphalt (Z = 31.8 .. 76.8)
  addBox(exteriorGroup, null, -50, -0.5, 31.8, 146, 0.08, 45.0, MATERIALS.asphalt, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
  });

  for (let rx = -42; rx < 88; rx += 10) {
    addBox(exteriorGroup, null, rx, -0.41, 54.1, 5.2, 0.03, 0.42, MATERIALS.roadLineWhite, {
      collide: false,
      castShadow: false,
      receiveShadow: false,
    });
  }
  addBox(exteriorGroup, null, -50, -0.41, 33.0, 146, 0.03, 0.32, MATERIALS.roadLineYellow, {
    collide: false,
    castShadow: false,
  });
  addBox(exteriorGroup, null, -50, -0.41, 75.3, 146, 0.03, 0.32, MATERIALS.roadLineYellow, {
    collide: false,
    castShadow: false,
  });

  addBox(exteriorGroup, null, -50, -0.45, 76.8, 146, 0.32, 6.0, MATERIALS.sidewalk, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
  });

  // Street trees flanking property
  addStreetTree(THREE, exteriorGroup, -7.5, -0.15, 29.2, 1.0);
  addStreetTree(THREE, exteriorGroup, -23.0, -0.15, 29.2, 0.92);
  addStreetTree(THREE, exteriorGroup, 52.5, -0.15, 29.2, 1.05);
  addStreetTree(THREE, exteriorGroup, 68.0, -0.15, 29.2, 0.95);
  addStreetTree(THREE, exteriorGroup, 4.0, -0.15, 79.5, 1.08);
  addStreetTree(THREE, exteriorGroup, 38.0, -0.15, 79.5, 1.0);

  // Streetlamps
  addStreetLamp(THREE, exteriorGroup, lights, -2.5, -0.15, 30.8, 1);
  addStreetLamp(THREE, exteriorGroup, lights, 47.5, -0.15, 30.8, 1);
  addStreetLamp(THREE, exteriorGroup, lights, 22.5, -0.15, 77.6, -1);

  // Adjoining neighboring houses on West, East & North (keeping Z = 0..2.5 open sky for our rear ventilation!)
  buildNeighborHouse(THREE, exteriorGroup, colliders, {
    x: -26.5,
    z: 0.0,
    w: 26.0,
    d: 24.5,
    floors: 3,
    wallMat: MATERIALS.neighborStuccoA,
    trimMat: MATERIALS.wallWarm,
    hasFrontFacade: true,
  });

  buildNeighborHouse(THREE, exteriorGroup, colliders, {
    x: 45.5,
    z: 0.0,
    w: 26.0,
    d: 24.5,
    floors: 3,
    wallMat: MATERIALS.neighborStuccoB,
    trimMat: MATERIALS.wallWarm,
    hasFrontFacade: true,
  });

  // North neighbor sits behind Z = -0.5 so our 2'-6" North Ventilation Passage (Z = 0..2.5) gets bright open sky!
  buildNeighborHouse(THREE, exteriorGroup, colliders, {
    x: -18.0,
    z: -22.8,
    w: 81.0,
    d: 22.0,
    floors: 2,
    wallMat: MATERIALS.neighborStuccoC,
    trimMat: MATERIALS.concrete,
    hasFrontFacade: false,
  });

  // Rear North Compound Boundary Wall along Z = -0.35..0.15 (7.5 ft privacy wall along the 2'-6" passage)
  addBox(exteriorGroup, colliders, -0.35, 0, -0.35, 45.7, 7.5, 0.5, MATERIALS.wallWarm, {
    collide: true,
    tag: 'north-compound-wall',
  });
  addBox(exteriorGroup, null, -0.4, 7.5, -0.4, 45.8, 0.16, 0.6, MATERIALS.darkMetal, { collide: false });
  // Side enclosure compound walls at ends of the 2'-6" North passage (West X=0 & East X=45, Z=0..2.5)
  addBox(exteriorGroup, colliders, -0.35, 0, 0.0, 0.6, 7.5, 2.5, MATERIALS.wallWarm, { collide: true, tag: 'vent-west-wall' });
  addBox(exteriorGroup, colliders, 44.75, 0, 0.0, 0.6, 7.5, 2.5, MATERIALS.wallWarm, { collide: true, tag: 'vent-east-wall' });

  // Sidewalk potted palms flanking plot corners
  addPlant(exteriorGroup, -0.6, -0.15, 27.2, 1.15);
  addPlant(exteriorGroup, 45.5, -0.15, 27.2, 1.15);
}

/**
 * Builds the V3 exterior perimeter shell, North 2'-6" ventilation facade with real windows,
 * RCC columns, 3'-0" outward cantilevered balcony slabs (Z = 26..29), glass railings,
 * travertine piers, and SE vertical wooden louvers — organized per floor for Cutaway mode.
 */
function buildShellAndFacade(THREE, shellByFloor, colliders, lights) {
  for (const key of FLOOR_KEYS) {
    const grp = shellByFloor[key];
    const y0 = FLOOR_Y[key];
    const h = FLOOR_HEIGHTS[key];
    const isThird = key === 'third';

    // === 1. West Exterior Wall (X = -0.35..0.25, Z = 2.3..26.0) ===
    const westZEnd = key === 'ground' ? 24.5 : 26.0;
    addBox(grp, colliders, -0.35, y0, 2.3, 0.6, h, westZEnd - 2.3, MATERIALS.wallWhite, {
      collide: true,
      tag: `ext-west-${key}`,
    });
    if (isThird) {
      // Side privacy parapet on 3F SW Penthouse Front Deck (Z = 26.0..29.0)
      addBox(grp, colliders, -0.35, y0, 26.0, 0.6, 3.5, 3.0, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-west-deck-third',
      });
    }

    // === 2. North Exterior Wall at Z = 2.5 (Overlooking the 2'-6" Open-to-Sky Ventilation Passage!) ===
    if (key === 'ground') {
      // Shop WC & Store rear windows (X = 0..13.5)
      addWallWithOpening(grp, colliders, {
        x1: 0.0, z1: 2.5, x2: 13.5, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [
          { offset: 1.5, width: 2.5, bottom: 5.5, height: 2.2, kind: 'window' },
          { offset: 7.5, width: 4.0, bottom: 5.5, height: 2.2, kind: 'window' },
        ],
      });
      // Staircase tall North daylight window (X = 13.5..24.5)
      addWallWithOpening(grp, colliders, {
        x1: 13.5, z1: 2.5, x2: 24.5, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [{ offset: 2.5, width: 6.0, bottom: 3.0, height: 5.8, kind: 'window' }],
      });
      // Locked Ground Entry Foyer North window (X = 24.5..30.5)
      addWallWithOpening(grp, colliders, {
        x1: 24.5, z1: 2.5, x2: 30.5, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [{ offset: 1.3, width: 3.4, bottom: 2.6, height: 5.6, kind: 'window' }],
      });
      // Solid Lift Shaft North wall (X = 30.5..36.0)
      addBox(grp, colliders, 30.5, y0, 2.28, 5.5, h, 0.46, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-north-lift-ground',
      });
      // NE Sump Bay North wall (X = 36.0..45.0) with walkable maintenance gate opening into the 2'-6" North Passage!
      addWallWithOpening(grp, colliders, {
        x1: 36.0, z1: 2.5, x2: 45.0, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [{ offset: 2.5, width: 3.5, bottom: 0, height: 7.2, kind: 'door' }],
      });
    } else if (key === 'first' || key === 'second') {
      // NW En-Suite Bath + Walk-in Closet ventilation windows (X = 0..13.5)
      addWallWithOpening(grp, colliders, {
        x1: 0.0, z1: 2.5, x2: 13.5, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [
          { offset: 2.0, width: 4.5, bottom: 4.6, height: 3.4, kind: 'window' }, // NW Bath window
          { offset: 9.8, width: 2.4, bottom: 6.4, height: 2.0, kind: 'window' }, // Walk-in closet transom
        ],
      });
      // Staircase tall North daylight window (X = 13.5..24.5)
      addWallWithOpening(grp, colliders, {
        x1: 13.5, z1: 2.5, x2: 24.5, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [{ offset: 2.5, width: 6.0, bottom: 2.4, height: 6.0, kind: 'window' }],
      });
      // Enclosed Foyer North ventilation window (X = 24.5..30.5)
      addWallWithOpening(grp, colliders, {
        x1: 24.5, z1: 2.5, x2: 30.5, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [{ offset: 1.3, width: 3.4, bottom: 2.4, height: 5.8, kind: 'window' }],
      });
      // Solid Lift Shaft North wall (X = 30.5..36.0)
      addBox(grp, colliders, 30.5, y0, 2.28, 5.5, h, 0.46, MATERIALS.wallWhite, {
        collide: true,
        tag: `ext-north-lift-${key}`,
      });
      // NE Pooja Mandir (1F) / NE Study (2F) Large Morning Daylight Window (X = 36.0..45.0)
      addWallWithOpening(grp, colliders, {
        x1: 36.0, z1: 2.5, x2: 45.0, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [{ offset: 1.5, width: 6.0, bottom: 2.2, height: 6.0, kind: 'window' }],
      });
    } else {
      // 3rd Floor North Wall at Z = 2.5:
      // Penthouse NW Bath & Closet (X = 0..13.5, full height 10.5')
      addWallWithOpening(grp, colliders, {
        x1: 0.0, z1: 2.5, x2: 13.5, z2: 2.5, yBase: y0, height: h, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [
          { offset: 2.0, width: 4.5, bottom: 4.6, height: 3.4, kind: 'window' },
          { offset: 9.8, width: 2.4, bottom: 6.4, height: 2.0, kind: 'window' },
        ],
      });
      // Stair Mumty & Enclosed 3F Foyer North wall (X = 13.5..30.5, height 8.5')
      addWallWithOpening(grp, colliders, {
        x1: 13.5, z1: 2.5, x2: 30.5, z2: 2.5, yBase: y0, height: 8.5, thickness: 0.45,
        material: MATERIALS.wallWhite,
        openings: [
          { offset: 3.0, width: 5.0, bottom: 3.0, height: 3.8, kind: 'window' },
          { offset: 12.3, width: 3.4, bottom: 2.4, height: 4.6, kind: 'window' },
        ],
      });
      // MRL Lift Top North wall (X = 30.5..36.0, height 9.0')
      addBox(grp, colliders, 30.5, y0, 2.28, 5.5, 9.0, 0.46, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-north-lift-third',
      });
      // NE Open Zen Garden Deck low parapet (X = 36.0..45.0, height 4.0')
      addBox(grp, colliders, 36.0, y0, 2.28, 9.35, 4.0, 0.46, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-north-third-ne',
      });
    }

    // === 3. East Exterior Wall (X = 44.75..45.35, Z = 2.3..26.0) ===
    if (!isThird) {
      addBox(grp, colliders, 44.75, y0, 2.3, 0.6, h, 23.9, MATERIALS.wallWhite, {
        collide: true,
        tag: `ext-east-${key}`,
      });
    } else {
      // 3rd Floor East 4 ft privacy parapet extending out to cantilevered terrace edge (Z = 2.3..29.0)
      addBox(grp, colliders, 44.75, y0, 2.3, 0.6, 4.0, 26.85, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-east-third',
      });
    }

    // === 4. Aligned V3 RCC Structural Columns ===
    for (const col of RCC_COLUMNS) {
      if (Array.isArray(col.floors)) {
        if (!col.floors.includes(key)) continue;
      } else if (isThird && !col.upToThird) {
        continue;
      }
      const colH = isThird && col.x >= 13.3 && col.z <= 10.2 ? (col.x >= 30.3 ? 9.0 : 8.5) : h;
      const sz = 0.64;
      const shouldCollide =
        col.collide !== undefined
          ? col.collide
          : col.x > 0.6 && col.x < 44.2 && col.z > 2.9;
      addBox(grp, colliders, col.x - sz * 0.5, y0, col.z - sz * 0.5, sz, colH, sz, MATERIALS.wallWarm, {
        collide: shouldCollide,
        tag: `column-${key}`,
      });
    }

    // === 5. Outward 3'-0" Cantilevered Front Balcony Slabs, Metal Drip Trim & Timber Soffits (Z = 25.9..29.15) ===
    if (key === 'first' || key === 'second' || key === 'third') {
      addBox(grp, null, -0.35, y0 - 0.52, 25.9, 45.7, 0.48, 3.25, MATERIALS.wallWhite, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      // Sleek charcoal metal drip-edge trim along Z = 28.95
      addBox(grp, null, -0.4, y0 - 0.58, 28.95, 45.8, 0.18, 0.25, MATERIALS.darkMetal, {
        collide: false,
      });
      // Warm timber wooden soffit cladding underneath balcony cantilever
      addBox(grp, null, 0.0, y0 - 0.56, 26.0, 45.0, 0.06, 2.95, MATERIALS.oakWood, {
        collide: false,
        castShadow: false,
      });
      // Recessed warm soffit downlights
      for (const lx of [5.5, 14.0, 22.5, 31.0, 39.5]) {
        addCeilingLight(grp, lights, lx, y0 - 0.56, 27.5, 0.55, 0xffdfb0, 14);
      }
    }

    // === 6. Front Facade Glass Railings (Z = 28.82), Travertine Piers & SE Wooden Louvers (1F & 2F) ===
    if (key === 'first' || key === 'second') {
      // Toughened glass balcony railing along South cantilever edge (Z = 28.82)
      addBox(grp, colliders, 0.25, y0 + 0.1, 28.78, 44.5, 3.25, 0.1, MATERIALS.glass, {
        collide: true,
        castShadow: false,
        tag: `balcony-railing-${key}`,
      });
      addBox(grp, null, 0.2, y0 + 3.32, 28.72, 44.6, 0.14, 0.22, MATERIALS.darkMetal, { collide: false });
      addBox(grp, null, 0.2, y0, 28.74, 44.6, 0.14, 0.18, MATERIALS.darkMetal, { collide: false });
      for (let rx = 0.4; rx <= 44.6; rx += 7.3) {
        addBox(grp, null, rx - 0.06, y0, 28.76, 0.12, 3.35, 0.14, MATERIALS.darkMetal, { collide: false });
      }
      // Side glass returns at West & East cantilever ends (Z = 26.0..28.85)
      addBox(grp, colliders, 0.15, y0, 26.0, 0.16, 3.35, 2.85, MATERIALS.glass, {
        collide: true,
        castShadow: false,
      });
      addBox(grp, colliders, 44.68, y0, 26.0, 0.16, 3.35, 2.85, MATERIALS.glass, {
        collide: true,
        castShadow: false,
      });

      // Signature Travertine Stone Cladding Piers aligned cleanly with V3 room walls (X=13.5 & X=30.5)
      for (const px of [12.9, 29.9]) {
        addBox(grp, null, px, y0, 25.92, 1.2, h - 0.5, 0.42, MATERIALS.travertine, { collide: false });
        addBox(grp, null, px + 0.48, y0 + 5.6, 26.34, 0.24, 0.65, 0.22, MATERIALS.darkMetal, { collide: false });
        addBox(grp, null, px + 0.52, y0 + 5.52, 26.38, 0.16, 0.82, 0.14, MATERIALS.warmGlow, { collide: false });
      }

      // Signature SE Vertical Wooden Louver Screen hiding SE Kitchen Utility Balcony (X = 38.0..44.6, Z = 28.55)
      const louverCount = 13;
      const louverSpan = 6.4;
      for (let i = 0; i < louverCount; i++) {
        const lx = 38.1 + (i / (louverCount - 1)) * louverSpan;
        addBox(grp, null, lx, y0 - 0.45, 28.55, 0.22, h + 0.05, 0.48, MATERIALS.darkWood, {
          collide: false,
          castShadow: true,
        });
      }
      // Crisp white architectural vertical frame fin on SE corner edge
      addBox(grp, null, 44.75, y0 - 0.45, 28.3, 0.62, h + 0.05, 0.85, MATERIALS.wallWhite, { collide: false });
    }

    if (isThird) {
      const louverCount = 13;
      const louverSpan = 6.4;
      for (let i = 0; i < louverCount; i++) {
        const lx = 38.1 + (i / (louverCount - 1)) * louverSpan;
        addBox(grp, null, lx, y0 - 0.45, 28.55, 0.22, 4.15, 0.48, MATERIALS.darkWood, {
          collide: false,
          castShadow: true,
        });
      }
      addBox(grp, null, 44.75, y0 - 0.45, 28.3, 0.62, 4.2, 0.85, MATERIALS.wallWhite, { collide: false });
    }
  }
}

/**
 * Builds the V3 WALKABLE CLOCKWISE DOG-LEGGED STAIRCASE (X: 13.5..24.5, Z: 2.5..10.0)
 * strictly inside the compact North core, opening EAST directly into the Enclosed Foyer (X: 24.5..30.5):
 * - East Floor Landing: X = 22.0..24.55, Z = 2.7..9.8
 * - Flight 1 (South, Z = 6.35..9.8, 3'-5" wide): ascends WEST (X: 22.0 -> 16.5)
 * - West Mid-Landing: X = 13.7..16.5, Z = 2.7..9.8 (turns NORTH — Clockwise!)
 * - Flight 2 (North, Z = 2.7..6.15, 3'-5" wide): ascends EAST (X: 16.5 -> 22.0) to Upper Landing!
 */
function buildClockwiseStaircase(THREE, stairGroupByFloor, shellByFloor, colliders, lights) {
  const numSteps = 9;
  const xRunStart = 22.0;
  const xRunEnd = 16.5;
  const runLen = xRunStart - xRunEnd; // 5.5 ft
  const stepDepth = runLen / numSteps;

  for (let i = 0; i < FLOOR_KEYS.length; i++) {
    const key = FLOOR_KEYS[i];
    const grp = stairGroupByFloor[key];
    const y0 = FLOOR_Y[key];
    const h = i < 3 ? FLOOR_HEIGHTS[key] : 8.5;

    // West stairwell enclosure wall (X = 13.3..13.7, Z = 2.5..10.0)
    addBox(grp, colliders, 13.3, y0, 2.5, 0.4, h, 7.5, MATERIALS.wallWhite, {
      collide: true,
      tag: `stair-west-${key}`,
    });

    if (key === 'ground') {
      // 100% SOLID masonry wall backing Shop 2 (X = 13.5..24.5, Z = 9.8..10.2) — zero connection to shops!
      addBox(grp, colliders, 13.5, y0, 9.8, 11.0, h, 0.4, MATERIALS.wallWhite, {
        collide: true,
        tag: 'stair-south-ground',
      });
      // Ground marble base under stairs
      addBox(grp, null, 13.5, -0.45, 2.5, 11.05, 0.45, 7.5, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: false,
      });
    } else if (key === 'first' || key === 'second') {
      // Solid acoustic privacy wall separating Staircase from Living Hall / Family Lounge
      // with sleek high frosted glass transom strip (Y + 7.6 .. Y + 9.2) for soft indirect daylight
      addWallWithOpening(grp, colliders, {
        x1: 13.5, z1: 10.0, x2: 24.5, z2: 10.0, yBase: y0, height: h, thickness: 0.4,
        material: MATERIALS.wallWarm,
        openings: [{ offset: 1.5, width: 8.0, bottom: 7.6, height: 1.6, kind: 'glass' }],
      });
      // Upper East landing slab (X = 22.0..24.55, Z = 2.5..10.0)
      addBox(grp, null, 22.0, y0 - 0.48, 2.5, 2.55, 0.48, 7.5, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
    } else {
      // 3rd Floor Mumty Enclosure (Y = 32.0 .. 40.5)
      addBox(grp, null, 22.0, y0 - 0.48, 2.5, 2.55, 0.48, 7.5, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      // Safety glass railing preventing stepping down the South stairwell void on 3rd floor
      addBox(grp, colliders, 21.9, y0, 6.2, 0.14, 3.3, 3.6, MATERIALS.glass, {
        collide: true,
        castShadow: false,
        tag: 'stair-top-railing',
      });
      addBox(grp, null, 21.85, y0 + 3.3, 6.2, 0.24, 0.12, 3.6, MATERIALS.oakWood, { collide: false });
      // Solid Mumty South wall (X = 13.5..24.5, Z = 9.8..10.2) — exits East into Enclosed 3F Foyer!
      addBox(grp, colliders, 13.5, y0, 9.8, 11.0, h, 0.4, MATERIALS.wallWhite, {
        collide: true,
        tag: 'stair-south-third',
      });
      // Flat RCC Roof covering BOTH Stair Mumty (13.5..24.5) AND Enclosed 3F Foyer (24.5..30.5)!
      addBox(shellByFloor.roof, null, 13.25, y0 + h - 0.4, 2.2, 17.4, 0.55, 8.15, MATERIALS.wallWhite, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      const mcY = y0 + h + 0.14;
      const mcT = 0.24;
      addBox(shellByFloor.roof, null, 13.2, mcY, 2.15, 17.5, 0.12, mcT, MATERIALS.darkMetal, { collide: false });
      addBox(shellByFloor.roof, null, 13.2, mcY, 10.4 - mcT, 17.5, 0.12, mcT, MATERIALS.darkMetal, { collide: false });
      addBox(shellByFloor.roof, null, 13.2, mcY, 2.15, mcT, 0.12, 8.25, MATERIALS.darkMetal, { collide: false });
      addBox(shellByFloor.roof, null, 30.7 - mcT, mcY, 2.15, mcT, 0.12, 8.25, MATERIALS.darkMetal, { collide: false });
    }

    addCeilingLight(grp, lights, 19.0, y0 + h - 0.55, 6.25, 0.75, 0xfff0d8, 16);

    if (i < 3) {
      const y1 = FLOOR_Y[FLOOR_KEYS[i + 1]];
      const totalRise = y1 - y0;
      const halfRise = totalRise * 0.5;
      const yMid = y0 + halfRise;
      const stepRise = halfRise / numSteps;

      // Flight 1 (South, Z = 6.35..9.8, 3.45' wide), ascending WEST (X: 22.0 -> 16.5)
      for (let s = 0; s < numSteps; s++) {
        const sx = xRunStart - (s + 1) * stepDepth;
        const sy = y0 + s * stepRise;
        addBox(grp, null, sx, sy, 6.35, stepDepth + 0.04, stepRise, 3.45, MATERIALS.wallWarm, {
          collide: false,
          castShadow: true,
          receiveShadow: true,
        });
        addBox(grp, null, sx - 0.03, sy + stepRise - 0.09, 6.35, stepDepth + 0.06, 0.09, 3.45, MATERIALS.marbleFloor, {
          collide: false,
          castShadow: false,
          receiveShadow: true,
        });
      }

      // West Mid-Landing (X = 13.7..16.55, Z = 2.7..9.8, Y = yMid)
      addBox(grp, null, 13.7, yMid - 0.45, 2.7, 2.85, 0.45, 7.1, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      addBox(grp, null, 13.7, yMid + 1.35, 4.1, 0.12, 3.4, 4.3, MATERIALS.flutedWood, {
        collide: false,
      });

      // Flight 2 (North, Z = 2.7..6.15, 3.45' wide), ascending EAST (X: 16.5 -> 22.0)
      for (let s = 0; s < numSteps; s++) {
        const sx = xRunEnd + s * stepDepth;
        const sy = yMid + s * stepRise;
        addBox(grp, null, sx, sy, 2.7, stepDepth + 0.04, stepRise, 3.45, MATERIALS.wallWarm, {
          collide: false,
          castShadow: true,
          receiveShadow: true,
        });
        addBox(grp, null, sx - 0.02, sy + stepRise - 0.09, 2.7, stepDepth + 0.06, 0.09, 3.45, MATERIALS.marbleFloor, {
          collide: false,
          castShadow: false,
          receiveShadow: true,
        });
      }

      // Central glass divider spine between Flight 1 & Flight 2 (Z = 6.18..6.32, X = 16.6..21.9)
      addBox(grp, colliders, 16.6, y0, 6.18, 5.3, totalRise - 0.06, 0.14, MATERIALS.glass, {
        collide: true,
        castShadow: false,
        tag: `stair-divider-${key}`,
      });

      // Diagonal oak handrails strictly capped at floor cutaway plane
      const slopeAngle = Math.atan2(halfRise, runLen);
      const railLen = Math.hypot(runLen, halfRise);

      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.14, 0.18), MATERIALS.oakWood);
      rail1.position.set((xRunEnd + xRunStart) * 0.5, y0 + halfRise * 0.5 + 2.85, 6.32);
      rail1.rotation.z = -slopeAngle;
      grp.add(rail1);

      const rail2StartY = yMid + 2.85;
      const rail2EndY = y1 + 2.85;
      const rail2CutY = y1 - 0.1;
      const cutT = Math.max(0.05, Math.min(0.95, (rail2CutY - rail2StartY) / (rail2EndY - rail2StartY)));
      const lowerLen = railLen * cutT;
      const upperLen = railLen * (1 - cutT);
      const cutX = xRunEnd + runLen * cutT;

      const rail2Lower = new THREE.Mesh(new THREE.BoxGeometry(lowerLen, 0.14, 0.18), MATERIALS.oakWood);
      rail2Lower.position.set((xRunEnd + cutX) * 0.5, (rail2StartY + rail2CutY) * 0.5, 6.16);
      rail2Lower.rotation.z = slopeAngle;
      grp.add(rail2Lower);

      const upperGrp = stairGroupByFloor[FLOOR_KEYS[i + 1]];
      const rail2Upper = new THREE.Mesh(new THREE.BoxGeometry(upperLen, 0.14, 0.18), MATERIALS.oakWood);
      rail2Upper.position.set((cutX + xRunStart) * 0.5, (rail2CutY + rail2EndY) * 0.5, 6.16);
      rail2Upper.rotation.z = slopeAngle;
      upperGrp.add(rail2Upper);
    }
  }
}

/**
 * Builds the V3 WORKING ANIMATED MRL ELEVATOR (X: 30.5..36.0, Z: 2.5..8.5)
 * SECURITY DESIGN:
 * - Solid masonry walls on North (Z=2.5), East (X=35.8), and South (Z=8.4)
 * - Brushed-steel sliding doors open STRICTLY WEST (X = 30.7, Z = 3.75..7.25)
 *   into the Enclosed 6'-0" x 7'-6" Lift & Stair Foyer (X: 24.5..30.5, Z: 2.5..10.0)!
 * - Outsiders in Parking CANNOT touch the lift, and riders NEVER exit directly into any room!
 */
function buildAnimatedElevator(THREE, elevatorGroup, shellByFloor, colliders, dynamicColliders, lights) {
  const shaftXDoor = 30.7; // West-facing elevator portal plane!
  const shaftXMax = 36.0;
  const shaftZMin = 2.7;
  const shaftZMax = 8.5;
  const doorOpenZMin = 3.75;
  const doorOpenZMax = 7.25; // 3'-6" wide sliding door opening along Z!

  const landingDoors = [];

  for (let i = 0; i < FLOOR_KEYS.length; i++) {
    const key = FLOOR_KEYS[i];
    const y0 = FLOOR_Y[key];
    const h = i < 3 ? FLOOR_HEIGHTS[key] : 9.0;
    const fGrp = new THREE.Group();
    fGrp.name = `elevator-shaft-${key}`;
    elevatorGroup.add(fGrp);

    // East solid shaft wall (X = 35.66..36.02, Z = 2.7..8.5)
    addBox(fGrp, colliders, shaftXMax - 0.34, y0, shaftZMin, 0.36, h, shaftZMax - shaftZMin, MATERIALS.wallWarm, {
      collide: true,
      tag: `lift-east-${key}`,
    });

    // South solid shaft wall (Z = 8.16..8.52, X = 30.5..36.0) — 100% solid barrier facing Parking / Dining / Dressing!
    addBox(fGrp, colliders, 30.5, y0, shaftZMax - 0.34, shaftXMax - 30.5, h, 0.36, MATERIALS.wallWarm, {
      collide: true,
      tag: `lift-south-${key}`,
    });

    // Short solid South-East foyer return wall closing X = 30.5 from Z = 8.5 to Z = 10.0!
    addBox(fGrp, colliders, 30.32, y0, 8.5, 0.36, i < 3 ? h : 8.5, 1.5, MATERIALS.wallWarm, {
      collide: true,
      tag: `foyer-se-return-${key}`,
    });

    // West shaft portal wall (X = 30.7, Z = 2.5..8.5) with 3'-6" sliding door opening at Z = 3.75..7.25
    addWallWithOpening(fGrp, colliders, {
      x1: shaftXDoor,
      z1: 2.5,
      x2: shaftXDoor,
      z2: 8.5,
      yBase: y0,
      height: h,
      thickness: 0.34,
      material: MATERIALS.travertine,
      openings: [{ offset: 1.25, width: 3.5, bottom: 0, height: 7.4, kind: 'door' }],
    });

    // Brushed steel elevator portal trim (facing West into Foyer at X = 30.52)
    addBox(fGrp, null, shaftXDoor - 0.22, y0, doorOpenZMin - 0.1, 0.12, 7.5, 0.14, MATERIALS.brushedSteel, { collide: false });
    addBox(fGrp, null, shaftXDoor - 0.22, y0, doorOpenZMax - 0.04, 0.12, 7.5, 0.14, MATERIALS.brushedSteel, { collide: false });
    addBox(fGrp, null, shaftXDoor - 0.22, y0 + 7.4, doorOpenZMin - 0.1, 0.12, 0.2, 3.7, MATERIALS.brushedSteel, { collide: false });

    // Glowing digital floor indicator above door (centered at Z = 5.5)
    addBox(fGrp, null, shaftXDoor - 0.24, y0 + 7.85, 4.95, 0.08, 0.42, 1.1, MATERIALS.darkMetal, { collide: false });
    addBox(fGrp, null, shaftXDoor - 0.28, y0 + 7.98, 5.2, 0.04, 0.16, 0.6, MATERIALS.goldGlow, { collide: false });

    // Call button panel beside door (Z = 7.55)
    addBox(fGrp, null, shaftXDoor - 0.24, y0 + 3.4, 7.45, 0.08, 0.72, 0.28, MATERIALS.brushedSteel, { collide: false });
    addBox(fGrp, null, shaftXDoor - 0.28, y0 + 3.75, 7.53, 0.04, 0.12, 0.12, MATERIALS.goldGlow, { collide: false });

    // Animated brushed-steel landing door leaves (sliding along Z!)
    const leafW = 1.74;
    const leafH = 7.36;
    const northLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.12, leafH, leafW), MATERIALS.brushedSteel);
    northLeaf.position.set(shaftXDoor, y0 + leafH * 0.5, doorOpenZMin + leafW * 0.5);
    fGrp.add(northLeaf);

    const southLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.12, leafH, leafW), MATERIALS.brushedSteel);
    southLeaf.position.set(shaftXDoor, y0 + leafH * 0.5, doorOpenZMax - leafW * 0.5);
    fGrp.add(southLeaf);

    const doorCollider = {
      minX: shaftXDoor - 0.22,
      maxX: shaftXDoor + 0.22,
      minY: y0,
      maxY: y0 + 7.4,
      minZ: doorOpenZMin - 0.05,
      maxZ: doorOpenZMax + 0.05,
      active: i !== 0,
      tag: `lift-door-${key}`,
    };
    dynamicColliders.push(doorCollider);

    landingDoors.push({
      floorIndex: i,
      key,
      y0,
      group: fGrp,
      northLeaf,
      southLeaf,
      closedNorthZ: doorOpenZMin + leafW * 0.5,
      closedSouthZ: doorOpenZMax - leafW * 0.5,
      openOffset: 1.48,
      collider: doorCollider,
    });
  }

  // MRL Lift Top Roof Cap (Y = 41.0..41.55)
  addBox(shellByFloor.roof, null, 30.45, FLOOR_Y.third + 9.0, 2.2, 5.75, 0.55, 6.45, MATERIALS.wallWhite, {
    collide: false,
    castShadow: true,
    receiveShadow: true,
  });
  const lcY = FLOOR_Y.third + 9.54;
  const lcT = 0.22;
  addBox(shellByFloor.roof, null, 30.4, lcY, 2.15, 5.85, 0.12, lcT, MATERIALS.darkMetal, { collide: false });
  addBox(shellByFloor.roof, null, 30.4, lcY, 8.7 - lcT, 5.85, 0.12, lcT, MATERIALS.darkMetal, { collide: false });
  addBox(shellByFloor.roof, null, 30.4, lcY, 2.15, lcT, 0.12, 6.55, MATERIALS.darkMetal, { collide: false });
  addBox(shellByFloor.roof, null, 36.25 - lcT, lcY, 2.15, lcT, 0.12, 6.55, MATERIALS.darkMetal, { collide: false });

  // === Moving Elevator Cab (X = 30.92..35.62, Z = 2.82..8.12) ===
  const cab = new THREE.Group();
  cab.name = 'elevator-cab';
  elevatorGroup.add(cab);

  const cabMinX = 30.92;
  const cabW = 4.7;
  const cabMinZ = 2.82;
  const cabD = 5.3;
  const cabH = 7.8;

  // Cab floor & ceiling
  addBox(cab, null, cabMinX, -0.25, cabMinZ, cabW, 0.25, cabD, MATERIALS.marbleFloor, { collide: false });
  addBox(cab, null, cabMinX, cabH, cabMinZ, cabW, 0.28, cabD, MATERIALS.darkWood, { collide: false });
  addBox(cab, null, cabMinX + 0.5, cabH - 0.05, cabMinZ + 0.5, cabW - 1.0, 0.08, cabD - 1.0, MATERIALS.warmGlow, {
    collide: false,
  });

  // Cab interior walls (North & South fluted wood, East rear dark wood + backlit mirror & brass rail)
  addBox(cab, null, cabMinX, 0, cabMinZ, cabW, cabH, 0.12, MATERIALS.flutedWood, { collide: false });
  addBox(cab, null, cabMinX, 0, cabMinZ + cabD - 0.12, cabW, cabH, 0.12, MATERIALS.flutedWood, { collide: false });
  addBox(cab, null, cabMinX + cabW - 0.12, 0, cabMinZ, 0.12, cabH, cabD, MATERIALS.darkWood, { collide: false });
  // East rear mirror + brass handrail
  addBox(cab, null, cabMinX + cabW - 0.17, 2.2, cabMinZ + 0.75, 0.05, 4.6, cabD - 1.5, MATERIALS.mirror, { collide: false });
  addBox(cab, null, cabMinX + cabW - 0.34, 3.0, cabMinZ + 0.6, 0.12, 0.12, cabD - 1.2, MATERIALS.brass, { collide: false });
  // Interior COP buttons on South inner wall
  addBox(cab, null, cabMinX + 1.3, 2.8, cabMinZ + cabD - 0.18, 0.65, 2.2, 0.08, MATERIALS.brushedSteel, { collide: false });
  for (let b = 0; b < 4; b++) {
    addBox(cab, null, cabMinX + 1.54, 3.2 + b * 0.36, cabMinZ + cabD - 0.21, 0.16, 0.16, 0.05, MATERIALS.goldGlow, {
      collide: false,
    });
  }

  // Cab inner sliding doors (West face at X = cabMinX + 0.06, sliding along Z!)
  const cabNorthDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 7.35, 1.74), MATERIALS.brushedSteel);
  cabNorthDoor.position.set(cabMinX + 0.06, 3.675, doorOpenZMin + 0.87);
  cab.add(cabNorthDoor);

  const cabSouthDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 7.35, 1.74), MATERIALS.brushedSteel);
  cabSouthDoor.position.set(cabMinX + 0.06, 3.675, doorOpenZMax - 0.87);
  cab.add(cabSouthDoor);

  const cabDoorCollider = {
    minX: cabMinX - 0.12,
    maxX: cabMinX + 0.22,
    minY: 0,
    maxY: 7.4,
    minZ: doorOpenZMin - 0.05,
    maxZ: doorOpenZMax + 0.05,
    active: false,
    tag: 'lift-cab-door',
  };
  dynamicColliders.push(cabDoorCollider);

  const cabLightSpec = {
    isLightSpec: true,
    position: new THREE.Vector3(33.25, 7.0, 5.5),
    intensity: 0.9,
    color: 0xfff0d4,
    distance: 14,
    visible: true,
    group: cab,
  };
  lights.push(cabLightSpec);

  // === Elevator State Machine ===
  let currentFloorIdx = 0;
  let targetFloorIdx = 0;
  let visibleMaxIdx = 3;
  let cabY = FLOOR_Y.ground;
  let state = 'idle_open';
  let doorOpen = 1.0;
  const doorSpeed = 2.4;
  const travelSpeed = 7.2;

  function updateCabVisibility() {
    const maxVisibleY = FLOOR_Y[FLOOR_KEYS[visibleMaxIdx]];
    const showCab = cabY <= maxVisibleY + 1.5;
    cab.visible = showCab;
    cabLightSpec.visible = showCab;
  }

  function resolveFloorIndex(val) {
    if (typeof val === 'number' && val >= 0 && val <= 3) return Math.round(val);
    const s = String(val).toLowerCase();
    if (s === 'g' || s === '0' || s === 'ground') return 0;
    if (s === '1' || s === '1f' || s === 'first') return 1;
    if (s === '2' || s === '2f' || s === 'second') return 2;
    if (s === '3' || s === '3f' || s === 'third') return 3;
    return currentFloorIdx;
  }

  function applyDoorPositions() {
    const shift = doorOpen * 1.48;
    cabNorthDoor.position.z = doorOpenZMin + 0.87 - shift;
    cabSouthDoor.position.z = doorOpenZMax - 0.87 + shift;
    cabDoorCollider.minY = cabY;
    cabDoorCollider.maxY = cabY + 7.4;
    cabDoorCollider.active = doorOpen < 0.7;

    for (const ld of landingDoors) {
      const isAtFloor = Math.abs(cabY - ld.y0) < 0.15;
      const openAmt = isAtFloor ? doorOpen : 0;
      const lShift = openAmt * ld.openOffset;
      ld.northLeaf.position.z = ld.closedNorthZ - lShift;
      ld.southLeaf.position.z = ld.closedSouthZ + lShift;
      ld.collider.active = !(isAtFloor && doorOpen > 0.7);
    }
  }

  applyDoorPositions();
  updateCabVisibility();

  const elevator = {
    goToFloor(floor) {
      const idx = resolveFloorIndex(floor);
      targetFloorIdx = idx;
      if (idx === currentFloorIdx && state === 'idle_open') {
        return FLOOR_KEYS[idx];
      }
      if (state === 'idle_open' || state === 'opening') {
        state = 'closing';
      }
      return FLOOR_KEYS[idx];
    },
    callToFloor(floor) {
      return this.goToFloor(floor);
    },
    cycleFloor() {
      const next = (targetFloorIdx + 1) % 4;
      return this.goToFloor(next);
    },
    update(dt) {
      const clampedDt = Math.min(dt, 0.1);
      const targetY = FLOOR_Y[FLOOR_KEYS[targetFloorIdx]];

      if (state === 'closing') {
        doorOpen = Math.max(0, doorOpen - doorSpeed * clampedDt);
        if (doorOpen <= 0.001) {
          doorOpen = 0;
          if (Math.abs(cabY - targetY) > 0.02) {
            state = 'moving';
          } else {
            state = 'opening';
          }
        }
      } else if (state === 'moving') {
        const diff = targetY - cabY;
        const step = travelSpeed * clampedDt;
        if (Math.abs(diff) <= step) {
          cabY = targetY;
          currentFloorIdx = targetFloorIdx;
          state = 'opening';
        } else {
          cabY += Math.sign(diff) * step;
          let nearest = 0;
          let bestDist = Infinity;
          for (let i = 0; i < 4; i++) {
            const dist = Math.abs(cabY - FLOOR_Y[FLOOR_KEYS[i]]);
            if (dist < bestDist) {
              bestDist = dist;
              nearest = i;
            }
          }
          currentFloorIdx = nearest;
        }
      } else if (state === 'opening') {
        doorOpen = Math.min(1, doorOpen + doorSpeed * clampedDt);
        if (doorOpen >= 0.999) {
          doorOpen = 1;
          state = 'idle_open';
        }
      }

      cab.position.y = cabY;
      cabLightSpec.position.y = cabY + 7.0;
      applyDoorPositions();
      updateCabVisibility();
    },
    getCabY: () => cabY,
    getCurrentFloor: () => FLOOR_KEYS[currentFloorIdx],
    getTargetFloor: () => FLOOR_KEYS[targetFloorIdx],
    getFloorIndex: () => currentFloorIdx,
    getState: () => state,
    isDoorOpen: () => doorOpen > 0.7,
    isPlayerInside(x, y, z) {
      return x >= 30.85 && x <= 35.65 && z >= 2.75 && z <= 8.15 && Math.abs(y - cabY) < 2.5;
    },
    setFloorVisibility(maxFloorIdx) {
      visibleMaxIdx = Math.max(0, Math.min(3, maxFloorIdx));
      for (const ld of landingDoors) {
        ld.group.visible = ld.floorIndex <= visibleMaxIdx;
      }
      updateCabVisibility();
    },
  };

  return elevator;
}

/**
 * Computes walkable elevation inside the V3 Clockwise Dog-Legged Staircase (X: 13.5..24.5, Z: 2.5..10.0).
 */
export function getStairSupportY(x, z, currentY) {
  if (x < 13.55 || x > 24.55 || z < 2.65 || z > 9.95) return null;

  const candidates = [];

  // East Floor Landings (X: 21.85 .. 24.55)
  if (x >= 21.85) {
    candidates.push(FLOOR_Y.ground, FLOOR_Y.first, FLOOR_Y.second, FLOOR_Y.third);
  }

  // West Mid-Landings (X: 13.55 .. 16.65)
  if (x <= 16.65) {
    candidates.push(
      (FLOOR_Y.ground + FLOOR_Y.first) * 0.5,
      (FLOOR_Y.first + FLOOR_Y.second) * 0.5,
      (FLOOR_Y.second + FLOOR_Y.third) * 0.5
    );
  }

  // Flight 1 (South, Z >= 6.2, ascending West from X=22.0 -> 16.5)
  if (x >= 16.4 && x <= 22.1 && z >= 6.2) {
    const t = Math.max(0, Math.min(1, (22.0 - x) / 5.5));
    for (let i = 0; i < 3; i++) {
      const y0 = FLOOR_Y[FLOOR_KEYS[i]];
      const y1 = FLOOR_Y[FLOOR_KEYS[i + 1]];
      candidates.push(y0 + t * (y1 - y0) * 0.5);
    }
  }

  // Flight 2 (North, Z <= 6.25, ascending East from X=16.5 -> 22.0)
  if (x >= 16.4 && x <= 22.1 && z <= 6.25) {
    const t = Math.max(0, Math.min(1, (x - 16.5) / 5.5));
    for (let i = 0; i < 3; i++) {
      const y0 = FLOOR_Y[FLOOR_KEYS[i]];
      const y1 = FLOOR_Y[FLOOR_KEYS[i + 1]];
      const yMid = (y0 + y1) * 0.5;
      candidates.push(yMid + t * (y1 - y0) * 0.5);
    }
  }

  if (candidates.length === 0) return null;

  let best = null;
  let bestDist = Infinity;
  for (const cy of candidates) {
    const diff = cy - currentY;
    if (diff >= -3.8 && diff <= 2.6) {
      const d = Math.abs(diff);
      if (d < bestDist) {
        bestDist = d;
        best = cy;
      }
    }
  }
  return best;
}

export function buildCoreAndExterior(THREE, helpers) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'core-and-exterior';

  const exteriorGroup = new THREE.Group();
  exteriorGroup.name = 'exterior-street-and-neighbors';
  rootGroup.add(exteriorGroup);

  const shellByFloor = {
    ground: new THREE.Group(),
    first: new THREE.Group(),
    second: new THREE.Group(),
    third: new THREE.Group(),
    roof: new THREE.Group(),
  };
  for (const [k, g] of Object.entries(shellByFloor)) {
    g.name = `shell-${k}`;
    rootGroup.add(g);
  }

  const stairGroupByFloor = {
    ground: new THREE.Group(),
    first: new THREE.Group(),
    second: new THREE.Group(),
    third: new THREE.Group(),
  };
  for (const [k, g] of Object.entries(stairGroupByFloor)) {
    g.name = `stairs-${k}`;
    rootGroup.add(g);
  }

  const elevatorGroup = new THREE.Group();
  elevatorGroup.name = 'mrl-elevator';
  rootGroup.add(elevatorGroup);

  const colliders = [];
  const dynamicColliders = [];
  const lights = [];

  buildStreetAndNeighbors(THREE, exteriorGroup, colliders, lights);
  buildShellAndFacade(THREE, shellByFloor, colliders, lights);
  buildClockwiseStaircase(THREE, stairGroupByFloor, shellByFloor, colliders, lights);
  const elevator = buildAnimatedElevator(THREE, elevatorGroup, shellByFloor, colliders, dynamicColliders, lights);

  const roomZones = [];
  for (const key of FLOOR_KEYS) {
    roomZones.push(
      {
        name: key === 'third' ? 'Staircase Mumty (Clockwise)' : 'Clockwise Staircase (Enclosed)',
        floor: key,
        x: 13.5,
        z: 2.5,
        w: 11.0,
        d: 7.5,
        vastu: 'N-NW (Clockwise Ascent) ✓',
      },
      {
        name: 'MRL Elevator (6-Pax · Opens West Into Foyer)',
        floor: key,
        x: 30.5,
        z: 2.5,
        w: 5.5,
        d: 6.0,
        vastu: 'North-Center (Enclosed Security) ★',
      }
    );
  }

  return {
    rootGroup,
    exteriorGroup,
    shellByFloor,
    stairGroupByFloor,
    elevatorGroup,
    colliders,
    dynamicColliders,
    lights,
    elevator,
    roomZones,
    getStairSupportY,
  };
}
