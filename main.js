const $ = (id) => document.getElementById(id),
  T = THREE,
  V = T.Vector3,
  pi = Math.PI,
  { sin, cos, random, abs, min, max, hypot } = Math;
const read = (k) => JSON.parse(localStorage.getItem("maze19-" + k) || "null"),
  write = (k, v) => localStorage.setItem("maze19-" + k, JSON.stringify(v)),
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
let cfg = read("cfg") || {
    music: 40,
    fx: 65,
    sea: 28,
    all: 70,
    timer: 1,
    hard: 1,
    tries: 3,
    hints: 1,
  },
  qs = read("qs") || bank,
  s = null,
  test = false,
  god = false,
  mode = "",
  time = 0,
  yaw = 0,
  paused = () => !$("veil").hidden,
  keys = {},
  joy = [0, 0],
  rot = 0,
  ac,
  noise,
  beat = 0,
  step = 0;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(61, 1, 0.1, 180),
  renderer = new T.WebGLRenderer({ antialias: true }),
  cv = renderer.domElement;
document.body.prepend(cv);
renderer.setPixelRatio(min(devicePixelRatio, 1.4));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
onresize = resize;
resize();
const group = (p = scene) => {
    let g = new T.Group();
    p.add(g);
    return g;
  },
  world = group(),
  seaProps = group(world),
  deck = group(world),
  loot = group(world),
  enemies = group(world),
  fx = group(world),
  ray = new T.Raycaster();
const light = new T.DirectionalLight(0xffefd2, 2.25),
  hemi = new T.HemisphereLight(0xffffff, 0xffceb4, 1.75);
light.position.set(-7, 13, 6);
light.castShadow = true;
Object.assign(light.shadow.camera, {
  left: -10,
  right: 10,
  top: 10,
  bottom: -10,
});
light.shadow.mapSize.set(1024, 1024);
light.shadow.normalBias = 0.025;
scene.add(light, hemi);
let mats = {},
  geos = {
    box: new T.BoxGeometry(),
    ball: new T.IcosahedronGeometry(0.5, 1),
    rock: new T.IcosahedronGeometry(0.5, 0),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    cone: new T.ConeGeometry(0.5, 1, 7),
    ring: new T.TorusGeometry(0.45, 0.055, 6, 24),
  };
function obj(p, c, x, y, z, w, h, d, k = "box") {
  let m = new T.Mesh(
    geos[k],
    (mats[c] ??= new T.MeshStandardMaterial({ color: c, flatShading: true })),
  );
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
const ball = (...a) => obj(...a, "ball"),
  rod = (...a) => obj(...a, "tube"),
  wood = 0x84442c,
  gold = 0xffb52b,
  ink = 0x17364b,
  white = 0xfff6dc,
  aqua = 0x22ebdf,
  red = 0xff5342;
function line(p, c, a, b, r) {
  let m = rod(p, c, 0, 0, 0, r, a.distanceTo(b), r);
  m.position.lerpVectors(a, b, 0.5);
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}
const rootAt = (p, x = 0, y = 0, z = 0) => {
  let g = group(p);
  g.position.set(x, y, z);
  return g;
};
geos.smooth = new T.SphereGeometry(0.5, 20, 14);
function orb(p, c, x, y, z, w, h, d) {
  let m = obj(p, c, x, y, z, w, h, d, "smooth");
  m.material = mats["soft" + c] ??= new T.MeshStandardMaterial({
    color: c,
    roughness: 0.61,
  });
  return m;
}
function neon(p, c, x, y, z, w, h, d) {
  let m = orb(p, c, x, y, z, w, h, d);
  m.material = mats["lit" + c] ??= new T.MeshBasicMaterial({ color: c });
  return m;
}
function spike(p, c, a, b, r) {
  let m = obj(p, c, 0, 0, 0, r, a.distanceTo(b), r, "cone");
  m.position.lerpVectors(a, b, 0.5);
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}
const glowCanvas = document.createElement("canvas");
glowCanvas.width = glowCanvas.height = 64;
let gc = glowCanvas.getContext("2d"),
  gr = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
gr.addColorStop(0, "white");
gr.addColorStop(0.3, "#ffffff85");
gr.addColorStop(1, "#ffffff00");
gc.fillStyle = gr;
gc.fillRect(0, 0, 64, 64);
const glowTex = new T.CanvasTexture(glowCanvas);
function glow(p, c, x, y, z, r) {
  let m = new T.Sprite(
    (mats["halo" + c] ??= new T.SpriteMaterial({
      map: glowTex,
      color: c,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })),
  );
  m.position.set(x, y, z);
  m.scale.set(r, r, 1);
  p.add(m);
  return m;
}
function person(c) {
  let g = group(deck),
    body = rootAt(g, 0, 0.48, 0),
    head = rootAt(body, 0, 0.8, 0),
    skin = [0xffb57c, 0xc77b52, 0xf9ae86][c],
    coat = [0xff5724, 0x0cd9aa, 0xa673fc][c],
    hair = [0x402331, 0x211527, 0x713145][c];
  g.rig = { body, head, arms: [], legs: [], eyes: [] };
  orb(body, ink, 0, 0.16, 0, 0.64, 0.68, 0.5);
  obj(body, 0x844131, 0, 0.24, -0.29, 0.56, 0.56, 0.24);
  rod(body, 0x339390, 0, 0.55, -0.32, 0.21, 0.72, 0.21).rotation.z = pi / 2;
  for (let i of [-1, 1]) {
    let leg = rootAt(g, i * 0.157, 0.48, 0),
      arm = rootAt(body, i * 0.375, 0.41, 0);
    g.rig.legs.push(leg);
    g.rig.arms.push(arm);
    orb(leg, 0x19466c, 0, -0.154, 0, 0.285, 0.42, 0.32);
    orb(leg, ink, 0, -0.353, 0.04, 0.29, 0.26, 0.44);
    orb(leg, 0xffc766, 0, -0.405, 0.064, 0.3, 0.125, 0.45);
    orb(arm, skin, 0, -0.247, 0, 0.21, 0.48, 0.235);
    orb(arm, coat, 0, -0.07, 0, 0.263, 0.273, 0.29);
    rod(arm, ink, 0, -0.33, 0, 0.225, 0.1, 0.23);
    orb(arm, skin, 0, -0.444, 0.03, 0.225, 0.224, 0.24);
    orb(body, coat, i * 0.187, 0.25, 0.1, 0.361, 0.603, 0.462);
    obj(body, white, i * 0.187, 0.32, 0.322, 0.24, 0.065, 0.04);
    orb(head, hair, i * 0.335, -0.002, 0.028, 0.22, 0.42, 0.47);
    orb(head, skin, i * 0.394, -0.08, 0.09, 0.14, 0.18, 0.14);
    let eye = rootAt(head, i * 0.154, -0.035, 0.351);
    g.rig.eyes.push(eye);
    orb(eye, 0x201829, 0, 0, 0, 0.081, 0.132, 0.055);
    neon(eye, white, -0.011, 0.032, 0.026, 0.026, 0.03, 0.019);
    orb(head, 0xfd8565, i * 0.24, -0.12, 0.287, 0.087, 0.038, 0.04);
    orb(head, hair, i * 0.15, 0.11, 0.332, 0.135, 0.032, 0.037).rotation.z =
      i * 0.1;
  }
  obj(body, ink, 0, 0.13, 0.32, 0.51, 0.071, 0.04);
  obj(body, gold, 0, 0.13, 0.362, 0.115, 0.09, 0.032);
  orb(head, skin, 0, 0, 0, 0.836, 0.774, 0.77);
  orb(head, hair, 0, 0.09, -0.09, 0.89, 0.84, 0.729);
  for (let i = -2; i <= 2; i++)
    orb(
      head,
      hair,
      i * 0.145,
      0.225,
      0.21 - abs(i) * 0.054,
      0.237,
      0.294 + 0.07 * sin(i * 3.6),
      0.321,
    ).rotation.z = 0.41;
  for (let i = -2; i <= 2; i++)
    orb(
      head,
      wood,
      i * 0.028,
      -0.178 + 0.005 * i * i,
      0.334,
      0.038,
      0.023,
      0.022,
    );
  let hat = rootAt(head, 0, 0.34, -0.045);
  hat.rotation.x = -0.17;
  hat.rotation.z = -0.07;
  orb(hat, 0xffb02e, 0, 0, 0, 1.19, 0.121, 1.12);
  orb(hat, 0xffcf51, 0, 0.079, 0, 0.86, 0.538, 0.855);
  rod(hat, 0xb93c29, 0, 0.124, 0, 0.858, 0.117, 0.858);
  for (let i of [-1, 1]) {
    orb(hat, ink, i * 0.169, 0.153, 0.419, 0.326, 0.275, 0.108);
    orb(hat, 0x159dba, i * 0.169, 0.153, 0.452, 0.251, 0.204, 0.088);
    orb(
      hat,
      white,
      i * 0.169 - 0.032,
      0.183,
      0.49,
      0.094,
      0.04,
      0.039,
    ).rotation.z = 0.52;
  }
  let scarf = orb(body, 0xdb3429, 0, 0.521, 0, 0.646, 0.175, 0.597);
  g.rig.tail = orb(
    scarf.parent,
    0xfa4735,
    -0.39,
    0.5,
    -0.23,
    0.47,
    0.139,
    0.132,
  );
  return g;
}
let toastId;
function say(t) {
  $("msg").hidden = false;
  $("msg").innerText = t;
  clearTimeout(toastId);
  toastId = setTimeout(() => ($("msg").hidden = true), 2550);
}
function sound(f, d = 0.16, m = false) {
  if (!ac) return;
  let o = ac.createOscillator(),
    g = ac.createGain();
  o.type = m ? "sine" : "triangle";
  o.frequency.value = f;
  g.gain.value = cfg.all * cfg[m ? "music" : "fx"] * 0.000015;
  g.gain.exponentialRampToValueAtTime(0.00001, ac.currentTime + d);
  o.connect(g).connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + d);
}
document.addEventListener("pointerdown", () => {
  if (!ac) {
    ac = new AudioContext();
    let b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate),
      a = b.getChannelData(0);
    for (let i = 1; i < a.length; i++)
      a[i] = 0.94 * a[i - 1] + 0.06 * (random() - 0.5);
    let n = ac.createBufferSource();
    noise = ac.createGain();
    noise.gain.value = 0;
    n.buffer = b;
    n.loop = true;
    n.connect(noise).connect(ac.destination);
    n.start();
  }
  ac.resume();
  sound(530, 0.06);
});
function audio(dt) {
  if (!ac) return;
  let l = s ? s.l : 0;
  noise.gain.value =
    cfg.all * cfg.sea * 0.000065 * (0.75 + 0.22 * sin(time) + l * 0.13);
  if ((beat -= dt) < 0) {
    let a = [
        [60, 64, 67, 72, 69, 67, 64, 62],
        [50, 57, 53, 60, 50, 57, 56, 53],
        [45, 52, 60, 59, 52, 48, 55, 59],
      ][l],
      f = 440 * 2 ** ((a[step++ % 8] - 69) / 12);
    sound(f, 0.7, true);
    if (step % 4 === 1) sound(f / 2, 1.3, true);
    beat = alerted ? 0.22 : 0.46 - l * 0.06;
  }
}
function btn(t, a, c = "") {
  return '<button class="' + c + '" onclick="' + a + '">' + t + "</button>";
}
function show(html) {
  clearPinch();
  $("veil").hidden = false;
  $("panel").innerHTML = html;
  $("panel").scrollTop = 0;
  keys = {};
  joy = [0, 0];
  $("stick").firstChild.style.transform = "";
  $("msg").hidden = true;
}
function closeBox() {
  $("panel").innerHTML = "";
  $("veil").hidden = true;
  update();
}
const back = () => btn("Đóng", "closeBox()", "dark");
function bar() {
  $("top").innerHTML =
    (s
      ? btn("Ⅱ", "pauseGame()") + btn("?", "help()")
      : btn("Giáo viên", "teacher()")) +
    btn("⚙", "settings()") +
    btn(
      "⛶",
      "document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()",
    );
}
function settings() {
  show(
    viewSettings() +
      `<label class="row">Đồ họa <select onchange="quality(this.value)"><option value="high" ${cfg.graphics !== "light" ? "selected" : ""}>Chi tiết cao</option><option value="light" ${cfg.graphics === "light" ? "selected" : ""}>Nhẹ • giảm bóng đổ</option></select></label><hr>` +
      ["Tổng", "Nhạc nền", "Hiệu ứng", "Không gian"]
        .map((a, i) => {
          let k = ["all", "music", "fx", "sea"][i];
          return (
            "<label class=row>" +
            a +
            "<input type=range value=" +
            cfg[k] +
            ' oninput="cfg.' +
            k +
            '=+this.value;saveCfg()"></label>'
          );
        })
        .join("") +
      back(),
  );
}
function saveCfg() {
  write("cfg", cfg);
}
let seconds = 0,
  quizStart = 0,
  focusI = 0;
const fmt = (t) => katex.renderToString(t, { throwOnError: false }),
  qnow = () => qs[s.ids[s.q]];
function quiz(retry = false) {
  if (s.q >= 4 * s.l + 4 || s.fight) return;
  let a = qnow();
  focusI = 0;
  if (!retry) {
    seconds = cfg.timer ? (s.secondsLeft ?? [60, 90, 120][s.l]) : Infinity;
    quizStart = Date.now();
  }
  show(
    "<div class=row><small>DELTA " +
      (s.q + 1) +
      "/12 • SGK tr. " +
      a.page +
      "</small><b id=timer></b></div><h2>" +
      rewards[s.q] +
      "</h2>" +
      esc(a.title) +
      (a.f ? "<div class=formula>" + fmt(a.f) + "</div>" : "") +
      "<div id=ans>" +
      (a.options
        ? a.options
            .map((v, i) =>
              btn("ABCD"[i] + ".　" + fmt(v), "check(" + i + ")", "choice"),
            )
            .join("")
        : a.a
            .map(
              (v, i) =>
                "<input type=text autocomplete=off id=i" +
                i +
                ' style="width:29%" onfocus="focusI=' +
                i +
                '" placeholder="' +
                (s.q === 1
                  ? "abc"[i]
                  : s.q === 10
                    ? ["Rộng", "Dài"][i]
                    : "Kết quả " + (i + 1)) +
                '">',
            )
            .join("") +
          "<p>" +
          ["−", "/", "√", "(", ")", ",", "⌫"]
            .map((v, i) => btn(v, "typeKey(" + i + ")", "dark"))
            .join("") +
          "</p>" +
          btn("Kiểm tra", "check()", "gold")) +
      "</div><p id=feedback></p>" +
      btn("Để sau", "closeBox()", "dark"),
  );
}
function typeKey(i) {
  let el = $("i" + focusI);
  el.value =
    i === 6
      ? el.value.slice(0, -1)
      : el.value + ["-", "/", "√", "(", ")", ","][i];
  el.focus();
}
function number(t) {
  t = t
    .trim()
    .replaceAll(" ", "")
    .replaceAll("−", "-")
    .replaceAll(",", ".")
    .replaceAll("sqrt", "√");
  if (!t || t.length > 80) return NaN;
  let i = 0;
  function atom() {
    let c = t[i];
    if ("+-√(".includes(c)) {
      i++;
      let v = c === "(" ? sum() : atom();
      if (c === "(" && t[i++] !== ")") return NaN;
      return c === "√" ? Math.sqrt(v) : c === "-" ? -v : v;
    }
    let a = t.slice(i).match(/^(?:\d+\.?\d*|\.\d+)/);
    if (!a) return NaN;
    i += a[0].length;
    return +a[0];
  }
  function mul() {
    let x = atom();
    while (t[i] === "/" || t[i] === "*") {
      let c = t[i++],
        v = atom();
      x = c === "/" ? x / v : x * v;
    }
    return x;
  }
  function sum() {
    let x = mul();
    while (t[i] === "+" || t[i] === "-") x += t[i++] === "+" ? mul() : -mul();
    return x;
  }
  let v = sum();
  return i === t.length ? v : NaN;
}
function check(opt) {
  let a = qnow(),
    v = a.options
      ? ["ABCD"[opt]]
      : a.a.map((_, i) =>
          $("i" + i)
            .value.trim()
            .toLowerCase(),
        );
  if (v.includes("")) {
    $("feedback").innerText = "Điền đủ các ô nhé.";
    return;
  }
  let ok = () =>
    v.every(
      (x, i) =>
        x.toLowerCase() === a.a[i].toLowerCase() ||
        abs(number(x) - number(a.a[i])) < 1e-7,
    );
  if (ok() || (v.length === 2 && s.q !== 10 && (v.reverse(), ok()))) {
    let pts = max(40, 100 - s.miss * 30 - (seconds <= 0 ? 20 : 0));
    s.logs.push({ id: s.ids[s.q], miss: s.miss, hints: s.hints, pts });
    s.points += pts;
    delete s.secondsLeft;
    s.q++;
    s.hints = s.miss = 0;
    sealGem();
    save();
    show(
      "<small>Chính xác • +" +
        pts +
        " điểm</small><h2>" +
        rewards[s.q - 1] +
        "</h2><p>" +
        esc(a.why) +
        "</p><b>" +
        (s.found.length === 4
          ? "Cổng đã mở! Hãy tìm lối ra."
          : "Đã thu " + s.found.length + " / 4 pha lê") +
        "</b><p>" +
        btn("Tiếp tục khám phá", "closeBox()", "gold") +
        "</p>",
    );
    return;
  }
  sound(125);
  s.miss++;
  if (cfg.hints) s.hints++;
  save();
  if (s.miss >= cfg.tries) {
    show(
      "<h2>Cùng xem cách giải</h2><p>" +
        esc(a.why) +
        "</p><b>" +
        esc(a.a.join(" ; ")) +
        "</b><p>" +
        btn("Thử câu tương đương", "swapQuestion()", "gold") +
        "</p>",
    );
    return;
  }
  $("feedback").innerText =
    "Chưa đúng. " +
    (cfg.hints ? a.hint + (s.miss > 1 ? " " + a.why : "") : "Thử lại nhé.");
}
function swapQuestion() {
  delete s.secondsLeft;
  s.ids[s.q] = 3 * s.q + ((s.ids[s.q] + 1) % 3);
  save();
  quiz();
}
function report(r) {
  return (
    "<p>" +
    esc(r.name) +
    " • " +
    esc(r.cls) +
    " • " +
    r.date +
    " • " +
    r.p +
    " điểm</p>Đúng lần đầu " +
    r.logs.filter((a) => !a.miss).length +
    "/" +
    r.logs.length +
    " • " +
    r.seconds +
    " giây khám phá • " +
    r.logs.reduce((v, a) => v + a.hints, 0) +
    " gợi ý<p class=muted>" +
    r.logs
      .filter((a) => a.miss)
      .map((a) => "Ôn lại " + esc(qs[a.id].title))
      .join("<br>") +
    "</p>"
  );
}
function scores(adminMode = false) {
  let arr = read("results") || [];
  show(
    "<h2>Nhật ký về đích</h2>" +
      back() +
      (adminMode ? btn("Xuất CSV", "csv()") : "") +
      (arr.length
        ? (adminMode ? arr : arr.slice(0, 5)).map(report).join("<hr>")
        : "<p>Chưa có hành trình hoàn tất.</p>"),
  );
}
function download(n, d) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([d]));
  a.download = n;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function csv() {
  let rows = [
    [
      "Tên",
      "Lớp",
      "Ngày",
      "Điểm",
      "Giây khám phá",
      "Câu",
      "Số lần sai",
      "Gợi ý",
      "Điểm câu",
    ],
  ];
  for (let r of read("results") || [])
    for (let a of r.logs)
      rows.push([
        r.name,
        r.cls,
        r.date,
        r.p,
        r.seconds,
        a.id + 1,
        a.miss,
        a.hints,
        a.pts,
      ]);
  download(
    "ketqua.csv",
    "\uFEFF" +
      rows
        .map((r) =>
          r
            .map(
              (v) =>
                '"' +
                String(v)
                  .replace(/^[=+@-]/, "'$&")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(","),
        )
        .join("\n"),
  );
}
function teacher() {
  show(
    '<h2>Giáo viên</h2><input type=password id=pass placeholder="Mật khẩu">' +
      btn("Đăng nhập", "login()", "gold") +
      back() +
      "<p id=err></p>",
  );
}
function login() {
  if ($("pass").value === "05067379") admin();
  else $("err").innerText = "Sai mật khẩu";
}
function admin() {
  show(
    "<h2>Phòng điều khiển</h2>" +
      titles
        .map(
          (a, i) =>
            "<div class=row>" +
            a +
            btn("Thử màn", "trial(" + i + ",0)") +
            btn("Quái vật", "trial(" + i + ",1)") +
            "</div>",
        )
        .join("") +
      "<p><input id=god type=checkbox checked>Bất tử khi thử • không ghi đè tiến độ</p>" +
      ["timer", "hints", "tries", "hard"]
        .map(
          (k, i) =>
            "<label class=row>" +
            ["Đồng hồ", "Gợi ý", "Lượt thử", "Mức sát thương"][i] +
            '<select onchange="cfg.' +
            k +
            '=+this.value;saveCfg()">' +
            [
              [0, 1],
              [0, 1],
              [1, 2, 3, 4],
              [0.7, 1, 1.4],
            ][i]
              .map(
                (v) =>
                  "<option value=" +
                  v +
                  (v === cfg[k] ? " selected" : "") +
                  ">" +
                  (i < 2 ? (v ? "Bật" : "Tắt") : v) +
                  "</option>",
              )
              .join("") +
            "</select></label>",
        )
        .join("") +
      btn("36 câu hỏi", "editor()", "gold") +
      btn("Kết quả", "scores(true)") +
      back(),
  );
}
function editor() {
  show(
    "<h2>Ngân hàng 36 câu</h2>" +
      btn("Xuất JSON", "download('cauhoi.json',JSON.stringify(qs,null,2))") +
      btn("Trở lại", "admin()") +
      '<p>Nhập JSON đủ 36 câu theo thứ tự nhóm</p><input type=file accept=".json" onchange="this.files[0].text().then(loadQs)">' +
      qs
        .map(
          (q, i) =>
            "<hr><small>Màn " +
            (1 + ~~(i / 12)) +
            " • Câu " +
            (i + 1) +
            " • tr. " +
            q.page +
            "</small><p>" +
            esc(q.title) +
            "</p>" +
            fmt(q.f) +
            (q.options || []).map((t) => fmt(t)).join(" / ") +
            "<p><b>" +
            esc(q.a.join("; ")) +
            "</b> " +
            esc(q.why) +
            "</p>" +
            btn("Sửa", "editQ(" + i + ")"),
        )
        .join(""),
  );
}
function editQ(i) {
  show(
    "<textarea id=edit>" +
      esc(JSON.stringify(qs[i], null, 2)) +
      "</textarea>" +
      btn(
        "Lưu",
        'loadQs($("edit").value,' + i + ")".replace('"edit"', "'edit'"),
      ) +
      btn("Hủy", "editor()"),
  );
}
function loadQs(str, i) {
  try {
    let v = JSON.parse(str);
    if (i != null) {
      let arr = qs.slice();
      arr[i] = v;
      v = arr;
    }
    if (
      v.length !== 36 ||
      !v.every(
        (q, j) =>
          ["title", "f", "why", "hint"].every(
            (k) => typeof q[k] === "string",
          ) &&
          Number.isInteger(q.page) &&
          q.a.length === bank[j].a.length &&
          q.a.every((t) => typeof t === "string") &&
          (j < 3
            ? Array.isArray(q.options) &&
              q.options.length === 4 &&
              q.options.every((t) => typeof t === "string")
            : !q.options),
      )
    )
      throw 0;
    qs = v;
    write("qs", v);
    editor();
  } catch {
    alert("Kiểm tra JSON và cấu trúc câu hỏi.");
  }
}
let hook,
  target,
  warning,
  shield,
  delay,
  attackCD = 0,
  autoCD = 0,
  netCD = 0,
  rocks = [],
  saveCD = 0,
  dead = false;
const titles = ["Rừng cổ đại", "Đền dung nham", "Thành băng vĩnh cửu"],
  names = ["Hộ vệ đá", "Quỷ lửa", "Rồng băng"],
  rewards = [
    "Nhận diện phương trình",
    "Tìm các hệ số",
    "Phương trình khuyết c",
    "Đưa về bình phương",
    "Biệt thức Δ",
    "Số nghiệm thực",
    "Hai nghiệm phân biệt",
    "Trường hợp đặc biệt",
    "Nghiệm thu gọn",
    "Máy tính cầm tay",
    "Kích thước hình chữ nhật",
    "Quỹ đạo pháo sáng",
  ];
const palettes = [
  [
    0x254e51, 0x487276, 0x86a388, 0x93efd2, 0x337d41, 0xb8e487, 0x265f60,
    0xffedb9,
  ],
  [
    0x36263c, 0x553849, 0x99716b, 0xff681b, 0xce3f16, 0xffaf27, 0x772234,
    0xffbc7d,
  ],
  [
    0x244783, 0x487bb3, 0x9ed5f2, 0x4deaff, 0x6fe2ff, 0xe1ffff, 0x526ba7,
    0xd6faff,
  ],
];
const U = 6,
  dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ],
  terrain = group(),
  props = group(),
  guide = group();
let N,
  grid,
  pathNodes,
  exitId,
  startId,
  gemIds,
  chestIds,
  trapIds,
  hero,
  guardian,
  exitGate,
  level = 0,
  rng,
  theme,
  shards = [],
  boxes = [],
  hazards = [],
  flames = [],
  fightPos,
  focusGem,
  active = false,
  glide = 0,
  invuln = 0,
  clock = 0,
  routeTime = 0,
  waitGuide = 0,
  dtSave = 0,
  shock = 0,
  alerted = false,
  freezeMap = false,
  moveClock = 0;
function seed(v) {
  return () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function idAt(x, z) {
  return x < 0 || z < 0 || x >= N || z >= N ? -1 : z * N + x;
}
function tileAt(x, z) {
  return idAt(Math.round(x / U), Math.round(z / U));
}
function pt(id) {
  return new V((id % N) * U, 0, Math.floor(id / N) * U);
}
function adjacent(i) {
  return dirs
    .map(([x, z]) => idAt((i % N) + x, Math.floor(i / N) + z))
    .filter((j) => j >= 0);
}
function path(a, b) {
  let q = [a],
    prev = { [a]: null };
  for (let n of q) {
    if (n === b) break;
    for (let j of grid[n])
      if (!(j in prev)) {
        q.push(j);
        prev[j] = n;
      }
  }
  let out = [];
  for (let i = b; i != null; i = prev[i]) out.unshift(i);
  return out;
}
function generate(l, key) {
  N = 6 + l * 2;
  level = l;
  theme = palettes[l];
  rng = seed(key);
  startId = N * (N - 1);
  grid = Array.from({ length: N * N }, () => []);
  const join = (a, b) => {
    grid[a].push(b);
    grid[b].push(a);
  };
  let stack = [startId];
  while (stack.length) {
    let i = stack.at(-1),
      adj = adjacent(i).filter((j) => !grid[j].length);
    if (!adj.length) stack.pop();
    else {
      let j = i === startId ? i - N : adj[~~(rng() * adj.length)];
      join(i, j);
      stack.push(j);
    }
  }
  pathNodes = grid.map((_, i) => i);
  for (let i of pathNodes)
    for (let j of adjacent(i))
      if (j > i && !grid[i].includes(j) && rng() < 0.16) join(i, j);
  let sorted = [...pathNodes].sort(
    (a, b) => path(startId, b).length - path(startId, a).length,
  );
  exitId = sorted.shift();
  let pool = sorted.filter((i) => i !== startId && i !== startId - N);
  gemIds = [startId - N];
  while (gemIds.length < 4) {
    let best = -1,
      d = -1;
    for (let i of pool) {
      let gap =
        min(...[startId, exitId, ...gemIds].map((j) => path(i, j).length)) +
        rng() * 0.55;
      if (gap > d) {
        d = gap;
        best = i;
      }
    }
    gemIds.push(best);
    pool.splice(pool.indexOf(best), 1);
  }
  function take(n) {
    let out = [];
    while (n-- && pool.length)
      out.push(pool.splice(~~(rng() * pool.length), 1)[0]);
    return out;
  }
  chestIds = take(5 + l);
  trapIds = take(4 + l * 3);
  fightPos = sorted.find((i) => pool.includes(i)) || exitId;
}
const torchLight = new T.PointLight(0xffa437, 20, 9),
  gateLight = new T.PointLight(aqua, 24, 9),
  monsterLight = new T.PointLight(red, 13, 7);
scene.add(torchLight, gateLight, monsterLight, light.target);
geos.gem = new T.OctahedronGeometry(0.5);
geos.hoop = new T.TorusGeometry(0.5, 0.013, 6, 56);
const unlit = (c) =>
  (mats["pure" + c] ??= new T.MeshBasicMaterial({ color: c }));
function lit(p, c, x, y, z, w, h, d, k = "box") {
  let m = obj(p, c, x, y, z, w, h, d, k);
  m.material = unlit(c);
  m.castShadow = false;
  return m;
}
function crystal(p, c, x, y, z, r) {
  let g = rootAt(p, x, y, z);
  let m = obj(g, c, 0, 0, 0, r, r * 1.72, r, "gem");
  m.material = mats["jewel" + c] ??= new T.MeshStandardMaterial({
    color: c,
    emissive: c,
    emissiveIntensity: 0.45,
    roughness: 0.16,
    flatShading: true,
  });
  lit(g, white, 0, 0.15 * r, 0.38 * r, 0.14 * r, 0.38 * r, 0.09 * r, "gem");
  glow(g, c, 0, 0, 0, r * 2.8);
  return g;
}
let batches;
function batch(k, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, shine = false) {
  let cover = !!s && y > 0.12;
  if (cover) [x, y, z, w, h, d] = scenicTransform(k, x, y, z, w, h, d);
  let key = k + shine + cover,
    a = (batches[key] ??= { k, shine, cover, list: [] });
  a.list.push([
    new T.Matrix4().compose(
      new V(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new V(w, h, d),
    ),
    new T.Color(c),
  ]);
}
function bake() {
  for (let { k, shine, cover, list } of Object.values(batches)) {
    let mesh = new T.InstancedMesh(
      geos[k],
      cover
        ? wallMaterial(shine ? unlit(0xffffff) : strata, shine)
        : shine
          ? unlit(0xffffff)
          : strata,
      list.length,
    );
    list.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.receiveShadow = true;
    mesh.renderOrder = cover ? 1 : 0;
    mesh.castShadow = !shine && !["frond", "hoop", "tube"].includes(k);
    mesh.frustumCulled = false;
    mesh.cells = list;
    terrain.add(mesh);
  }
  batches = {};
}
function wall(x, z, vertical) {
  detailWall(x, z, vertical);
  function slab(a, y, b, w, h, d, c, e = false) {
    batch(
      "box",
      c,
      x + (vertical ? b : a),
      y,
      z + (vertical ? a : b),
      vertical ? d : w,
      h,
      vertical ? w : d,
      0,
      0,
      0,
      e,
    );
  }
  slab(0, 1.84, 0, 6, 3.7, 0.66, theme[0]);
  for (let j = 0; j < 5; j++) {
    let count = j % 2 ? 4 : 3,
      span = 6 / count;
    for (let i = 0; i < count; i++)
      slab(
        (i + 0.5) * span - 3,
        0.4 + j * 0.71,
        0,
        span - 0.038,
        0.664,
        0.79 + 0.07 * rng(),
        new T.Color(theme[1]).multiplyScalar(0.72 + 0.48 * rng()),
      );
  }
  slab(0, 0.23, 0, 6, 0.46, 1.01, theme[0]);
  slab(0, 3.68, 0, 6, 0.28, 1, theme[2]);
  slab(0, 3.96, 0, 6, 0.33, 1.13, level ? theme[1] : theme[4]);
  for (let a of [-1, 1]) {
    let u = x + (vertical ? a * 0.77 : 0),
      v = z + (vertical ? 0 : a * 0.77);
    for (let j = 0; j < 6; j++) {
      let b = rng() * 5 - 2.5,
        h = 0.2 + rng() * 0.72;
      let X = u + (vertical ? 0 : b),
        Z = v + (vertical ? b : 0);
      if (level === 0 && j % 3 === 0) {
        batch("tube", 0xe1b376, X, 0.15, Z, 0.081, 0.3, 0.081);
        batch(
          "ball",
          j === 0 ? 0xf77739 : 0xffbe5c,
          X,
          0.32,
          Z,
          0.293,
          0.158,
          0.298,
        );
      }
      if (!level) {
        batch(
          "rock",
          rng() < 0.5 ? theme[4] : theme[5],
          X,
          0.19,
          Z,
          0.4,
          h,
          0.46,
          0.3,
          rng() * 3,
          b * 0.36,
        );
        batch("rock", theme[4], X, 3.8 - rng() * 0.37, Z, 0.78, h * 1.8, 0.73);
        if (j % 2 === 0) batch("box", 0x246143, X, 3.22, Z, 0.058, 1.38, 0.06);
      } else
        batch(
          "cone",
          theme[4 + (j % 2)],
          X,
          h * 0.54,
          Z,
          0.32,
          h * 1.44,
          0.36,
          0.18,
          rng(),
          0.29 * sin(j),
        );
    }
    if (rng() < 0.22) flame(props, u, s ? 1.03 : 2.26, v);
    else if (rng() < 0.48) {
      slab(0, 2.14, a * 0.432, 1.13, 1.18, 0.16, theme[0]);
      for (let t of [-0.64, 0.64])
        slab(0, 2.14 + t, a * 0.5, 1.43, 0.1, 0.18, theme[2]);
      batch(
        "gem",
        theme[3],
        x + (vertical ? a * 0.556 : 0),
        2.14,
        z + (vertical ? 0 : a * 0.556),
        vertical ? 0.16 : 0.42,
        0.69,
        vertical ? 0.42 : 0.16,
        0,
        0,
        0,
        true,
      );
    }
    if (level === 2)
      for (let k = -1; k <= 1; k++)
        batch(
          "cone",
          0x8cddff,
          u + (vertical ? 0 : k),
          3.37,
          v + (vertical ? k : 0),
          0.28,
          0.56 + rng(),
          0.298,
          3.14,
        );
    if (level === 1) slab(0, 0.136, a * 0.56, 6, 0.08, 0.11, theme[3], true);
  }
}
function pillar(x, z) {
  for (let [y, w, h, c] of [
    [2, 1.07, 4, 0],
    [0.32, 1.46, 0.64, 2],
    [0.73, 1.25, 0.18, 1],
    [3.48, 1.29, 0.2, 2],
    [3.69, 1.17, 0.09, 3],
    [4.04, 1.49, 0.58, 1],
  ])
    batch("box", theme[c], x, y, z, w, h, w, 0, 0, 0, c === 3);
  if (level === 0 && rng() < 0.35) {
    batch("tube", wood, x, 5, z, 0.85, 3, 0.88);
    for (let i = 0; i < 5; i++)
      batch(
        "ball",
        i % 2 ? 0x227049 : 0x488d42,
        x + cos(i * 2.5) * 1.4,
        6.6 + rng() * 2,
        z + sin(i * 2.5) * 1.4,
        4,
        2.8,
        4,
      );
  } else if (rng() < 0.48)
    batch("gem", theme[4], x, 4.8, z, 1.25, 2.68, 1.25, 0, 0.24, 0.15);
}
function flame(p, x, y, z) {
  let g = rootAt(p, x, y, z);
  rod(g, ink, 0, -0.25, 0, 0.26, 0.55, 0.26);
  rod(g, gold, 0, 0, 0, 0.33, 0.12, 0.33);
  let f = rootAt(g);
  lit(
    f,
    level === 2 ? 0x48edff : 0xff6819,
    0,
    0.27,
    0,
    0.383,
    0.73,
    0.38,
    "gem",
  );
  lit(f, 0xfff59c, 0, 0.21, 0.09, 0.24, 0.42, 0.28, "gem");
  glow(f, level === 2 ? aqua : 0xff9f21, 0, 0.27, 0, 2.4);
  flames.push(f);
  return g;
}
function arch(x, z, angle = 0) {
  let g = rootAt(props, x, 0, z);
  g.rotation.y = angle;
  for (let i of [-1, 1]) {
    for (let [h, w, y] of [
      [0.52, 1.35, 0.26],
      [3.6, 0.97, 2],
      [0.25, 1.25, 3.6],
      [0.5, 1.51, 3.98],
    ])
      obj(g, theme[0], i * 2.17, y, 0, w, h, w);
    for (let y of [0.68, 3.29]) obj(g, gold, i * 2.17, y, 0, 1.12, 0.12, 1.12);
    lit(g, aqua, i * 2.17, 2, 0.505, 0.09, 1.79, 0.036);
    crystal(g, aqua, i * 2.17, 4.69, 0, 0.68);
  }
  let disk = rootAt(g, 0, 2.12, 0);
  obj(disk, theme[0], 0, 0, 0, 4.36, 4.36, 2, "ring");
  let field = orb(disk, 0x116076, 0, 0, 0, 3.81, 3.81, 0.28);
  let wheels = [];
  for (let i = 0; i < 2; i++) {
    let r = rootAt(disk, 0, 0, 0.27 + i * 0.055),
      d = 3.52 - i * 0.54;
    lit(r, i ? gold : aqua, 0, 0, 0, d, d, 1, "hoop");
    for (let j = 0; j < 16; j++) {
      let a = (j * pi) / 8;
      lit(
        r,
        i ? aqua : gold,
        cos(a) * d * 0.5,
        sin(a) * d * 0.5,
        0,
        0.16,
        j % 4 ? 0.071 : 0.24,
        0.065,
      ).rotation.z = a + 0.785;
    }
    wheels.push(r);
  }
  sanctum(disk);
  let core = crystal(disk, aqua, 0, 0, 0.43, 1.19);
  let haze = glow(disk, aqua, 0, 0, 0.5, 5.9);
  gateLight.position.set(x, 2, z);
  return { g, core, haze, wheels, field };
}
function clean() {
  mapArt.visible = visionArt.visible = false;
  gateLight.visible = true;
  clearPinch();
  pack = [];
  nearest = null;
  hideThreat();
  for (let child of terrain.children)
    if (child.isInstancedMesh) child.dispose();
  for (let g of [terrain, props, deck, enemies, guide, fx]) g.clear();
  shards = [];
  flames = [];
  hazards = [];
  boxes = [];
  batches = {};
  focusGem = null;
  guardian = null;
  alerted = false;
  clock = moveClock = shock = routeTime = waitGuide = glide = 0;
  invuln = 3;
  freezeMap = false;
  viewUI();
  $("radar").classList.remove("big");
}
function build() {
  clean();
  newScene();
  scene.background = new T.Color(theme[6]);
  scene.fog = new T.FogExp2(theme[6], s ? 0.07 : 0.048);
  light.color.set(theme[7]);
  light.intensity = 2.3;
  hemi.color.set(level === 1 ? 0xffbece : 0xb1eaff);
  hemi.groundColor.set(theme[0]);
  hemi.intensity = 1.53;
  for (let i of pathNodes) {
    let { x, z } = pt(i);
    border(x, z);
    batch(
      "box",
      level === 1 ? theme[3] : theme[0],
      x,
      -0.23,
      z,
      6,
      0.35,
      6,
      0,
      0,
      0,
      level === 1,
    );
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) {
        let c = new T.Color(theme[2]).lerp(
          new T.Color(theme[0]),
          0.26 + 0.38 * rng(),
        );
        batch(
          "box",
          c,
          x + dx * 2,
          -0.11,
          z + dz * 2,
          1.96,
          0.22,
          1.96,
          0,
          rng() * 0.01,
          0,
        );
      }
    for (let k = 0; k < 5; k++) {
      let a = rng() * 2 * pi;
      batch(
        "rock",
        theme[0],
        x + cos(a) * 2.23,
        0.029,
        z + sin(a) * 2.23,
        0.11 + rng() * 0.23,
        0.093,
        0.187,
      );
    }
    if (i % 3 === 0) {
      for (let j = 0; j < 8; j++) {
        let a = (j * pi) / 4;
        batch(
          "box",
          theme[1],
          x + cos(a) * 0.74,
          0.012,
          z + sin(a) * 0.74,
          0.32,
          0.02,
          0.102,
          0,
          -a,
          0,
        );
      }
    }
    if (!grid[i].includes(i - N)) wall(x, z - 3, false);
    if (i % N === 0 || !grid[i].includes(i - 1)) wall(x - 3, z, true);
    if (i % N === N - 1) wall(x + 3, z, true);
    if (i >= N * N - N) wall(x, z + 3, false);
  }
  for (let x = 0; x <= N; x++)
    for (let z = 0; z <= N; z++) pillar(x * U - 3, z * U - 3);
  rimLandscape();
  bake();
  exitGate = groundExit(pt(exitId));
  gemIds.forEach((id, i) => {
    let p = pt(id),
      g = rootAt(props, p.x, 0, p.z);
    rod(g, theme[0], 0, 0.14, 0, 1.44, 0.27, 1.44);
    rod(g, gold, 0, 0.33, 0, 1.15, 0.16, 1.15);
    let gem = crystal(g, 0x62ffed, 0, 1.53, 0, 0.98);
    let orbit = lit(g, aqua, 0, 1.54, 0, 1.61, 1.61, 1, "hoop");
    g.visible = !s.found.includes(i);
    shards.push({ id, g, gem, orbit });
  });
  chestIds.forEach((id, i) => {
    let p = pt(id),
      g = rootAt(props, p.x, 0, p.z);
    obj(g, wood, 0, 0.43, 0, 1.29, 0.88, 0.93);
    for (let v of [-0.41, 0.41]) obj(g, gold, v, 0.43, 0, 0.119, 0.923, 0.971);
    lit(g, gold, 0, 0.48, 0, 1.34, 0.085, 0.97);
    crystal(g, gold, 0, 1.24, 0, 0.397);
    g.visible = !s.taken.includes(i);
    boxes.push({ g, id });
  });
  trapIds.forEach((id, i) => makeTrap(id, (i + level) % 4));
  equip();
  makePack();
  yaw = 0;
  hero.position.set(s.x, 0, s.z);
  hero.rotation.y = pi;
  prepareView();
  update();
}
function equip() {
  hero = person(s?.char || 0);
  dress(hero);
  let t = flame(hero, -0.72, 1.19, 0.38);
  t.scale.setScalar(0.79);
  t.rotation.z = 0.16;
  hero.rig.arms[0].rotation.x = -1.32;
  torchLight.color.set(level === 2 ? 0x8eefff : 0xffb047);
}
function frostDragon() {
  const g = group(enemies),
    b = rootAt(g),
    wings = [],
    arms = [],
    scales = 0x365faf;
  orb(b, scales, 0, 1.36, 0, 1.41, 1.49, 1.85);
  orb(b, 0x92e6ff, 0, 1.32, 0.41, 1.08, 1.23, 1.45);
  let h = rootAt(b, 0, 2, 0.77);
  orb(h, scales, 0, 0, 0, 1.5, 1.25, 1.37);
  orb(h, 0x72a5df, 0, -0.23, 0.538, 1.13, 0.64, 1.11);
  orb(h, ink, 0, -0.423, 0.55, 1.06, 0.24, 1.05);
  orb(h, 0xb1ecff, 0, -0.54, 0.53, 1.12, 0.24, 1.05);
  for (let i of [-1, 1]) {
    orb(h, ink, i * 0.24, -0.149, 1, 0.115, 0.138, 0.114);
    orb(h, ink, i * 0.39, 0.054, 0.49, 0.479, 0.443, 0.331);
    neon(h, aqua, i * 0.39, 0.053, 0.593, 0.289, 0.313, 0.189);
    orb(h, ink, i * 0.39, 0.05, 0.685, 0.078, 0.27, 0.069);
    orb(h, scales, i * 0.39, 0.242, 0.545, 0.72, 0.219, 0.34).rotation.z =
      i * 0.34;
    spike(
      h,
      white,
      new V(i * 0.436, 0.349, -0.1),
      new V(i * 0.877, 0.907, -0.773),
      0.374,
    );
    for (let j = 1; j < 4; j++)
      spike(
        h,
        white,
        new V(i * j * 0.128, -0.373, 0.993 - 0.02 * j),
        new V(i * j * 0.128, -0.558, 0.99 - 0.02 * j),
        0.11,
      );
    let w = rootAt(b, i * 0.53, 1.52, -0.27);
    wings.push(w);
    for (let j = 0; j < 6; j++)
      spike(
        w,
        j % 2 ? 0x71c2f6 : 0x5489df,
        new V(),
        new V(i * (1.76 - j * 0.194), 1.43 - j * 0.35, -0.73),
        0.58,
      );
    spike(w, aqua, new V(), new V(i * 1.86, 1.54, -0.78), 0.22);
    for (let j of [-1, 1]) {
      let arm = rootAt(b, i * 0.442, 1, j * 0.463);
      arms.push(arm);
      orb(arm, scales, 0, -0.173, 0, 0.45, 0.73, 0.5);
      orb(arm, white, 0, -0.486, 0.078, 0.45, 0.25, 0.55);
    }
  }
  for (let j = 0; j < 7; j++) {
    let r = 0.73 - j * 0.085;
    orb(
      b,
      scales,
      0.6 * sin(j * 0.39),
      1.4 - j * 0.094,
      -0.81 - j * 0.236,
      r,
      r,
      0.57,
    );
  }
  g.rig = { b, wings, arms, h };
  dragonDetails(g);
  monsterLight.color.set(aqua);
  return g;
}
function makeTrap(id, k) {
  let p = pt(id),
    g = rootAt(props, p.x, 0, p.z),
    m = group(g);
  let ring = lit(g, red, 0, 0.055, 0, 3.64, 3.64, 0.7, "hoop");
  ring.rotation.x = pi / 2;
  if (k === 0)
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++)
        obj(m, 0xd1dbe0, i, 0.61, j, 0.36, 1.26, 0.36, "cone");
  if (k === 1) {
    rod(m, ink, 0, 0, 0, 1.66, 0.13, 1.66);
    for (let j = 0; j < 12; j++)
      obj(
        m,
        0xe1e8fc,
        cos((j * pi) / 6) * 0.85,
        0,
        sin((j * pi) / 6) * 0.85,
        0.4,
        0.13,
        0.36,
      ).rotation.y = (-j * pi) / 6 + 0.48;
  }
  if (k === 2) ball(m, 0x4a4148, 0, 0, 0, 2, 2, 2);
  if (k === 3) {
    obj(m, 0x160d24, 0, 0, 0, 2.82, 0.11, 2.82);
    for (let i = -1; i <= 1; i++)
      obj(g, theme[0], i * 0.9, 0.079, 0, 0.835, 0.11, 2.66);
  }
  hazards.push({ id, k, g, m, ring });
}
function trapMotion(o) {
  let a = clock * 1.94 + o.id,
    h = sin(a),
    hit = false,
    dist = hero.position.distanceTo(o.g.position);
  o.ring.scale.setScalar(3.48 + 0.26 * sin(clock * 7));
  o.ring.visible = h > -0.55 || o.k === 1 || o.k === 2;
  if (o.k === 0) {
    o.m.position.y = -1.34 + 1.34 * min(1, max(0, (h - 0.12) * 4));
    hit = dist < 1.54 && h > 0.33;
  }
  if (o.k === 1 || o.k === 2) {
    o.m.position.set(h * 1.58, o.k === 1 ? 0.54 : 1, 0);
    o.m.rotation[o.k === 1 ? "y" : "z"] = o.k === 1 ? clock * 8 : -h * 1.58;
    hit =
      hypot(
        hero.position.x - o.g.position.x - h * 1.58,
        hero.position.z - o.g.position.z,
      ) < 1.29;
  }
  if (o.k === 3) {
    o.g.children
      .slice(2)
      .forEach((j, i) => (j.position.y = 0.08 - max(0, h - 0.28) * 1.7));
    o.m.position.y = h > 0.31 ? 0.042 : -0.11;
    hit = dist < 1.34 && h > 0.34;
  }
  if (hit && s?.moved)
    hurt(13, ["Gai nhọn", "Lưỡi cưa", "Đá lăn", "Sàn sụp"][o.k]);
}
function fresh() {
  return {
    name: $("nick")?.value.trim() || "Nhà thám hiểm",
    cls: $("cls")?.value.trim() || "",
    char: $("who")?.selectedIndex || 0,
    l: 0,
    q: 0,
    ids: Array.from({ length: 12 }, (_, i) => 3 * i + ~~(random() * 3)),
    miss: 0,
    hints: 0,
    logs: [],
    points: 0,
    coins: 0,
    elapsed: 0,
  };
}
function initLevel(v) {
  Object.assign(v, {
    seed: ~~(random() * 2147483647),
    found: [],
    taken: [],
    seen: [],
    hp: 100,
    x: 0,
    z: U * (5 + v.l * 2),
    yaw: 0,
    moved: false,
    speed: 0,
    ice: 0,
    invis: 0,
    guard: 0,
  });
  return v;
}
function save() {
  if (s && !test && !s.finished) {
    s.yaw = yaw;
    write("save", s);
  }
}
function start(v, testing = false) {
  s = v;
  test = testing;
  if (!test) god = false;
  generate(v.l, v.seed);
  $("home").hidden = $("shade").hidden = true;
  $("hud").hidden = false;
  build();
  bar();
  save();
  show(
    "<small>Vùng 0" +
      (level + 1) +
      " / 03 • " +
      (test ? "Chơi thử" : "Thám hiểm") +
      "</small><h2>" +
      titles[level] +
      "</h2><p>Thu thập <b>4 pha lê</b> bằng cách giải toán, sau đó đi tới cổng vàng. Viên đầu tiên ở ngay phía trước.</p><p>" +
      "<b>" +
      pack.length +
      " quái vật</b> • " +
      roster[level].join(", ") +
      ".</p><p>Quái bắt đầu tuần tra khi bạn di chuyển. Khi thấy dấu !, hãy chạy và rẽ khuất sau tường. Đừng bước vào vòng đỏ. Chạm rương vàng để nhận vật phẩm.</p><p class=muted>WASD hoặc cần tròn để đi. Phím V hoặc nút 60°/90° để đổi góc nhìn. Chạm bản đồ để phóng to. Nút Dẫn đường sẽ thắp sáng lối đi.</p>" +
      btn("Vào mê cung", "closeBox()", "gold") +
      btn("Hướng dẫn", "help()"),
  );
}
function setup() {
  show(
    '<small>Đội thám hiểm • Bài 19</small><h2>Chọn nhân vật</h2><input id=nick maxlength=40 placeholder="Tên hoặc biệt danh"><input id=cls maxlength=15 placeholder="Lớp"><p><select id=who><option>Minh • Cam san hô</option><option>An • Xanh ngọc</option><option>Vy • Tím thạch anh</option></select></p><p>Chơi mới sẽ thay điểm lưu trên thiết bị.</p>' +
      btn("Khởi hành", "start(initLevel(fresh()))", "gold") +
      back(),
  );
}
function trial(l, b) {
  let v = initLevel(fresh());
  god = $("god").checked;
  v.q = 4 * l;
  v.l = l;
  initLevel(v);
  start(v, true);
  if (b) {
    let i = grid[startId][0];
    pack[0].next = i;
    guardian.position.copy(pt(i));
    guardian.rotation.y = 0;
    guardian.position.x += 0.72;
    guardian.position.z += 1.88;
  }
}
function help() {
  show(
    `<small>Chỉ dẫn • Phương trình bậc hai một ẩn</small><h2>Tìm đường thoát</h2>
<p>Di chuyển bằng <b>WASD</b> hoặc cần tròn. Dùng các phím mũi tên để đi theo hướng màn hình. Phím V hoặc nút 60°/90° đổi góc nhìn. Cuộn chuột, chụm hai ngón hoặc dùng nút − và + để thu phóng. Nhấn Shift hoặc giữ nút Chạy để tăng tốc.</p>
<p>Đứng gần pha lê xanh và bấm <b>Giải mã</b> hoặc E. Khi giải toán, quái vật và bẫy đều dừng. Dùng dấu / cho phân số, √ cho căn bậc hai. Nhập hai nghiệm theo thứ tự bất kỳ.</p>
<p>Trên bản đồ, tam giác trắng là bạn, điểm đỏ là quái vật, xanh ngọc là pha lê, cam là rương, vàng là cổng. Chạm bản đồ hoặc M để xem lớn và tạm dừng. Nhấn G để dẫn đường trong 9 giây.</p>
<p><b>Dấu ! màu cam</b> cho biết bạn vừa bị phát hiện. Vòng đỏ và nhịp tim báo quái đang đuổi. Mũi tên chỉ về phía quái gần nhất đang cảnh giác. Rẽ qua góc tường để cắt tầm nhìn. Dấu ? cho biết quái đang tìm ở nơi nhìn thấy bạn lần cuối.</p><p>Chạy qua rương để nhặt 25 vàng và tự kích hoạt hồi máu, tăng tốc, tàng hình, đóng băng hoặc khiên. Khi tàng hình, quái vật mất dấu bạn. Hết máu sẽ hồi sinh ở điểm đầu và giữ pha lê.</p>
<p>Đúng lần đầu được 100 điểm, mỗi lần sai giảm 30 điểm, hết giờ giảm 20 điểm, thấp nhất 40. Mỗi cổng đã qua được 150 điểm. Vàng cộng vào điểm hành trình.</p>` +
      back(),
  );
}
function pauseGame() {
  save();
  show(
    "<h2>Tạm nghỉ</h2><p>" +
      (test ? "Đang thử nghiệm" : "Hành trình đã lưu trên thiết bị.") +
      "</p>" +
      btn("Tiếp tục", "closeBox()", "gold") +
      btn("Hướng dẫn", "help()") +
      btn("Trang chủ", "homeScreen()") +
      (test ? btn("Giáo viên", "homeScreen();admin()") : ""),
  );
}
function homeScreen() {
  clean();
  s = null;
  god = test = active = false;
  level = 0;
  theme = palettes[0];
  rng = seed(1337);
  newScene();
  $("top").hidden = false;
  $("hud").hidden = true;
  $("home").hidden = $("shade").hidden = false;
  $("resume").hidden = !read("save");
  bar();
  closeBox();
  scene.fog = new T.FogExp2(0x145560, 0.051);
  scene.background = new T.Color(0x90fbe2);
  hemi.color.set(0xc1eaff);
  hemi.groundColor.set(0x23415a);
  hemi.intensity = 1.8;
  light.intensity = 2.9;
  light.color.set(0xffe1b6);
  for (let i = -6; i <= 6; i++)
    for (let j = -5; j <= 6; j++)
      batch(
        "box",
        new T.Color(0x477276).multiplyScalar(0.61 + rng() * 0.55),
        i * 1.48,
        -0.178,
        j * 1.48,
        1.46,
        0.35,
        1.46,
      );
  for (let i = -3; i <= 3; i++) {
    wall(i * 6, -7, false);
    pillar(i * 6 - 3, -7);
  }
  for (let i of [-1, 1]) {
    pillar(i * 4, -1);
    pillar(i * 6.65, 3.55);
    for (let j = 0; j < 50; j++) {
      let x = i * (3.28 + rng() * 5.24),
        z = rng() * 12 - 6;
      batch(
        "rock",
        j % 2 ? 0x277454 : 0x76b944,
        x,
        0.25,
        z,
        0.58 + rng(),
        0.8 + rng(),
        0.66,
        0.3,
        rng(),
        rng() - 0.5,
      );
      if (j % 7 === 0)
        batch("gem", 0x26ecca, x, 1, z, 0.57, 2.13, 0.56, 0, 0, rng() - 0.5);
    }
    flame(props, i * 2.57, 1.58, 1.02);
    batch("tube", theme[0], i * 2.57, 0.69, 1.02, 0.86, 1.4, 0.86);
    for (let j = 0; j < 10; j++)
      batch(
        "ball",
        j % 2 ? 0x105944 : 0x2d7950,
        i * (2.5 + rng() * 7),
        5 + rng() * 3,
        -4 + rng() * 6,
        5,
        3,
        4,
      );
  }
  bake();
  exitGate = arch(0, -1.4);
  exitGate.g.scale.setScalar(1.19);
  equip();
  hero.position.set(0.18, 0, 2.37);
  hero.rotation.y = 0.06;
  hero.scale.setScalar(1.38);
  monsterLight.intensity = 0;
}
function score() {
  return s.points + s.coins + 150 * (level + (s.finished ? 1 : 0));
}
function finish() {
  if (level < 2) {
    s.l++;
    start(initLevel(s), test);
    return;
  }
  s.finished = true;
  let r = {
    name: s.name,
    cls: s.cls,
    p: score(),
    logs: s.logs,
    seconds: Math.round(s.elapsed),
    date: new Date().toLocaleDateString("vi-VN"),
  };
  if (!test) {
    write("results", [r, ...(read("results") || [])].slice(0, 150));
    localStorage.removeItem("maze19-save");
  }
  show(
    "<small>Ba cánh cổng • Hoàn thành</small><h2>Chinh phục mê cung!</h2><b>" +
      s.points +
      " điểm toán • " +
      s.coins +
      " vàng</b>" +
      report(r) +
      btn("Trang chủ", "homeScreen()", "gold"),
  );
}
function sealGem() {
  let a = shards[focusGem];
  s.found.push(focusGem);
  a.g.visible = false;
  focusGem = null;
  invuln = 3;
  s.ice = max(s.ice, 4);
  guide.clear();
  waitGuide = 0;
  routeTime = 0;
  flash(hero.position, aqua);
  sound(783, 0.43);
  setTimeout(() => sound(1175, 0.45), 140);
}
function interact() {
  if (freezeMap) return;
  if (focusGem !== null && shards[focusGem].g.visible) quiz();
  else if (s.found.length === 4 && hero.position.distanceTo(pt(exitId)) < 2)
    finish();
  else guideMe();
}
function guideMe() {
  if (waitGuide > 0) {
    say("Dẫn đường hồi sau " + Math.ceil(waitGuide) + " giây");
    return;
  }
  let i = tileAt(s.x, s.z),
    targets = shards.filter((a) => a.g.visible).map((a) => a.id);
  if (!targets.length) targets = [exitId];
  let route = targets
    .map((a) => path(i, a))
    .sort((a, b) => a.length - b.length)[0];
  guide.clear();
  let last = hero.position.clone();
  for (let j of route) {
    let p = pt(j),
      n = Math.ceil(last.distanceTo(p) / 0.65);
    for (let k = 0; k < n; k++) {
      let a = last.clone().lerp(p, k / n);
      lit(guide, gold, a.x, 0.18, a.z, 0.176, 0.25, 0.176, "gem");
    }
    last = p;
  }
  routeTime = 9;
  waitGuide = 15;
  sound(720);
  say(
    "Theo đốm sáng vàng đến " + (s.found.length < 4 ? "pha lê" : "cổng thoát"),
  );
}
function hurt(n, label) {
  if (god || invuln > 0 || s.guard > 0 || paused()) return;
  let damage = Math.ceil(n * cfg.hard);
  s.hp = max(0, s.hp - damage);
  invuln = 2.6;
  shock = 0.26;
  sound(105, 0.36);
  flash(hero.position, red);
  say(label + " • −" + damage + " máu");
  if (!s.hp) {
    s.hp = 100;
    s.x = 0;
    s.z = pt(startId).z;
    hero.position.copy(pt(startId));
    viewState.snap = true;
    s.moved = false;
    invuln = 6;
    resetPack();
    guide.clear();
    waitGuide = 0;
    save();
    show(
      "<h2>Trở lại điểm xuất phát</h2><p>Bạn vẫn giữ pha lê, vàng và kết quả đã giải.</p>" +
        btn("Tiếp tục", "closeBox()", "gold"),
    );
  }
}
function chest(i) {
  let k = (i + level) % 5;
  s.taken.push(i);
  boxes[i].g.visible = false;
  s.coins += 25;
  if (!k) s.hp = min(100, s.hp + 40);
  else s[["", "speed", "invis", "ice", "guard"][k]] = 15;
  say(
    "+25 vàng • " +
      ["Hồi tới 40 máu", "Tăng tốc", "Tàng hình", "Đóng băng", "Khiên bảo vệ"][
        k
      ],
  );
  flash(hero.position, gold);
  sound(860);
}
function valid(x, z, r = 0.46) {
  let i = tileAt(x, z);
  if (i < 0) return false;
  let p = pt(i),
    u = x - p.x,
    v = z - p.z,
    m = U / 2 - 0.55 - r;
  if (abs(u) > m && abs(v) > m) return false;
  if (abs(u) > m && !grid[i].includes(i + Math.sign(u))) return false;
  if (abs(v) > m && !grid[i].includes(i + Math.sign(v) * N)) return false;
  return true;
}
function walk(dt) {
  let x =
      joy[0] +
      (keys.KeyD || keys.ArrowRight || 0) -
      (keys.KeyA || keys.ArrowLeft || 0),
    z =
      joy[1] +
      (keys.KeyS || keys.ArrowDown || 0) -
      (keys.KeyW || keys.ArrowUp || 0),
    len = hypot(x, z);
  active = len > 0.11;
  let speed =
    ((s.speed
      ? 6.6
      : keys.ShiftLeft || keys.ShiftRight || keys.run
        ? 5.55
        : 3.87) *
      dt) /
    max(1, len);
  const dx = x * speed,
    dz = z * speed;
  if (active) {
    s.moved = true;
    moveClock += dt * 12;
    if (valid(s.x + dx, s.z)) s.x += dx;
    if (valid(s.x, s.z + dz)) s.z += dz;
    hero.rotation.y = Math.atan2(dx, dz);
  }
  hero.position.set(s.x, 0, s.z);
  let id = tileAt(s.x, s.z);
  for (let n of [id, ...grid[id]]) if (!s.seen.includes(n)) s.seen.push(n);
  for (let k of ["speed", "invis", "ice", "guard"]) s[k] = max(0, s[k] - dt);
  invuln = max(0, invuln - dt);
  shock = max(0, shock - dt);
  waitGuide = max(0, waitGuide - dt);
  if ((routeTime -= dt) < 0) guide.clear();
  for (let [i, m] of guide.children.entries())
    m.position.y = 0.225 + 0.104 * sin(i * 0.6 - clock * 6);
  focusGem = null;
  shards.forEach((a, i) => {
    if (a.g.visible && hero.position.distanceTo(a.g.position) < 1.88)
      focusGem = i;
  });
  boxes.forEach((a, i) => {
    if (a.g.visible && hero.position.distanceTo(a.g.position) < 1.32) chest(i);
  });
  if (s.found.length === 4 && hero.position.distanceTo(pt(exitId)) < 1.5) {
    finish();
    return;
  }
  for (let o of hazards) trapMotion(o);
  if (paused()) return;
  pursue(dt);
  if (!paused()) {
    s.elapsed += dt;
    update();
    if ((dtSave -= dt) < 0) {
      dtSave = 3;
      save();
    }
  }
}
let lastStatus = "";
function update() {
  if (!s) return;
  let buffs = ["speed", "ice", "guard", "invis"]
    .map((k, i) =>
      s[k]
        ? ["Nhanh", "Băng", "Khiên", "Ẩn"][i] + " " + Math.ceil(s[k]) + "s"
        : "",
    )
    .filter(Boolean);
  let text =
    "<small>0" +
    (level + 1) +
    " • " +
    titles[level] +
    "</small><div>♥ " +
    s.hp +
    "　<b>◆ " +
    s.found.length +
    "/4</b>　★ " +
    score() +
    "</div><progress max=100 value=" +
    s.hp +
    "></progress>";
  if (lastStatus !== text) {
    $("status").innerHTML = text;
    lastStatus = text;
  }
  const buffText = buffs.join(" • ");
  if ($("buff").textContent !== buffText) $("buff").textContent = buffText;
  let msg =
    alerted && !s.ice
      ? "Giữ Chạy • Rẽ khuất sau tường"
      : s.found.length === 4
        ? "Cổng mở • Tìm lối ra"
        : tileAt(s.x, s.z) === exitId
          ? "Cổng khóa • Cần 4 pha lê"
          : focusGem !== null
            ? "Đã tới pha lê • Bấm Giải mã"
            : s.moved
              ? "Tìm pha lê xanh"
              : "Đi thẳng tới pha lê";
  if ($("hint").innerText !== msg) $("hint").innerText = msg;
  let action = focusGem !== null ? "◆ Giải mã" : "✦ Dẫn đường";
  if ($("action").innerText !== action) $("action").innerText = action;
  mapDraw();
}
function mapDraw() {
  let c = $("radar").getContext("2d"),
    w = 236 / N;
  c.clearRect(0, 0, 260, 260);
  c.save();
  c.translate(12 + w / 2, 12 + w / 2);
  c.lineCap = "round";
  function dot(x, z, r, color) {
    c.beginPath();
    c.arc(x, z, r, 0, 2 * pi);
    c.fillStyle = color;
    c.fill();
  }
  for (let i of s.seen) {
    let x = (i % N) * w,
      z = ~~(i / N) * w;
    c.lineWidth = w * 0.62;
    c.strokeStyle = "#3f6070";
    for (let j of grid[i])
      if (s.seen.includes(j)) {
        c.beginPath();
        c.moveTo(x, z);
        c.lineTo((j % N) * w, ~~(j / N) * w);
        c.stroke();
      }
  }
  for (let i of s.seen) {
    let x = (i % N) * w,
      z = ~~(i / N) * w;
    if (i === exitId) dot(x, z, w * 0.23, "#ffdb50");
    if (shards.some((a) => a.g.visible && a.id === i))
      dot(x, z, w * 0.192, "#2effd7");
    if (boxes.some((a) => a.g.visible && a.id === i))
      dot(x, z, w * 0.14, "#ff893c");
    if (trapIds.includes(i)) dot(x, z, w * 0.104, "#ff87ba");
  }
  mapEnemies(c, w);
  c.translate((s.x * w) / U, (s.z * w) / U);
  c.rotate(pi - hero.rotation.y);
  c.fillStyle = "white";
  c.beginPath();
  c.moveTo(0, -11);
  c.lineTo(8, 8);
  c.lineTo(0, 5);
  c.lineTo(-8, 8);
  c.closePath();
  c.fill();
  c.restore();
}
function toggleMap() {
  if (paused()) return;
  freezeMap = !freezeMap;
  clearPinch();
  viewUI();
  $("radar").classList.toggle("big", freezeMap);
  keys = {};
  joy = [0, 0];
  mapDraw();
}
$("radar").onclick = toggleMap;
$("dock").innerHTML =
  '<button id=run>Chạy</button><button class=gold id=action onclick="interact()">Dẫn đường</button>';
$("run").onpointerdown = (e) => {
  e.currentTarget.setPointerCapture(e.pointerId);
  keys.run = 1;
};
$("run").onlostpointercapture = () => (keys.run = 0);
const st = $("stick");
st.onpointerdown = (e) => {
  st.setPointerCapture(e.pointerId);
  st.onpointermove(e);
};
st.onpointermove = (e) => {
  if (!st.hasPointerCapture(e.pointerId)) return;
  let r = st.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    z = e.clientY - r.top - r.height / 2,
    d = max(28, hypot(x, z));
  joy = [x / d, z / d];
  st.firstChild.style.transform =
    "translate(" + (x / d) * 28 + "px," + (z / d) * 28 + "px)";
};
st.onlostpointercapture = () => {
  joy = [0, 0];
  st.firstChild.style.transform = "";
};
onkeydown = (e) => {
  if (showcase && ["ArrowLeft", "ArrowRight"].includes(e.code)) {
    if (!e.repeat)
      gallery((viewIndex + (e.code === "ArrowLeft" ? 14 : 1)) % 15);
    return;
  }
  if (showcase && e.code === "Escape") {
    gallery(-1);
    return;
  }
  if (!s || paused() || e.repeat) return;
  if (e.code === "KeyM" || (freezeMap && e.code === "Escape")) {
    toggleMap();
    return;
  }
  if (freezeMap) return;
  if (e.code === "KeyV") {
    flipView();
    return;
  }
  if (e.code === "Equal" || e.code === "NumpadAdd") {
    zoomStep(0.1);
    return;
  }
  if (e.code === "Minus" || e.code === "NumpadSubtract") {
    zoomStep(-0.1);
    return;
  }
  if (e.code.startsWith("Arrow")) e.preventDefault();
  keys[e.code] = 1;
  ({ KeyG: guideMe, KeyE: interact, Escape: pauseGame })[e.code]?.();
};
onkeyup = (e) => (keys[e.code] = 0);
onblur = () => {
  keys = {};
  save();
  if (s && !s.finished && !paused() && !freezeMap) pauseGame();
};
onpagehide = save;
const dustGeo = new T.BufferGeometry(),
  dustPos = new Float32Array(900);
for (let i = 0; i < dustPos.length; i++) dustPos[i] = (random() - 0.5) * 23;
dustGeo.setAttribute("position", new T.BufferAttribute(dustPos, 3));
let dust = new T.Points(
  dustGeo,
  new T.PointsMaterial({
    color: gold,
    size: 0.157,
    map: glowTex,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }),
);
scene.add(dust);
function flash(p, c) {
  for (let i = 0; i < 25; i++) {
    let a = random() * 6.28,
      m = lit(fx, c, p.x, 0.96, p.z, 0.1, 0.21, 0.1, "gem");
    m.vel = new V(sin(a) * 3, random() * 6, cos(a) * 3);
    m.life = 0.59 + random() * 0.4;
  }
}
function renderWorld(dt) {
  let t = clock,
    p = hero.position;
  let { body, head, arms, legs, eyes, tail } = hero.rig;
  body.position.y =
    0.49 + 0.024 * sin(3 * t) + (active ? 0.073 * abs(sin(moveClock)) : 0);
  head.rotation.y = 0.21 * sin(t * 1.34);
  head.rotation.z = 0.06 * cos(t * 1.1);
  tail.rotation.z = 0.16 * sin(t * 6);
  for (let i of [0, 1]) {
    let a = active ? 0.69 * sin(moveClock + pi * i) : 0;
    legs[i].rotation.x = a;
    eyes[i].scale.y = t % 4 < 0.145 ? 0.12 : 1;
  }
  arms[1].rotation.x = -legs[1].rotation.x;
  arms[1].rotation.z = s ? 0.17 : 2.33 + 0.34 * sin(t * 4);
  hero.visible = true;
  hero.scale.y = s?.invis ? 1.07 : s ? 1.18 : 1.38;
  for (let [i, f] of flames.entries()) {
    f.scale.y = 1 + 0.24 * sin(i + t * 11);
    f.rotation.z = 0.132 * sin(t * 9 + i);
    if (f.parent.parent === props)
      f.parent.visible = p.distanceTo(f.parent.position) < 15;
  }
  for (let o of [...fx.children]) {
    o.position.addScaledVector(o.vel, dt);
    o.vel.y -= 9 * dt;
    o.rotation.z += dt * 8;
    if ((o.life -= dt) <= 0) fx.remove(o);
  }
  dustGeo.setDrawRange(0, s && viewState.lowMotion ? 48 : 300);
  dust.position.copy(p);
  dust.material.color.set([0xffee74, 0xff702d, 0xffffff][level]);
  dust.material.size = level === 2 ? 0.23 : 0.15;
  for (let i = 0; i < dustPos.length; i += 3) {
    dustPos[i + 1] += dt * (level === 2 ? -1.52 : 0.63);
    dustPos[i] += dt * 0.35 * sin(t + i);
    if (dustPos[i + 1] > 8) dustPos[i + 1] = -0.5;
    if (dustPos[i + 1] < -0.6) dustPos[i + 1] = 7.9;
  }
  dustGeo.attributes.position.needsUpdate = true;
  light.position.copy(p).add(new V(6, 11, 3));
  light.target.position.copy(p);
  torchLight.position.copy(p).add(new V(-0.65, 1.95, 0.58));
  torchLight.intensity = s
    ? 6 + (viewState.lowMotion ? 0.18 : 0.78) * sin(t * 4)
    : 8 + sin(t * 8);
  let open = !s || s.found.length === 4;
  exitGate.wheels[0].rotation.z = t * 0.4;
  exitGate.wheels[1].rotation.z = -t * 0.63;
  exitGate.core.rotation.y = t;
  exitGate.haze.visible = open;
  exitGate.haze.scale.setScalar(5 + sin(t * 3));
  gateLight.intensity = open ? (s ? 12 : 34) : 3;
  exitGate.field.material.emissive.set(open ? 0x008e92 : 0x090812);
  for (let [i, a] of shards.entries()) {
    a.gem.rotation.y = t * 1.58;
    a.gem.position.y = 1.57 + 0.245 * sin(t * 2 + i);
    a.orbit.rotation.set(t, 0.6 * t, 0);
  }
  for (let a of boxes) a.g.children.at(-1).rotation.y = t * 2;
  if (!s) {
    let tall = camera.aspect < 0.86;
    camera.position.set(
      (tall ? 1 : 2.29) + 0.32 * sin(t * 0.42),
      tall ? 2.2 : 2.04,
      tall ? 10 : 7.74,
    );
    camera.lookAt(tall ? 0 : -2.48, tall ? 3.61 : 1.8, 0.8);
    return;
  }
  let r = guardian.rig;
  monsterLight.color.set([aqua, 0xff5824, 0x35cdff][level]);
  monsterLight.intensity = s.ice ? 3 : 10;
  monsterLight.position.copy(guardian.position);
  monsterLight.position.y = 1.7;
  if (!s.ice) {
    r.b.position.y = 0.15 + 0.16 * sin(5 * t);
    r.arms.forEach(
      (a, i) => (a.rotation.x = -0.6 + 0.52 * sin(t * 6 + i * pi)),
    );
    r.wings.forEach(
      (a, i) => (a.rotation.y = (i ? 1 : -1) * 0.62 * sin(5 * t)),
    );
  }
}
const timer3 = new T.Clock();
function frame() {
  requestAnimationFrame(frame);
  let dt = min(0.07, timer3.getDelta());
  time += dt;
  audio(dt);
  if (!paused() && !freezeMap) {
    clock += dt;
    if (s) walk(dt);
  } else {
    dt = 0;
    if (paused() && $("timer") && seconds !== Infinity) {
      seconds = max(0, seconds - (Date.now() - quizStart) / 1000);
      quizStart = Date.now();
      s.secondsLeft = seconds;
      $("timer").innerText = seconds
        ? Math.ceil(seconds) + " s"
        : "Hết giờ • vẫn được giải";
    }
  }
  if (showcase) exhibit(dt);
  else {
    renderWorld(dt);
    tickArt(dt);
  }
  renderHunt();
  overheadFrame(dt);
  renderer.render(scene, s ? overhead : camera);
}
