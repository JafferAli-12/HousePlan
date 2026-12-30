import { FLOOR_Y, MATERIALS } from './helpers.js';

const FLOOR_KEYS = ['ground', 'first', 'second', 'third'];
const FLOOR_ELEVATIONS = [FLOOR_Y.ground, FLOOR_Y.first, FLOOR_Y.second, FLOOR_Y.third];

function createAvatarMesh(THREE) {
  const root = new THREE.Group();
  root.name = 'player-avatar';

  // Body pivot so we can bob vertically during walk stride
  const body = new THREE.Group();
  root.add(body);

  // Subtle grounding contact shadow disc under feet
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.04;
  root.add(shadowDisc);

  // === Legs (pivot at hip y = 2.65) ===
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.24, 2.65, 0);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.35, 0.36), MATERIALS.charPants);
    thigh.position.y = -0.68;
    thigh.castShadow = true;
    hip.add(thigh);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 0.3), MATERIALS.charPants);
    shin.position.y = -1.88;
    shin.castShadow = true;
    hip.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.56), MATERIALS.charShoe);
    shoe.position.set(0, -2.52, -0.1);
    shoe.castShadow = true;
    hip.add(shoe);

    return hip;
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  body.add(leftLeg, rightLeg);

  // === Pelvis & Torso ===
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.44), MATERIALS.charPants);
  pelvis.position.y = 2.75;
  pelvis.castShadow = true;
  body.add(pelvis);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.89, 0.1, 0.46), MATERIALS.leatherBrown);
  belt.position.y = 2.94;
  body.add(belt);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.56, 0.5), MATERIALS.charShirt);
  torso.position.y = 3.74;
  torso.castShadow = true;
  body.add(torso);

  // Crisp shirt collar / lapel detail
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.52), MATERIALS.wallWhite);
  collar.position.set(0, 4.46, -0.02);
  body.add(collar);

  // === Arms (pivot at shoulder y = 4.35) ===
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.66, 4.35, 0);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.95, 0.28), MATERIALS.charShirt);
    upper.position.y = -0.45;
    upper.castShadow = true;
    shoulder.add(upper);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.24), MATERIALS.charSkin);
    forearm.position.y = -1.32;
    forearm.castShadow = true;
    shoulder.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.22), MATERIALS.charSkin);
    hand.position.y = -1.82;
    shoulder.add(hand);

    return shoulder;
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  body.add(leftArm, rightArm);

  // === Neck & Head (facing -Z) ===
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 8), MATERIALS.charSkin);
  neck.position.y = 4.62;
  body.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 5.08, 0);
  body.add(headGroup);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.72, 0.64), MATERIALS.charSkin);
  head.castShadow = true;
  headGroup.add(head);

  // Sculpted hair cap
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.68), MATERIALS.charHair);
  hairTop.position.set(0, 0.28, 0.02);
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.16), MATERIALS.charHair);
  hairBack.position.set(0, 0.05, 0.28);
  headGroup.add(hairBack);

  // Sleek dark glasses facing -Z so forward direction is clear in 3rd person & dollhouse
  const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.08), MATERIALS.darkMetal);
  glasses.position.set(0, 0.06, -0.32);
  headGroup.add(glasses);

  return {
    root,
    body,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
  };
}

export function createCharacterController({
  THREE,
  scene,
  camera,
  domElement,
  colliders,
  dynamicColliders,
  elevator,
  getStairSupportY,
  onCameraModeChange,
  onFloorKeyShortcut,
  onElevatorPrompt,
  onToggleDoor,
}) {
  const avatar = createAvatarMesh(THREE);
  scene.add(avatar.root);

  // Spawn right outside the open SE Main Driveway Gate on the South sidewalk, facing North (-Z) into the house!
  const pos = new THREE.Vector3(34.5, 0.0, 29.0);
  let vy = 0;
  let yaw = 0.0; // 0 = facing North (-Z), +PI/2 = facing West (-X), -PI/2 = facing East (+X)
  let pitch = -0.14;
  let facingYaw = 0.0;
  let onGround = true;

  // Camera & cutaway visibility state
  let cameraMode = 'third'; // 'third' | 'first' | 'orbit'
  let maxVisibleFloorIdx = 3;
  let thirdDist = 8.4;
  const smoothCamPos = new THREE.Vector3(34.5, 6.2, 37.5);
  const smoothCamLook = new THREE.Vector3(34.5, 4.2, 27.0);

  // Dollhouse Orbit camera state
  const orbitTarget = new THREE.Vector3(22.5, 19.0, 13.0);
  const orbitTargetGoal = new THREE.Vector3(22.5, 19.0, 13.0);
  let orbitAzimuth = 0.42; // radians around Y from +Z (South-East 3/4 view)
  let orbitElevation = 0.44;
  let orbitRadius = 69.0;

  // Animation accumulators
  let stridePhase = 0;
  let idleTime = 0;
  let walkBlend = 0;

  // Input state
  const keys = Object.create(null);
  const virtualKeys = Object.create(null);
  let isDragging = false;
  let dragButton = 0;
  let lastMouseX = 0;
  let lastMouseY = 0;

  const PLAYER_RADIUS = 0.56;
  const PLAYER_HEIGHT = 5.45;
  const STEP_CLEARANCE = 0.72;

  function isDown(code) {
    return Boolean(keys[code] || virtualKeys[code]);
  }

  function isBlocked(nx, ny, nz) {
    // World outer bounds
    if (nx < -24 || nx > 69 || nz < -2 || nz > 68) return true;

    // Upper floor boundary guard so player doesn't accidentally walk off edges/voids
    if (ny > 3.5) {
      if (nx < 0.35 || nx > 44.65 || nz < 0.35 || nz > 25.65) return true;
      // Guard V2 NW OTS void (X: 7.5..11.0, Z: 0..6.0) on 1st/2nd/3rd floors
      if (nx > 7.6 && nx < 10.9 && nz > 0.1 && nz < 5.9) return true;
      // Guard V2 NE OTS void (X: 39.5..45.0, Z: 0..6.5) on 1st/2nd/3rd floors
      if (nx > 39.6 && nx < 44.9 && nz > 0.1 && nz < 6.4) return true;
    }

    const pMinX = nx - PLAYER_RADIUS;
    const pMaxX = nx + PLAYER_RADIUS;
    const pMinZ = nz - PLAYER_RADIUS;
    const pMaxZ = nz + PLAYER_RADIUS;
    const pMinY = ny + STEP_CLEARANCE;
    const pMaxY = ny + PLAYER_HEIGHT;

    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.active === false) continue;
      if (pMaxX <= c.minX || pMinX >= c.maxX) continue;
      if (pMaxZ <= c.minZ || pMinZ >= c.maxZ) continue;
      if (pMaxY <= c.minY || pMinY >= c.maxY) continue;
      return true;
    }

    for (let i = 0; i < dynamicColliders.length; i++) {
      const c = dynamicColliders[i];
      if (!c.active) continue;
      if (pMaxX <= c.minX || pMinX >= c.maxX) continue;
      if (pMaxZ <= c.minZ || pMinZ >= c.maxZ) continue;
      if (pMaxY <= c.minY || pMinY >= c.maxY) continue;
      return true;
    }

    return false;
  }

  function getSupportY(x, z, curY) {
    // 1. Inside V2 Elevator Shaft (X: 27.5..33.0, Z: 0..4.95)
    if (x >= 27.65 && x <= 32.85 && z >= 0.35 && z <= 4.95) {
      return elevator.getCabY();
    }

    // 2. Inside Clockwise Staircase
    const stairY = getStairSupportY(x, z, curY);
    if (stairY !== null) {
      return stairY;
    }

    // 3. Outside house on street/sidewalk
    if (z > 26.05 && curY < 3.5) {
      if (z > 31.6) return -0.42; // 45 ft Main Road asphalt
      return -0.15; // Sidewalk
    }

    // 4. Inside house floors: snap to nearest floor slab at or below curY + 1.8
    let best = 0.0;
    let bestDist = Infinity;
    for (let i = 0; i < FLOOR_ELEVATIONS.length; i++) {
      const fy = FLOOR_ELEVATIONS[i];
      if (fy <= curY + 1.8) {
        const d = Math.abs(curY - fy);
        if (d < bestDist) {
          bestDist = d;
          best = fy;
        }
      }
    }
    return best;
  }

  function stepMove(dx, dz) {
    const startY = pos.y;
    // Try X axis
    if (Math.abs(dx) > 1e-6) {
      const nx = pos.x + dx;
      const nextY = getSupportY(nx, pos.z, startY);
      const checkY = Math.abs(nextY - startY) < 2.2 ? nextY : startY;
      if (!isBlocked(nx, checkY, pos.z)) {
        pos.x = nx;
      }
    }
    // Try Z axis
    if (Math.abs(dz) > 1e-6) {
      const nz = pos.z + dz;
      const nextY = getSupportY(pos.x, nz, pos.y);
      const checkY = Math.abs(nextY - pos.y) < 2.2 ? nextY : pos.y;
      if (!isBlocked(pos.x, checkY, nz)) {
        pos.z = nz;
      }
    }
  }

  function getFloorNameFromY(y) {
    if (y >= 28.0) return 'third';
    if (y >= 17.5) return 'second';
    if (y >= 7.0) return 'first';
    return 'ground';
  }

  function updateAvatarVisibility() {
    const maxVisY = FLOOR_ELEVATIONS[maxVisibleFloorIdx] ?? FLOOR_Y.third;
    avatar.root.visible = cameraMode !== 'first' && pos.y <= maxVisY + 2.5;
  }

  function setMaxVisibleFloor(maxIdx) {
    maxVisibleFloorIdx = Math.max(0, Math.min(3, Number(maxIdx) ?? 3));
    updateAvatarVisibility();
  }

  function setCameraMode(mode) {
    if (mode !== 'first' && mode !== 'third' && mode !== 'orbit') return;
    cameraMode = mode;
    updateAvatarVisibility();
    if (mode === 'third') {
      // Snap third-person camera near character so transition is crisp
      const backX = pos.x + Math.sin(yaw) * thirdDist;
      const backZ = pos.z + Math.cos(yaw) * thirdDist;
      smoothCamPos.set(backX, pos.y + 6.0, backZ);
      smoothCamLook.set(pos.x, pos.y + 4.2, pos.z);
    }
    if (typeof onCameraModeChange === 'function') {
      onCameraModeChange(mode);
    }
  }

  function focusOrbitOnFloor(view) {
    if (view === 'ground') {
      orbitTargetGoal.set(22.5, 4.5, 13.0);
      orbitRadius = Math.min(orbitRadius, 52);
    } else if (view === 'first') {
      orbitTargetGoal.set(22.5, 15.0, 13.0);
      orbitRadius = Math.min(orbitRadius, 52);
    } else if (view === 'second') {
      orbitTargetGoal.set(22.5, 25.5, 13.0);
      orbitRadius = Math.min(orbitRadius, 52);
    } else if (view === 'third') {
      orbitTargetGoal.set(22.5, 35.0, 13.0);
      orbitRadius = Math.min(orbitRadius, 52);
    } else {
      orbitTargetGoal.set(22.5, 19.0, 13.0);
      orbitRadius = 69.0;
    }
  }

  function teleportTo(x, y, z, newYaw) {
    pos.set(x, y, z);
    vy = 0;
    onGround = true;
    if (typeof newYaw === 'number') {
      yaw = newYaw;
      facingYaw = newYaw;
    }
    avatar.root.position.copy(pos);
    avatar.root.rotation.y = facingYaw;
    updateAvatarVisibility();
    // Snap camera immediately so screenshots/transitions don't lag behind
    const backX = pos.x + Math.sin(yaw) * thirdDist;
    const backZ = pos.z + Math.cos(yaw) * thirdDist;
    smoothCamPos.set(backX, pos.y + 5.8, backZ);
    smoothCamLook.set(pos.x, pos.y + 4.2, pos.z);
  }

  /**
   * Computes camera pull-in distance for 3rd-person cam so walls never occlude the avatar.
   */
  function resolveThirdPersonCam(origin, desired) {
    const dir = new THREE.Vector3().subVectors(desired, origin);
    const totalLen = dir.length();
    if (totalLen < 0.01) return desired;

    const steps = 14;
    const probe = new THREE.Vector3();
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      probe.copy(origin).addScaledVector(dir, t);
      // Check against colliders with small camera margin
      const m = 0.45;
      let hit = false;
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (c.active === false) continue;
        if (
          probe.x + m > c.minX &&
          probe.x - m < c.maxX &&
          probe.y + m > c.minY &&
          probe.y - m < c.maxY &&
          probe.z + m > c.minZ &&
          probe.z - m < c.maxZ
        ) {
          hit = true;
          break;
        }
      }
      if (hit) {
        const safeT = Math.max(0.18, (s - 1.2) / steps);
        return new THREE.Vector3().copy(origin).addScaledVector(dir, safeT);
      }
    }
    return desired;
  }

  // === Event Listeners ===
  function onKeyDown(e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    keys[e.code] = true;

    if (e.code === 'Space' && cameraMode !== 'orbit') {
      e.preventDefault();
      if (onGround) {
        vy = 8.4;
        onGround = false;
      }
    } else if (e.code === 'KeyV') {
      const order = ['third', 'first', 'orbit'];
      setCameraMode(order[(order.indexOf(cameraMode) + 1) % order.length]);
    } else if (e.code === 'KeyF') {
      if (typeof onToggleDoor === 'function') {
        onToggleDoor();
      }
    } else if (e.code === 'KeyE') {
      const insideLift = elevator.isPlayerInside(pos.x, pos.y, pos.z);
      if (insideLift) {
        elevator.cycleFloor();
      } else {
        elevator.callToFloor(getFloorNameFromY(pos.y));
      }
    } else if (e.code === 'Digit0' || e.code === 'KeyG') {
      handleFloorShortcut(0);
    } else if (e.code === 'Digit1') {
      handleFloorShortcut(1);
    } else if (e.code === 'Digit2') {
      handleFloorShortcut(2);
    } else if (e.code === 'Digit3') {
      handleFloorShortcut(3);
    }
  }

  function handleFloorShortcut(idx) {
    const insideLift = elevator.isPlayerInside(pos.x, pos.y, pos.z);
    const nearLift =
      pos.x >= 26.0 && pos.x <= 34.5 && pos.z >= 4.0 && pos.z <= 10.0;
    if (insideLift || nearLift) {
      elevator.goToFloor(idx);
    } else if (typeof onFloorKeyShortcut === 'function') {
      onFloorKeyShortcut(FLOOR_KEYS[idx]);
    }
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  function onMouseDown(e) {
    isDragging = true;
    dragButton = e.button;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  }

  function onMouseMove(e) {
    let dx = 0;
    let dy = 0;
    if (document.pointerLockElement === domElement) {
      dx = e.movementX || 0;
      dy = e.movementY || 0;
    } else if (isDragging) {
      dx = e.clientX - lastMouseX;
      dy = e.clientY - lastMouseY;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    } else {
      return;
    }

    if (cameraMode === 'orbit') {
      if (dragButton === 2 || e.shiftKey) {
        // Pan orbit target
        const panSpeed = orbitRadius * 0.0018;
        const rightX = Math.cos(orbitAzimuth);
        const rightZ = -Math.sin(orbitAzimuth);
        const fwdX = -Math.sin(orbitAzimuth);
        const fwdZ = -Math.cos(orbitAzimuth);
        orbitTargetGoal.x -= (dx * rightX + dy * fwdX) * panSpeed;
        orbitTargetGoal.z -= (dx * rightZ + dy * fwdZ) * panSpeed;
      } else {
        orbitAzimuth -= dx * 0.006;
        orbitElevation = Math.max(0.06, Math.min(1.42, orbitElevation + dy * 0.0055));
      }
    } else {
      yaw -= dx * 0.0048;
      pitch = Math.max(-1.05, Math.min(0.85, pitch - dy * 0.0042));
    }
  }

  function onMouseUp() {
    isDragging = false;
  }

  function onWheel(e) {
    if (cameraMode === 'orbit') {
      e.preventDefault();
      orbitRadius = Math.max(16, Math.min(120, orbitRadius + e.deltaY * 0.04));
    } else if (cameraMode === 'third') {
      e.preventDefault();
      thirdDist = Math.max(4.0, Math.min(15.0, thirdDist + e.deltaY * 0.008));
    }
  }

  function onDoubleClick() {
    if (cameraMode !== 'orbit' && domElement.requestPointerLock) {
      try {
        domElement.requestPointerLock();
      } catch (_) {
        // Pointer lock may not be permitted in headless/embedded contexts
      }
    }
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  // Touch support on canvas for mobile look/orbit
  let lastTouchX = 0;
  let lastTouchY = 0;
  function onTouchStart(e) {
    if (e.touches.length === 1) {
      lastTouchX = e.touches[0].clientX;
      lastTouchY = e.touches[0].clientY;
    }
  }
  function onTouchMove(e) {
    if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - lastTouchX;
      const dy = e.touches[0].clientY - lastTouchY;
      lastTouchX = e.touches[0].clientX;
      lastTouchY = e.touches[0].clientY;
      if (cameraMode === 'orbit') {
        orbitAzimuth -= dx * 0.007;
        orbitElevation = Math.max(0.08, Math.min(1.4, orbitElevation + dy * 0.006));
      } else {
        yaw -= dx * 0.006;
        pitch = Math.max(-0.95, Math.min(0.75, pitch - dy * 0.005));
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  domElement.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  domElement.addEventListener('wheel', onWheel, { passive: false });
  domElement.addEventListener('dblclick', onDoubleClick);
  domElement.addEventListener('contextmenu', onContextMenu);
  domElement.addEventListener('touchstart', onTouchStart, { passive: true });
  domElement.addEventListener('touchmove', onTouchMove, { passive: true });

  function update(dt) {
    const clampedDt = Math.min(dt, 0.06);
    idleTime += clampedDt;

    // On-screen turn buttons
    if (virtualKeys.TurnLeft) yaw += 1.8 * clampedDt;
    if (virtualKeys.TurnRight) yaw -= 1.8 * clampedDt;

    // Movement vector from WASD / Arrows / Virtual D-Pad
    let moveFwd = 0;
    let moveRight = 0;
    if (isDown('KeyW') || isDown('ArrowUp')) moveFwd += 1;
    if (isDown('KeyS') || isDown('ArrowDown')) moveFwd -= 1;
    if (isDown('KeyD') || isDown('ArrowRight')) moveRight += 1;
    if (isDown('KeyA') || isDown('ArrowLeft')) moveRight -= 1;

    const isJog = isDown('ShiftLeft') || isDown('ShiftRight');
    const moveSpeed = isJog ? 11.2 : 6.4;

    if (cameraMode === 'orbit') {
      // In orbit mode, WASD smoothly pans orbit target
      if (moveFwd !== 0 || moveRight !== 0) {
        const pan = 18.0 * clampedDt;
        const fwdX = -Math.sin(orbitAzimuth);
        const fwdZ = -Math.cos(orbitAzimuth);
        const rightX = Math.cos(orbitAzimuth);
        const rightZ = -Math.sin(orbitAzimuth);
        orbitTargetGoal.x += (fwdX * moveFwd + rightX * moveRight) * pan;
        orbitTargetGoal.z += (fwdZ * moveFwd + rightZ * moveRight) * pan;
      }
      walkBlend = Math.max(0, walkBlend - clampedDt * 6);
    } else {
      const len = Math.hypot(moveFwd, moveRight);
      if (len > 0.01) {
        const nf = moveFwd / len;
        const nr = moveRight / len;
        // Forward = (-sin(yaw), -cos(yaw)), Right = (cos(yaw), -sin(yaw))
        const vx = (-Math.sin(yaw) * nf + Math.cos(yaw) * nr) * moveSpeed;
        const vz = (-Math.cos(yaw) * nf - Math.sin(yaw) * nr) * moveSpeed;

        stepMove(vx * clampedDt, vz * clampedDt);

        // Smoothly rotate character facing toward movement vector
        const desiredFacing = Math.atan2(-vx, -vz);
        let diff = desiredFacing - facingYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        facingYaw += diff * Math.min(1, clampedDt * 12);

        walkBlend = Math.min(1, walkBlend + clampedDt * 8);
        stridePhase += clampedDt * (isJog ? 12.0 : 8.4);
      } else {
        walkBlend = Math.max(0, walkBlend - clampedDt * 7);
      }
    }

    // Check if riding inside moving elevator
    const insideLift = elevator.isPlayerInside(pos.x, pos.y, pos.z);
    const nearLift =
      !insideLift &&
      pos.x >= 26.5 &&
      pos.x <= 34.0 &&
      pos.z >= 4.7 &&
      pos.z <= 9.5 &&
      Math.abs(pos.y - FLOOR_Y[getFloorNameFromY(pos.y)]) < 2.0;

    if (typeof onElevatorPrompt === 'function') {
      onElevatorPrompt(insideLift, nearLift);
    }

    if (insideLift) {
      pos.y = elevator.getCabY();
      vy = 0;
      onGround = true;
    } else {
      // Gravity & smooth stair/floor elevation following
      const supportY = getSupportY(pos.x, pos.z, pos.y);
      if (onGround && vy <= 0) {
        // Smoothly glide up/down stairs or step onto curb
        pos.y += (supportY - pos.y) * Math.min(1, clampedDt * 18);
        if (Math.abs(supportY - pos.y) < 0.02) pos.y = supportY;
      } else {
        vy -= 26.0 * clampedDt;
        pos.y += vy * clampedDt;
        if (pos.y <= supportY) {
          pos.y = supportY;
          vy = 0;
          onGround = true;
        }
      }
    }

    // Update articulated avatar mesh
    avatar.root.position.set(pos.x, pos.y, pos.z);
    avatar.root.rotation.y = cameraMode === 'first' ? yaw : facingYaw;
    updateAvatarVisibility();

    const swing = Math.sin(stridePhase) * 0.62 * walkBlend;
    const bounce = Math.abs(Math.sin(stridePhase)) * 0.14 * walkBlend;
    const breath = Math.sin(idleTime * 2.2) * 0.03 * (1 - walkBlend);

    avatar.body.position.y = bounce + breath;
    avatar.leftLeg.rotation.x = swing;
    avatar.rightLeg.rotation.x = -swing;
    avatar.leftArm.rotation.x = -swing * 0.8;
    avatar.rightArm.rotation.x = swing * 0.8;

    // Update camera
    if (cameraMode === 'first') {
      const eyeY = pos.y + 5.25 + bounce * 0.5;
      camera.position.set(pos.x, eyeY, pos.z);
      const lookX = pos.x - Math.sin(yaw) * Math.cos(pitch);
      const lookY = eyeY + Math.sin(pitch);
      const lookZ = pos.z - Math.cos(yaw) * Math.cos(pitch);
      camera.lookAt(lookX, lookY, lookZ);
    } else if (cameraMode === 'third') {
      const headOrigin = new THREE.Vector3(pos.x, pos.y + 4.8, pos.z);
      const camPitch = Math.max(-0.45, Math.min(0.65, -pitch + 0.22));
      const horiz = Math.cos(camPitch) * thirdDist;
      const vert = Math.sin(camPitch) * thirdDist;

      const desiredPos = new THREE.Vector3(
        pos.x + Math.sin(yaw) * horiz,
        Math.max(pos.y + 1.4, pos.y + 4.8 + vert),
        pos.z + Math.cos(yaw) * horiz
      );
      const safePos = resolveThirdPersonCam(headOrigin, desiredPos);
      const lerpAmt = Math.min(1, clampedDt * 12);
      smoothCamPos.lerp(safePos, lerpAmt);

      const desiredLook = new THREE.Vector3(
        pos.x - Math.sin(yaw) * 3.0,
        pos.y + 4.1 + Math.sin(pitch) * 1.8,
        pos.z - Math.cos(yaw) * 3.0
      );
      smoothCamLook.lerp(desiredLook, lerpAmt);

      camera.position.copy(smoothCamPos);
      camera.lookAt(smoothCamLook);
    } else {
      // Dollhouse Orbit Mode
      orbitTarget.lerp(orbitTargetGoal, Math.min(1, clampedDt * 7));
      const cx = orbitTarget.x + Math.sin(orbitAzimuth) * Math.cos(orbitElevation) * orbitRadius;
      const cy = Math.max(2.0, orbitTarget.y + Math.sin(orbitElevation) * orbitRadius);
      const cz = orbitTarget.z + Math.cos(orbitAzimuth) * Math.cos(orbitElevation) * orbitRadius;
      camera.position.set(cx, cy, cz);
      camera.lookAt(orbitTarget);
    }
  }

  /**
   * Programmatic movement with full collision & stair elevation (for automated testing).
   */
  function movePlayerBy(dx, dz, dy = 0) {
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / 0.35));
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      stepMove(sx, sz);
      if (elevator.isPlayerInside(pos.x, pos.y, pos.z)) {
        pos.y = elevator.getCabY();
      } else {
        pos.y = getSupportY(pos.x, pos.z, pos.y);
      }
    }
    if (dy !== 0) {
      pos.y += dy;
    }
    if (dist > 0.01) {
      facingYaw = Math.atan2(-dx, -dz);
    }
    avatar.root.position.copy(pos);
    avatar.root.rotation.y = facingYaw;
    updateAvatarVisibility();
    return getState();
  }

  function getState() {
    return {
      x: Number(pos.x.toFixed(2)),
      y: Number(pos.y.toFixed(2)),
      z: Number(pos.z.toFixed(2)),
      yaw: Number(yaw.toFixed(3)),
      pitch: Number(pitch.toFixed(3)),
      floor: getFloorNameFromY(pos.y),
    };
  }

  function getHeadingRad() {
    return cameraMode === 'orbit' ? orbitAzimuth : yaw;
  }

  function setVirtualInput(code, active) {
    virtualKeys[code] = active;
    if (code === 'Space' && active && onGround && cameraMode !== 'orbit') {
      vy = 8.4;
      onGround = false;
    }
  }

  return {
    update,
    setCameraMode,
    getCameraMode: () => cameraMode,
    setMaxVisibleFloor,
    focusOrbitOnFloor,
    teleportTo,
    movePlayerBy,
    getState,
    getHeadingRad,
    setVirtualInput,
    position: pos,
  };
}
