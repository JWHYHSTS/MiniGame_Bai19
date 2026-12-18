// Each biome has a leader and a different set of roaming creatures.
const roster = [
  ["Hộ vệ đá", "Dơi lá", "Sói rêu"],
  ["Quỷ lửa", "Phượng hoàng tro", "Bọ cạp mắc-ma", "Nhện hỏa ngục", "Mắt lửa"],
  [
    "Rồng băng",
    "Người tuyết nổi giận",
    "Voi ma mút",
    "Sứa cực quang",
    "Hiệp sĩ cánh cụt",
    "Bọ tê giác băng",
    "Hồn ma sương giá",
  ],
];
const traits = [
  [
    "Sải bước chậm, cú đấm nặng",
    "Tăng tốc ngay lúc phát hiện bạn",
    "Bứt tốc theo từng đợt ngắn",
  ],
  [
    "Tăng tốc khi áp sát",
    "Sải cánh rộng, lao nhanh từ xa",
    "Vung đuôi, đột kích ở cự li gần",
    "Lao tới rồi chậm lại",
    "Nhìn xa hơn 32% dọc hành lang",
  ],
  [
    "Càng đuổi lâu càng nhanh",
    "Nhảy từng nhịp, dừng khi tiếp đất",
    "Chạy lấy đà trên đường dài",
    "Lơ lửng và tăng tốc theo nhịp co",
    "Trượt nhanh rồi hãm lại",
    "Di chuyển chậm, sát thương cao",
    "Giữ dấu mục tiêu lâu thêm 2 giây",
  ],
];
const levels = [
  {
    notice: 1.15,
    sight: 8.4,
    speed: 2.57,
    memory: 2.3,
    patrol: 1.18,
    damage: 12,
  },
  {
    notice: 0.9,
    sight: 10.7,
    speed: 3.08,
    memory: 3.4,
    patrol: 1.52,
    damage: 15,
  },
  {
    notice: 0.68,
    sight: 13,
    speed: 3.62,
    memory: 4.7,
    patrol: 1.87,
    damage: 18,
  },
];

let pack = [],
  scanTimer = 0,
  chaseBeat = 0,
  escapeTime = 0,
  nearest = null,
  viewIndex = 0,
  threatCount = 0;
function creature(l, k) {
  if ((l === 1 && k <= 2) || (l === 2 && k > 0 && k <= 5))
    return uniqueModel(l, k);
  if (!k) return warden(l);
  let g = group(enemies),
    b = rootAt(g),
    legs = [],
    fins = [],
    h = rootAt(b),
    wings = [],
    arms = [];
  let tint = [0x57f19c, 0xff652d, 0x60eafa][l],
    dark = [0x173841, 0x3c172e, 0x253267][l],
    mid = [0x248962, 0xb53f29, 0x627edc][l],
    accent = [0xbce64b, 0xffbb34, 0xb7dcff][l];
  function eye(p, x, y, z, r) {
    orb(p, 0x11152b, x, y, z, r, r * 1.12, r);
    neon(p, tint, x, y, z + r * 0.32, r * 0.68, r * 0.76, r * 0.58);
    orb(p, ink, x, y, z + r * 0.62, r * 0.16, r * 0.57, r * 0.083);
    glow(p, tint, x, y, z + r * 0.7, r * 1.37);
  }
  function horn(p, a, b, r, c = accent) {
    spike(p, c, new V(...a), new V(...b), r);
  }
  if (k === 1) {
    orb(b, dark, 0, 0, 0, 0.79, 0.99, 0.73);
    orb(h, mid, 0, 0.41, 0.18, 1.2, 0.91, 0.89);
    for (let i of [-1, 1]) {
      horn(h, [0.34 * i, 0.63, 0.1], [0.76 * i, 1.38, -0.16], 0.5, mid);
      horn(h, [0.37 * i, 0.71, 0.25], [0.71 * i, 1.26, 0.02], 0.31, tint);
      eye(h, 0.244 * i, 0.42, 0.55, 0.28);
      horn(h, [0.118 * i, 0.24, 0.604], [0.122 * i, 0.02, 0.61], 0.12, white);
      let w = rootAt(b, i * 0.32, 0.22, 0);
      fins.push(w);
      let elbow = [i * 0.67, 0.47, -0.14];
      line(w, dark, new V(), new V(...elbow), 0.138);
      for (let j = 0; j < 5; j++)
        horn(
          w,
          elbow,
          [i * (1.41 - j * 0.266), 0.57 - j * 0.35, -0.44],
          0.456,
          j % 2 ? dark : mid,
        );
      horn(w, elbow, [i * 1.5, 0.83, -0.3], 0.176);
    }
    crystal(b, tint, 0, -0.134, 0.39, 0.252);
  } else if (k === 2) {
    orb(b, dark, 0, 0.14, 0, 1.08, 1, 1.76);
    h.position.set(0, 0.55, 0.69);
    ball(h, mid, 0, 0, 0, 1.14, 1.06, 1.1);
    orb(h, dark, 0, -0.16, 0.428, 0.723, 0.49, 0.718);
    orb(h, ink, 0, -0.08, 0.737, 0.4, 0.24, 0.24);
    for (let i of [-1, 1]) {
      horn(h, [i * 0.325, 0.24, -0.075], [i * 0.642, 0.97, -0.33], 0.5, mid);
      eye(h, i * 0.253, 0.073, 0.399, 0.247);
      horn(
        h,
        [i * 0.193, -0.24, 0.676],
        [i * 0.205, -0.514, 0.698],
        0.126,
        white,
      );
      for (let j of [-1, 1]) {
        let leg = rootAt(b, i * 0.335, 0.01, j * 0.514);
        legs.push(leg);
        orb(leg, mid, 0, -0.31, 0, 0.344, 0.836, 0.371);
        orb(leg, dark, 0, -0.666, 0.116, 0.42, 0.261, 0.553);
      }
      for (let j = 0; j < 3; j++)
        horn(
          h,
          [i * 0.41, 0.143 - j * 0.162, 0.13],
          [i * 0.756, 0.418 - j * 0.26, -0.238],
          0.32,
          j === 1 ? tint : accent,
        );
    }
    let tail = rootAt(b, 0, 0.34, -0.653);
    fins.push(tail);
    horn(tail, [0, 0, 0], [0, 0.891, -0.948], 0.456, mid);
  } else if (k === 3) {
    orb(b, mid, 0, 0, -0.28, 1.25, 1.13, 1.61);
    orb(h, dark, 0, -0.098, 0.453, 1.19, 0.82, 0.92);
    for (let i of [-1, 1]) {
      eye(h, i * 0.27, 0.05, 0.787, 0.248);
      horn(h, [i * 0.226, -0.236, 0.745], [i * 0.46, -0.641, 1.007], 0.183);
      eye(h, i * 0.461, 0.158, 0.63, 0.164);
      for (let j = 0; j < 4; j++) {
        let leg = rootAt(b, i * 0.417, -0.1, 0.57 - j * 0.39),
          end = [i * (0.67 + 0.132 * sin(j)), 0.376, 0.24 - j * 0.16];
        legs.push(leg);
        line(leg, dark, new V(), new V(...end), 0.13);
        orb(leg, accent, ...end, 0.234, 0.199, 0.234);
        horn(leg, end, [i * 1.07, -0.687, 0.52 - j * 0.354], 0.166, dark);
      }
      for (let j = 0; j < 3; j++)
        obj(
          b,
          j % 2 ? tint : accent,
          0.273 * i,
          0.48 - j * 0.055,
          0.013 - j * 0.23,
          0.37,
          0.082,
          0.143,
        ).rotation.z = -i * 0.41;
    }
  } else if (k === 4) {
    orb(h, dark, 0, 0, 0, 1.461, 1.461, 1.461);
    eye(h, 0, 0.016, 0.455, 1.114);
    for (let j = 0; j < 2; j++) {
      let ring = lit(
        b,
        j ? accent : tint,
        0,
        0,
        0,
        1.99 + j * 0.31,
        1.99 + j * 0.31,
        1,
        "hoop",
      );
      fins.push(ring);
    }
    for (let i = 0; i < 8; i++)
      horn(
        h,
        [0.61 * cos((i * pi) / 4), 0.61 * sin((i * pi) / 4), 0],
        [1.143 * cos((i * pi) / 4), 1.143 * sin((i * pi) / 4), -0.27],
        0.244,
      );
  } else {
    orb(b, mid, 0, 0, 0, 1.31, 1.766, 1.199);
    orb(h, 0x111930, 0, 0.165, 0.36, 1.14, 1.049, 0.757);
    for (let i of [-1, 1]) {
      eye(h, i * 0.236, 0.152, 0.684, 0.275);
      let w = rootAt(b, i * 0.514, 0.159, 0);
      fins.push(w);
      horn(w, [0, 0, 0], [0.715 * i, -0.788, 0.441], 0.478);
      crystal(w, tint, 0.699 * i, -0.82, 0.389, 0.28);
    }
    for (let j = -2; j <= 2; j++)
      horn(
        b,
        [j * 0.213, -0.38, 0],
        [j * 0.32, -1.36 + 0.29 * cos(j * 3), -0.47],
        0.392,
        j % 2 ? tint : mid,
      );
    crystal(h, tint, 0, 0.82, 0.332, 0.448);
  }
  g.huntRig = {
    k,
    legs,
    fins,
    base: [0, 1.52, 0.81, 0.81, 1.54, 0.82, 1.66][k],
  };
  g.rig = { b, h, wings, arms, parts: [] };
  return g;
}
function animateCreature(g, t, angry = false, frozen = false) {
  if (!g.huntRig || frozen) return;
  if (g.huntRig.animate) {
    g.huntRig.animate(t, angry);
    return;
  }
  const { k, legs, fins, base } = g.huntRig,
    { b, h } = g.rig;
  let a = t * (angry ? 12 : 6);
  b.position.y = base + sin(a * 0.61) * ([1, 4, 6].includes(k) ? 0.154 : 0.059);
  h.rotation.y = 0.17 * sin(t * 2.36);
  b.rotation.z = 0.061 * sin(a * 0.55);
  legs.forEach((m, i) => {
    m.rotation.x = 0.51 * sin(a + i * pi + (i >= legs.length / 2 ? pi : 0));
    if (k !== 2) m.rotation.z = 0.168 * cos(a + i * pi);
  });
  fins.forEach((m, i) => {
    if (k === 4) m.rotation.set(a * 0.283 + i * 1.59, t + i, 0);
    else if (k === 2) m.rotation.y = 0.64 * sin(a * 0.78);
    else m.rotation.z = (i ? 1 : -1) * 0.675 * sin(a * (k === 1 ? 1.63 : 0.64));
  });
}
function signTexture(symbol, color) {
  const key = "mark" + symbol + color;
  if (!mats[key]) {
    let c = document.createElement("canvas");
    c.width = c.height = 128;
    let ctx = c.getContext("2d");
    ctx.fillStyle = color;
    ctx.strokeStyle = "white";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, 2 * pi);
    ctx.fill();
    ctx.stroke();
    ctx.font = "bold 88px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.fillText(symbol, 64, 95);
    mats[key] = new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
  }
  return mats[key];
}
function makePack() {
  const list = pathNodes.filter(
    (i) =>
      i !== exitId &&
      !gemIds.includes(i) &&
      !chestIds.includes(i) &&
      path(startId, i).length >= 5,
  );
  let points = [fightPos];
  for (let k = 1; k < roster[level].length; k++) {
    let best = -1,
      score = -1;
    for (let j of list) {
      if (points.includes(j)) continue;
      let d = min(...points.map((i) => pt(i).distanceTo(pt(j)))) + rng() * 0.18;
      if (d > score) {
        best = j;
        score = d;
      }
    }
    points.push(best);
  }
  pack = points.map((home, k) => {
    let g = creature(level, k),
      marker = new T.Sprite(signTexture("!", "#f64a22"));
    g.add(marker);
    marker.renderOrder = 1300;
    marker.material.depthTest = false;
    marker.position.y = k === 0 ? 3.63 : 2.91;
    marker.visible = false;
    let circle = lit(g, 0xff4625, 0, 0.095, 0, 2.33, 2.33, 1, "hoop");
    circle.rotation.x = pi / 2;
    circle.visible = false;
    let pulse = lit(g, gold, 0, 0.14, 0, 1, 1, 1, "hoop");
    pulse.rotation.x = pi / 2;
    pulse.visible = false;
    let tail = Array.from({ length: 5 }, () => {
      let m = lit(enemies, 0xff672e, 0, 0, 0, 0.12, 0.12, 0.12, "gem");
      m.visible = false;
      return m;
    });
    return {
      k,
      g,
      marker,
      circle,
      pulse,
      tail,
      home,
      name: roster[level][k],
      pace: [0.91, 1.11, 1.06, 0.97, 0.88, 0.83, 1][k],
    };
  });
  guardian = pack[0].g;
  monsterLight.color.set([aqua, 0xff5824, 0x35cdff][level]);
  resetPack();
}
function resetPack() {
  pack.forEach((a) => {
    a.g.position.copy(pt(a.home));
    Object.assign(a, {
      state: "patrol",
      next: a.home,
      last: a.home,
      memory: 0,
      cool: 0,
      phase: 0,
      visible: false,
      dist: 999,
      previous: -1,
    });
    a.marker.visible = a.circle.visible = a.pulse.visible = false;
    a.tail.forEach((m) => (m.visible = false));
  });
  nearest = null;
  alerted = false;
  escapeTime = 0;
  threatCount = 0;
  scanTimer = 0;
  chaseBeat = 0;
  hideThreat();
}
function clearSight(a, b) {
  const n = Math.ceil(a.distanceTo(b) / 0.22);
  for (let i = 1; i < n; i++)
    if (!valid(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, 0.09))
      return false;
  return true;
}
function transition(a, state) {
  if (state === a.state) return;
  a.state = state;
  a.phase = 0;
  if (state === "notice") {
    sound(575, 0.14);
    sound(905, 0.24);
    a.marker.material = signTexture("!", "#ed6c0e");
  }
  if (state === "chase") {
    sound(236, 0.32);
    a.marker.material = signTexture("!", "#e42826");
  }
  if (state === "search") a.marker.material = signTexture("?", "#ca801a");
}
function pursue(dt) {
  const cfgL = levels[level],
    player = hero.position,
    here = tileAt(s.x, s.z),
    was = alerted;
  scanTimer -= dt;
  const scan = scanTimer <= 0;
  if (scan) scanTimer = 0.103;
  nearest = null;
  threatCount = 0;
  escapeTime = max(0, escapeTime - dt);
  for (let a of pack) {
    const { g, k } = a,
      p = g.position,
      id = tileAt(p.x, p.z);
    a.dist = p.distanceTo(player);
    if (!s.moved || s.ice || s.invis) {
      if (a.state !== "patrol") a.next = id;
      transition(a, "patrol");
      a.visible = false;
      a.memory = 0;
    }
    if (!s.moved || s.ice) continue;
    a.phase += dt;
    a.cool = max(0, a.cool - dt);
    if (scan)
      a.visible =
        !s.invis &&
        a.dist < cfgL.sight * (level === 1 && k === 4 ? 1.32 : 1) &&
        clearSight(p, player);
    if (a.visible && !s.invis) {
      a.last = here;
      a.memory = cfgL.memory + (k === 6 ? 2 : 0);
      if (a.state === "patrol" || a.state === "search") transition(a, "notice");
      if (a.state === "notice" && a.phase >= cfgL.notice)
        transition(a, "chase");
    } else {
      a.memory = max(0, a.memory - dt);
      if (a.state === "notice") transition(a, "search");
      if (a.state === "chase" && !a.memory) transition(a, "search");
      if (a.state === "search" && a.phase > 1.8) {
        transition(a, "patrol");
        a.next = id;
      }
    }
    let hunt = a.state === "chase",
      watch = a.state === "notice",
      search = a.state === "search";
    if (hunt || watch) {
      threatCount++;
      if (!nearest || a.dist < nearest.dist) nearest = a;
    }
    if (watch) {
      g.rotation.y = Math.atan2(player.x - p.x, player.z - p.z);
      continue;
    }
    let dest;
    if (hunt && a.visible && clearSight(p, player)) {
      dest = player;
      a.next = id;
    } else {
      if (hunt || search) {
        let goal = a.last;
        let next = path(id, goal)[1] ?? id;
        if (!clearSight(p, pt(next))) next = id;
        a.next = next;
      } else if (p.distanceTo(pt(a.next)) < 0.11) {
        let opts = grid[id].filter((j) => j !== a.previous);
        if (!opts.length) opts = grid[id];
        a.previous = id;
        a.next = opts[~~(rng() * opts.length)];
      }
      dest = pt(a.next);
    }
    let dir = dest.clone().sub(p),
      d = dir.length();
    if (d > 0.02) g.rotation.y = Math.atan2(dir.x, dir.z);
    let speed = (hunt ? cfgL.speed : cfgL.patrol) * a.pace;
    if (hunt) speed *= chaseModifier(level, k, a.phase, d);
    if (a.cool > 0) speed *= 0.25;
    // Leave enough space for a visible attack instead of entering the avatar.
    const stride = dest === player ? max(0, d - (k === 0 ? 1.36 : 1.04)) : d;
    let q = p.clone().addScaledVector(dir.normalize(), min(stride, dt * speed));
    if (valid(q.x, q.z, 0.09)) p.copy(q);
    else a.next = id;
    if (
      hunt &&
      !a.cool &&
      a.dist < (k === 0 ? 1.49 : 1.18) &&
      !s.invis &&
      clearSight(p, player)
    ) {
      if (!god && !invuln && !s.guard) {
        aim.hitAngle = Math.atan2(p.x - s.x, s.z - p.z);
        aim.strike = clock;
      }
      hurt(cfgL.damage + [6, -2, 1, 0, 0, 7, 2][k], a.name);
      if (paused()) return;
      a.cool = 1.6;
    }
  }
  alerted = !!nearest;
  if (was && !alerted) escapeTime = 1.4;
  if (alerted && (chaseBeat -= dt) < 0) {
    sound(87, 0.16);
    chaseBeat = 0.34 + min(1, nearest.dist / 11) * 0.44;
  }
  if (!alerted) chaseBeat = 0;
}
function hideThreat() {
  $("pressure").hidden = $("danger").hidden = true;
}
function renderHunt() {
  if (!s || paused() || freezeMap) {
    hideThreat();
    return;
  }
  const a = nearest;
  for (let m of pack) {
    const { g, state, marker, circle, tail } = m,
      hot = state === "chase",
      show = hot || state === "notice",
      p = g.position;
    g.visible =
      (m.dist < 19 || !s.moved || show) &&
      (knownAt(tileAt(p.x, p.z), p) || show);
    if (s.training) {
      g.visible = false;
      continue;
    }
    if (!topView()) g.visible = m.dist < 21 || show;
    if (g.visible) animateCreature(g, clock + m.k, hot, s.ice);
    const thrust = m.cool > 1.28 ? sin(((1.6 - m.cool) * pi) / 0.32) : 0;
    g.rig.b.position.z = 0.31 * thrust;
    g.rig.b.rotation.x = thrust * 0.24;
    m.pulse.visible =
      state === "notice" || (state === "chase" && m.phase < 0.56);
    if (viewState.lowMotion) m.pulse.visible = false;
    m.pulse.scale.setScalar(0.7 + (3.39 * (m.phase % 0.56)) / 0.56);
    m.pulse.material = unlit(hot ? 0xff5937 : 0xffb330);
    marker.visible = show || state === "search";
    marker.material.depthTest = !topView();
    marker.position.y = m.k ? 3.15 : 4.78;
    const dz = viewState.mode === 90 ? -1.48 : -0.46;
    marker.position.x = -sin(g.rotation.y) * dz;
    marker.position.z = cos(g.rotation.y) * dz;
    marker.scale.setScalar(
      max(1.1, (overhead.right * 44) / innerWidth) +
        (viewState.lowMotion ? 0 : 0.09 * cos(clock * 6)),
    );
    if (!topView()) {
      marker.scale.setScalar(0.68);
      marker.position.set(0, m.k ? 2.85 : 3.91, 0);
    }
    circle.visible = show || s.ice > 0;
    const warning =
      state === "notice" ? 1 - min(1, m.phase / levels[level].notice) : 0;
    circle.scale.setScalar(
      (m.k ? 1.25 : 1.76) +
        0.58 * warning +
        (hot && !viewState.lowMotion ? 0.13 * sin(clock * 5) : 0),
    );
    circle.material = unlit(s.ice ? aqua : hot ? 0xff3238 : 0xffba36);
    tail.forEach((o, j) => {
      o.visible = hot && g.visible;
      if (!o.visible) return;
      let f = (clock * 1.86 + j / 5) % 1;
      o.position.set(
        p.x - sin(g.rotation.y) * f * 1.75 + 0.34 * cos(j * 4),
        0.22 + 0.61 * f,
        p.z - cos(g.rotation.y) * f * 1.75 + 0.34 * sin(j * 4),
      );
      o.scale.setScalar(0.178 * (1 - f));
    });
  }
  $("pressure").hidden = !a;
  $("danger").hidden = !a && !escapeTime;
  if (!a) {
    if (escapeTime) {
      $("danger").className = "safe";
      $("danger").textContent = s.ice
        ? "❄ Quái vật đóng băng"
        : s.invis
          ? "Đã ẩn mình"
          : "Đã cắt đuôi";
    }
    return;
  }
  let hot = a.state === "chase",
    v = a.g.position.clone().sub(hero.position),
    bearing = Math.atan2(v.x, -v.z) - (topView() ? 0 : facing());
  $("pressure").style.opacity =
    0.22 +
    (viewState.lowMotion ? 0 : 0.08 * sin(clock * 3)) +
    max(0, 1 - a.dist / 8) * 0.16;
  $("pressure").className = hot ? "hot" : "";
  $("danger").className = hot ? "hot" : "";
  const warningText =
    (hot ? "Truy đuổi" : "Phát hiện") +
    " · " +
    a.name +
    (threatCount > 1 ? " +" + (threatCount - 1) : "");
  const el = $("danger");
  if (el.dataset.warning !== warningText || !el.firstElementChild) {
    el.innerHTML = "<span>↑</span> " + warningText;
    el.dataset.warning = warningText;
  }
  el.firstElementChild.style.transform = "rotate(" + bearing + "rad)";
  monsterLight.position.copy(a.g.position);
  monsterLight.position.y = 1.73;
  monsterLight.color.set(hot ? 0xff2b10 : gold);
  monsterLight.intensity = 9 + (viewState.lowMotion ? 0 : 2 * sin(clock * 4));
}
function mapEnemies(c, w) {
  if (s.training) return;
  for (let a of pack) {
    let p = a.g.position;
    if (!s.seen.includes(tileAt(p.x, p.z))) continue;
    let x = (p.x * w) / U,
      z = (p.z * w) / U;
    c.fillStyle = s.ice
      ? "#90faff"
      : a.state === "notice"
        ? "#ffbd38"
        : "#ff3752";
    c.beginPath();
    c.arc(x, z, 0.165 * w, 0, pi * 2);
    c.fill();
    if (a.state === "chase") {
      c.strokeStyle = "#ff7351";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, z, w * (0.23 + 0.21 * ((clock * 2) % 1)), 0, pi * 2);
      c.stroke();
    }
  }
}
