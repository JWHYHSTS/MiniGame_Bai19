// Gameplay uses a north-up orthographic camera. Menu and bestiary keep the perspective camera.
const overhead = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 130);
const viewState = {
  mode: cfg.viewAngle === 90 ? 90 : 60,
  zoom: Math.max(0.8, Math.min(1.5, Number(cfg.viewZoom) || 1)),
  center: new V(),
  snap: true,
  target: new V(),
  tilt: 0,
  seenCount: -1,
  pointer: new Map(),
  lastPinch: 0,
  projection: "",
  lowMotion: cfg.calm !== false,
};
const mapArt = group(),
  visionArt = group();

const heroCenter = { value: new T.Vector2() },
  slope = { value: 0 };
let halo, headingPointer, underfoot, footArrow, heroBeacon, exitBadge;
function writeView() {
  cfg.viewAngle = viewState.mode;
  cfg.viewZoom = viewState.zoom;
  cfg.calm = viewState.lowMotion;
  saveCfg();
}
function viewUI() {
  const v = viewState;
  const mode = $("viewAngle");
  mode.textContent = v.mode + "°";
  mode.title = "Chuyển sang góc " + (150 - v.mode) + "° (V)";
  mode.setAttribute("aria-label", mode.title);
  $("smaller").disabled = v.zoom <= 0.801;
  $("larger").disabled = v.zoom >= 1.499;
  $("zoomLabel").textContent = Math.round(v.zoom * 100) + "%";
  $("views").hidden = !s || freezeMap;
  $("views").classList.toggle("topdown", v.mode === 90);
  document.body.classList.toggle("calm", v.lowMotion);
}
function selectView(deg) {
  viewState.mode = +deg === 90 ? 90 : 60;
  viewUI();
  writeView();
}
function flipView() {
  if (s && !paused() && !freezeMap) selectView(150 - viewState.mode);
}
let pendingZoom;
function changeZoom(z) {
  viewState.zoom = Math.round(min(1.5, max(0.8, z)) * 1000) / 1000;
  viewUI();
  clearTimeout(pendingZoom);
  pendingZoom = setTimeout(writeView, 180);
}
function zoomStep(step) {
  if (s && !paused() && !freezeMap) changeZoom(viewState.zoom + step);
}
function viewSettings() {
  return `<h2>Góc nhìn và âm thanh</h2>
 <label class="row">Camera khi chơi<select id="selectAngle" onchange="selectView(this.value)">
 <option value="60" ${viewState.mode === 60 ? "selected" : ""}>Chiến thuật · 60°</option>
 <option value="90" ${viewState.mode === 90 ? "selected" : ""}>Toàn cảnh · 90°</option></select></label>
 <label class="row">Giảm chuyển động<input type="checkbox" style="width:20px;height:20px;accent-color:#25cbb4" ${viewState.lowMotion ? "checked" : ""} onchange="viewState.lowMotion=this.checked;viewUI();writeView()"></label>
 <div class="muted">Cả hai góc đều cố định hướng và không rung. Giảm chuyển động giúp làm dịu hiệu ứng ánh sáng và hạt bay.</div>
 <button class="dark" onclick="changeZoom(1);this.textContent='Đã về 100%'">Đặt lại thu phóng 100%</button><hr>`;
}
function clearPinch() {
  viewState.pointer.clear();
  viewState.lastPinch = 0;
}
function pinchDistance() {
  let [a, b] = viewState.pointer.values();
  return a && b ? hypot(a.x - b.x, a.y - b.y) : 0;
}
cv.addEventListener("pointerdown", (e) => {
  if (!s || paused() || freezeMap || e.pointerType === "mouse") return;
  cv.setPointerCapture(e.pointerId);
  viewState.pointer.set(e.pointerId, { x: e.clientX, y: e.clientY });
  viewState.lastPinch = pinchDistance();
});
cv.addEventListener("pointermove", (e) => {
  let m = viewState.pointer.get(e.pointerId);
  if (!m || paused() || !s || freezeMap) return;
  m.x = e.clientX;
  m.y = e.clientY;
  let d = pinchDistance();
  if (d > 12 && viewState.lastPinch > 12)
    changeZoom((viewState.zoom * d) / viewState.lastPinch);
  viewState.lastPinch = d;
});
for (const type of ["pointercancel", "pointerup", "lostpointercapture"])
  cv.addEventListener(type, (e) => {
    viewState.pointer.delete(e.pointerId);
    viewState.lastPinch = pinchDistance();
  });
cv.addEventListener(
  "wheel",
  (e) => {
    if (!s || paused() || freezeMap) return;
    e.preventDefault();
    changeZoom(
      viewState.zoom *
        Math.exp(
          -max(-130, min(130, e.deltaY * (e.deltaMode ? 18 : 1))) * 0.0011,
        ),
    );
  },
  { passive: false },
);
window.addEventListener("blur", () => {
  clearPinch();
  writeView();
});
window.addEventListener("pagehide", writeView);
function remember() {
  const id = tileAt(s.x, s.z);
  if (id < 0) return;
  for (const i of [id, ...grid[id]]) if (!s.seen.includes(i)) s.seen.push(i);
}
// Lower only the scenery, never characters, collectibles, or collision geometry.
function scenicTransform(k, x, y, z, w, h, d) {
  if (!s) return [x, y, z, w, h, d];
  if (k === "ball" && y > 6) {
    const cx = Math.round((x + 3) / 6) * 6 - 3,
      cz = Math.round((z + 3) / 6) * 6 - 3;
    return [
      cx + (x - cx) * 0.28,
      2.11 + (y - 6) * 0.27,
      cz + (z - cz) * 0.28,
      w * 0.36,
      h * 0.42,
      d * 0.36,
    ];
  }
  if (y > 0.12) return [x, y * 0.485, z, w, h * 0.485, d];
  return [x, y, z, w, h, d];
}
// Separate occluders are drawn after the opaque floor and avatar.
// The blend follows their projected position, not the player's travel direction.
function wallMaterial(base, litOnly) {
  let key = litOnly ? "cutGlow" : "cutStone";
  if (mats[key]) return mats[key];
  let m = base.clone();
  m.transparent = true;
  m.depthWrite = true;
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (shader) => {
    if (!litOnly) base.onBeforeCompile(shader);
    Object.assign(shader.uniforms, {
      focusPoint: heroCenter,
      projectSlope: slope,
    });
    shader.vertexShader =
      "varying vec3 cutWorld;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `cutWorld=(instanceMatrix*vec4(transformed,1.)).xyz;
  #include <project_vertex>`,
      );
    shader.fragmentShader =
      "varying vec3 cutWorld;uniform vec2 focusPoint;uniform float projectSlope;\n" +
      shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `
  vec2 delta=cutWorld.xz-focusPoint;
  float front=smoothstep(.05,.56,delta.y);
  delta.y-=max(0.,cutWorld.y-.57)*projectSlope;
  float cover=1.-smoothstep(.74,1.54,length(delta*vec2(1.,.87)));
  gl_FragColor.a*=1.-.93*cover*front;
  #include <dithering_fragment>`,
      );
  };
  return (mats[key] = m);
}
const fogCanvas = document.createElement("canvas");
fogCanvas.width = fogCanvas.height = 320;
const fogContext = fogCanvas.getContext("2d"),
  memoryMap = new T.CanvasTexture(fogCanvas);
memoryMap.flipY = false;
memoryMap.minFilter = T.LinearFilter;
memoryMap.generateMipmaps = false;
const hazeUniforms = {
  explored: { value: memoryMap },
  span: { value: 36 },
  playerXZ: heroCenter,
  inkColor: { value: new T.Color() },
  offsetZ: { value: 0 },
};
const fogSheet = new T.Mesh(
  new T.PlaneGeometry(190, 190),
  new T.ShaderMaterial({
    uniforms: hazeUniforms,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    vertexShader: `varying vec2 worldXZ;uniform float offsetZ;
 void main(){vec4 p=modelMatrix*vec4(position,1.);worldXZ=p.xz-vec2(0.,offsetZ);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform sampler2D explored;uniform vec3 inkColor;uniform float span;uniform vec2 playerXZ;varying vec2 worldXZ;
 void main(){
 vec2 uv=(worldXZ+3.)/span;
 float dis=length(worldXZ-playerXZ);
 float known=texture2D(explored,uv).r;
 float local=1.-smoothstep(6.4,12.6,dis);
 float alpha=mix(.97,.045,max(local,known*.88));
 float surround=length(max(abs(worldXZ+3.-span*.5)-span*.5,vec2(0.)));
 alpha=mix(alpha,.989,smoothstep(.6,8.8,surround));
 gl_FragColor=vec4(inkColor,alpha);
 #include <colorspace_fragment>
 }`,
  }),
);
fogSheet.rotation.x = -pi / 2;
fogSheet.renderOrder = 2000;
fogSheet.frustumCulled = false;
mapArt.add(fogSheet);
function revealMap() {
  if (viewState.seenCount === s.seen.length) return;
  viewState.seenCount = s.seen.length;
  const c = fogContext,
    k = 320 / N;
  c.fillStyle = "#000";
  c.fillRect(0, 0, 320, 320);
  c.fillStyle = "white";
  c.filter = "blur(" + Math.round(0.118 * k) + "px)";
  c.beginPath();
  for (let id of s.seen)
    c.rect((id % N) * k - 2, Math.floor(id / N) * k - 2, k + 4, k + 4);
  c.fill();
  c.filter = "none";
  memoryMap.needsUpdate = true;
}
function knownAt(id, p) {
  return s.seen.includes(id) || hypot(p.x - s.x, p.z - s.z) < 8.45;
}
function markerTexture(kind) {
  const key = "tact" + kind;
  if (mats[key]) return mats[key];
  let c = document.createElement("canvas");
  c.width = c.height = 128;
  let p = c.getContext("2d");
  p.lineCap = "round";
  p.lineJoin = "round";
  let color = {
    gem: "#46ffdf",
    box: "#ffb341",
    exit: "#ffdd63",
    lock: "#ffeaa2",
  }[kind];
  p.fillStyle = "#05252c";
  p.strokeStyle = color;
  p.lineWidth = 7;
  p.beginPath();
  p.arc(64, 61, 49, 0, Math.PI * 2);
  p.fill();
  p.stroke();
  p.fillStyle = color;
  if (kind === "gem") {
    p.beginPath();
    p.moveTo(64, 25);
    p.lineTo(89, 60);
    p.lineTo(64, 96);
    p.lineTo(39, 60);
    p.closePath();
    p.fill();
    p.fillStyle = "#ecfffd";
    p.beginPath();
    p.moveTo(64, 29);
    p.lineTo(64, 61);
    p.lineTo(43, 61);
    p.fill();
  } else if (kind === "box") {
    p.strokeRect(32, 44, 64, 40);
    p.beginPath();
    p.moveTo(32, 61);
    p.lineTo(96, 61);
    p.stroke();
    p.fillRect(58, 55, 12, 16);
  } else if (kind === "exit") {
    p.beginPath();
    p.moveTo(58, 32);
    p.lineTo(38, 32);
    p.lineTo(38, 90);
    p.lineTo(58, 90);
    p.moveTo(55, 61);
    p.lineTo(97, 61);
    p.lineTo(80, 44);
    p.moveTo(97, 61);
    p.lineTo(80, 78);
    p.stroke();
  } else {
    p.beginPath();
    p.arc(64, 53, 15, Math.PI, 2 * Math.PI);
    p.stroke();
    p.fillRect(39, 53, 50, 34);
    p.fillStyle = "#082234";
    p.fillRect(61, 66, 6, 11);
  }
  return (mats[key] = new T.SpriteMaterial({
    map: new T.CanvasTexture(c),
    transparent: true,
    depthTest: false,
    depthWrite: false,
  }));
}
function marker(kind) {
  let m = new T.Sprite(markerTexture(kind));
  m.renderOrder = 1000;
  visionArt.add(m);
  return m;
}
function ringOn(p, c, y, r, wire = false) {
  let m = lit(p, c, 0, y, 0, r, r, 0.58, wire ? "hoop" : "ring");
  m.rotation.x = -pi / 2;
  return m;
}
function groundExit(p) {
  let g = rootAt(props, p.x, 0, p.z);
  let disk = rootAt(g, 0, 0.09, 0);
  disk.rotation.x = -pi / 2;
  let field = orb(disk, 0x116076, 0, 0, 0, 3.81, 3.81, 0.28);
  let wheels = [group(disk), group(disk)];
  sanctum(disk);
  for (let i = 0; i < 2; i++) {
    let r = wheels[i];
    r.position.z = 0.38 + i * 0.04;
    lit(r, i ? gold : aqua, 0, 0, 0, 3.9 - i * 0.53, 3.9 - i * 0.53, 1, "hoop");
    for (let j = 0; j < 12; j++) {
      let a = (j * pi) / 6;
      lit(
        r,
        i ? aqua : gold,
        cos(a) * (1.95 - i * 0.265),
        sin(a) * (1.95 - i * 0.265),
        0,
        0.14,
        0.27,
        0.08,
        "gem",
      ).rotation.z = a + pi / 2;
    }
  }
  let core = crystal(disk, aqua, 0, 0, 0.54, 0.84),
    haze = glow(disk, aqua, 0, 0, 0.61, 4.1);
  gateLight.position.set(p.x, 2, p.z);
  return { g, field, wheels, core, haze };
}
// The outer rim gives the first and last corridors a visible edge rather than empty sky.
function rimLandscape() {
  const rand = seed(906 + level),
    mx = (N - 1) * U;
  batch("box", theme[0], mx / 2, -0.83, mx / 2, mx + 62, 0.68, mx + 62);
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < N * 23; i++) {
      let u = rand() * (mx + 25) - 12.5,
        v = -4.24 - rand() * 7.6;
      let x = k % 2 ? u : k === 0 ? v : mx - v,
        z = k % 2 ? (k === 1 ? v : mx - v) : u;
      let a = 0.6 + rand() * 1.7;
      if (level === 0) {
        batch(
          "ball",
          [0x17473e, 0x245d4a, 0x2c8550, 0x467942][i % 4],
          x,
          0.38 + rand() * 0.7,
          z,
          a * 1.21,
          a,
          a * 1.22,
        );
      } else if (level === 1) {
        batch("column", i % 2 ? 0x4a2537 : 0x271d31, x, 0.26, z, a, a, a);
        if (i % 5 === 0)
          batch(
            "gem",
            0xf76122,
            x,
            0.85,
            z,
            a * 0.35,
            1.76,
            a * 0.35,
            0,
            0.21,
            0.18,
            true,
          );
      } else
        batch(
          "gem",
          i % 2 ? 0x407ab6 : 0x70d5ea,
          x,
          0.54,
          z,
          a * 0.74,
          a * 2.32,
          a * 0.74,
          0,
          rand(),
          0.23,
        );
    }
}
function prepareView() {
  clearPinch();
  viewState.snap = true;
  viewState.seenCount = -1;
  viewState.projection = "";
  const col = [0x051f25, 0x200f20, 0x0c1d39][level];
  hazeUniforms.inkColor.value.set(col);
  hazeUniforms.span.value = N * U;
  scene.background.set(col);
  scene.fog = null;
  visionArt.clear();
  for (let a of shards) a.badge = marker("gem");
  for (let a of boxes) a.badge = marker("box");
  exitBadge = marker("lock");
  hero.scale.setScalar(1.18);
  halo = group(visionArt);
  ringOn(halo, 0x09334b, 0.069, 2.17);
  underfoot = ringOn(halo, 0x65ffde, 0.083, 1.92);
  ringOn(halo, 0xdffff3, 0.104, 2.32, true);
  headingPointer = group(halo);
  footArrow = lit(
    headingPointer,
    0xfffecc,
    0,
    0.127,
    1.335,
    0.43,
    0.492,
    0.19,
    "cone",
  );
  footArrow.rotation.x = pi / 2;
  heroBeacon = ringOn(halo, 0xff6859, 0.14, 2.69, true);
  remember();
  viewUI();
}
function fitOverhead() {
  const v = viewState,
    aspect = innerWidth / innerHeight,
    key = [innerWidth, innerHeight, v.zoom, v.mode].join("/");
  if (key === v.projection) return;
  v.projection = key;
  // Keep 4–5 tiles across on common desktop displays, with a minimum playable height.
  const width =
    max(
      min(30, aspect < 1 ? 14 + 10.4 * aspect : 20 + 4.4 * aspect),
      min(42, 14 * aspect),
    ) / v.zoom;
  const half = width * 0.5;
  v.tilt = v.mode === 90 ? 0 : 1 / Math.sqrt(3);
  slope.value = v.tilt;
  overhead.left = -half;
  overhead.right = half;
  overhead.top = half / aspect;
  overhead.bottom = -overhead.top;
  overhead.rotation.set((-v.mode * Math.PI) / 180, 0, 0);
  overhead.updateProjectionMatrix();
}
function overheadFrame(dt) {
  const v = viewState;
  mapArt.visible = visionArt.visible = !!s;
  if (!s) return;
  fitOverhead();
  revealMap();
  const p = hero.position;
  heroCenter.value.set(p.x, p.z);
  const extent = (N - 1) * U;
  function edgeBias(coord, half) {
    const pad = min(half * 0.29, 4);
    return (
      coord + pad * (Math.exp(-coord / 4.8) - Math.exp((coord - extent) / 4.8))
    );
  }
  v.target.set(edgeBias(p.x, overhead.right), 0, edgeBias(p.z, overhead.top));
  if (v.snap || v.center.distanceToSquared(v.target) > 64) {
    v.center.copy(v.target);
    v.snap = false;
  } else v.center.lerp(v.target, 1 - Math.exp(-dt * 16));
  overhead.position.set(v.center.x, 38, v.center.z + 38 * v.tilt);
  fogSheet.position.set(v.center.x, 9, v.center.z + 9 * v.tilt);
  hazeUniforms.offsetZ.value = 9 * v.tilt;
  halo.position.copy(p);
  headingPointer.rotation.y = hero.rotation.y;
  heroBeacon.visible = shock > 0;
  const size = max(1.18, min(1.96, (overhead.right * 2 * 27) / innerWidth));
  for (let item of [...shards, ...boxes]) {
    const present = item.gem
      ? !s.found.includes(shards.indexOf(item))
      : !s.taken.includes(boxes.indexOf(item));
    const shown = knownAt(item.id, item.g.position) && present;
    for (let child of item.g.children) child.visible = shown;
    item.badge.visible = shown && p.distanceTo(item.g.position) > 1.8;
    item.badge.position.copy(item.g.position);
    item.badge.position.y = 2.15;
    item.badge.position.z -= v.mode === 90 ? 1.32 : 0.34;
    item.badge.scale.setScalar(size * (item.gem ? 1.08 : 0.89));
  }
  for (let o of hazards) o.g.visible = knownAt(o.id, o.g.position);
  exitGate.g.visible = knownAt(exitId, exitGate.g.position);
  gateLight.visible = exitGate.g.visible;
  exitBadge.visible =
    exitGate.g.visible && p.distanceTo(exitGate.g.position) > 1.64;
  exitBadge.position.copy(exitGate.g.position);
  exitBadge.position.y = 1.1;
  exitBadge.material = markerTexture(s.found.length === 4 ? "exit" : "lock");
  exitBadge.scale.setScalar(size * 1.31);
  for (let o of guide.children)
    o.visible = hypot(o.position.x - s.x, o.position.z - s.z) < 9.5;
}
viewUI();
