/**
 * Reusable Realistic Cupboards, Wardrobes, Appliances & Lived-in Home Decor Builders
 * for the V3 45x26 Vastu House 3D Walkthrough.
 *
 * Every decorative micro-part uses castShadow=false & collide=false to stay silky 60 FPS
 * while giving every room rich, authentic Indian luxury home realism.
 */

// Shared accent colors for realistic books, cushions, clothes, ceramic ware & appliances
const COLOR_CACHE = new Map();
function matColor(THREE, hex, roughness = 0.72, metalness = 0.05) {
  const key = `${hex}_${roughness}_${metalness}`;
  if (!COLOR_CACHE.has(key)) {
    COLOR_CACHE.set(key, new THREE.MeshStandardMaterial({ color: hex, roughness, metalness }));
  }
  return COLOR_CACHE.get(key);
}

/**
 * Adds a full-height realistic Bedroom / Walk-in Wardrobe Cupboard with:
 *  - Lower multi-door paneled shutters with shadow reveals & brass/dark-metal handles
 *  - Upper loft storage cupboards up to ceiling (classic Indian home loft)
 *  - Optional open boutique display / hanging clothes niche with warm LED strip
 *
 * facing: 'east' (+X), 'west' (-X), 'south' (+Z), 'north' (-Z)
 * x, z = min corner; w = X extent; d = Z extent; height = total height (default 8.8')
 */
export function addCupboard(THREE, group, colliders, helpers, {
  x, y, z, w, d, height = 8.8,
  facing = 'west',
  doors = 3,
  bodyMat = null,
  doorMat = null,
  loft = true,
  openNicheIdx = -1, // optional shutter index rendered as lit open display/hanging niche
  collide = true,
} = {}) {
  const M = helpers.MATERIALS;
  const bMat = bodyMat || M.oakWood;
  const dMat = doorMat || M.wallWarm;
  const trimMat = M.darkWood;
  const handleMat = M.brass;

  const alongZ = facing === 'east' || facing === 'west';
  const span = alongZ ? d : w;
  const depth = alongZ ? w : d;

  // Main solid carcass (slightly recessed from front face so shutter doors sit proud!)
  const carDepth = Math.max(0.4, depth - 0.14);
  const cx = facing === 'west' ? x + 0.14 : x;
  const cz = facing === 'north' ? z + 0.14 : z;
  const cw = alongZ ? carDepth : w;
  const cd = alongZ ? d : carDepth;
  helpers.addBox(group, colliders, cx, y, cz, cw, height, cd, bMat, { collide, castShadow: true, receiveShadow: true, tag: 'cupboard' });

  // Recessed kick-plate plinth at bottom (0.35' tall)
  const loftH = loft ? 1.85 : 0;
  const mainH = height - loftH - 0.45;
  const mainY0 = y + 0.38;
  const loftY0 = mainY0 + mainH + 0.08;
  const doorSpan = (span - 0.12) / doors;

  const placeFront = (s0, sLen, py, ph, thick, mat, proudOffset = 0.06) => {
    if (alongZ) {
      const fx = facing === 'east' ? x + w - thick + proudOffset : x - proudOffset;
      helpers.addBox(group, null, fx, py, z + s0, thick, ph, sLen, mat, { collide: false, castShadow: false });
    } else {
      const fz = facing === 'south' ? z + d - thick + proudOffset : z - proudOffset;
      helpers.addBox(group, null, x + s0, py, fz, sLen, ph, thick, mat, { collide: false, castShadow: false });
    }
  };

  // Top crown & kick trim
  placeFront(0, span, y, 0.34, 0.1, trimMat, 0.02);
  placeFront(0, span, y + height - 0.12, 0.12, 0.12, trimMat, 0.04);

  const clothPalette = [0x3b5978, 0xb85d43, 0xd8c3a5, 0x4f775b, 0x7c5a7a, 0xe2d8cc];

  for (let i = 0; i < doors; i++) {
    const s0 = 0.06 + i * doorSpan + 0.03;
    const sLen = doorSpan - 0.06;

    if (i === openNicheIdx) {
      // Lit open wardrobe / boutique display bay with shelves, folded linens & hanging rod!
      placeFront(s0, sLen, mainY0, mainH, 0.12, M.darkWood, 0.0);
      // Warm LED glow strip under top of niche
      placeFront(s0 + 0.08, sLen - 0.16, mainY0 + mainH - 0.14, 0.06, 0.08, M.warmGlow, 0.02);
      // Brass hanging rod + 4 hanging garments
      placeFront(s0 + 0.06, sLen - 0.12, mainY0 + mainH - 0.55, 0.06, 0.06, M.brass, 0.06);
      for (let g = 0; g < 4; g++) {
        const gs = s0 + 0.15 + g * ((sLen - 0.3) / 4);
        placeFront(gs, Math.max(0.18, (sLen - 0.4) / 5), mainY0 + mainH - 2.9, 2.25, 0.1, matColor(THREE, clothPalette[(i + g) % clothPalette.length], 0.85), 0.08);
      }
      // 3 Lower display shelves with folded clothes & storage baskets
      for (let sh = 0; sh < 3; sh++) {
        const sy = mainY0 + 0.45 + sh * 1.1;
        placeFront(s0 + 0.04, sLen - 0.08, sy, 0.08, 0.12, M.oakWood, 0.05);
        placeFront(s0 + 0.16, sLen * 0.38, sy + 0.08, 0.42, 0.1, matColor(THREE, clothPalette[(sh + 2) % clothPalette.length], 0.9), 0.07);
        placeFront(s0 + sLen * 0.58, sLen * 0.32, sy + 0.08, 0.36, 0.1, M.fabricCream, 0.07);
      }
    } else {
      // Main shutter door panel + subtle inset molding + vertical brass handle
      placeFront(s0, sLen, mainY0, mainH, 0.1, dMat, 0.04);
      placeFront(s0 + 0.14, Math.max(0.2, sLen - 0.28), mainY0 + 0.22, mainH - 0.44, 0.04, bMat, 0.07);
      // Long vertical slim handle near meeting edge
      const hPos = i % 2 === 0 ? s0 + sLen - 0.18 : s0 + 0.12;
      placeFront(hPos, 0.06, mainY0 + mainH * 0.34, 1.8, 0.1, handleMat, 0.1);
    }

    // Upper Loft Cupboard Door + small horizontal brass handle
    if (loft) {
      placeFront(s0, sLen, loftY0, loftH - 0.14, 0.1, dMat, 0.04);
      placeFront(s0 + sLen * 0.35, sLen * 0.3, loftY0 + 0.22, 0.06, 0.09, handleMat, 0.1);
    }
  }
}

/**
 * Adds a Glass-Front Dining Crockery & Showcase Cupboard with lower drawers,
 * quartz serving counter, backlit upper display shelves, stacked dinnerware & kettle!
 */
export function addCrockeryCupboard(THREE, group, colliders, helpers, {
  x, y, z, w, d, facing = 'south',
} = {}) {
  const M = helpers.MATERIALS;
  const alongZ = facing === 'east' || facing === 'west';
  const span = alongZ ? d : w;

  // Lower buffet cabinet (0..2.95')
  helpers.addBox(group, colliders, x, y, z, w, 2.9, d, M.darkWood, { collide: true, tag: 'crockery-unit' });
  helpers.addBox(group, null, x - 0.04, y + 2.9, z - 0.04, w + 0.08, 0.14, d + 0.08, M.quartz, { collide: false });

  // Upper recessed backlit showcase cabinet (4.5..8.8')
  const ux = facing === 'west' ? x + 0.25 : x;
  const uz = facing === 'north' ? z + 0.25 : z;
  const uw = alongZ ? Math.max(0.8, w - 0.25) : w;
  const ud = alongZ ? d : Math.max(0.8, d - 0.25);
  helpers.addBox(group, null, ux, y + 4.4, uz, uw, 4.4, ud, M.darkWood, { collide: false, castShadow: true });

  // 3 Interior backlit shelves + porcelain plates & glassware + glass doors
  const place = (s0, sLen, py, ph, thick, mat, proud = 0.06) => {
    if (alongZ) {
      const fx = facing === 'east' ? x + w - thick + proud : x - proud;
      helpers.addBox(group, null, fx, py, z + s0, thick, ph, sLen, mat, { collide: false, castShadow: false });
    } else {
      const fz = facing === 'south' ? z + d - thick + proud : z - proud;
      helpers.addBox(group, null, x + s0, py, fz, sLen, ph, thick, mat, { collide: false, castShadow: false });
    }
  };

  // Lower 3 cabinet doors with brass pulls
  const doorW = (span - 0.12) / 3;
  for (let i = 0; i < 3; i++) {
    const s0 = 0.06 + i * doorW + 0.04;
    place(s0, doorW - 0.08, y + 0.2, 2.55, 0.08, M.flutedWood, 0.05);
    place(s0 + doorW * 0.35, 0.4, y + 2.35, 0.07, 0.08, M.brass, 0.1);
  }

  // Warm backsplash LED strip under upper cabinet
  place(0.15, span - 0.3, y + 4.35, 0.07, 0.12, M.warmGlow, -0.15);

  // Countertop items: Ceramic kettle, tea mugs & fruit bowl
  const midS = span * 0.5;
  place(midS - 1.4, 0.7, y + 3.04, 0.75, 0.6, M.brushedSteel, -0.25); // electric kettle
  place(midS - 0.2, 0.9, y + 3.04, 0.32, 0.7, M.terracotta, -0.2); // ceramic fruit bowl
  place(midS + 1.0, 0.3, y + 3.04, 0.38, 0.3, M.ceramicWhite, -0.25); // mug 1
  place(midS + 1.4, 0.3, y + 3.04, 0.38, 0.3, M.ceramicWhite, -0.25); // mug 2

  // Upper glass display shelves with stacked white plates & amber glasses
  for (let sh = 0; sh < 3; sh++) {
    const sy = y + 4.75 + sh * 1.25;
    place(0.12, span - 0.24, sy, 0.08, 0.7, M.oakWood, -0.18);
    for (let p = 0; p < 4; p++) {
      const ps = 0.35 + p * ((span - 0.8) / 4);
      place(ps, 0.62, sy + 0.08, 0.28 + (p % 2) * 0.18, 0.45, p % 2 === 0 ? M.ceramicWhite : M.brass, -0.15);
    }
  }
  // Smoked glass upper doors with slim dark metal mullions
  place(0.08, span - 0.16, y + 4.5, 4.2, 0.06, M.glass, 0.05);
  for (let i = 0; i <= 3; i++) {
    place(0.06 + i * doorW, 0.08, y + 4.5, 4.2, 0.1, M.darkMetal, 0.07);
  }
}

/**
 * Adds a modern 4-blade Indian luxury Ceiling Fan (teak blades + brass motor hub + downrod).
 */
export function addCeilingFan(THREE, group, helpers, x, ceilY, z, radius = 2.35) {
  const M = helpers.MATERIALS;
  const fan = new THREE.Group();
  fan.position.set(x, ceilY - 0.95, z);
  group.add(fan);

  // Downrod & ceiling canopy
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.18, 12), M.darkMetal);
  canopy.position.y = 0.88;
  fan.add(canopy);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), M.brass);
  rod.position.y = 0.45;
  fan.add(rod);
  // Motor housing + warm center light ring
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.26, 16), M.darkMetal);
  fan.add(hub);
  const light = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.08, 12), M.warmGlow);
  light.position.y = -0.15;
  fan.add(light);

  // 4 sculpted oak blades
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + 0.35;
    const bladeGrp = new THREE.Group();
    bladeGrp.rotation.y = angle;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(radius, 0.04, 0.42), M.darkWood);
    blade.position.set(radius * 0.5 + 0.3, 0, 0);
    blade.rotation.x = 0.12;
    bladeGrp.add(blade);
    fan.add(bladeGrp);
  }
}

/**
 * Adds a sleek wall-mounted Split Air Conditioner indoor unit high on a wall.
 * facing: 'east' (+X), 'west' (-X), 'south' (+Z), 'north' (-Z)
 */
export function addSplitAC(THREE, group, helpers, { x, y, z, facing = 'south' }) {
  const M = helpers.MATERIALS;
  const ac = new THREE.Group();
  ac.position.set(x, y, z);
  const rotMap = { south: 0, north: Math.PI, east: Math.PI / 2, west: -Math.PI / 2 };
  ac.rotation.y = rotMap[facing] ?? 0;
  group.add(ac);

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.72), M.ceramicWhite);
  body.position.set(0, 0, 0.36);
  ac.add(body);
  // Air louver vent slot
  const vent = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.08), M.darkMetal);
  vent.position.set(0, -0.28, 0.72);
  ac.add(vent);
  // Tiny status LED
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.04), matColor(THREE, 0x34d399, 0.2));
  led.position.set(1.1, 0.12, 0.73);
  ac.add(led);
}

/**
 * Adds realistic pleated sheer + blackout drapery curtains flanking a sliding glass door.
 */
export function addCurtains(THREE, group, helpers, { x, y, z, width, height = 8.8, axis = 'x', offset = -0.35 }) {
  const M = helpers.MATERIALS;
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  if (axis === 'z') grp.rotation.y = Math.PI / 2;
  group.add(grp);

  const rodLen = width + 1.4;
  // Curtain pelmet / brass rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, rodLen, 8), M.darkMetal);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, height - 0.15, offset);
  grp.add(rod);

  // Left & Right gathered blackout drapes + inner sheer panels
  const drapeW = Math.min(1.5, width * 0.18);
  for (const side of [-1, 1]) {
    const outerX = side * (width * 0.5 + 0.1);
    for (let fold = 0; fold < 3; fold++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, height - 0.25, 8), M.fabricTaupe);
      f.position.set(outerX - side * fold * 0.34, (height - 0.25) * 0.5, offset + (fold % 2) * 0.06);
      grp.add(f);
    }
    // Inner sheer cream curtain strip
    const sheer = new THREE.Mesh(new THREE.BoxGeometry(drapeW * 0.7, height - 0.3, 0.06), M.fabricCream);
    sheer.position.set(outerX - side * 1.15, (height - 0.3) * 0.5, offset - 0.08);
    grp.add(sheer);
  }
}

/**
 * Adds a framed contemporary wall painting / artwork.
 */
export function addWallArt(THREE, group, helpers, { x, y, z, w = 3.2, h = 2.4, facing = 'south', accentHex = 0xc97b4b }) {
  const M = helpers.MATERIALS;
  const art = new THREE.Group();
  art.position.set(x, y, z);
  const rotMap = { south: 0, north: Math.PI, east: Math.PI / 2, west: -Math.PI / 2 };
  art.rotation.y = rotMap[facing] ?? 0;
  group.add(art);

  // Outer walnut/brass frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), M.darkWood);
  frame.position.z = 0.05;
  art.add(frame);
  // Warm cream canvas mat
  const canvas = new THREE.Mesh(new THREE.BoxGeometry(w - 0.24, h - 0.24, 0.04), M.fabricCream);
  canvas.position.z = 0.1;
  art.add(canvas);
  // Modern geometric abstract shapes on canvas
  const block1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, h * 0.52, 0.03), matColor(THREE, accentHex, 0.8));
  block1.position.set(-w * 0.14, h * 0.06, 0.12);
  art.add(block1);
  const circle = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.22, h * 0.22, 0.03, 16), M.brass);
  circle.rotation.x = Math.PI / 2;
  circle.position.set(w * 0.18, -h * 0.12, 0.125);
  art.add(circle);
}

/**
 * Adds a warm glowing Bedside Table Lamp or Floor Lamp.
 */
export function addLamp(THREE, group, helpers, x, y, z, { tall = false } = {}) {
  const M = helpers.MATERIALS;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  group.add(g);

  const stemH = tall ? 4.4 : 0.75;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(tall ? 0.42 : 0.24, tall ? 0.48 : 0.28, 0.12, 12), M.brass);
  base.position.y = 0.06;
  g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, stemH, 8), M.brass);
  stem.position.y = stemH * 0.5 + 0.08;
  g.add(stem);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(tall ? 0.5 : 0.3, tall ? 0.72 : 0.44, tall ? 1.0 : 0.65, 14), M.warmGlow);
  shade.position.y = stemH + (tall ? 0.42 : 0.32);
  g.add(shade);
}

/**
 * Adds a realistic Shoe Cupboard + Bench + Framed Art inside an Entry Foyer.
 */
export function addShoeCupboard(THREE, group, colliders, helpers, { x, y, z, w = 3.6, d = 1.15 }) {
  const M = helpers.MATERIALS;
  helpers.addBox(group, colliders, x, y, z, w, 2.5, d, M.oakWood, { collide: true, tag: 'shoe-cupboard' });
  helpers.addBox(group, null, x - 0.04, y + 2.5, z - 0.04, w + 0.08, 0.12, d + 0.08, M.quartz, { collide: false });
  // Louvered cabinet doors on South face
  const doors = 3;
  const dw = (w - 0.12) / doors;
  for (let i = 0; i < doors; i++) {
    helpers.addBox(group, null, x + 0.06 + i * dw + 0.04, y + 0.18, z + d, dw - 0.08, 2.15, 0.07, M.flutedWood, { collide: false, castShadow: false });
    helpers.addBox(group, null, x + 0.06 + i * dw + dw * 0.4, y + 2.0, z + d + 0.06, 0.28, 0.06, 0.06, M.brass, { collide: false, castShadow: false });
  }
  // Key bowl & small ceramic vase on top
  helpers.addBox(group, null, x + 0.5, y + 2.62, z + 0.35, 0.55, 0.16, 0.45, M.brass, { collide: false, castShadow: false });
  helpers.addBox(group, null, x + w - 0.9, y + 2.62, z + 0.4, 0.34, 0.72, 0.34, M.terracotta, { collide: false, castShadow: false });
}

/**
 * Adds a realistic luxury Bathroom fixture detail set (Faucet, Soap, Towels, Toilet Roll, Shower Niche).
 */
export function addBathroomDetails(THREE, group, helpers, {
  vanityX, vanityY, vanityZ, vanityW,
  showerX, showerZ,
  wcX, wcZ,
}) {
  const M = helpers.MATERIALS;
  // Ceramic vessel sink + brass gooseneck faucet + soap dispenser on vanity
  const midX = vanityX + vanityW * 0.5;
  helpers.addBox(group, null, midX - 0.75, vanityY + 0.12, vanityZ + 0.25, 1.5, 0.38, 1.1, M.ceramicWhite, { collide: false, castShadow: false });
  helpers.addBox(group, null, midX - 0.06, vanityY + 0.12, vanityZ + 1.38, 0.12, 0.75, 0.12, M.brass, { collide: false, castShadow: false });
  helpers.addBox(group, null, midX - 0.05, vanityY + 0.82, vanityZ + 0.95, 0.1, 0.09, 0.48, M.brass, { collide: false, castShadow: false });
  // Soap bottle & folded white hand towels
  helpers.addBox(group, null, vanityX + 0.45, vanityY + 0.12, vanityZ + 0.45, 0.24, 0.5, 0.24, matColor(THREE, 0x38bdf8, 0.3), { collide: false, castShadow: false });
  helpers.addBox(group, null, vanityX + vanityW - 1.0, vanityY + 0.12, vanityZ + 0.35, 0.68, 0.28, 0.75, M.fabricCream, { collide: false, castShadow: false });
  // Lower vanity cabinet door seams & brass pulls
  const drawers = Math.max(2, Math.round(vanityW / 1.8));
  const dw = (vanityW - 0.12) / drawers;
  for (let i = 0; i < drawers; i++) {
    helpers.addBox(group, null, vanityX + 0.06 + i * dw + 0.05, vanityY - 1.88, vanityZ - 0.05, dw - 0.1, 1.78, 0.06, M.flutedWood, { collide: false, castShadow: false });
    helpers.addBox(group, null, vanityX + 0.06 + i * dw + dw * 0.35, vanityY - 0.32, vanityZ - 0.1, 0.35, 0.06, 0.06, M.brass, { collide: false, castShadow: false });
  }
  // Shower mixer + shampoo bottles shelf
  helpers.addBox(group, null, showerX, vanityY + 0.9, showerZ, 0.35, 0.1, 1.1, M.quartz, { collide: false, castShadow: false });
  helpers.addBox(group, null, showerX + 0.08, vanityY + 1.0, showerZ + 0.18, 0.18, 0.55, 0.22, matColor(THREE, 0xe07a5f, 0.35), { collide: false, castShadow: false });
  helpers.addBox(group, null, showerX + 0.08, vanityY + 1.0, showerZ + 0.55, 0.18, 0.48, 0.22, matColor(THREE, 0x81b29a, 0.35), { collide: false, castShadow: false });
  // Flush plate above WC
  helpers.addBox(group, null, wcX, vanityY + 0.65, wcZ, 0.08, 0.48, 0.72, M.brushedSteel, { collide: false, castShadow: false });
}

/**
 * Adds a realistic Bookcase / Study Cupboard filled with colorful books, folders & decor.
 */
export function addBookcaseCupboard(THREE, group, colliders, helpers, { x, y, z, w = 1.1, d = 3.6, height = 7.6, facing = 'west' }) {
  const M = helpers.MATERIALS;
  helpers.addBox(group, colliders, x, y, z, w, height, d, M.darkWood, { collide: true, tag: 'bookcase' });
  const bookColors = [0xb91c1c, 0x1d4ed8, 0x047857, 0xd97706, 0x6d28d9, 0x334155, 0x0f766e, 0xe11d48];

  // Lower closed storage doors (0..2.3')
  const fx = facing === 'west' ? x - 0.06 : x + w;
  helpers.addBox(group, null, fx, y + 0.15, z + 0.1, 0.08, 2.1, d * 0.46, M.oakWood, { collide: false, castShadow: false });
  helpers.addBox(group, null, fx, y + 0.15, z + d * 0.52, 0.08, 2.1, d * 0.42, M.oakWood, { collide: false, castShadow: false });
  helpers.addBox(group, null, fx - (facing === 'west' ? 0.05 : -0.05), y + 1.4, z + d * 0.45, 0.05, 0.45, 0.05, M.brass, { collide: false, castShadow: false });
  helpers.addBox(group, null, fx - (facing === 'west' ? 0.05 : -0.05), y + 1.4, z + d * 0.54, 0.05, 0.45, 0.05, M.brass, { collide: false, castShadow: false });

  // 4 upper bookshelves packed with books
  for (let sh = 0; sh < 4; sh++) {
    const sy = y + 2.55 + sh * 1.15;
    helpers.addBox(group, null, fx, sy, z + 0.08, 0.08, 0.08, d - 0.16, M.oakWood, { collide: false, castShadow: false });
    let cursor = z + 0.22;
    let bIdx = sh * 3;
    while (cursor < z + d - 0.45) {
      const bw = 0.16 + ((bIdx * 7) % 3) * 0.05;
      const bh = 0.65 + ((bIdx * 5) % 4) * 0.09;
      helpers.addBox(group, null, fx - (facing === 'west' ? 0.04 : -0.04), sy + 0.08, cursor, 0.14, bh, bw, matColor(THREE, bookColors[bIdx % bookColors.length], 0.78), { collide: false, castShadow: false });
      cursor += bw + 0.05;
      bIdx++;
    }
  }
}

/**
 * Adds realistic colorful Throw Pillows, Folded Duvet Runner & Coffee Table / Dining Props.
 */
export function addTableCenterpiece(THREE, group, helpers, x, y, z, { isDining = false } = {}) {
  const M = helpers.MATERIALS;
  // Woven table runner
  helpers.addBox(group, null, x - (isDining ? 2.4 : 0.9), y + 0.01, z - (isDining ? 0.5 : 0.45), isDining ? 4.8 : 1.8, 0.03, isDining ? 1.0 : 0.9, M.fabricTaupe, { collide: false, castShadow: false });
  // Wooden serving tray
  helpers.addBox(group, null, x - 0.6, y + 0.04, z - 0.4, 1.2, 0.08, 0.8, M.darkWood, { collide: false, castShadow: false });
  // Ceramic vase + greenery sprig
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.65, 10), M.ceramicWhite);
  vase.position.set(x - 0.22, y + 0.42, z);
  group.add(vase);
  const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), M.foliageLight);
  bloom.position.set(x - 0.22, y + 0.85, z);
  group.add(bloom);
  // Decorative brass bowl / mugs
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.16, 0.18, 12), M.brass);
  bowl.position.set(x + 0.3, y + 0.2, z + 0.08);
  group.add(bowl);

  if (isDining) {
    // 6 ceramic place settings around the dining table
    for (const px of [x - 2.0, x, x + 2.0]) {
      for (const pz of [z - 1.05, z + 1.05]) {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.04, 12), M.ceramicWhite);
        plate.position.set(px, y + 0.04, pz);
        group.add(plate);
      }
    }
  } else {
    // Stacked hardcover art books on coffee table
    helpers.addBox(group, null, x + 0.72, y + 0.04, z - 0.32, 0.75, 0.1, 0.56, matColor(THREE, 0x1e3a5f, 0.75), { collide: false, castShadow: false });
    helpers.addBox(group, null, x + 0.76, y + 0.14, z - 0.28, 0.66, 0.08, 0.48, matColor(THREE, 0xc26d4a, 0.75), { collide: false, castShadow: false });
  }
}

/**
 * Adds a realistic Kitchen Appliance & Utensil Suite (Cookware on Hob, Faucet, RO Purifier,
 * Spice Jars, Microwave/Oven Tower, Under-Cabinet LED, and Overhead Loft Cupboards).
 */
export function addKitchenDetails(THREE, group, helpers, { yBase, ceilY }) {
  const M = helpers.MATERIALS;

  // 1. Lower Modular Kitchen Cabinet Drawers & Handles along East wall (X = 42.22, Z = 18.8..25.5)
  for (let i = 0; i < 4; i++) {
    const dz = 18.9 + i * 1.65;
    helpers.addBox(group, null, 42.22, yBase + 0.25, dz, 0.08, 1.15, 1.54, M.wallWarm, { collide: false, castShadow: false });
    helpers.addBox(group, null, 42.22, yBase + 1.5, dz, 0.08, 1.2, 1.54, M.wallWarm, { collide: false, castShadow: false });
    helpers.addBox(group, null, 42.16, yBase + 1.1, dz + 0.5, 0.06, 0.06, 0.52, M.darkMetal, { collide: false, castShadow: false });
    helpers.addBox(group, null, 42.16, yBase + 2.4, dz + 0.5, 0.06, 0.06, 0.52, M.darkMetal, { collide: false, castShadow: false });
  }
  // Lower drawers along South-East counter return (X = 38.2..42.2, Z = 23.32)
  for (let i = 0; i < 2; i++) {
    const dx = 38.3 + i * 1.95;
    helpers.addBox(group, null, dx, yBase + 0.25, 23.32, 1.85, 2.45, 0.08, M.wallWarm, { collide: false, castShadow: false });
    helpers.addBox(group, null, dx + 0.65, yBase + 2.35, 23.26, 0.55, 0.06, 0.06, M.darkMetal, { collide: false, castShadow: false });
  }

  // 2. Full Upper Kitchen Cupboards + Ceiling Loft Cupboards along East & SE walls
  // Glass-front spice & crockery cupboards over sink (Z = 18.8..21.4) + loft above (Y + 8.6..9.9)
  helpers.addBox(group, null, 43.2, yBase + 5.8, 18.8, 1.45, 2.8, 2.6, M.oakWood, { collide: false });
  helpers.addBox(group, null, 43.16, yBase + 5.95, 18.92, 0.06, 2.5, 1.14, M.glass, { collide: false, castShadow: false });
  helpers.addBox(group, null, 43.16, yBase + 5.95, 20.14, 0.06, 2.5, 1.14, M.glass, { collide: false, castShadow: false });
  // Loft cupboards running continuously up to ceiling (Z = 16.1..25.6, Y + 8.7..9.95)
  helpers.addBox(group, null, 43.15, yBase + 8.7, 16.1, 1.5, 1.25, 9.5, M.wallWarm, { collide: false });
  for (let l = 0; l < 5; l++) {
    helpers.addBox(group, null, 43.1, yBase + 8.78, 16.2 + l * 1.88, 0.06, 1.08, 1.78, M.oakWood, { collide: false, castShadow: false });
    helpers.addBox(group, null, 43.05, yBase + 8.98, 16.85 + l * 1.88, 0.05, 0.06, 0.45, M.brass, { collide: false, castShadow: false });
  }
  // Under-cabinet warm LED task light strip!
  helpers.addBox(group, null, 43.5, yBase + 5.74, 18.9, 0.14, 0.05, 2.5, M.warmGlow, { collide: false, castShadow: false });

  // 3. Built-in Tall Microwave + Oven Pantry Tower (beside Fridge at X = 42.1..44.7, Z = 16.0..18.7 -> Fridge has chrome handles + water dispenser!)
  helpers.addBox(group, null, 42.02, yBase + 2.8, 17.25, 0.08, 2.8, 0.08, M.darkMetal, { collide: false, castShadow: false });
  helpers.addBox(group, null, 42.02, yBase + 2.8, 17.55, 0.08, 2.8, 0.08, M.darkMetal, { collide: false, castShadow: false });
  helpers.addBox(group, null, 42.04, yBase + 4.0, 16.45, 0.06, 1.0, 0.55, M.darkMetal, { collide: false, castShadow: false });

  // Countertop Microwave on SE counter return (X = 38.6..40.6, Z = 23.8..25.2)
  helpers.addBox(group, null, 38.6, yBase + 3.01, 23.8, 2.0, 1.15, 1.35, M.darkMetal, { collide: false });
  helpers.addBox(group, null, 38.75, yBase + 3.16, 23.76, 1.25, 0.85, 0.06, M.tintedGlass, { collide: false, castShadow: false });
  helpers.addBox(group, null, 40.15, yBase + 3.7, 23.76, 0.3, 0.22, 0.04, matColor(THREE, 0x38bdf8, 0.2), { collide: false, castShadow: false });

  // 4. Stainless Steel Cooking Pot & Frying Pan on 4-Burner Hob (Z = 21.8..24.0)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.55, 12), M.brushedSteel);
  pot.position.set(43.4, yBase + 3.36, 22.3);
  group.add(pot);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.44, 0.16, 12), M.darkMetal);
  pan.position.set(43.45, yBase + 3.17, 23.35);
  group.add(pan);
  helpers.addBox(group, null, 42.55, yBase + 3.18, 23.3, 0.6, 0.07, 0.12, M.darkMetal, { collide: false, castShadow: false });

  // 5. Gooseneck Kitchen Sink Faucet & Wall-Mounted RO Water Purifier (Z = 19.3..21.1)
  helpers.addBox(group, null, 44.2, yBase + 3.0, 20.15, 0.12, 1.1, 0.12, M.brushedSteel, { collide: false, castShadow: false });
  helpers.addBox(group, null, 43.65, yBase + 4.02, 20.15, 0.6, 0.1, 0.1, M.brushedSteel, { collide: false, castShadow: false });
  // White/Blue RO Purifier mounted above sink
  helpers.addBox(group, null, 43.9, yBase + 4.4, 19.0, 0.72, 1.25, 0.95, M.ceramicWhite, { collide: false, castShadow: false });
  helpers.addBox(group, null, 43.86, yBase + 4.55, 19.12, 0.05, 0.72, 0.7, matColor(THREE, 0x0ea5e9, 0.25), { collide: false, castShadow: false });

  // 6. Colorful Spice Jars & Wooden Cutting Board along counter
  const jarColors = [0xd97706, 0xb91c1c, 0x15803d, 0x92400e];
  for (let j = 0; j < 4; j++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8), matColor(THREE, jarColors[j], 0.4));
    jar.position.set(44.25, yBase + 3.18, 24.3 + j * 0.28);
    group.add(jar);
  }
  helpers.addBox(group, null, 41.0, yBase + 3.01, 24.1, 0.95, 0.08, 1.2, M.oakWood, { collide: false, castShadow: false });

  // 7. Front-Load Washing Machine Detail on SE Utility Balcony (X = 41.5, Z = 26.4)
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 16), M.tintedGlass);
  drum.rotation.x = Math.PI / 2;
  drum.position.set(42.8, yBase + 1.35, 26.36);
  group.add(drum);
  helpers.addBox(group, null, 41.7, yBase + 2.32, 26.36, 2.2, 0.32, 0.06, M.darkMetal, { collide: false, castShadow: false });
  // Detergent bottles on shelf above washer
  helpers.addBox(group, null, 41.4, yBase + 4.4, 26.2, 2.8, 0.1, 0.9, M.oakWood, { collide: false, castShadow: false });
  helpers.addBox(group, null, 41.8, yBase + 4.5, 26.4, 0.32, 0.65, 0.24, matColor(THREE, 0x2563eb, 0.35), { collide: false, castShadow: false });
  helpers.addBox(group, null, 42.35, yBase + 4.5, 26.4, 0.32, 0.6, 0.24, matColor(THREE, 0xf59e0b, 0.35), { collide: false, castShadow: false });
}
