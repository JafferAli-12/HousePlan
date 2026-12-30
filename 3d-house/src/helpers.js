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
