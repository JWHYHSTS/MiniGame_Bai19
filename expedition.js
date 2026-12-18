// A positive yaw is clockwise on the north-up map. Mouse motion never changes FOV.
const topView = () => cfg.cam === "TAC",
  facing = () => yaw + aim.free;
const aim = {
  pitch: -0.14,
  free: 0,
  shoulder: 1,
  sticky: false,
  light: true,
  drag: null,
  distance: 0,
  alt: false,
  lockWanted: false,
  locked: false,
  cape: null,
};
let inReach = -1,
  lobbyAngle = 0.16;
const isOpen = () => s.found.length >= (s.training ? 1 : 4);
const isTouch = () =>
  navigator.maxTouchPoints > 0 || matchMedia("(pointer:coarse)").matches;
const playing = () => s && !paused() && !freezeMap && !s.finished;
const eyesCam = new T.PerspectiveCamera(65, 1, 0.045, 82);
const beam = new T.SpotLight(0xffeaca, 0, 14, 0.46, 0.65, 1.45);
scene.add(beam, beam.target);
const backdrop = new T.Mesh(
  new T.SphereGeometry(49, 38, 22),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { biome: { value: 0 }, now: { value: 0 } },
    vertexShader:
      "varying vec3 n; void main(){n=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 n;uniform float biome,now;
 void main(){
 vec3 d=normalize(n);float y=smoothstep(-.1,1.,d.y);
 vec3 sky=mix(vec3(.39,.92,.81),vec3(.025,.26,.34),y);
 if(biome>.5)sky=mix(vec3(.9,.19,.043),vec3(.057,.014,.059),y);
 if(biome>1.5){
 sky=mix(vec3(.18,.4,.77),vec3(.003,.014,.086),y);
 float a=d.y-.54-.2*sin(d.x*5.+d.z*2.+now*.17)-.03*sin(16.*d.x+now*.36);
 sky+=vec3(.023,.74,.58)*exp(-abs(a)*8.)*(.7+.3*sin(88.*d.x+4.*sin(19.*d.z)+now));
 }
 vec3 sun=normalize(vec3(.19,.59,-.9));
 sky+=vec3(1.,.75,.37)*pow(max(0.,dot(d,sun)),26.);
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`,
  }),
);
scene.add(backdrop);
backdrop.visible = false;
const palms = new T.Scene(),
  palmsCam = new T.PerspectiveCamera(60, 1, 0.01, 4);
palms.add(new T.HemisphereLight(0xfff2c9, 0x98aed0, 2.3));
let palmLight = new T.DirectionalLight(0xffdfb0, 2.3);
palmLight.position.set(-1, 3, 1);
palms.add(palmLight);
const hands = [],
  sleeves = [];
for (let side of [-1, 1]) {
  const hand = rootAt(palms);
  hands.push(hand);
  const sleeve = rod(hand, 0x165456, 0, -0.15, 0.18, 0.17, 0.4, 0.17);
  sleeve.rotation.x = -0.82;
  sleeves.push(sleeve);
  let cuff = rod(hand, 0x3e211e, 0, -0.055, 0.074, 0.174, 0.081, 0.174);
  cuff.rotation.x = -0.82;
  rod(hand, gold, 0, -0.036, 0.056, 0.176, 0.02, 0.176).rotation.x = -0.82;
  orb(hand, 0x69341f, 0, 0, 0, 0.171, 0.16, 0.182);
  for (let i = 0; i < 4; i++)
    orb(
      hand,
      0x995331,
      -side * 0.043,
      0.051 - i * 0.023,
      -0.052,
      0.099,
      0.034,
      0.086,
    );
  orb(
    hand,
    0xdf8a4a,
    -side * 0.06,
    0.055,
    0.001,
    0.063,
    0.09,
    0.068,
  ).rotation.z = side * 0.37;
  if (side > 0) {
    const lamp = rootAt(hand, 0, 0.082, -0.079);
    lamp.rotation.x = -pi / 2 + 0.1;
    for (let [pos, d, w, c] of [
      [0, 0.12, 0.37, ink],
      [0.136, 0.144, 0.042, 0xffb338],
      [0.182, 0.164, 0.075, 0x24434a],
      [-0.129, 0.137, 0.028, gold],
      [-0.171, 0.119, 0.051, 0x122837],
    ]) {
      rod(lamp, c, 0, pos, 0, d, w, d);
    }
    for (let j = 0; j < 6; j++)
      rod(lamp, 0x4c7075, 0, j * 0.021 - 0.07, 0, 0.13, 0.009, 0.13);
    aim.bulb = lit(lamp, aqua, 0, -0.199, 0, 0.084, 0.01, 0.084, "tube");
    aim.bloom = glow(lamp, 0xffec9d, 0, 0.23, 0, 0.42);
  } else {
    // A brass compass with a moving red north needle.
    const dial = rootAt(hand, 0, 0.059, -0.026);
    dial.rotation.x = 0.84;
    rod(dial, 0xad5a18, 0, 0, 0, 0.213, 0.061, 0.213);
    rod(dial, gold, 0, 0.031, 0, 0.208, 0.022, 0.208);
    rod(dial, ink, 0, 0.045, 0, 0.178, 0.011, 0.178);
    aim.needle = rootAt(dial, 0, 0.055, 0);
    for (let i = 0; i < 8; i++) {
      let a = (i * pi) / 4;
      lit(
        dial,
        white,
        0.073 * sin(a),
        0.052,
        0.073 * cos(a),
        0.005,
        0.002,
        0.016,
      ).rotation.y = a;
    }
    for (let k of [-1, 1])
      spike(
        aim.needle,
        k > 0 ? 0xe72624 : white,
        new V(),
        new V(0, 0, -k * 0.071),
        0.037,
      );
    orb(aim.needle, gold, 0, 0.003, 0, 0.022, 0.022, 0.022);
  }
}

function drawHands() {
  const ar = innerWidth / innerHeight;
  palmsCam.aspect = ar;
  palmsCam.updateProjectionMatrix();
  aim.needle.rotation.y = facing();
  aim.bulb.material = unlit(aim.light ? aqua : 0x172333);
  aim.bloom.visible = aim.light;
  hands.forEach((h, i) => {
    let sign = i ? 1 : -1,
      walkT = moveClock + i * pi;
    let a = active && !viewState.lowMotion ? 0.012 : 0.002;
    h.position.set(
      sign * min(0.53, 0.32 * ar) + a * sin(walkT),
      -0.292 + a * sin(walkT + 0.2) + 0.051 * aim.lift,
      -0.764 + 0.44 * a * cos(walkT),
    );
    h.scale.setScalar(min(1, ar * 1.19));
    h.rotation.set(a * 3 * cos(walkT), sign * 0.24, -sign * 0.065);
  });
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(palms, palmsCam);
  renderer.autoClear = true;
}
// A lightweight skeletal cloth flap behind the explorer's pack.
const capeGeometry = new T.PlaneGeometry(0.49, 0.53, 6, 8);
capeGeometry.translate(0, -0.265, 0);
{
  const pos = capeGeometry.attributes.position,
    indices = [],
    weights = [];
  for (let i = 0; i < pos.count; i++) {
    const y = -pos.getY(i) / 0.53,
      u = abs(pos.getX(i)) / 0.245;
    pos.setXYZ(
      i,
      pos.getX(i) * (1 + 0.23 * y),
      pos.getY(i) + u * y * 0.089,
      -0.06 * cos(u * 7) * y - 0.1 * y,
    );
    indices.push(0, 1, 2, 0);
    weights.push(max(0, 1 - y * 2), 1 - abs(2 * y - 1), max(0, y * 2 - 1), 0);
  }
  capeGeometry.setAttribute(
    "skinIndex",
    new T.Uint16BufferAttribute(indices, 4),
  );
  capeGeometry.setAttribute(
    "skinWeight",
    new T.Float32BufferAttribute(weights, 4),
  );
  capeGeometry.computeVertexNormals();
}
function trailCape(g) {
  const mesh = new T.SkinnedMesh(
    capeGeometry,
    new T.MeshStandardMaterial({
      color: [0x197b7b, 0x9c1c20, 0x4948a3][level],
      side: T.DoubleSide,
    }),
  );
  const bones = [new T.Bone(), new T.Bone(), new T.Bone()];
  bones[0].add(bones[1]);
  bones[1].add(bones[2]);
  bones[1].position.y = bones[2].position.y = -0.265;
  mesh.add(bones[0]);
  mesh.bind(new T.Skeleton(bones));
  mesh.frustumCulled = false;
  mesh.position.set(0, 0.31, -0.445);
  g.rig.body.add(mesh);
  const mixer = new T.AnimationMixer(bones[1]);
  const clip = new T.AnimationClip("Wind", 1.6, [
    new T.NumberKeyframeTrack(
      ".rotation[x]",
      [0, 0.4, 0.8, 1.2, 1.6],
      [0.11, 0.29, 0.12, 0.05, 0.11],
    ),
  ]);
  mixer.clipAction(clip).play();
  aim.cape = { mesh, mixer, bones };
}
function quality(q) {
  cfg.graphics = q;
  saveCfg();
  const grades = {
    light: [0.83, 0],
    medium: [1, 512],
    high: [1.38, 1024],
    ultra: [1.85, 2048],
  };
  const [ratio, res] = grades[q] || grades.high;
  renderer.setPixelRatio(min(devicePixelRatio, ratio));
  renderer.shadowMap.enabled = res > 0;
  if (res && light.shadow.mapSize.x !== res) {
    light.shadow.mapSize.set(res, res);
    light.shadow.map?.dispose();
    light.shadow.map = null;
  }
  renderer.setSize(innerWidth, innerHeight);
  lastDraw.x = -999;
}
function resetInput() {
  keys = {};
  joy = [0, 0];
  aim.drag = null;
  aim.free = 0;
  aim.alt = false;
  aim.sticky = false;
  st.firstChild.style.transform = "";
  clearPinch();
}
function resetLobby() {
  releaseLook();
  resetInput();
  lobbyAngle = 0.16;
  document.body.classList.remove(
    "enlarged",
    "playing",
    "over",
    "learning",
    "locked",
  );
  backdrop.visible = false;
  beam.intensity = 0;
  $("msg").hidden = true;
}
function initCamera() {
  resetInput();
  inReach = -1;
  aim.pitch = cfg.cam === "FPP" ? -0.12 : -0.235;
  aim.distance = 0;
  aim.lift = 0;
  aim.light = true;
  aim.stepClock = 0;
  aim.shoulder = cfg.shoulder || 1;
  aim.side = aim.shoulder;
  aim.lastCam = cfg.cam === "TAC" ? "TPP" : cfg.cam;
  sleeves.forEach(
    (o) => (o.material = orbMat([0xd85523, 0x19b688, 0x9653dc][s.char])),
  );
  document.body.classList.add("playing");
  document.body.classList.toggle("learning", !!s.training);
  if (s.training) pack.forEach((a) => (a.g.visible = false));
  useCamera(cfg.cam, false);
}
function useCamera(code, persist = true) {
  let old = cfg.cam;
  if (code !== "TAC") aim.lastCam = code;
  if (old === "TAC" && s && hero && s.moved) yaw = pi - hero.rotation.y;
  cfg.cam = code;
  if (persist) saveCfg();
  resetInput();
  document.body.classList.toggle("over", topView());
  if (topView()) releaseLook();
  if (!s) return;
  if (old !== code && code !== "TAC")
    aim.pitch = code === "FPP" ? -0.12 : -0.235;
  if (!topView() && persist) grabLook();
  $("modeKey").textContent = code === "TAC" ? "Trên cao" : code;
  viewState.snap = true;
  aim.distance = 0;
  aim.rYaw = facing();
  aim.rPitch = aim.pitch;
  const tac = topView();
  if (tac) hero.rotation.y = pi - yaw;
  for (let m of terrain.children)
    if (m.cover) m.material = tac ? m.cutMaterial : m.fullMaterial;
  lastDraw.x = -999;
  trimScene(hero.position);
  scene.fog = tac
    ? null
    : new T.FogExp2(theme[6], [0.053, 0.061, 0.052][level]);
  scene.background.set(tac ? [0x051f25, 0x200f20, 0x0c1d39][level] : theme[6]);
  backdrop.visible = !tac;
  backdrop.material.uniforms.biome.value = level;
  hero.scale.setScalar(tac ? 1.18 : 1);
  const disk = exitGate.field.parent;
  disk.rotation.x = tac ? -pi / 2 : 0;
  disk.position.y = tac ? 0.09 : 2.1;
  if (!tac) {
    const entry = pt(grid[exitId][0]).sub(pt(exitId));
    disk.rotation.y = Math.atan2(entry.x, entry.z);
  } else disk.rotation.y = 0;
  viewUI();
  update();
}
function swapCam() {
  useCamera(cfg.cam === "FPP" ? "TPP" : "FPP");
}
function strategy() {
  useCamera(topView() ? aim.lastCam : "TAC");
}
function shoulder(v) {
  if (cfg.cam !== "TPP") {
    say("Đổi vai chỉ dùng trong TPP");
    return;
  }
  cfg.shoulder = aim.shoulder = v;
  saveCfg();
}
function lightSwitch() {
  aim.light = !aim.light;
  aim.lift = 1;
  sound(620, 0.055);
  update();
}
function angleDelta(x, y, touch) {
  const amount =
    (cfg.cam === "TPP" ? cfg.sensT : cfg.sensF) *
    0.01 *
    (touch ? 0.0054 : 0.00242);
  if (aim.alt) aim.free = min(2.45, max(-2.45, aim.free + x * amount));
  else yaw += x * amount;
  aim.pitch = max(-1.08, min(0.86, aim.pitch - y * amount * 0.8));
}
function releaseLook() {
  aim.lockWanted = false;
  if (document.pointerLockElement === cv) document.exitPointerLock?.();
}
function grabLook() {
  if (
    !playing() ||
    topView() ||
    isTouch() ||
    !cv.requestPointerLock ||
    document.pointerLockElement ||
    !navigator.userActivation?.isActive
  )
    return;
  aim.lockWanted = true;
  try {
    cv.requestPointerLock()?.catch(() => {
      aim.lockWanted = false;
    });
  } catch {
    aim.lockWanted = false;
  }
}
document.addEventListener("pointerlockchange", () => {
  const locked = document.pointerLockElement === cv;
  if (locked) aim.blockUntil = performance.now() + 110;
  document.body.classList.toggle("locked", locked);
  if (locked && (!playing() || topView() || !aim.lockWanted)) {
    releaseLook();
    return;
  }
  if (aim.locked && !locked && aim.lockWanted && playing()) pauseGame();
  aim.locked = locked;
});
document.addEventListener("mousemove", (e) => {
  if (
    playing() &&
    !topView() &&
    document.pointerLockElement === cv &&
    performance.now() > aim.blockUntil
  )
    angleDelta(e.movementX, e.movementY, false);
});
cv.addEventListener("pointerdown", (e) => {
  if ((!s && !showcase && !paused()) || (playing() && !topView())) {
    if (aim.drag) return;
    aim.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    cv.setPointerCapture(e.pointerId);
    if (s && e.pointerType === "mouse") grabLook();
  }
});
cv.addEventListener("pointermove", (e) => {
  const d = aim.drag;
  if (
    !d ||
    d.id !== e.pointerId ||
    document.pointerLockElement === cv ||
    paused()
  )
    return;
  if (!s && !showcase) lobbyAngle += (e.clientX - d.x) * 0.012;
  else if (playing() && !topView())
    angleDelta(e.clientX - d.x, e.clientY - d.y, e.pointerType !== "mouse");
  d.x = e.clientX;
  d.y = e.clientY;
});
for (let type of ["lostpointercapture", "pointerup", "pointercancel"])
  cv.addEventListener(type, (e) => {
    if (aim.drag?.id === e.pointerId) aim.drag = null;
  });
function follow(dt) {
  const damp = 1 - Math.exp(-dt * 33);
  aim.rYaw += (facing() - aim.rYaw) * damp;
  aim.rPitch += (aim.pitch - aim.rPitch) * damp;
  aim.side += (aim.shoulder - aim.side) * (1 - Math.exp(-dt * 13));
  const ar = innerWidth / innerHeight,
    y = aim.rYaw,
    f = cfg.cam === "FPP",
    p = hero.position;
  const cam = eyesCam,
    forward = new V(sin(y), 0, -cos(y)),
    right = new V(cos(y), 0, sin(y));
  const origin = new V(s.x, f ? 1.51 : 1.89, s.z);
  cam.aspect = ar;
  cam.fov = (f ? cfg.fovF : cfg.fovT) + (ar < 0.85 ? 9 : 0);
  cam.updateProjectionMatrix();
  cam.rotation.set(aim.rPitch, -y, 0, "YXZ");
  if (f) {
    cam.position.copy(origin);
    hero.visible = false;
  } else {
    // Sample the entire camera path against expanded maze walls, including corners.
    const pitch = max(-0.92, min(0.32, aim.rPitch));
    const back = forward
      .clone()
      .multiplyScalar(-3.48 * cos(pitch))
      .addScaledVector(right, aim.side * (ar < 0.85 ? 0.51 : 0.94));
    back.y = 0.57 - 3.48 * sin(pitch);
    let fraction = 1;
    for (let i = 1; i <= 55; i++) {
      const t = i / 55;
      if (!valid(p.x + back.x * t, p.z + back.z * t, 0.34)) {
        fraction = (i - 1) / 55;
        break;
      }
    }
    if (!aim.distance || fraction < aim.distance) aim.distance = fraction;
    else aim.distance += (fraction - aim.distance) * (1 - Math.exp(-dt * 8));
    cam.position.copy(origin).addScaledVector(back, aim.distance);
    hero.visible = aim.distance > 0.39;
  }
  hero.torch.visible = aim.light;
  if (!aim.light) torchLight.intensity = 0;
  else
    torchLight.position
      .copy(origin)
      .addScaledVector(right, 0.46)
      .addScaledVector(forward, 0.45);
  beam.intensity = aim.light ? (f ? 24 : 14) : 0;
  beam.position.copy(origin).addScaledVector(forward, 0.2);
  beam.target.position
    .copy(origin)
    .addScaledVector(cam.getWorldDirection(new V()), 8);
  backdrop.position.copy(cam.position);
  backdrop.material.uniforms.now.value = clock;
  mapArt.visible = visionArt.visible = false;
  for (let a of [...boxes, ...shards])
    for (let c of a.g.children) c.visible = true;
  for (let a of hazards) a.g.visible = true;
  for (let c of guide.children) c.visible = true;
  exitGate.g.visible = gateLight.visible = !s.training || isOpen();
  if (f || !hero.visible) shieldDome.visible = false;
}
function footsteps(dt) {
  if (!ac || !playing() || s.training || !s.moved || s.ice) return;
  aim.stepClock -= dt;
  if (aim.stepClock > 0) return;
  let n = pack.reduce((a, b) => (a.dist < b.dist ? a : b));
  aim.stepClock = alerted ? 0.36 : 0.64;
  if (n.dist > 10.3) return;
  let v = n.g.position.clone().sub(hero.position),
    a = Math.atan2(v.x, -v.z) - (topView() ? 0 : facing());
  const t = ac.currentTime,
    pan = ac.createStereoPanner?.() || ac.createGain(),
    g = ac.createGain(),
    o = ac.createOscillator();
  if (pan.pan) pan.pan.value = sin(a);
  const volume = (1 - n.dist / 11) * cfg.fx * cfg.all * 0.000015;
  if (volume <= 0) return;
  o.type = n.k % 2 ? "triangle" : "sine";
  o.frequency.setValueAtTime(135 + n.k * 21, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.135);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.00001, t + 0.16);
  o.connect(g).connect(pan).connect(ac.destination);
  o.start();
  o.stop(t + 0.18);
  if (alerted && aim.stepClock && noise.buffer && cfg.sea) {
    const b = ac.createBufferSource(),
      breath = ac.createGain();
    b.buffer = noise.buffer;
    breath.gain.setValueAtTime(0.00001, t);
    breath.gain.linearRampToValueAtTime(volume * cfg.sea * 0.019, t + 0.08);
    breath.gain.exponentialRampToValueAtTime(0.00001, t + 0.32);
    b.connect(breath).connect(pan);
    b.start(t);
    b.stop(t + 0.33);
  }
}
function renderSurvival(dt) {
  if (aim.cape) {
    aim.cape.mixer.update(dt * (active ? 2.8 : 1));
    aim.cape.bones[2].rotation.x =
      (active ? 0.48 : 0.13) + 0.13 * cos(clock * 5);
  }
  if (!s) {
    biomeFx.visible = false;
    beam.intensity = 0;
    backdrop.visible = false;
    renderer.render(scene, camera);
    return;
  }
  aim.lift = max(0, aim.lift - dt * 3);
  if (topView()) {
    beam.intensity = 0;
    hero.torch.visible = aim.light;
    if (!aim.light) torchLight.intensity = 0;
    overheadFrame(dt);
  } else follow(dt);
  if (s.training && !isOpen()) {
    exitGate.g.visible = exitBadge.visible = gateLight.visible = false;
  }
  updateBiome();
  footsteps(dt);
  compassDraw();
  renderer.render(scene, topView() ? overhead : eyesCam);
  if (cfg.cam === "FPP") drawHands();
}
// Flowing ribbons are restricted to solid wall faces, outside the walkable lane.
const biomeFx = group(),
  fallsGeometry = new T.PlaneGeometry(1, 1),
  flowMaterial = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { t: { value: 0 }, zone: { value: 0 } },
    vertexShader:
      "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 u;uniform float t,zone;
 void main(){
 float lane=floor(48.*u.x);
 float r=fract(sin(lane*13.826)*1189.1);
 float bands=pow(max(0.,cos(u.y*9.+t*(.8+r)*4.+lane)),6.);
 float edge=smoothstep(.01,.23,min(u.x,1.-u.x));
 float base=1.-smoothstep(.0,.19,u.y);
 vec3 water=mix(vec3(.03,.47,.54),vec3(.61,.98,.99),.27+.45*bands+.23*r+base);
 vec3 lava=mix(vec3(.75,.04,.005),vec3(1.,.69,.014),.27+.52*bands+.26*r+base);
 vec3 ice=mix(vec3(.02,.3,.66),vec3(.33,.89,1.),.43+.3*sin(t+u.x*16.+u.y*4.)+.42*r);
 gl_FragColor=vec4(zone<.5?water:(zone<1.5?lava:ice),edge*(.55+.26*r+.19*bands)*smoothstep(1.,.87,u.y));
 #include <colorspace_fragment>
 }`.replace("smoothstep(1.,.87,u.y)", "(1.-smoothstep(.87,1.,u.y))"),
  });
function biomeDetails() {
  biomeFx.clear();
  flowMaterial.uniforms.zone.value = level;
  for (let i of pathNodes) {
    if (i !== startId - N && i % 5 !== 2) continue;
    let options = dirs.filter(
      ([x, z]) => !grid[i].includes(idAt((i % N) + x, Math.floor(i / N) + z)),
    );
    if (!options.length) continue;
    const [x, z] = options[i % options.length],
      p = pt(i);
    const g = rootAt(biomeFx, p.x + 2.065 * x, 0, p.z + 2.065 * z);
    g.rotation.y = Math.atan2(-x, -z);
    let sheet = new T.Mesh(fallsGeometry, flowMaterial);
    sheet.position.y = 2.01;
    sheet.scale.set(1.52, 4, 1);
    g.add(sheet);
    const color = [0x72f7ff, 0xff5311, 0x6ae4ff][level];
    glow(g, color, 0, 0.48, 0.017, 1.9);
    for (let j of [-1, 1]) rod(g, theme[0], j * 0.82, 1.96, 0, 0.215, 4, 0.215);
    rod(g, theme[2], 0, 3.99, 0, 1.92, 0.16, 0.54);
    if (level === 1) {
      orb(g, 0x2d1724, 0, 3.21, 0.048, 1.37, 1.02, 0.55);
      for (let k of [-1, 1]) {
        spike(
          g,
          0x593537,
          new V(k * 0.41, 3.55, 0.11),
          new V(k * 0.75, 4.19, 0.22),
          0.26,
        );
        lit(
          g,
          0xffca3c,
          k * 0.283,
          3.29,
          0.306,
          0.32,
          0.086,
          0.067,
        ).rotation.z = k * 0.41;
      }
      orb(g, 0x681b11, 0, 3, 0.33, 0.36, 0.15, 0.19);
    }
  }
}
function updateBiome() {
  biomeFx.visible = !topView();
  flowMaterial.uniforms.t.value = clock * (viewState.lowMotion ? 0.43 : 1);
  for (let g of biomeFx.children)
    g.visible = g.position.distanceToSquared(hero.position) < 290;
  let w = $("wound");
  w.hidden = !(shock > 0 && aim.strike != null && clock - aim.strike < 0.29);
  if (!w.hidden)
    w.style.transform =
      "translate(-50%,-50%) rotate(" +
      (aim.hitAngle - (topView() ? 0 : facing())) +
      "rad)";
}
