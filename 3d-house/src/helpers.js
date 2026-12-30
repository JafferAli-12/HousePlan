import * as THREE from 'three';
import { createMaterials } from './materials.js';

export const FLOOR_Y = {
  ground: 0,
  first: 11.0,
  second: 21.5,
  third: 32.0,
};

export const MATERIALS = createMaterials(THREE);

/**
 * Adds a box mesh whose MIN corner is (x, y, z) and extends to (x+w, y+h, z+d).
 */
export function addBox(group, colliders, x, y, z, w, h, d, material, opts = {}) {
  if (!(w > 0 && h > 0 && d > 0)) return null;
  const {
    collide = true,
    castShadow = true,
    receiveShadow = true,
    tag = '',
  } = opts;

  const mat = material || MATERIALS.wallWhite;
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w * 0.5, y + h * 0.5, z + d * 0.5);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  if (tag) mesh.userData.tag = tag;
  group.add(mesh);

  if (collide && Array.isArray(colliders)) {
    colliders.push({
      minX: x,
      maxX: x + w,
      minY: y,
      maxY: y + h,
      minZ: z,
      maxZ: z + d,
      tag,
    });
  }
  return mesh;
}

/**
 * Builds an axis-aligned wall (either x1===x2 or z1===z2) with real walkable door
 * openings (no colliders) and framed window/glass openings.
 *
 * openings: [{ offset, width, bottom=0, height=7.2, kind:'door'|'window'|'glass' }]
 * offset is measured along the wall from (x1, z1) toward (x2, z2).
 */
export function addWallWithOpening(
  group,
  colliders,
  {
    x1,
    z1,
    x2,
    z2,
    yBase = 0,
    height = 10.0,
    thickness = 0.4,
    material = MATERIALS.wallWhite,
    openings = [],
  }
) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const alongX = Math.abs(dz) <= Math.abs(dx);
  const wallLen = alongX ? Math.abs(dx) : Math.abs(dz);
  if (wallLen < 1e-4) return;

  const dir = alongX ? (dx >= 0 ? 1 : -1) : (dz >= 0 ? 1 : -1);
  const startCoord = alongX ? x1 : z1;
  const fixedCoord = alongX ? (z1 + z2) * 0.5 : (x1 + x2) * 0.5;
  const halfT = thickness * 0.5;

  // Helper to place a wall segment spanning local [s0, s1] along the wall
  const placeSeg = (s0, s1, y0, segH, mat, opts = {}) => {
    const segLen = s1 - s0;
    if (segLen < 0.01 || segH < 0.01) return null;
    const cA = startCoord + dir * s0;
    const cB = startCoord + dir * s1;
    const cMin = Math.min(cA, cB);
    if (alongX) {
      return addBox(group, colliders, cMin, y0, fixedCoord - halfT, segLen, segH, thickness, mat, opts);
    } else {
      return addBox(group, colliders, fixedCoord - halfT, y0, cMin, thickness, segH, segLen, mat, opts);
    }
  };

  // Helper for thin decorative framing/glass centered in wall thickness
  const placeInset = (s0, s1, y0, segH, insetThick, mat, opts = {}) => {
    const segLen = s1 - s0;
    if (segLen < 0.005 || segH < 0.005) return null;
    const cA = startCoord + dir * s0;
    const cB = startCoord + dir * s1;
    const cMin = Math.min(cA, cB);
    const halfI = insetThick * 0.5;
    if (alongX) {
      return addBox(group, colliders, cMin, y0, fixedCoord - halfI, segLen, segH, insetThick, mat, opts);
    } else {
      return addBox(group, colliders, fixedCoord - halfI, y0, cMin, insetThick, segH, segLen, mat, opts);
    }
  };

  // Normalize & sort openings
  const norm = (openings || [])
    .map((op) => {
      const s = Math.max(0, Math.min(wallLen, Number(op.offset) || 0));
      const e = Math.max(s, Math.min(wallLen, s + (Number(op.width) || 0)));
      const bottom = Math.max(0, Math.min(height, op.bottom ?? 0));
      const opH = Math.max(0, Math.min(height - bottom, op.height ?? 7.2));
      return {
        s,
        e,
        bottom,
        opH,
        kind: op.kind || 'door',
        collide: op.collide,
      };
    })
    .filter((o) => o.e - o.s > 0.02 && o.opH > 0.02)
    .sort((a, b) => a.s - b.s);

  let cursor = 0;
  for (const op of norm) {
    const s = Math.max(cursor, op.s);
    const e = Math.max(s, op.e);

    // Solid full-height wall before this opening
    if (s - cursor > 0.02) {
      placeSeg(cursor, s, yBase, height, material, { collide: true, tag: 'wall' });
    }

    if (e - s > 0.02) {
      const opTop = op.bottom + op.opH;

      // Sill below opening
      if (op.bottom > 0.02) {
        placeSeg(s, e, yBase, op.bottom, material, { collide: true, tag: 'wall-sill' });
      }

      // Header/lintel above opening
      if (height - opTop > 0.02) {
        placeSeg(s, e, yBase + opTop, height - opTop, material, { collide: true, tag: 'wall-lintel' });
      }

      const frameT = Math.min(thickness + 0.06, 0.44);
      const jambW = 0.1;

      if (op.kind === 'window' || op.kind === 'glass') {
        const frameMat = MATERIALS.darkMetal;
        const paneMat = op.kind === 'glass' ? MATERIALS.glass : MATERIALS.glass;

        // Outer slim frame (no extra collider needed; pane provides collision)
        placeInset(s, s + jambW, yBase + op.bottom, op.opH, frameT * 0.6, frameMat, { collide: false });
        placeInset(e - jambW, e, yBase + op.bottom, op.opH, frameT * 0.6, frameMat, { collide: false });
        placeInset(s, e, yBase + op.bottom, 0.1, frameT * 0.6, frameMat, { collide: false });
        placeInset(s, e, yBase + opTop - 0.1, 0.1, frameT * 0.6, frameMat, { collide: false });

        // Center mullion if wide
        const opW = e - s;
        if (opW > 4.2) {
          const mid = (s + e) * 0.5;
          placeInset(mid - 0.04, mid + 0.04, yBase + op.bottom + 0.1, op.opH - 0.2, frameT * 0.45, frameMat, {
            collide: false,
          });
        }

        // Glass pane (collides unless explicitly disabled)
        const shouldCollide = op.collide !== undefined ? op.collide : true;
        placeInset(s + jambW, e - jambW, yBase + op.bottom + 0.1, op.opH - 0.2, 0.08, paneMat, {
          collide: shouldCollide,
          castShadow: false,
          receiveShadow: false,
          tag: op.kind,
        });
      } else {
        // 'door' or walkable opening: ZERO colliders inside the opening!
        const trimMat = MATERIALS.darkWood;
        placeInset(s, s + 0.09, yBase + op.bottom, op.opH, frameT, trimMat, { collide: false });
        placeInset(e - 0.09, e, yBase + op.bottom, op.opH, frameT, trimMat, { collide: false });
        placeInset(s, e, yBase + opTop - 0.1, 0.1, frameT, trimMat, { collide: false });
      }
    }

    cursor = Math.max(cursor, e);
  }

  // Remaining solid wall after last opening
  if (wallLen - cursor > 0.02) {
    placeSeg(cursor, wallLen, yBase, height, material, { collide: true, tag: 'wall' });
  }
}

/**
 * Adds a sculptural potted indoor/terrace plant with pot base resting cleanly at y.
 */
export function addPlant(group, x, y, z, scale = 1) {
  const plantGroup = new THREE.Group();
  plantGroup.position.set(x, y, z);
  plantGroup.scale.setScalar(scale);

  // Tapered terracotta planter pot
  const potH = 1.35;
  const potGeo = new THREE.CylinderGeometry(0.62, 0.44, potH, 12);
  const pot = new THREE.Mesh(potGeo, MATERIALS.terracotta);
  pot.position.y = potH * 0.5;
  pot.castShadow = true;
  pot.receiveShadow = true;
  plantGroup.add(pot);

  // Pot rim
  const rimGeo = new THREE.CylinderGeometry(0.68, 0.64, 0.16, 12);
  const rim = new THREE.Mesh(rimGeo, MATERIALS.terracotta);
  rim.position.y = potH - 0.05;
  rim.castShadow = true;
  plantGroup.add(rim);

  // Soil disc
  const soilGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.08, 10);
  const soil = new THREE.Mesh(soilGeo, MATERIALS.soil);
  soil.position.y = potH - 0.04;
  plantGroup.add(soil);

  // Arching tropical palm fronds + lush cluster crown
  const frondCount = 7;
  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2 + 0.3;
    const stemLen = 1.7 + (i % 3) * 0.45;
    const tilt = 0.32 + (i % 2) * 0.28;

    const frond = new THREE.Group();
    frond.position.set(0, potH, 0);
    frond.rotation.y = angle;
    frond.rotation.z = tilt;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, stemLen, 6),
      MATERIALS.foliage
    );
    stem.position.y = stemLen * 0.5;
    frond.add(stem);

    const leafMat = i % 2 === 0 ? MATERIALS.foliage : MATERIALS.foliageLight;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.35, 5), leafMat);
    leaf.scale.set(1.0, 1.0, 0.35);
    leaf.position.set(0.18, stemLen * 0.92, 0);
    leaf.rotation.z = -0.55;
    leaf.castShadow = true;
    frond.add(leaf);

    plantGroup.add(frond);
  }

  // Soft center foliage bush
  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), MATERIALS.foliageLight);
  crown.position.y = potH + 0.85;
  crown.scale.set(1.1, 0.9, 1.1);
  crown.castShadow = true;
  plantGroup.add(crown);

  group.add(plantGroup);
  return plantGroup;
}

/**
 * Adds a visible recessed architectural downlight fixture and registers a light spec
 * for the engine's pooled PointLight manager (avoiding WebGL shader uniform overflow).
 */
export function addCeilingLight(group, lights, x, y, z, intensity = 0.8, color = 0xfff1dc, distance = 18) {
  // Subtle recessed metal bezel + warm glowing lens
  const bezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.07, 12),
    MATERIALS.darkMetal
  );
  bezel.position.set(x, y - 0.03, z);
  group.add(bezel);

  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12),
    MATERIALS.warmGlow
  );
  lens.position.set(x, y - 0.05, z);
  group.add(lens);

  const spec = {
    isLightSpec: true,
    position: new THREE.Vector3(x, y - 0.35, z),
    intensity,
    color,
    distance,
    visible: true,
    castShadow: false,
    group,
  };

  if (Array.isArray(lights)) {
    lights.push(spec);
  }
  return spec;
}

let _doorAutoCounter = 0;

function smoothstep01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Adds a realistic, animated, walkable dynamic door/gate with a toggleable collider
 * and interactive controller registered into `interactables`.
 *
 * Styles:
 *  - 'single'  : framed wooden hinged leaf + recessed panels + brass lever handles (0° -> 92°)
 *  - 'double'  : grand double teak or framed-glass doors with 2 hinged leaves + pull handles
 *  - 'sliding' : 3-track telescopic aluminum-framed glass sliding doors (stays 100% inside frame!)
 *  - 'gate'    : slatted charcoal steel driveway double gate (width >= 5.5) or single wicket gate
 */
export function addDynamicDoor(
  group,
  colliders,
  interactables,
  {
    id,
    label = 'Door',
    x = 0,
    y = 0,
    z = 0,
    width = 3.4,
    height = 7.2,
    axis = 'x',
    style = 'single',
    swingDir = 1,
    material = null,
    startOpen = false,
    floor = 'ground',
  } = {}
) {
  const doorId = id || `door_${++_doorAutoCounter}`;
  const safeAxis = axis === 'z' ? 'z' : 'x';
  const safeWidth = Math.max(1.8, Number(width) || 3.4);
  const safeHeight = Math.max(3.0, Number(height) || 7.2);
  const dir = swingDir < 0 ? -1 : 1;

  const doorRoot = new THREE.Group();
  doorRoot.name = `dynamic-door-${doorId}`;
  doorRoot.position.set(x, y, z);
  // Local +X runs along the doorway span [-width/2 .. +width/2]; local +Z is normal to the wall.
  doorRoot.rotation.y = safeAxis === 'z' ? Math.PI / 2 : 0;
  if (group) group.add(doorRoot);

  const meshes = [];
  const addPart = (parent, w, h, d, lx, ly, lz, mat, opts = {}) => {
    const { castShadow = true, receiveShadow = true, interactive = true } = opts;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(lx, ly, lz);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    parent.add(mesh);
    if (interactive) {
      mesh.userData.doorId = doorId;
      meshes.push(mesh);
    }
    return mesh;
  };

  // Dynamic AABB collider pushed into `colliders` (deactivates when openProgress >= 0.45)
  const halfW = safeWidth * 0.5;
  const colHalfT = 0.24;
  const collider =
    safeAxis === 'x'
      ? {
          minX: x - halfW,
          maxX: x + halfW,
          minY: y,
          maxY: y + safeHeight,
          minZ: z - colHalfT,
          maxZ: z + colHalfT,
          active: !startOpen,
          tag: `door:${doorId}`,
        }
      : {
          minX: x - colHalfT,
          maxX: x + colHalfT,
          minY: y,
          maxY: y + safeHeight,
          minZ: z - halfW,
          maxZ: z + halfW,
          active: !startOpen,
          tag: `door:${doorId}`,
        };

  if (Array.isArray(colliders)) {
    colliders.push(collider);
  }

  const MAX_SWING = (92 * Math.PI) / 180;
  let applyPose = () => {};

  const isGlassMat = material === MATERIALS.glass || material === MATERIALS.tintedGlass;

  if (style === 'sliding') {
    const frameMat = MATERIALS.darkMetal;
    const glassMat = material || MATERIALS.glass;
    const jambW = 0.1;
    const railH = 0.1;
    const trackD = 0.36;
    const innerW = Math.max(1.2, safeWidth - jambW * 2);
    const innerH = Math.max(2.0, safeHeight - railH * 2);

    // Outer perimeter aluminum track frame
    addPart(doorRoot, jambW, safeHeight, trackD, -halfW + jambW * 0.5, safeHeight * 0.5, 0, frameMat, { interactive: false });
    addPart(doorRoot, jambW, safeHeight, trackD, halfW - jambW * 0.5, safeHeight * 0.5, 0, frameMat, { interactive: false });
    addPart(doorRoot, safeWidth, railH, trackD, 0, safeHeight - railH * 0.5, 0, frameMat, { interactive: false });
    addPart(doorRoot, safeWidth, 0.06, trackD, 0, 0.03, 0, frameMat, { interactive: false, castShadow: false });

    // 3-track telescopic glass panels (stack cleanly inside frame with ZERO wall protrusion!)
    const panelCount = 3;
    const panelW = innerW / panelCount + 0.06;
    const panelH = innerH - 0.04;
    const stW = 0.12;
    const panels = [];
    const stackToLeft = dir >= 0;

    for (let i = 0; i < panelCount; i++) {
      const pGrp = new THREE.Group();
      const closedX = -innerW * 0.5 + (i + 0.5) * (innerW / panelCount);
      const trackZ = (i - 1) * 0.09;
      pGrp.position.set(closedX, railH + panelH * 0.5, trackZ);
      doorRoot.add(pGrp);

      // Glass pane
      addPart(pGrp, Math.max(0.2, panelW - stW * 2), Math.max(0.5, panelH - stW * 2), 0.05, 0, 0, 0, glassMat, {
        castShadow: false,
        receiveShadow: false,
      });
      // Slim aluminum stiles & rails
      addPart(pGrp, stW, panelH, 0.09, -panelW * 0.5 + stW * 0.5, 0, 0, frameMat);
      addPart(pGrp, stW, panelH, 0.09, panelW * 0.5 - stW * 0.5, 0, 0, frameMat);
      addPart(pGrp, panelW, stW, 0.09, 0, panelH * 0.5 - stW * 0.5, 0, frameMat);
      addPart(pGrp, panelW, stW * 1.2, 0.09, 0, -panelH * 0.5 + stW * 0.6, 0, frameMat);

      // Brushed steel vertical pull handle on lead moving panel
      const isLead = stackToLeft ? i === panelCount - 1 : i === 0;
      if (isLead) {
        const hx = stackToLeft ? panelW * 0.5 - 0.24 : -panelW * 0.5 + 0.24;
        addPart(pGrp, 0.06, 1.35, 0.14, hx, -0.35, 0.09, MATERIALS.brushedSteel);
        addPart(pGrp, 0.06, 1.35, 0.14, hx, -0.35, -0.09, MATERIALS.brushedSteel);
      }

      const openTargetIdx = stackToLeft ? 0 : panelCount - 1;
      const openX = -innerW * 0.5 + (openTargetIdx + 0.5) * (innerW / panelCount);
      panels.push({ group: pGrp, closedX, openX });
    }

    applyPose = (p) => {
      const e = smoothstep01(p);
      for (const pan of panels) {
        pan.group.position.x = pan.closedX + (pan.openX - pan.closedX) * e;
      }
    };
  } else if (style === 'gate') {
    const steelMat = material || MATERIALS.darkMetal;
    const accentMat = MATERIALS.oakWood;
    const postW = 0.28;
    const innerW = Math.max(1.4, safeWidth - postW * 2);
    const gateH = Math.max(3.0, safeHeight - 0.15);

    // Side structural gate posts
    addPart(doorRoot, postW, safeHeight, postW, -halfW + postW * 0.5, safeHeight * 0.5, 0, steelMat, { interactive: false });
    addPart(doorRoot, postW, safeHeight, postW, halfW - postW * 0.5, safeHeight * 0.5, 0, steelMat, { interactive: false });

    const buildGateLeaf = (pivot, leafW, signX) => {
      const cx = signX * leafW * 0.5;
      const frameT = 0.16;
      const bar = 0.16;
      // Outer heavy charcoal steel perimeter
      addPart(pivot, leafW, bar, frameT, cx, gateH - bar * 0.5, 0, steelMat);
      addPart(pivot, leafW, bar * 1.4, frameT, cx, 0.22, 0, steelMat);
      addPart(pivot, bar, gateH - 0.12, frameT, signX * bar * 0.5, gateH * 0.5 + 0.06, 0, steelMat);
      addPart(pivot, bar, gateH - 0.12, frameT, signX * (leafW - bar * 0.5), gateH * 0.5 + 0.06, 0, steelMat);

      // Horizontal louvered slats
      const slatCount = Math.max(6, Math.round(gateH * 1.8));
      const usableH = gateH - 0.65;
      for (let s = 0; s < slatCount; s++) {
        const sy = 0.45 + ((s + 0.5) / slatCount) * usableH;
        const slatMat = s === Math.floor(slatCount * 0.62) ? accentMat : steelMat;
        addPart(pivot, leafW - bar * 1.6, 0.22, 0.09, cx, sy, 0, slatMat);
      }

      // Vertical brass/steel latch handle near meeting stile
      const hx = signX * (leafW - 0.34);
      addPart(pivot, 0.08, 1.25, 0.26, hx, Math.min(3.5, gateH * 0.54), 0, MATERIALS.brass);
    };

    if (safeWidth >= 5.5) {
      // Double driveway gate
      const leafW = innerW * 0.5 - 0.04;
      const leftPivot = new THREE.Group();
      leftPivot.position.set(-innerW * 0.5, 0, 0);
      doorRoot.add(leftPivot);
      buildGateLeaf(leftPivot, leafW, 1);

      const rightPivot = new THREE.Group();
      rightPivot.position.set(innerW * 0.5, 0, 0);
      doorRoot.add(rightPivot);
      buildGateLeaf(rightPivot, leafW, -1);

      applyPose = (p) => {
        const ang = smoothstep01(p) * MAX_SWING;
        leftPivot.rotation.y = -dir * ang;
        rightPivot.rotation.y = dir * ang;
      };
    } else {
      // Single pedestrian wicket gate
      const leafW = innerW - 0.06;
      const pivot = new THREE.Group();
      pivot.position.set(-innerW * 0.5, 0, 0);
      doorRoot.add(pivot);
      buildGateLeaf(pivot, leafW, 1);

      applyPose = (p) => {
        pivot.rotation.y = -dir * smoothstep01(p) * MAX_SWING;
      };
    }
  } else if (style === 'double') {
    const frameMat = isGlassMat ? MATERIALS.darkMetal : MATERIALS.darkWood;
    const leafMat = material || MATERIALS.darkWood;
    const jambW = 0.1;
    const headH = 0.12;
    const frameD = 0.44;
    const innerW = Math.max(1.2, safeWidth - jambW * 2);
    const leafW = innerW * 0.5 - 0.025;
    const leafH = Math.max(2.0, safeHeight - headH);

    // Grand outer frame
    addPart(doorRoot, jambW, safeHeight, frameD, -halfW + jambW * 0.5, safeHeight * 0.5, 0, frameMat, { interactive: false });
    addPart(doorRoot, jambW, safeHeight, frameD, halfW - jambW * 0.5, safeHeight * 0.5, 0, frameMat, { interactive: false });
    addPart(doorRoot, safeWidth, headH, frameD, 0, safeHeight - headH * 0.5, 0, frameMat, { interactive: false });

    const buildDoubleLeaf = (pivot, signX) => {
      const cx = signX * leafW * 0.5;
      if (isGlassMat) {
        // Commercial / modern aluminum-framed glass double storefront leaf
        const st = 0.13;
        addPart(pivot, Math.max(0.2, leafW - st * 2), leafH - st * 2.2, 0.06, cx, leafH * 0.5, 0, leafMat, {
          castShadow: false,
          receiveShadow: false,
        });
        addPart(pivot, st, leafH, 0.12, signX * st * 0.5, leafH * 0.5, 0, MATERIALS.darkMetal);
        addPart(pivot, st, leafH, 0.12, signX * (leafW - st * 0.5), leafH * 0.5, 0, MATERIALS.darkMetal);
        addPart(pivot, leafW, st, 0.12, cx, leafH - st * 0.5, 0, MATERIALS.darkMetal);
        addPart(pivot, leafW, st * 1.6, 0.12, cx, st * 0.8, 0, MATERIALS.darkMetal);
        // Brushed steel pull handles on both faces
        const hx = signX * (leafW - 0.28);
        addPart(pivot, 0.07, 1.5, 0.09, hx, 3.3, 0.11, MATERIALS.brushedSteel);
        addPart(pivot, 0.07, 1.5, 0.09, hx, 3.3, -0.11, MATERIALS.brushedSteel);
      } else {
        // Grand carved teak double entrance door leaf
        addPart(pivot, leafW, leafH, 0.16, cx, leafH * 0.5, 0, leafMat);
        // Decorative recessed architectural relief frames on both faces
        const insetW = Math.max(0.3, leafW - 0.42);
        addPart(pivot, insetW, leafH * 0.42, 0.2, cx, leafH * 0.7, 0, MATERIALS.flutedWood);
        addPart(pivot, insetW, leafH * 0.34, 0.2, cx, leafH * 0.24, 0, MATERIALS.oakWood);
        // Vertical brass inlay trim + long signature brass bar handles
        const hx = signX * (leafW - 0.26);
        addPart(pivot, 0.05, leafH - 0.6, 0.19, signX * (leafW - 0.06), leafH * 0.5, 0, MATERIALS.brass);
        addPart(pivot, 0.08, 1.85, 0.1, hx, 3.45, 0.15, MATERIALS.brass);
        addPart(pivot, 0.08, 1.85, 0.1, hx, 3.45, -0.15, MATERIALS.brass);
        addPart(pivot, 0.08, 0.08, 0.32, hx, 4.15, 0, MATERIALS.brass);
        addPart(pivot, 0.08, 0.08, 0.32, hx, 2.75, 0, MATERIALS.brass);
      }
    };

    const leftPivot = new THREE.Group();
    leftPivot.position.set(-innerW * 0.5, 0, 0);
    doorRoot.add(leftPivot);
    buildDoubleLeaf(leftPivot, 1);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(innerW * 0.5, 0, 0);
    doorRoot.add(rightPivot);
    buildDoubleLeaf(rightPivot, -1);

    applyPose = (p) => {
      const ang = smoothstep01(p) * MAX_SWING;
      leftPivot.rotation.y = -dir * ang;
      rightPivot.rotation.y = dir * ang;
    };
  } else {
    // 'single' hinged door (wooden or glass storefront single door)
    const frameMat = isGlassMat ? MATERIALS.darkMetal : MATERIALS.darkWood;
    const leafMat = material || MATERIALS.oakWood;
    const jambW = 0.09;
    const headH = 0.1;
    const frameD = 0.42;
    const innerW = Math.max(1.2, safeWidth - jambW * 2);
    const leafW = innerW - 0.04;
    const leafH = Math.max(2.0, safeHeight - headH);

    // Door frame jambs + header
    addPart(doorRoot, jambW, safeHeight, frameD, -halfW + jambW * 0.5, safeHeight * 0.5, 0, frameMat, { interactive: false });
    addPart(doorRoot, jambW, safeHeight, frameD, halfW - jambW * 0.5, safeHeight * 0.5, 0, frameMat, { interactive: false });
    addPart(doorRoot, safeWidth, headH, frameD, 0, safeHeight - headH * 0.5, 0, frameMat, { interactive: false });

    const pivot = new THREE.Group();
    pivot.position.set(-innerW * 0.5, 0, 0);
    doorRoot.add(pivot);

    const cx = leafW * 0.5;
    if (isGlassMat) {
      const st = 0.13;
      addPart(pivot, Math.max(0.2, leafW - st * 2), leafH - st * 2.2, 0.06, cx, leafH * 0.5, 0, leafMat, {
        castShadow: false,
        receiveShadow: false,
      });
      addPart(pivot, st, leafH, 0.12, st * 0.5, leafH * 0.5, 0, MATERIALS.darkMetal);
      addPart(pivot, st, leafH, 0.12, leafW - st * 0.5, leafH * 0.5, 0, MATERIALS.darkMetal);
      addPart(pivot, leafW, st, 0.12, cx, leafH - st * 0.5, 0, MATERIALS.darkMetal);
      addPart(pivot, leafW, st * 1.6, 0.12, cx, st * 0.8, 0, MATERIALS.darkMetal);
      addPart(pivot, 0.07, 1.35, 0.09, leafW - 0.28, 3.25, 0.11, MATERIALS.brushedSteel);
      addPart(pivot, 0.07, 1.35, 0.09, leafW - 0.28, 3.25, -0.11, MATERIALS.brushedSteel);
    } else {
      // Solid wooden door leaf with modern architectural grooves + brass lever handle & latch
      addPart(pivot, leafW, leafH, 0.14, cx, leafH * 0.5, 0, leafMat);
      const panelW = Math.max(0.4, leafW - 0.5);
      const accentMat = leafMat === MATERIALS.darkWood ? MATERIALS.oakWood : MATERIALS.darkWood;
      addPart(pivot, panelW, leafH * 0.4, 0.17, cx, leafH * 0.71, 0, accentMat);
      addPart(pivot, panelW, leafH * 0.34, 0.17, cx, leafH * 0.24, 0, accentMat);

      // Brass escutcheon plate + lever handles on BOTH sides
      const hx = leafW - 0.32;
      addPart(pivot, 0.16, 0.52, 0.18, hx, 3.25, 0, MATERIALS.brass);
      addPart(pivot, 0.42, 0.08, 0.08, hx - 0.14, 3.28, 0.16, MATERIALS.brass);
      addPart(pivot, 0.42, 0.08, 0.08, hx - 0.14, 3.28, -0.16, MATERIALS.brass);
      // Latch plate on edge
      addPart(pivot, 0.04, 0.34, 0.08, leafW + 0.01, 3.25, 0, MATERIALS.brass);
    }

    applyPose = (p) => {
      pivot.rotation.y = -dir * smoothstep01(p) * MAX_SWING;
    };
  }

  const controller = {
    type: 'door',
    id: doorId,
    label,
    floor,
    x,
    y,
    z,
    width: safeWidth,
    height: safeHeight,
    axis: safeAxis,
    style,
    isOpen: Boolean(startOpen),
    openProgress: startOpen ? 1.0 : 0.0,
    meshes,
    group: doorRoot,
    collider,
    toggle() {
      this.isOpen = !this.isOpen;
      return this.isOpen;
    },
    setOpen(open, instant = false) {
      this.isOpen = Boolean(open);
      if (instant) {
        this.openProgress = this.isOpen ? 1.0 : 0.0;
        collider.active = this.openProgress < 0.45;
        applyPose(this.openProgress);
      }
      return this.isOpen;
    },
    update(dt) {
      const target = this.isOpen ? 1.0 : 0.0;
      if (Math.abs(this.openProgress - target) > 1e-4) {
        const step = Math.min(0.1, dt) * 2.6;
        if (this.openProgress < target) {
          this.openProgress = Math.min(target, this.openProgress + step);
        } else {
          this.openProgress = Math.max(target, this.openProgress - step);
        }
        applyPose(this.openProgress);
      }
      collider.active = this.openProgress < 0.45;
    },
  };

  // Link every raycastable mesh directly back to this controller
  for (let i = 0; i < meshes.length; i++) {
    meshes[i].userData.interactable = controller;
  }

  // Apply initial pose & collider state
  applyPose(controller.openProgress);
  collider.active = controller.openProgress < 0.45;

  if (Array.isArray(interactables)) {
    interactables.push(controller);
  }

  return controller;
}

