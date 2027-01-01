import * as THREE from 'three';
import * as helpers from './helpers.js';
import { buildCoreAndExterior } from './coreAndExterior.js';
import { buildGroundFloor } from './floors/groundFloor.js';
import { buildFirstFloor } from './floors/firstFloor.js';
import { buildSecondFloor } from './floors/secondFloor.js';
import { buildThirdFloor } from './floors/thirdFloor.js';
import { createCharacterController } from './character.js';

const { FLOOR_Y, MATERIALS } = helpers;
const FLOOR_KEYS = ['ground', 'first', 'second', 'third'];
const FLOOR_LABELS = {
  ground: 'Ground Floor',
  first: '1st Floor',
  second: '2nd Floor',
  third: '3rd Floor Terrace',
};
const ELEV_BADGE = {
  ground: 'G',
  first: '1',
  second: '2',
  third: '3',
};

// Clear showcase teleport destinations per floor (V3 Spacious & Secure Layout)
const TELEPORT_SPOTS = {
  ground: { x: 27.0, y: FLOOR_Y.ground, z: 16.0, yaw: 0.0 },
  first: { x: 21.0, y: FLOOR_Y.first, z: 16.5, yaw: -0.45 },
  second: { x: 21.5, y: FLOOR_Y.second, z: 17.5, yaw: 0.0 },
  third: { x: 24.5, y: FLOOR_Y.third, z: 18.0, yaw: 0.35 },
};

// === 1. Renderer & Scene Setup ===
const canvas = document.getElementById('app-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc9dff2);
scene.fog = new THREE.Fog(0xd8e6f2, 95, 260);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.25, 420);
camera.position.set(27.0, 6.2, 37.5);

// === 2. Procedural Gradient Sky Dome (Zero External Assets) ===
const skyUniforms = {
  topColor: { value: new THREE.Color(0x528ad4) },
  horizonColor: { value: new THREE.Color(0xe6eff8) },
  bottomColor: { value: new THREE.Color(0xdfd6c7) },
};
const skyGeo = new THREE.SphereGeometry(240, 28, 16);
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyUniforms,
  side: THREE.BackSide,
  depthWrite: false,
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 horizonColor;
    uniform vec3 bottomColor;
    varying vec3 vWorldPos;
    void main() {
      float h = normalize(vWorldPos).y;
      vec3 col = h >= 0.0
        ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.58))
        : mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyDome = new THREE.Mesh(skyGeo, skyMat);
scene.add(skyDome);

// === 3. Global Lighting (Day / Golden Evening) ===
const hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x9e8970, 0.95);
scene.add(hemiLight);

const ambientLight = new THREE.AmbientLight(0xfff4e6, 0.32);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfff4df, 2.35);
sunLight.position.set(58, 66, 52);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 210;
sunLight.shadow.camera.left = -65;
sunLight.shadow.camera.right = 65;
sunLight.shadow.camera.top = 65;
sunLight.shadow.camera.bottom = -55;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.04;
sunLight.target.position.set(22.5, 14, 13);
scene.add(sunLight);
scene.add(sunLight.target);

// Subtle warm bounce fill from South road so interiors always remain readable
const bounceLight = new THREE.DirectionalLight(0xffebd6, 0.45);
bounceLight.position.set(-30, 24, 48);
scene.add(bounceLight);

// === 4. Build Core, Exterior & All 4 Floors ===
const core = buildCoreAndExterior(THREE, helpers);
scene.add(core.rootGroup);

const allColliders = [...core.colliders];
const allLightSpecs = [...core.lights];
const allRoomZones = [...core.roomZones];
const allDoors = [];
const doorRayMeshes = [];
const floorGroups = {};

function registerInteractables(list, floorKey) {
  if (!Array.isArray(list)) return;
  for (const item of list) {
    if (item && item.type === 'door') {
      if (!item.floor) item.floor = floorKey;
      allDoors.push(item);
      if (Array.isArray(item.meshes)) {
        for (const m of item.meshes) doorRayMeshes.push(m);
      }
    }
  }
}

if (Array.isArray(core.interactables)) {
  registerInteractables(core.interactables, 'ground');
}

function mountFloor(key, buildFn) {
  const res = buildFn(THREE, helpers) || {};
  const grp = res.group || new THREE.Group();
  grp.name = `floor-${key}`;
  scene.add(grp);
  floorGroups[key] = grp;

  if (Array.isArray(res.colliders)) {
    for (const c of res.colliders) allColliders.push(c);
  }
  if (Array.isArray(res.lights)) {
    for (const l of res.lights) {
      if (l && l.isLightSpec) {
        allLightSpecs.push(l);
      } else if (l && l.isLight) {
        // Normalize raw THREE.Light if a floor builder created one directly
        const pos = new THREE.Vector3();
        l.getWorldPosition ? l.getWorldPosition(pos) : pos.copy(l.position || new THREE.Vector3());
        allLightSpecs.push({
          isLightSpec: true,
          position: pos,
          intensity: l.intensity || 0.8,
          color: l.color ? l.color.getHex() : 0xfff1dc,
          distance: l.distance || 18,
          visible: true,
          group: grp,
        });
        if (l.parent) l.parent.remove(l);
      }
    }
  }
  if (Array.isArray(res.roomZones)) {
    for (const rz of res.roomZones) allRoomZones.push(rz);
  }
  registerInteractables(res.interactables, key);
}

mountFloor('ground', buildGroundFloor);
mountFloor('first', buildFirstFloor);
mountFloor('second', buildSecondFloor);
mountFloor('third', buildThirdFloor);

// === 5. Pooled PointLight Manager (10 Hardware PointLights — Zero WebGL Shader Overflow) ===
const LIGHT_POOL_SIZE = 10;
const pointLightPool = [];
for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
  const pl = new THREE.PointLight(0xfff1dc, 0, 20, 1.45);
  pl.castShadow = false;
  scene.add(pl);
  pointLightPool.push(pl);
}

let timeOfDay = 'day'; // 'day' | 'evening'
let currentFloorView = 'all'; // 'all' | 'ground' | 'first' | 'second' | 'third'

function isGroupVisibleInScene(obj) {
  let cur = obj;
  while (cur) {
    if (cur.visible === false) return false;
    cur = cur.parent;
  }
  return true;
}

function updateLightPool(focusPos) {
  const isEvening = timeOfDay === 'evening';
  const mult = isEvening ? 4.4 : 1.75;

  const scored = [];
  for (let i = 0; i < allLightSpecs.length; i++) {
    const s = allLightSpecs[i];
    if (!s.visible) continue;
    if (s.group && !isGroupVisibleInScene(s.group)) continue;
    if (s.exteriorOnly && !isEvening) continue;

    const dx = s.position.x - focusPos.x;
    const dy = (s.position.y - focusPos.y) * 2.2; // strongly prioritize same floor!
    const dz = s.position.z - focusPos.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    scored.push({ s, d2 });
  }

  scored.sort((a, b) => a.d2 - b.d2);

  for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
    const pl = pointLightPool[i];
    if (i < scored.length) {
      const spec = scored[i].s;
      pl.position.copy(spec.position);
      pl.color.setHex(spec.color ?? 0xfff1dc);
      pl.distance = spec.distance ?? 20;
      pl.intensity = (spec.intensity ?? 0.8) * mult;
    } else {
      pl.intensity = 0;
    }
  }
}

// === 6. Day / Golden Evening Lighting Switch ===
function setTimeOfDay(mode) {
  timeOfDay = mode === 'evening' ? 'evening' : 'day';
  const isEvening = timeOfDay === 'evening';

  if (isEvening) {
    skyUniforms.topColor.value.setHex(0x131d36);
    skyUniforms.horizonColor.value.setHex(0xc96b45);
    skyUniforms.bottomColor.value.setHex(0x281e24);
    scene.background.setHex(0x1c243a);
    scene.fog.color.setHex(0x2d293a);

    sunLight.color.setHex(0xff9e54);
    sunLight.intensity = 1.15;
    sunLight.position.set(-55, 22, 58);

    hemiLight.color.setHex(0x4a5e8f);
    hemiLight.groundColor.setHex(0x3b2c24);
    hemiLight.intensity = 0.58;

    ambientLight.color.setHex(0xffd9b3);
    ambientLight.intensity = 0.24;
    bounceLight.intensity = 0.22;
    renderer.toneMappingExposure = 1.16;

    MATERIALS.warmGlow.emissiveIntensity = 2.8;
    MATERIALS.goldGlow.emissiveIntensity = 3.2;
  } else {
    skyUniforms.topColor.value.setHex(0x4d89d6);
    skyUniforms.horizonColor.value.setHex(0xe5eff9);
    skyUniforms.bottomColor.value.setHex(0xdcd4c6);
    scene.background.setHex(0xc9dff2);
    scene.fog.color.setHex(0xd8e6f2);

    sunLight.color.setHex(0xfff4df);
    sunLight.intensity = 2.35;
    sunLight.position.set(58, 66, 52);

    hemiLight.color.setHex(0xdff0ff);
    hemiLight.groundColor.setHex(0x9e8970);
    hemiLight.intensity = 0.95;

    ambientLight.color.setHex(0xfff4e6);
    ambientLight.intensity = 0.34;
    bounceLight.intensity = 0.45;
    renderer.toneMappingExposure = 1.08;

    MATERIALS.warmGlow.emissiveIntensity = 1.5;
    MATERIALS.goldGlow.emissiveIntensity = 2.0;
  }

  document.querySelectorAll('[data-time]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.time === timeOfDay);
  });
}

// === 7. Floor Cutaway Visibility Control ===
function setFloorView(view) {
  const valid = ['all', 'ground', 'first', 'second', 'third'];
  currentFloorView = valid.includes(view) ? view : 'all';

  const maxIdx =
    currentFloorView === 'all' ? 3 : FLOOR_KEYS.indexOf(currentFloorView);

  for (let i = 0; i < FLOOR_KEYS.length; i++) {
    const k = FLOOR_KEYS[i];
    const vis = i <= maxIdx;
    if (floorGroups[k]) floorGroups[k].visible = vis;
    if (core.shellByFloor[k]) core.shellByFloor[k].visible = vis;
    if (core.stairGroupByFloor[k]) core.stairGroupByFloor[k].visible = vis;
  }
  core.shellByFloor.roof.visible = currentFloorView === 'all' || currentFloorView === 'third';
  core.elevator.setFloorVisibility(maxIdx);

  if (character) {
    character.setMaxVisibleFloor(maxIdx);
    character.focusOrbitOnFloor(currentFloorView);
  }

  document.querySelectorAll('[data-floor-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.floorView === currentFloorView);
  });
}

// === 8. Walkable Character & Camera Controller ===
const elevToastEl = document.getElementById('elev-toast');
const elevPanelEl = document.getElementById('hud-elevator');
const doorPromptEl = document.getElementById('door-prompt');
const doorPromptTextEl = document.getElementById('door-prompt-text');
const padDoorBtnEl = document.getElementById('pad-door-btn');
const allDoorsBtnEl = document.getElementById('all-doors-btn');

const character = createCharacterController({
  THREE,
  scene,
  camera,
  domElement: canvas,
  colliders: allColliders,
  dynamicColliders: core.dynamicColliders,
  elevator: core.elevator,
  getStairSupportY: core.getStairSupportY,
  onCameraModeChange(mode) {
    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cam === mode);
    });
  },
  onFloorKeyShortcut(floorKey) {
    teleportToFloor(floorKey);
  },
  onToggleDoor() {
    toggleDoor();
  },
  onElevatorPrompt(isInside, isNear) {
    if (isInside) {
      elevToastEl.textContent = 'Inside MRL Lift — Press G / 1 / 2 / 3 or click Lift buttons to ride';
      elevToastEl.classList.add('visible');
      elevPanelEl.classList.add('highlight');
    } else if (isNear) {
      elevToastEl.textContent = 'MRL Lift Lobby — Walk inside or press E to call elevator';
      elevToastEl.classList.add('visible');
      elevPanelEl.classList.add('highlight');
    } else {
      elevToastEl.classList.remove('visible');
      elevPanelEl.classList.remove('highlight');
    }
  },
});

// === 8b. Dynamic Open/Close Door Interaction & 3D Raycaster ===
const DOOR_INTERACT_RADIUS = 7.5;

function serializeDoor(d, extra = {}) {
  return {
    id: d.id,
    label: d.label,
    floor: d.floor,
    x: Number(d.x.toFixed(2)),
    y: Number(d.y.toFixed(2)),
    z: Number(d.z.toFixed(2)),
    width: d.width,
    height: d.height,
    axis: d.axis,
    style: d.style,
    isOpen: Boolean(d.isOpen),
    openProgress: Number(d.openProgress.toFixed(3)),
    colliderActive: Boolean(d.collider && d.collider.active),
    ...extra,
  };
}

function distanceToDoor(d, px, py, pz) {
  if (Math.abs(d.y - py) > 5.5) return Infinity;
  const halfSpan = Math.max(0, d.width * 0.45);
  if (d.axis === 'x') {
    const cx = Math.max(d.x - halfSpan, Math.min(d.x + halfSpan, px));
    return Math.hypot(px - cx, pz - d.z);
  }
  const cz = Math.max(d.z - halfSpan, Math.min(d.z + halfSpan, pz));
  return Math.hypot(px - d.x, pz - cz);
}

function findNearestDoorController(maxDist = DOOR_INTERACT_RADIUS) {
  const p = character.position;
  let best = null;
  let bestDist = maxDist;
  for (let i = 0; i < allDoors.length; i++) {
    const d = allDoors[i];
    if (d.group && !isGroupVisibleInScene(d.group)) continue;
    const dist = distanceToDoor(d, p.x, p.y, p.z);
    if (dist <= bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best ? { door: best, distance: bestDist } : null;
}

function getNearestDoor(maxDist = DOOR_INTERACT_RADIUS) {
  const found = findNearestDoorController(maxDist);
  if (!found) return null;
  return serializeDoor(found.door, { distance: Number(found.distance.toFixed(2)) });
}

function getDoors() {
  return allDoors.map((d) => serializeDoor(d));
}

function updateAllDoorsButton() {
  if (!allDoorsBtnEl) return;
  const openCount = allDoors.filter((d) => d.isOpen).length;
  const allOrMostOpen = allDoors.length > 0 && openCount >= Math.ceil(allDoors.length * 0.65);
  allDoorsBtnEl.textContent = allOrMostOpen ? '🚪 All Doors: Close' : '🚪 All Doors: Open';
  allDoorsBtnEl.classList.toggle('active', allOrMostOpen);
}

function updateDoorHUD() {
  const found = findNearestDoorController(DOOR_INTERACT_RADIUS);
  if (found && character.getCameraMode() !== 'orbit') {
    const d = found.door;
    const action = d.isOpen ? 'Close' : 'Open';
    doorPromptTextEl.textContent = `Press [F] or Click to ${action}: ${d.label}`;
    doorPromptEl.classList.add('visible');
    if (padDoorBtnEl) padDoorBtnEl.classList.add('near-door');
  } else {
    doorPromptEl.classList.remove('visible');
    if (padDoorBtnEl) padDoorBtnEl.classList.remove('near-door');
  }
  updateAllDoorsButton();
}

function toggleDoor(idOrNearest) {
  let target = null;
  if (typeof idOrNearest === 'string' && idOrNearest.trim() && idOrNearest !== 'nearest') {
    const q = idOrNearest.trim().toLowerCase();
    target =
      allDoors.find((d) => d.id.toLowerCase() === q) ||
      allDoors.find((d) => d.label.toLowerCase() === q) ||
      allDoors.find((d) => d.id.toLowerCase().includes(q) || d.label.toLowerCase().includes(q));
  } else {
    const found = findNearestDoorController(DOOR_INTERACT_RADIUS);
    target = found ? found.door : null;
  }

  if (!target) return null;
  target.toggle();
  updateDoorHUD();
  return serializeDoor(target);
}

function setAllDoors(openBool, instant = false) {
  const open = Boolean(openBool);
  for (let i = 0; i < allDoors.length; i++) {
    allDoors[i].setOpen(open, instant);
  }
  updateDoorHUD();
  return { open, count: allDoors.length };
}

// 3D Click/Tap Raycaster on Canvas to toggle any visible door leaf directly
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let ptrDownX = 0;
let ptrDownY = 0;
let ptrDownButton = -1;

function pickDoorAtClientPos(clientX, clientY) {
  if (doorRayMeshes.length === 0) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  const visibleMeshes = [];
  for (let i = 0; i < doorRayMeshes.length; i++) {
    const m = doorRayMeshes[i];
    if (isGroupVisibleInScene(m)) visibleMeshes.push(m);
  }
  if (visibleMeshes.length === 0) return null;

  const hits = raycaster.intersectObjects(visibleMeshes, false);
  for (let i = 0; i < hits.length; i++) {
    const ctrl = hits[i].object.userData && hits[i].object.userData.interactable;
    if (ctrl && ctrl.type === 'door') {
      return ctrl;
    }
  }
  return null;
}

canvas.addEventListener('pointerdown', (e) => {
  ptrDownX = e.clientX;
  ptrDownY = e.clientY;
  ptrDownButton = e.button;
});

canvas.addEventListener('pointerup', (e) => {
  if (ptrDownButton !== 0 && e.pointerType === 'mouse') return;
  const moved = Math.hypot(e.clientX - ptrDownX, e.clientY - ptrDownY);
  if (moved < 7) {
    const door = pickDoorAtClientPos(e.clientX, e.clientY);
    if (door) {
      door.toggle();
      updateDoorHUD();
    }
  }
});

let hoverFrameSkip = 0;
canvas.addEventListener('pointermove', (e) => {
  if (e.buttons !== 0 || document.pointerLockElement === canvas) return;
  if (++hoverFrameSkip % 4 !== 0) return;
  const door = pickDoorAtClientPos(e.clientX, e.clientY);
  canvas.style.cursor = door ? 'pointer' : 'grab';
});

function resolveFloorKey(val) {
  if (typeof val === 'number') return FLOOR_KEYS[Math.max(0, Math.min(3, Math.round(val)))];
  const s = String(val || '').toLowerCase();
  if (s === 'g' || s === '0' || s === 'ground') return 'ground';
  if (s === '1' || s === '1f' || s === 'first') return 'first';
  if (s === '2' || s === '2f' || s === 'second') return 'second';
  if (s === '3' || s === '3f' || s === 'third') return 'third';
  return 'ground';
}

function teleportToFloor(floor) {
  const key = resolveFloorKey(floor);
  const spot = TELEPORT_SPOTS[key];
  // Ensure target floor is visible if cutaway is hiding it
  if (currentFloorView !== 'all') {
    const targetIdx = FLOOR_KEYS.indexOf(key);
    const curIdx = FLOOR_KEYS.indexOf(currentFloorView);
    if (targetIdx > curIdx) {
      setFloorView(key);
    }
  }
  character.teleportTo(spot.x, spot.y, spot.z, spot.yaw);
  updateRoomHUD();
  return character.getState();
}

function callElevator(floor) {
  const key = resolveFloorKey(floor);
  core.elevator.goToFloor(key);
  return {
    targetFloor: key,
    currentFloor: core.elevator.getCurrentFloor(),
    state: core.elevator.getState(),
  };
}

// === 9. Live Room & Vastu Zone Detection ===
const hudFloorPill = document.getElementById('hud-floor-pill');
const hudRoomName = document.getElementById('hud-room-name');
const hudVastuZone = document.getElementById('hud-vastu-zone');
const hudCoords = document.getElementById('hud-coords');
const compassDial = document.getElementById('compass-dial');
const elevFloorNum = document.getElementById('elev-floor-num');
const elevStatus = document.getElementById('elev-status');

function getCurrentRoom() {
  const st = character.getState();
  const { x, y, z, floor } = st;

  // Outside South road / sidewalk
  if (z > 31.4 && y < 3.5) {
    return {
      name: '45 ft South Main Road',
      floor: 'ground',
      vastu: 'South Facing Plot · Right = East',
      x: 0,
      z: 31.4,
      w: 45,
      d: 45,
    };
  }
  if (z > 26.0 && y < 3.5) {
    return {
      name: 'Front Sidewalk & Main Entry',
      floor: 'ground',
      vastu: x >= 24.5 ? 'SE Entry (S3-S4 Uchcha Pada) ★' : 'South Commercial Frontage',
      x: 0,
      z: 26.0,
      w: 45,
      d: 5.4,
    };
  }

  // Find smallest matching roomZone on the player's current floor
  let best = null;
  let bestArea = Infinity;
  for (let i = 0; i < allRoomZones.length; i++) {
    const rz = allRoomZones[i];
    if (rz.floor !== floor) continue;
    if (x >= rz.x - 0.15 && x <= rz.x + rz.w + 0.15 && z >= rz.z - 0.15 && z <= rz.z + rz.d + 0.15) {
      const area = rz.w * rz.d;
      if (area < bestArea) {
        bestArea = area;
        best = rz;
      }
    }
  }

  if (best) return best;

  return {
    name: `${FLOOR_LABELS[floor]} Interior`,
    floor,
    vastu: 'Vastu-Compliant G+3 Layout',
    x: 0,
    z: 0,
    w: 45,
    d: 26,
  };
}

let lastRoomKey = '';
function updateRoomHUD() {
  const st = character.getState();
  const room = getCurrentRoom();
  const rk = `${room.floor}|${room.name}`;
  if (rk !== lastRoomKey) {
    lastRoomKey = rk;
    hudFloorPill.textContent = FLOOR_LABELS[room.floor] || 'Ground Floor';
    hudRoomName.textContent = room.name;
    hudVastuZone.textContent = room.vastu || 'Vastu Compliant ✓';
  }
  hudCoords.textContent = `X ${st.x.toFixed(1)}' · Z ${st.z.toFixed(1)}' · Elev ${st.y.toFixed(1)}'`;

  // Rotate Vastu compass dial synced with camera heading (North = -Z = up when yaw = 0)
  const headingDeg = (character.getHeadingRad() * 180) / Math.PI;
  compassDial.setAttribute('transform', `rotate(${headingDeg.toFixed(1)} 50 50)`);

  // Update Elevator HUD indicator
  const ef = core.elevator.getCurrentFloor();
  const tf = core.elevator.getTargetFloor();
  const es = core.elevator.getState();
  elevFloorNum.textContent = ELEV_BADGE[ef] || 'G';
  elevStatus.textContent =
    es === 'moving' ? `To ${ELEV_BADGE[tf]}` : es === 'idle_open' ? 'Doors Open' : es === 'closing' ? 'Closing' : 'Opening';

  document.querySelectorAll('[data-elev]').forEach((btn) => {
    const bf = btn.dataset.elev;
    btn.classList.toggle('at-floor', bf === ef && es === 'idle_open');
    btn.classList.toggle('target-floor', bf === tf && es !== 'idle_open');
  });

  updateDoorHUD();
}

// === 10. Wire HUD Buttons & Touch D-Pad ===
document.querySelectorAll('[data-cam]').forEach((btn) => {
  btn.addEventListener('click', () => character.setCameraMode(btn.dataset.cam));
});

document.querySelectorAll('[data-floor-view]').forEach((btn) => {
  btn.addEventListener('click', () => setFloorView(btn.dataset.floorView));
});

document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', () => setTimeOfDay(btn.dataset.time));
});

document.querySelectorAll('[data-elev]').forEach((btn) => {
  btn.addEventListener('click', () => callElevator(btn.dataset.elev));
});

document.querySelectorAll('[data-tp]').forEach((btn) => {
  btn.addEventListener('click', () => teleportToFloor(btn.dataset.tp));
});

if (doorPromptEl) {
  doorPromptEl.addEventListener('click', () => toggleDoor());
}

if (padDoorBtnEl) {
  padDoorBtnEl.addEventListener('click', () => toggleDoor());
}

if (allDoorsBtnEl) {
  allDoorsBtnEl.addEventListener('click', () => {
    const openCount = allDoors.filter((d) => d.isOpen).length;
    const shouldOpen = openCount < Math.ceil(allDoors.length * 0.65);
    setAllDoors(shouldOpen);
  });
}

// Collapsible controls help
const helpPanel = document.getElementById('hud-help');
const helpToggle = document.getElementById('help-toggle');
const helpCaret = document.getElementById('help-caret');
helpToggle.addEventListener('click', () => {
  const collapsed = helpPanel.classList.toggle('collapsed');
  helpCaret.textContent = collapsed ? '▸' : '▾';
});

// On-screen D-pad pointer/touch bindings
document.querySelectorAll('[data-vkey]').forEach((btn) => {
  const code = btn.dataset.vkey;
  const press = (e) => {
    e.preventDefault();
    btn.classList.add('pressed');
    character.setVirtualInput(code, true);
  };
  const release = (e) => {
    e.preventDefault();
    btn.classList.remove('pressed');
    character.setVirtualInput(code, false);
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
});

document.getElementById('pad-elev-btn').addEventListener('click', () => {
  const st = character.getState();
  if (core.elevator.isPlayerInside(st.x, st.y, st.z)) {
    core.elevator.cycleFloor();
  } else {
    core.elevator.callToFloor(st.floor);
  }
});

document.getElementById('pad-cam-btn').addEventListener('click', () => {
  const order = ['third', 'first', 'orbit'];
  const cur = character.getCameraMode();
  character.setCameraMode(order[(order.indexOf(cur) + 1) % order.length]);
});

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// === 11. Animation Loop & Stats ===
let frameCount = 0;
let fps = 60;
let fpsAccum = 0;
let fpsFrames = 0;
let prevTime = performance.now();

function countMeshes() {
  let n = 0;
  scene.traverse((o) => {
    if (o.isMesh) n++;
  });
  return n;
}

const totalMeshCount = countMeshes();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.1, (now - prevTime) / 1000);
  prevTime = now;

  fpsAccum += dt;
  fpsFrames++;
  if (fpsAccum >= 0.5) {
    fps = Math.round(fpsFrames / fpsAccum);
    fpsAccum = 0;
    fpsFrames = 0;
  }

  for (let i = 0; i < allDoors.length; i++) {
    allDoors[i].update(dt);
  }

  core.elevator.update(dt);
  character.update(dt);

  // Update pooled point lights every 3 frames around camera/player focus
  if (frameCount % 3 === 0) {
    const focus = character.getCameraMode() === 'orbit' ? camera.position : character.position;
    updateLightPool(focus);
    updateRoomHUD();
  }
  frameCount++;

  renderer.render(scene, camera);
}

// Initial state
setTimeOfDay('day');
setFloorView('all');
updateLightPool(character.position);
updateRoomHUD();

// === 12. Expose Automated Testing & Verification API ===
window.__HOUSE_SIM__ = {
  ready: true,
  setFloorView,
  teleportToFloor,
  teleportTo: (x, y, z, yaw) => {
    character.teleportTo(x, y, z, yaw);
    updateRoomHUD();
    return character.getState();
  },
  callElevator,
  setCameraMode: (mode) => {
    character.setCameraMode(mode);
    return character.getCameraMode();
  },
  setTimeOfDay,
  getPlayerPos: () => character.getState(),
  movePlayerBy: (dx, dz, dy = 0) => {
    const res = character.movePlayerBy(dx, dz, dy);
    updateRoomHUD();
    return res;
  },
  getCurrentRoom,
  getDoors,
  toggleDoor,
  setAllDoors,
  getNearestDoor,
  getStats: () => ({
    meshes: totalMeshCount,
    colliders: allColliders.length,
    dynamicColliders: core.dynamicColliders.length,
    doors: allDoors.length,
    openDoors: allDoors.filter((d) => d.isOpen).length,
    roomZones: allRoomZones.length,
    lights: allLightSpecs.length,
    floorView: currentFloorView,
    cameraMode: character.getCameraMode(),
    timeOfDay,
    elevatorFloor: core.elevator.getCurrentFloor(),
    elevatorTarget: core.elevator.getTargetFloor(),
    elevatorY: Number(core.elevator.getCabY().toFixed(2)),
    elevatorState: core.elevator.getState(),
    playerFloor: character.getState().floor,
    fps,
  }),
};

requestAnimationFrame(animate);
