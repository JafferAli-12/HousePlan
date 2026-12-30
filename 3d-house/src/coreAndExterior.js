import { FLOOR_Y, MATERIALS, addBox, addWallWithOpening, addPlant, addCeilingLight } from './helpers.js';

const FLOOR_KEYS = ['ground', 'first', 'second', 'third'];
const FLOOR_HEIGHTS = {
  ground: 11.0,
  first: 10.5,
  second: 10.5,
  third: 10.5,
};

// Columns from plan-data.json (y in plan-data maps to z in 3D)
const RCC_COLUMNS = [
  { x: 0.4, z: 0.4, upToThird: true },
  { x: 14.5, z: 0.4, upToThird: true },
  { x: 27.0, z: 0.4, upToThird: true },
  { x: 32.5, z: 0.4, upToThird: true },
  { x: 44.6, z: 0.4, upToThird: false },
  { x: 0.4, z: 7.0, upToThird: true },
  { x: 14.5, z: 7.0, upToThird: true },
  { x: 27.0, z: 7.2, upToThird: true },
  { x: 32.5, z: 6.5, upToThird: true },
  { x: 44.6, z: 6.5, upToThird: false },
  { x: 0.4, z: 22.5, upToThird: true },
  { x: 13.5, z: 22.5, upToThird: true },
  { x: 27.0, z: 22.5, upToThird: false },
  { x: 44.6, z: 22.5, upToThird: false },
];

function addStreetTree(THREE, group, x, y, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, y, z);
  tree.scale.setScalar(scale);

  // Tree pit curb
  const pit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 3.2), MATERIALS.concrete);
  pit.position.y = 0.175;
  pit.receiveShadow = true;
  tree.add(pit);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 2.6), MATERIALS.soil);
  soil.position.y = 0.19;
  tree.add(soil);

  // Trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 9.5, 8), MATERIALS.bark);
  trunk.position.y = 4.75;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Layered tropical canopy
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

  // Main building volume
  addBox(group, colliders, x, 0, z, w, totalH, d, wallMat, { collide: true, tag: 'neighbor' });

  // Roof parapet
  const paraH = 3.2;
  addBox(group, null, x, totalH, z, w, paraH, 0.7, wallMat);
  addBox(group, null, x, totalH, z + d - 0.7, w, paraH, 0.7, wallMat);
  addBox(group, null, x, totalH, z, 0.7, paraH, d, wallMat);
  addBox(group, null, x + w - 0.7, totalH, z, 0.7, paraH, d, wallMat);

  // Small rooftop water tank for Indian urban realism
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 4.4, 12), MATERIALS.ceramicWhite);
  tank.position.set(x + w * 0.35, totalH + 2.2, z + d * 0.3);
  tank.castShadow = true;
  group.add(tank);

  if (!hasFrontFacade) return;

  const frontZ = z + d;
  // Floor bands, recessed balconies, wrought-iron railings, windows & AC units on South front
  for (let f = 1; f < floors; f++) {
    const fy = f * floorH;
    // Balcony slab
    addBox(group, null, x + 0.4, fy - 0.45, frontZ, w - 0.8, 0.55, 2.8, trimMat);
    // Wrought-iron balcony railing
    addBox(group, null, x + 0.5, fy + 2.9, frontZ + 2.55, w - 1.0, 0.14, 0.14, MATERIALS.darkMetal);
    for (let bx = x + 1.0; bx < x + w - 0.8; bx += 1.4) {
      addBox(group, null, bx, fy + 0.1, frontZ + 2.58, 0.08, 2.85, 0.08, MATERIALS.darkMetal, { castShadow: false });
    }
    // Timber framed windows
    const winPositions = [x + w * 0.25, x + w * 0.68];
    for (const wx of winPositions) {
      addBox(group, null, wx - 2.4, fy + 2.0, frontZ - 0.15, 4.8, 5.2, 0.35, MATERIALS.darkWood);
      addBox(group, null, wx - 2.0, fy + 2.4, frontZ + 0.02, 4.0, 4.4, 0.12, MATERIALS.tintedGlass, { castShadow: false });
      // Chajja sunshade above window
      addBox(group, null, wx - 2.7, fy + 7.2, frontZ, 5.4, 0.28, 1.2, trimMat);
    }
    // AC outdoor unit on facade
    addBox(group, null, x + w - 3.2, fy + 1.8, frontZ + 0.1, 2.3, 1.6, 1.0, MATERIALS.ceramicWhite);
    addBox(group, null, x + w - 2.8, fy + 2.1, frontZ + 1.08, 1.1, 1.0, 0.06, MATERIALS.darkMetal);
  }

  // Ground floor compound wall & iron gate along South street line
  addBox(group, colliders, x, 0, frontZ + 1.0, w * 0.45, 5.0, 0.65, wallMat, { collide: true, tag: 'neighbor-wall' });
  addBox(group, colliders, x + w * 0.82, 0, frontZ + 1.0, w * 0.18, 5.0, 0.65, wallMat, { collide: true, tag: 'neighbor-wall' });
  // Iron driveway gate
  addBox(group, colliders, x + w * 0.45, 0.2, frontZ + 1.2, w * 0.37, 4.6, 0.2, MATERIALS.darkMetal, { collide: true, tag: 'neighbor-gate' });
}

function buildStreetAndNeighbors(THREE, exteriorGroup, colliders, lights) {
  // Large base terrain plane under everything so no void ever appears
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

  // Subtle driveway ramp across curb at SE Parking Gate (X = 27..45)
  addBox(exteriorGroup, null, 27.0, -0.35, 30.8, 18.0, 0.26, 1.4, MATERIALS.graniteFloor, {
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

  // Dashed white road centerline at Z = 54.3
  for (let rx = -42; rx < 88; rx += 10) {
    addBox(exteriorGroup, null, rx, -0.41, 54.1, 5.2, 0.03, 0.42, MATERIALS.roadLineWhite, {
      collide: false,
      castShadow: false,
      receiveShadow: false,
    });
  }
  // Yellow road shoulder lines
  addBox(exteriorGroup, null, -50, -0.41, 33.0, 146, 0.03, 0.32, MATERIALS.roadLineYellow, {
    collide: false,
    castShadow: false,
  });
  addBox(exteriorGroup, null, -50, -0.41, 75.3, 146, 0.03, 0.32, MATERIALS.roadLineYellow, {
    collide: false,
    castShadow: false,
  });

  // Opposite sidewalk across 45 ft road
  addBox(exteriorGroup, null, -50, -0.45, 76.8, 146, 0.32, 6.0, MATERIALS.sidewalk, {
    collide: false,
    castShadow: false,
    receiveShadow: true,
  });

  // Street trees flanking the property (keeping 45 ft house facade completely unobstructed!)
  addStreetTree(THREE, exteriorGroup, -7.5, -0.15, 29.2, 1.0);
  addStreetTree(THREE, exteriorGroup, -23.0, -0.15, 29.2, 0.92);
  addStreetTree(THREE, exteriorGroup, 52.5, -0.15, 29.2, 1.05);
  addStreetTree(THREE, exteriorGroup, 68.0, -0.15, 29.2, 0.95);
  // Across the street trees
  addStreetTree(THREE, exteriorGroup, 4.0, -0.15, 79.5, 1.08);
  addStreetTree(THREE, exteriorGroup, 38.0, -0.15, 79.5, 1.0);

  // Streetlamps
  addStreetLamp(THREE, exteriorGroup, lights, -2.5, -0.15, 30.8, 1);
  addStreetLamp(THREE, exteriorGroup, lights, 47.5, -0.15, 30.8, 1);
  addStreetLamp(THREE, exteriorGroup, lights, 22.5, -0.15, 77.6, -1);

  // Adjoining neighboring Indian houses tightly flanking West, East & North
  buildNeighborHouse(THREE, exteriorGroup, colliders, {
    x: -26.5,
    z: 0.0,
    w: 26.0,
    d: 24.2,
    floors: 3,
    wallMat: MATERIALS.neighborStuccoA,
    trimMat: MATERIALS.wallWarm,
    hasFrontFacade: true,
  });

  buildNeighborHouse(THREE, exteriorGroup, colliders, {
    x: 45.5,
    z: 0.0,
    w: 26.0,
    d: 24.2,
    floors: 3,
    wallMat: MATERIALS.neighborStuccoB,
    trimMat: MATERIALS.wallWarm,
    hasFrontFacade: true,
  });

  buildNeighborHouse(THREE, exteriorGroup, colliders, {
    x: -18.0,
    z: -22.5,
    w: 81.0,
    d: 22.0,
    floors: 3,
    wallMat: MATERIALS.neighborStuccoC,
    trimMat: MATERIALS.concrete,
    hasFrontFacade: false,
  });

  // Neat sidewalk potted palms at the house front corners
  addPlant(exteriorGroup, -0.6, -0.15, 26.9, 1.15);
  addPlant(exteriorGroup, 45.5, -0.15, 26.9, 1.15);
}

/**
 * Builds the exterior perimeter shell, RCC columns, cantilevered balcony slabs & soffits,
 * glass railings, travertine piers, and SE vertical wooden louvers — organized per floor
 * so Floor Cutaway mode hides upper shells cleanly.
 */
function buildShellAndFacade(THREE, shellByFloor, colliders, lights) {
  for (const key of FLOOR_KEYS) {
    const grp = shellByFloor[key];
    const y0 = FLOOR_Y[key];
    const h = FLOOR_HEIGHTS[key];
    const isThird = key === 'third';

    // === 1. Exterior Perimeter Structural Walls (West X=0, North Z=0, East X=45) ===
    // West wall (-0.35..0.25)
    const westZEnd = key === 'ground' ? 24.0 : 22.5;
    addBox(grp, colliders, -0.35, y0, -0.35, 0.6, h, westZEnd + 0.35, MATERIALS.wallWhite, {
      collide: true,
      tag: `ext-west-${key}`,
    });
    if (isThird) {
      // Low side parapet wall on SW deck (Z=22.5..26.0)
      addBox(grp, colliders, -0.35, y0, 22.5, 0.6, 3.5, 3.5, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-west-deck-third',
      });
    }

    // North wall (Z=-0.35..0.25)
    if (!isThird) {
      addBox(grp, colliders, -0.35, y0, -0.35, 45.7, h, 0.6, MATERIALS.wallWhite, {
        collide: true,
        tag: `ext-north-${key}`,
      });
    } else {
      // 3rd floor North wall: Penthouse/Bath/Closet full height, Mumty/Lift 8.5ft, NE Zen 4ft parapet
      addBox(grp, colliders, -0.35, y0, -0.35, 15.1, h, 0.6, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-north-third-sw',
      });
      addBox(grp, colliders, 14.75, y0, -0.35, 18.0, 8.5, 0.6, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-north-third-core',
      });
      addBox(grp, colliders, 32.75, y0, -0.35, 12.6, 4.0, 0.6, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-north-third-ne',
      });
    }

    // East wall (X=44.75..45.35)
    if (!isThird) {
      addBox(grp, colliders, 44.75, y0, -0.35, 0.6, h, 26.25, MATERIALS.wallWhite, {
        collide: true,
        tag: `ext-east-${key}`,
      });
    } else {
      // 3rd floor East parapet wall (4 ft privacy parapet keeping East/SE terrace open to morning light!)
      addBox(grp, colliders, 44.75, y0, -0.35, 0.6, 4.0, 26.25, MATERIALS.wallWhite, {
        collide: true,
        tag: 'ext-east-third',
      });
    }

    // === 2. RCC Structural Columns per plan-data.json ===
    for (const col of RCC_COLUMNS) {
      if (isThird && !col.upToThird) continue;
      const colH = isThird && col.x >= 14.0 && col.z <= 8.0 ? 8.5 : h;
      const sz = 0.68;
      // Columns on boundary walls merge cleanly; interior columns provide visual structure
      addBox(grp, colliders, col.x - sz * 0.5, y0, col.z - sz * 0.5, sz, colH, sz, MATERIALS.wallWarm, {
        collide: col.x > 0.6 && col.x < 44.2 && col.z > 0.6,
        tag: `column-${key}`,
      });
    }

    // === 3. Cantilevered Front Balcony Fascia Slabs, Dark Metal Trim & Wooden Soffits ===
    if (key === 'first' || key === 'second' || key === 'third') {
      // Architectural white slab fascia along South edge (Z = 22.4 .. 26.15)
      addBox(grp, null, -0.35, y0 - 0.52, 22.4, 45.7, 0.48, 3.75, MATERIALS.wallWhite, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      // Sleek charcoal metal drip-edge trim along front facade
      addBox(grp, null, -0.4, y0 - 0.58, 25.95, 45.8, 0.18, 0.25, MATERIALS.darkMetal, {
        collide: false,
      });
      // Warm timber wooden soffit cladding underneath balcony overhang
      addBox(grp, null, 0.0, y0 - 0.56, 22.5, 45.0, 0.06, 3.45, MATERIALS.oakWood, {
        collide: false,
        castShadow: false,
      });
      // Recessed warm soffit downlights along front balcony overhang
      for (const lx of [5.5, 14.0, 22.5, 31.0, 39.5]) {
        addCeilingLight(grp, lights, lx, y0 - 0.56, 24.4, 0.55, 0xffdfb0, 14);
      }
    }

    // === 4. Front Facade Glass Railings, Travertine Piers & SE Wooden Louvers (1st & 2nd Floors) ===
    if (key === 'first' || key === 'second') {
      // Toughened glass balcony railing along South edge (Z = 25.82)
      addBox(grp, colliders, 0.25, y0 + 0.1, 25.78, 44.5, 3.25, 0.1, MATERIALS.glass, {
        collide: true,
        castShadow: false,
        tag: `balcony-railing-${key}`,
      });
      // Slim dark-metal top handrail + base shoe
      addBox(grp, null, 0.2, y0 + 3.32, 25.72, 44.6, 0.14, 0.22, MATERIALS.darkMetal, { collide: false });
      addBox(grp, null, 0.2, y0, 25.74, 44.6, 0.14, 0.18, MATERIALS.darkMetal, { collide: false });
      // Vertical railing posts
      for (let rx = 0.4; rx <= 44.6; rx += 7.3) {
        addBox(grp, null, rx - 0.06, y0, 25.76, 0.12, 3.35, 0.14, MATERIALS.darkMetal, { collide: false });
      }
      // Side glass returns at West balcony end (X = 0.25, Z = 22.5..25.8)
      addBox(grp, colliders, 0.15, y0, 22.5, 0.16, 3.35, 3.35, MATERIALS.glass, {
        collide: true,
        castShadow: false,
      });

      // Signature Travertine Stone Cladding Piers on South Facade
      for (const px of [13.1, 26.6]) {
        addBox(grp, null, px, y0, 22.42, 1.35, h - 0.5, 0.42, MATERIALS.travertine, { collide: false });
        // Warm architectural wall sconce on pier
        addBox(grp, null, px + 0.55, y0 + 5.6, 22.84, 0.24, 0.65, 0.22, MATERIALS.darkMetal, { collide: false });
        addBox(grp, null, px + 0.59, y0 + 5.52, 22.88, 0.16, 0.82, 0.14, MATERIALS.warmGlow, { collide: false });
      }

      // Signature SE Vertical Wooden Louver Screen (X = 38.0 .. 44.6, Z = 25.55 .. 26.05)
      const louverCount = 13;
      const louverSpan = 6.4;
      for (let i = 0; i < louverCount; i++) {
        const lx = 38.1 + (i / (louverCount - 1)) * louverSpan;
        addBox(grp, null, lx, y0 - 0.45, 25.55, 0.22, h + 0.05, 0.48, MATERIALS.darkWood, {
          collide: false,
          castShadow: true,
        });
      }
      // Crisp white architectural vertical frame fin on SE corner edge
      addBox(grp, null, 44.75, y0 - 0.45, 25.3, 0.62, h + 0.05, 0.85, MATERIALS.wallWhite, { collide: false });
    }

    // SE louver continuation into 3rd floor parapet height (matches elevation render!)
    if (isThird) {
      const louverCount = 13;
      const louverSpan = 6.4;
      for (let i = 0; i < louverCount; i++) {
        const lx = 38.1 + (i / (louverCount - 1)) * louverSpan;
        addBox(grp, null, lx, y0 - 0.45, 25.55, 0.22, 4.15, 0.48, MATERIALS.darkWood, {
          collide: false,
          castShadow: true,
        });
      }
      addBox(grp, null, 44.75, y0 - 0.45, 25.3, 0.62, 4.2, 0.85, MATERIALS.wallWhite, { collide: false });
    }
  }

  // Ground floor subtle exterior soffit band under 1st floor overhang (Z=24..26)
  addBox(shellByFloor.ground, null, -0.35, 0, 25.8, 0.6, 10.5, 0.35, MATERIALS.wallWhite, { collide: false });
}

/**
 * Builds the WALKABLE CLOCKWISE DOG-LEGGED STAIRCASE (X: 14.5..27.0, Z: 0.3..7.0)
 * connecting all 4 floors:
 * - Enter at East/South Landing (X = 24.0..27.0, Z = 3.8..6.8)
 * - Flight 1 ascends WEST (X: 24.0 -> 17.5, Z = 3.8..6.85) to Mid-Landing (X = 14.65..17.5)
 * - Turn RIGHT / NORTH (Clockwise!) across Mid-Landing (Z = 5.3 -> 2.0)
 * - Flight 2 ascends EAST (X: 17.5 -> 24.0, Z = 0.35..3.4) to Upper Floor Landing (X = 24.0..27.0)
 */
function buildClockwiseStaircase(THREE, stairGroupByFloor, shellByFloor, colliders, lights) {
  const numSteps = 9;
  const xRunStart = 24.0;
  const xRunEnd = 17.5;
  const runLen = xRunStart - xRunEnd; // 6.5 ft
  const stepDepth = runLen / numSteps;

  // Build stairwell walls & landings per floor
  for (let i = 0; i < FLOOR_KEYS.length; i++) {
    const key = FLOOR_KEYS[i];
    const grp = stairGroupByFloor[key];
    const y0 = FLOOR_Y[key];
    const h = i < 3 ? FLOOR_HEIGHTS[key] : 8.5; // 3rd floor Mumty height = 8.5 ft

    // West stairwell enclosure wall (X = 14.5, Z = 0.25..7.0)
    addBox(grp, colliders, 14.3, y0, 0.25, 0.38, h, 6.75, MATERIALS.wallWhite, {
      collide: true,
      tag: `stair-west-${key}`,
    });

    // South stairwell wall (Z = 6.9, X = 14.5..23.85) — leaves X = 23.85..27.0 WIDE OPEN!
    if (key === 'ground') {
      // Solid backing behind Shop 2 on ground floor
      addBox(grp, colliders, 14.5, y0, 6.8, 9.4, h, 0.38, MATERIALS.wallWhite, {
        collide: true,
        tag: 'stair-south-ground',
      });
      // Ground floor landing base under stairs
      addBox(grp, null, 14.5, -0.45, 0.25, 12.5, 0.45, 6.75, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: false,
      });
    } else if (key === 'first' || key === 'second') {
      // Architectural half-wall + toughened glass overlook into Living Hall / Passage
      addBox(grp, colliders, 14.5, y0, 6.82, 9.35, 3.2, 0.34, MATERIALS.wallWarm, {
        collide: true,
        tag: `stair-south-low-${key}`,
      });
      addBox(grp, colliders, 14.5, y0 + 3.2, 6.94, 9.35, h - 3.6, 0.1, MATERIALS.glass, {
        collide: true,
        castShadow: false,
      });
      addBox(grp, null, 14.5, y0 + 3.2, 6.8, 9.35, 0.14, 0.38, MATERIALS.oakWood, { collide: false });
      // Upper East landing slab (X = 24.0..27.0, Z = 0.25..7.0)
      addBox(grp, null, 24.0, y0 - 0.45, 0.25, 3.05, 0.45, 6.75, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
    } else {
      // 3rd Floor Mumty enclosure (Y = 32.0 .. 40.5)
      // East landing slab (X = 24.0..27.0, Z = 0.25..7.0)
      addBox(grp, null, 24.0, y0 - 0.45, 0.25, 3.05, 0.45, 6.75, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      // Safety glass railing preventing falling into stairwell void on South half of 3rd floor landing
      addBox(grp, colliders, 23.85, y0, 3.55, 0.15, 3.3, 3.35, MATERIALS.glass, {
        collide: true,
        castShadow: false,
        tag: 'stair-top-railing',
      });
      addBox(grp, null, 23.8, y0 + 3.3, 3.55, 0.24, 0.12, 3.35, MATERIALS.oakWood, { collide: false });
      // Mumty South wall with wide walkable door at X = 23.85..27.0!
      addWallWithOpening(grp, colliders, {
        x1: 14.5,
        z1: 6.95,
        x2: 27.0,
        z2: 6.95,
        yBase: y0,
        height: h,
        thickness: 0.4,
        material: MATERIALS.wallWhite,
        openings: [
          { offset: 9.4, width: 3.0, bottom: 0, height: 7.4, kind: 'door' },
        ],
      });
      // Clerestory glass window strip on Mumty West/South top + Flat RCC Mumty Roof (Y = 40.1..40.6)
      addBox(shellByFloor.roof, null, 14.2, y0 + h - 0.4, -0.35, 13.0, 0.55, 7.6, MATERIALS.wallWhite, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      addBox(shellByFloor.roof, null, 14.1, y0 + h + 0.12, -0.4, 13.2, 0.14, 7.7, MATERIALS.darkMetal, {
        collide: false,
      });
    }

    // Stairwell ceiling light
    addCeilingLight(grp, lights, 20.8, y0 + h - 0.55, 3.6, 0.75, 0xfff0d8, 16);

    // Build flights connecting floor i -> floor i+1
    if (i < 3) {
      const y1 = FLOOR_Y[FLOOR_KEYS[i + 1]];
      const totalRise = y1 - y0;
      const halfRise = totalRise * 0.5;
      const yMid = y0 + halfRise;
      const stepRise = halfRise / numSteps;

      // === Flight 1: South side (Z = 3.75 .. 6.75), ascending WEST (X: 24.0 -> 17.5) ===
      for (let s = 0; s < numSteps; s++) {
        const sx = xRunStart - (s + 1) * stepDepth;
        const sy = y0 + s * stepRise;
        // Riser & solid waist block
        addBox(grp, null, sx, sy, 3.75, stepDepth + 0.04, stepRise, 3.0, MATERIALS.wallWarm, {
          collide: false,
          castShadow: true,
          receiveShadow: true,
        });
        // Marble tread nosing
        addBox(grp, null, sx - 0.04, sy + stepRise - 0.09, 3.75, stepDepth + 0.08, 0.09, 3.0, MATERIALS.marbleFloor, {
          collide: false,
          castShadow: false,
          receiveShadow: true,
        });
      }

      // === West Mid-Landing (X = 14.68 .. 17.55, Z = 0.3 .. 6.75, Y = yMid) ===
      addBox(grp, null, 14.68, yMid - 0.45, 0.3, 2.87, 0.45, 6.45, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
      // Mid-landing accent wall panel (kept strictly below y1 for clean cutaway!)
      addBox(grp, null, 14.68, yMid + 1.4, 1.5, 0.12, 3.5, 4.0, MATERIALS.flutedWood, {
        collide: false,
      });

      // === Flight 2: North side (Z = 0.3 .. 3.45), ascending EAST (X: 17.5 -> 24.0) ===
      for (let s = 0; s < numSteps; s++) {
        const sx = xRunEnd + s * stepDepth;
        const sy = yMid + s * stepRise;
        addBox(grp, null, sx, sy, 0.3, stepDepth + 0.04, stepRise, 3.15, MATERIALS.wallWarm, {
          collide: false,
          castShadow: true,
          receiveShadow: true,
        });
        addBox(grp, null, sx - 0.02, sy + stepRise - 0.09, 0.3, stepDepth + 0.08, 0.09, 3.15, MATERIALS.marbleFloor, {
          collide: false,
          castShadow: false,
          receiveShadow: true,
        });
      }

      // Central glass & oak divider spine between Flight 1 & Flight 2 (Z = 3.48 .. 3.72, X = 17.7 .. 23.8)
      addBox(grp, colliders, 17.8, y0, 3.52, 5.9, totalRise, 0.16, MATERIALS.glass, {
        collide: true,
        castShadow: false,
        tag: `stair-divider-${key}`,
      });
      // Diagonal oak handrails along both flights
      const slopeAngle = Math.atan2(halfRise, runLen);
      const railLen = Math.hypot(runLen, halfRise);

      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.14, 0.18), MATERIALS.oakWood);
      rail1.position.set(20.75, y0 + halfRise * 0.5 + 2.9, 3.68);
      rail1.rotation.z = -slopeAngle;
      grp.add(rail1);

      // Split Flight 2 handrail cleanly at the upper floor cutaway plane (y1 - 0.08)
      // so the upper portion hides cleanly when floor i+1 is hidden in cutaway view!
      const rail2StartY = yMid + 2.9;
      const rail2EndY = y1 + 2.9;
      const rail2CutY = y1 - 0.08;
      const cutT = Math.max(0.05, Math.min(0.95, (rail2CutY - rail2StartY) / (rail2EndY - rail2StartY)));
      const lowerLen = railLen * cutT;
      const upperLen = railLen * (1 - cutT);
      const cutX = xRunEnd + runLen * cutT;

      const rail2Lower = new THREE.Mesh(new THREE.BoxGeometry(lowerLen, 0.14, 0.18), MATERIALS.oakWood);
      rail2Lower.position.set((xRunEnd + cutX) * 0.5, (rail2StartY + rail2CutY) * 0.5, 3.5);
      rail2Lower.rotation.z = slopeAngle;
      grp.add(rail2Lower);

      const upperGrp = stairGroupByFloor[FLOOR_KEYS[i + 1]];
      const rail2Upper = new THREE.Mesh(new THREE.BoxGeometry(upperLen, 0.14, 0.18), MATERIALS.oakWood);
      rail2Upper.position.set((cutX + xRunStart) * 0.5, (rail2CutY + rail2EndY) * 0.5, 3.5);
      rail2Upper.rotation.z = slopeAngle;
      upperGrp.add(rail2Upper);
    }
  }
}

/**
 * Builds the WORKING ANIMATED MRL ELEVATOR (X: 27.0..32.5, Z: 0..6.5)
 * Cab runs inside X: 27.3..32.2, Z: 0.4..4.8, with south-facing animated sliding doors
 * at Z = 4.9 opening onto the arrival vestibule (Z = 4.9..6.5), keeping Z = 5.0..7.0
 * completely open between the Lift Lobby and Clockwise Staircase!
 */
function buildAnimatedElevator(THREE, elevatorGroup, shellByFloor, colliders, dynamicColliders, lights) {
  const shaftXMin = 27.0;
  const shaftXMax = 32.5;
  const shaftZMin = 0.25;
  const shaftZDoor = 4.9; // Door plane; Z=4.9..6.5 is open marble elevator vestibule!

  const landingDoors = [];

  for (let i = 0; i < FLOOR_KEYS.length; i++) {
    const key = FLOOR_KEYS[i];
    const y0 = FLOOR_Y[key];
    const h = i < 3 ? FLOOR_HEIGHTS[key] : 9.0; // MRL top headroom on 3rd floor
    const fGrp = new THREE.Group();
    fGrp.name = `elevator-shaft-${key}`;
    elevatorGroup.add(fGrp);

    // West shaft wall (shared with staircase, stops at Z = 4.95 so Z = 5.0..7.0 is open passage!)
    addBox(fGrp, colliders, shaftXMin, y0, shaftZMin, 0.32, h, shaftZDoor - shaftZMin + 0.05, MATERIALS.wallWarm, {
      collide: true,
      tag: `lift-west-${key}`,
    });

    // East shaft wall (X = 32.2 .. 32.55, extends to Z = 6.35 as sleek marble portal frame)
    addBox(fGrp, colliders, shaftXMax - 0.32, y0, shaftZMin, 0.35, h, 6.1, MATERIALS.wallWarm, {
      collide: true,
      tag: `lift-east-${key}`,
    });

    // South shaft front frame with wide 3.5 ft door opening (X = 28.0 .. 31.5, height 7.4 ft)
    addWallWithOpening(fGrp, colliders, {
      x1: shaftXMin,
      z1: shaftZDoor,
      x2: shaftXMax,
      z2: shaftZDoor,
      yBase: y0,
      height: h,
      thickness: 0.34,
      material: MATERIALS.travertine,
      openings: [{ offset: 1.0, width: 3.5, bottom: 0, height: 7.4, kind: 'door' }],
    });

    // Brushed steel elevator portal trim
    addBox(fGrp, null, 27.9, y0, shaftZDoor + 0.14, 0.14, 7.5, 0.12, MATERIALS.brushedSteel, { collide: false });
    addBox(fGrp, null, 31.46, y0, shaftZDoor + 0.14, 0.14, 7.5, 0.12, MATERIALS.brushedSteel, { collide: false });
    addBox(fGrp, null, 27.9, y0 + 7.4, shaftZDoor + 0.14, 3.7, 0.2, 0.12, MATERIALS.brushedSteel, { collide: false });

    // Glowing digital floor header bar above door
    addBox(fGrp, null, 29.2, y0 + 7.85, shaftZDoor + 0.18, 1.1, 0.42, 0.08, MATERIALS.darkMetal, { collide: false });
    addBox(fGrp, null, 29.45, y0 + 7.98, shaftZDoor + 0.25, 0.6, 0.16, 0.04, MATERIALS.goldGlow, { collide: false });

    // Call button panel beside door
    addBox(fGrp, null, 31.78, y0 + 3.4, shaftZDoor + 0.18, 0.28, 0.72, 0.08, MATERIALS.brushedSteel, { collide: false });
    addBox(fGrp, null, 31.86, y0 + 3.75, shaftZDoor + 0.25, 0.12, 0.12, 0.04, MATERIALS.goldGlow, { collide: false });

    // Vestibule marble floor slab in front of lift (Z = 4.9..6.6) on upper floors
    if (i > 0) {
      addBox(fGrp, null, shaftXMin, y0 - 0.45, shaftZDoor, 5.5, 0.45, 1.75, MATERIALS.marbleFloor, {
        collide: false,
        castShadow: true,
        receiveShadow: true,
      });
    } else {
      addBox(fGrp, null, shaftXMin, -0.45, shaftZMin, 5.5, 0.45, 6.4, MATERIALS.marbleFloor, {
        collide: false,
      });
    }

    // Animated brushed-steel landing door leaves (left & right)
    const leafW = 1.74;
    const leafH = 7.36;
    const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.12), MATERIALS.brushedSteel);
    leftLeaf.position.set(28.0 + leafW * 0.5, y0 + leafH * 0.5, shaftZDoor);
    fGrp.add(leftLeaf);

    const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.12), MATERIALS.brushedSteel);
    rightLeaf.position.set(31.5 - leafW * 0.5, y0 + leafH * 0.5, shaftZDoor);
    fGrp.add(rightLeaf);

    // Dynamic safety collider for closed landing doors (disabled when door is open!)
    const doorCollider = {
      minX: 27.95,
      maxX: 31.55,
      minY: y0,
      maxY: y0 + 7.4,
      minZ: shaftZDoor - 0.2,
      maxZ: shaftZDoor + 0.2,
      active: i !== 0, // Open on Ground floor initially!
      tag: `lift-door-${key}`,
    };
    dynamicColliders.push(doorCollider);

    landingDoors.push({
      floorIndex: i,
      key,
      y0,
      group: fGrp,
      leftLeaf,
      rightLeaf,
      closedLeftX: 28.0 + leafW * 0.5,
      closedRightX: 31.5 - leafW * 0.5,
      openOffset: 1.55,
      collider: doorCollider,
    });
  }

  // MRL Lift Top Roof Cap (Y = 41.0 .. 41.55)
  addBox(shellByFloor.roof, null, shaftXMin - 0.05, FLOOR_Y.third + 9.0, -0.35, 5.65, 0.55, 5.7, MATERIALS.wallWhite, {
    collide: false,
    castShadow: true,
  });
  addBox(shellByFloor.roof, null, shaftXMin - 0.1, FLOOR_Y.third + 9.52, -0.4, 5.75, 0.14, 5.8, MATERIALS.darkMetal, {
    collide: false,
  });

  // === Moving Elevator Cab ===
  const cab = new THREE.Group();
  cab.name = 'elevator-cab';
  elevatorGroup.add(cab);

  const cabMinX = 27.38;
  const cabW = 4.74; // 27.38 .. 32.12
  const cabMinZ = 0.45;
  const cabD = 4.28; // 0.45 .. 4.73
  const cabH = 7.8;

  // Cab floor (marble)
  addBox(cab, null, cabMinX, -0.25, cabMinZ, cabW, 0.25, cabD, MATERIALS.marbleFloor, { collide: false });
  // Cab ceiling + glowing warm light panel
  addBox(cab, null, cabMinX, cabH, cabMinZ, cabW, 0.28, cabD, MATERIALS.darkWood, { collide: false });
  addBox(cab, null, cabMinX + 0.5, cabH - 0.05, cabMinZ + 0.5, cabW - 1.0, 0.08, cabD - 1.0, MATERIALS.warmGlow, {
    collide: false,
  });
  // Cab interior walls (fluted wood sides + full backlit mirror back wall)
  addBox(cab, null, cabMinX, 0, cabMinZ, 0.12, cabH, cabD, MATERIALS.flutedWood, { collide: false });
  addBox(cab, null, cabMinX + cabW - 0.12, 0, cabMinZ, 0.12, cabH, cabD, MATERIALS.flutedWood, { collide: false });
  addBox(cab, null, cabMinX, 0, cabMinZ, cabW, cabH, 0.12, MATERIALS.darkWood, { collide: false });
  // Rear mirror + brass handrail
  addBox(cab, null, cabMinX + 0.65, 2.2, cabMinZ + 0.13, cabW - 1.3, 4.6, 0.05, MATERIALS.mirror, { collide: false });
  addBox(cab, null, cabMinX + 0.5, 3.0, cabMinZ + 0.28, cabW - 1.0, 0.12, 0.12, MATERIALS.brass, { collide: false });
  // Interior Floor Control Panel (COP) on East inner wall
  addBox(cab, null, cabMinX + cabW - 0.18, 2.8, cabMinZ + 2.8, 0.08, 2.2, 0.65, MATERIALS.brushedSteel, { collide: false });
  for (let b = 0; b < 4; b++) {
    addBox(cab, null, cabMinX + cabW - 0.21, 3.2 + b * 0.36, cabMinZ + 3.04, 0.05, 0.16, 0.16, MATERIALS.goldGlow, {
      collide: false,
    });
  }

  // Cab inner sliding doors (synchronized with landing doors)
  const cabLeftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.74, 7.35, 0.08), MATERIALS.brushedSteel);
  cabLeftDoor.position.set(28.0 + 0.87, 3.675, cabMinZ + cabD - 0.06);
  cab.add(cabLeftDoor);

  const cabRightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.74, 7.35, 0.08), MATERIALS.brushedSteel);
  cabRightDoor.position.set(31.5 - 0.87, 3.675, cabMinZ + cabD - 0.06);
  cab.add(cabRightDoor);

  // Dynamic cab door collider (closes while elevator is in motion so riding feels secure)
  const cabDoorCollider = {
    minX: 27.95,
    maxX: 31.55,
    minY: 0,
    maxY: 7.4,
    minZ: cabMinZ + cabD - 0.16,
    maxZ: cabMinZ + cabD + 0.16,
    active: false,
    tag: 'lift-cab-door',
  };
  dynamicColliders.push(cabDoorCollider);

  // Cab interior warm light spec (moves with cab)
  const cabLightSpec = {
    isLightSpec: true,
    position: new THREE.Vector3(29.75, 7.0, 2.6),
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
  let state = 'idle_open'; // 'idle_open' | 'closing' | 'moving' | 'opening'
  let doorOpen = 1.0; // 0 = closed, 1 = open
  const doorSpeed = 2.4; // full open/close in ~0.42s
  const travelSpeed = 7.2; // ft/s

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
    const shift = doorOpen * 1.55;
    cabLeftDoor.position.x = 28.0 + 0.87 - shift;
    cabRightDoor.position.x = 31.5 - 0.87 + shift;
    cabDoorCollider.minY = cabY;
    cabDoorCollider.maxY = cabY + 7.4;
    cabDoorCollider.active = doorOpen < 0.7;

    for (const ld of landingDoors) {
      const isAtFloor = Math.abs(cabY - ld.y0) < 0.15;
      const openAmt = isAtFloor ? doorOpen : 0;
      const lShift = openAmt * ld.openOffset;
      ld.leftLeaf.position.x = ld.closedLeftX - lShift;
      ld.rightLeaf.position.x = ld.closedRightX + lShift;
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
          // Update nearest floor indicator while traveling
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
      return x >= 27.3 && x <= 32.2 && z >= 0.4 && z <= 4.85 && Math.abs(y - cabY) < 2.5;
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
 * Computes walkable elevation inside the Clockwise Dog-Legged Staircase (X: 14.5..27.0, Z: 0.3..7.0).
 * Returns null if (x, z) is outside the staircase footprint.
 */
export function getStairSupportY(x, z, currentY) {
  if (x < 14.55 || x > 27.05 || z < 0.25 || z > 7.05) return null;

  const candidates = [];

  // East Floor Landings (X: 24.0 .. 27.05)
  if (x >= 23.85) {
    candidates.push(FLOOR_Y.ground, FLOOR_Y.first, FLOOR_Y.second, FLOOR_Y.third);
  }

  // West Mid-Landings (X: 14.55 .. 17.65)
  if (x <= 17.65) {
    candidates.push(
      (FLOOR_Y.ground + FLOOR_Y.first) * 0.5,
      (FLOOR_Y.first + FLOOR_Y.second) * 0.5,
      (FLOOR_Y.second + FLOOR_Y.third) * 0.5
    );
  }

  // Flight 1 (South, Z >= 3.6, ascending West from X=24.0 -> 17.5)
  if (x >= 17.4 && x <= 24.1 && z >= 3.6) {
    const t = Math.max(0, Math.min(1, (24.0 - x) / 6.5));
    for (let i = 0; i < 3; i++) {
      const y0 = FLOOR_Y[FLOOR_KEYS[i]];
      const y1 = FLOOR_Y[FLOOR_KEYS[i + 1]];
      candidates.push(y0 + t * (y1 - y0) * 0.5);
    }
  }

  // Flight 2 (North, Z <= 3.65, ascending East from X=17.5 -> 24.0)
  if (x >= 17.4 && x <= 24.1 && z <= 3.65) {
    const t = Math.max(0, Math.min(1, (x - 17.5) / 6.5));
    for (let i = 0; i < 3; i++) {
      const y0 = FLOOR_Y[FLOOR_KEYS[i]];
      const y1 = FLOOR_Y[FLOOR_KEYS[i + 1]];
      const yMid = (y0 + y1) * 0.5;
      candidates.push(yMid + t * (y1 - y0) * 0.5);
    }
  }

  if (candidates.length === 0) return null;

  // Pick closest reachable height to currentY (allows stepping smoothly up/down without snapping to another floor!)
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

  // Core room zones for HUD room detection
  const roomZones = [];
  for (const key of FLOOR_KEYS) {
    roomZones.push(
      {
        name: key === 'third' ? 'Staircase Mumty (Clockwise)' : 'Clockwise Staircase',
        floor: key,
        x: 14.5,
        z: 0,
        w: 12.5,
        d: 7.0,
        vastu: 'N-NW (Clockwise UP) ✓',
      },
      {
        name: 'MRL Elevator (6-Pax)',
        floor: key,
        x: 27.0,
        z: 0,
        w: 5.5,
        d: 6.5,
        vastu: 'North-Center ✓',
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
