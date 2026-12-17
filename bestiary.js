// Behaviour multipliers applied to biome speed only during pursuit.
function chaseModifier(l, k, t, d) {
  switch (l * 10 + k) {
    case 1:
      return t < 0.83 ? 1.18 : 0.98;
    case 2:
      return t % 3 < 0.74 ? 1.32 : 1;
    case 10:
      return d < 3 ? 1.17 : 1;
    case 11:
      return d > 5 ? 1.22 : 0.92;
    case 12:
      return d < 3.8 ? 1.37 : 0.88;
    case 13:
      return t % 2 < 0.66 ? 1.55 : 0.75;
    case 20:
      return 1 + min(0.29, t * 0.065);
    case 21:
      return t % 0.85 < 0.55 ? 1.24 : 0.37;
    case 22:
      return 0.7 + min(0.46, 0.23 * t);
    case 23:
      return 0.94 + 0.29 * cos(t * 4);
    case 24:
      return t % 2.6 < 1.65 ? 1.42 : 0.47;
    default:
      return 1;
  }
}
function uniqueModel(l, k) {
  const g = group(enemies),
    b = rootAt(g),
    h = rootAt(b),
    extra = [],
    joints = [];
  const color = l === 1 ? 0xffcf2e : 0x6eeeff;
  const night = 0x142038,
    snow = 0xecfbff,
    amber = 0xffaf23;
  function point(p, c, a, z, r) {
    return spike(p, c, new V(...a), new V(...z), r);
  }
  function edge(p, c, a, z, r) {
    return line(p, c, new V(...a), new V(...z), r);
  }
  function eyes(p, x, y, z, d) {
    for (let side of [-1, 1]) {
      orb(p, night, side * x, y, z, d, d * 1.12, d * 0.8);
      neon(p, color, side * x, y, z + d * 0.31, d * 0.63, d * 0.72, d * 0.28);
      orb(
        p,
        0x101426,
        side * x,
        y,
        z + d * 0.45,
        d * 0.244,
        d * 0.52,
        d * 0.129,
      );
      neon(
        p,
        white,
        side * x + 0.018,
        y + d * 0.155,
        z + d * 0.536,
        d * 0.14,
        d * 0.14,
        d * 0.14,
      );
    }
  }
  let base = 1,
    pose;
  if (l === 1 && k === 0) {
    // The fire lord floats on an animated spiral of coals, with a trident and a solar crown.
    const red = 0xd83019,
      obs = 0x391537,
      fire = 0xff6b0d;
    base = 1.65;
    point(b, obs, [0, 0.34, 0], [0, -1.33, 0], 1.53);
    for (let i = 0; i < 5; i++) {
      let u = rootAt(b, 0, -0.29 - i * 0.229, 0);
      extra.push(u);
      let d = 1.142 - 0.174 * i;
      lit(u, i % 2 ? amber : fire, 0, 0, 0, d, d, 0.89, "hoop").rotation.x =
        pi / 2;
      orb(u, red, d * 0.5, 0, 0, 0.213, 0.214, 0.225);
    }
    h.position.y = 0.637;
    orb(h, red, 0, 0, 0, 1.398, 1.221, 1.081);
    orb(h, obs, 0, -0.048, 0.209, 1.308, 0.908, 0.951);
    eyes(h, 0.277, 0.045, 0.588, 0.35);
    crystal(h, amber, 0, 0.416, 0.534, 0.242);
    crystal(b, fire, 0, 0.009, 0.607, 0.59);
    glow(b, fire, 0, -0.285, 0.661, 1.84);
    for (let i = 0; i < 11; i++) {
      let a = (i * pi) / 10;
      point(
        b,
        i % 2 ? red : amber,
        [cos(a) * 0.97, 0.3 + sin(a) * 0.91, -0.448],
        [cos(a) * 1.64, 0.3 + sin(a) * 1.782, -0.46],
        0.268,
      );
    }
    lit(b, fire, 0, 0.353, -0.465, 2.26, 2.26, 1, "hoop");
    for (let i of [-1, 1]) {
      edge(h, obs, [i * 0.434, 0.234, 0.004], [i * 0.783, 0.476, -0.08], 0.384);
      point(h, gold, [i * 0.78, 0.44, -0.09], [i * 0.69, 1.156, -0.134], 0.409);
      edge(h, red, [i * 0.071, 0.105, 0.674], [i * 0.523, 0.277, 0.502], 0.13);
      point(
        h,
        white,
        [i * 0.235, -0.243, 0.611],
        [i * 0.172, -0.481, 0.619],
        0.099,
      );
      let arm = rootAt(b, i * 0.796, 0.075, 0);
      joints.push(arm);
      orb(arm, red, 0, 0.139, 0, 0.814, 0.639, 0.819);
      point(arm, obs, [0, 0.05, 0.06], [i * 0.607, 0.763, -0.15], 0.519);
      orb(arm, obs, 0.368 * i, -0.366, 0.324, 0.635, 0.704, 0.644);
      for (let n = -1; n <= 1; n++)
        point(
          arm,
          amber,
          [0.365 * i + 0.147 * n, -0.423, 0.49],
          [0.365 * i + 0.169 * n, -0.329, 0.966],
          0.162,
        );
    }
    let fork = rootAt(joints[1], 0.443, -0.285, 0.597);
    edge(fork, amber, [0, -1.18, 0], [0, 1.61, 0], 0.105);
    for (let n = -1; n <= 1; n++) {
      edge(fork, red, [0, 1.063, 0], [0.268 * n, 1.285, 0], 0.137);
      point(
        fork,
        amber,
        [0.268 * n, 1.256, 0],
        [0.34 * n, 2.122 - 0.347 * abs(n), 0],
        0.177,
      );
    }
    pose = (t, v) => {
      b.position.y = base + 0.102 * sin(t * 3.3);
      h.rotation.y = 0.15 * sin(t * 2.1);
      extra.forEach((m, i) => {
        m.rotation.y = t * v * 0.66 + i * 1.865;
        m.rotation.z = 0.224 * cos(t * 4 + i);
      });
      joints[0].rotation.x = -0.241 + 0.54 * sin(t * v * 0.46);
      joints[1].rotation.z = -0.247 + 0.104 * cos(t * 3.4);
    };
  } else if (l === 2 && k === 5) {
    // Six short armoured legs, jewel-like split wing cases and a forked ivory horn.
    base = 0.652;
    orb(b, night, 0, 0, -0.146, 1.731, 1.002, 2.112);
    h.position.set(0, 0.032, 0.767);
    orb(h, 0x133265, 0, 0, 0, 1.313, 0.868, 1.014);
    eyes(h, 0.38, 0.013, 0.33, 0.222);
    edge(h, gold, [0, 0.033, 0.4], [0, 0.39, 0.988], 0.327);
    edge(h, snow, [0, 0.39, 0.988], [0, 1.212, 1.213], 0.246);
    for (let i of [-1, 1]) {
      point(h, snow, [0, 1.107, 1.181], [i * 0.256, 1.554, 1.112], 0.196);
      point(
        h,
        amber,
        [i * 0.291, -0.147, 0.22],
        [i * 0.396, -0.123, 0.995],
        0.164,
      );
      let wing = rootAt(b, i * 0.087, 0.339, 0.318);
      joints.push(wing);
      orb(wing, 0x146bd1, i * 0.356, 0, -0.601, 0.907, 0.863, 1.804);
      for (let j = 0; j < 3; j++)
        edge(
          wing,
          j === 1 ? amber : aqua,
          [i * 0.071, 0.351, -0.34 - j * 0.28],
          [i * 0.696, 0.231, -0.091 - j * 0.28],
          0.074,
        );
      for (let j = 0; j < 3; j++) {
        let leg = rootAt(b, 0.54 * i, -0.032, 0.49 - 0.58 * j);
        extra.push(leg);
        edge(
          leg,
          night,
          [0, 0, 0],
          [0.503 * i, -0.185, 0.391 - j * 0.329],
          0.257,
        );
        point(
          leg,
          0x2eaeda,
          [0.46 * i, -0.132, 0.391 - j * 0.329],
          [0.646 * i, -0.63, 0.39 - j * 0.37],
          0.294,
        );
      }
    }
    crystal(b, amber, 0, 0.685, 0.422, 0.362);
    pose = (t, v) => {
      b.position.y = base + 0.033 * sin(v * t);
      h.rotation.x = 0.25 * sin(3 * t);
      joints.forEach(
        (w, i) => (w.rotation.y = (i ? -1 : 1) * (0.106 + 0.104 * cos(t * v))),
      );
      extra.forEach((n, i) => (n.rotation.y = 0.41 * sin(t * v + i * pi)));
    };
  } else if (l === 1 && k === 1) {
    // Phoenix with two banks of flight feathers and a three-pronged train.
    base = 1.54;
    orb(b, 0xd32d1b, 0, 0, 0, 0.772, 0.93, 1.38);
    orb(b, 0xff8b18, 0, 0.1, 0.25, 0.611, 0.831, 0.991);
    h.position.set(0, 0.43, 0.48);
    orb(h, 0xff5f12, 0, 0, 0, 0.805, 0.798, 0.798);
    point(h, amber, [0, -0.069, 0.28], [0, -0.154, 0.832], 0.334);
    eyes(h, 0.176, 0.063, 0.321, 0.213);
    for (let j = -1; j <= 1; j++) {
      point(
        h,
        j ? 0xffbd23 : 0xfff087,
        [0.126 * j, 0.26, 0],
        [0.25 * j, 0.806 - 0.13 * abs(j), -0.454],
        0.203,
      );
      let plume = rootAt(b, 0.169 * j, 0.053, -0.414);
      extra.push(plume);
      point(
        plume,
        j ? 0xff6615 : 0xffbd0f,
        [0, 0, 0],
        [j * 0.623, -0.11, -1.59 + abs(j) * 0.24],
        0.35,
      );
      neon(plume, 0xffed6a, j * 0.45, -0.074, -1, 0.092, 0.12, 0.314);
    }
    for (let side of [-1, 1]) {
      let w = rootAt(b, side * 0.24, 0.19, 0.19);
      joints.push(w);
      for (let j = 0; j < 7; j++) {
        let end = [
          side * (1.897 - j * 0.177),
          0.282 - 0.04 * j,
          0.51 - 0.325 * j,
        ];
        point(
          w,
          [0xffdb35, 0xff8f14, 0xff4517, 0xe92f0f][min(3, ~~(j * 0.64))],
          [0, 0, 0],
          end,
          0.47,
        );
        point(
          w,
          0xfff08c,
          [end[0] * 0.68, end[1] * 0.68, end[2] * 0.68],
          end,
          0.144,
        );
      }
      point(w, amber, [0, 0, 0.084], [side * 1.531, 0.581, 0.391], 0.321);
    }
    glow(h, amber, 0, 0.403, -0.054, 1.19);
    pose = (t, v) => {
      b.position.y = base + 0.161 * sin(t * v);
      h.rotation.x = 0.11 * cos(t * v);
      joints.forEach(
        (m, i) => (m.rotation.z = (i ? 1 : -1) * (0.12 + 0.485 * sin(t * v))),
      );
      extra.forEach((m, i) => (m.rotation.x = 0.28 * sin(t * 3.4 + i * 0.8)));
    };
  } else if (l === 1) {
    // Scorpion. A chain of independent segments curls the raised tail over its back.
    base = 0.553;
    const shell = 0x6c1645,
      claw = 0xd83624;
    for (let j = 0; j < 4; j++) {
      orb(
        b,
        j % 2 ? 0xab2440 : shell,
        0,
        0,
        0.35 - j * 0.309,
        1.09 - j * 0.077,
        0.77 - j * 0.077,
        0.61,
      );
      lit(
        b,
        0xff8517,
        0,
        0.355 - j * 0.032,
        0.321 - j * 0.309,
        0.55,
        0.059,
        0.113,
      );
    }
    h.position.z = 0.573;
    orb(h, 0x461439, 0, 0, 0, 0.956, 0.567, 0.57);
    eyes(h, 0.246, 0.064, 0.205, 0.21);
    for (let side of [-1, 1]) {
      let hand = rootAt(b, side * 0.538, 0.042, 0.329);
      joints.push(hand);
      edge(hand, shell, [0, 0, 0], [side * 0.495, 0, 0.336], 0.193);
      orb(hand, claw, side * 0.439, 0.035, 0.693, 0.77, 0.538, 0.921);
      point(
        hand,
        claw,
        [side * 0.627, 0.048, 0.892],
        [side * 0.49, 0.06, 1.41],
        0.342,
      );
      point(
        hand,
        amber,
        [side * 0.242, 0.04, 0.892],
        [side * 0.287, 0.048, 1.266],
        0.207,
      );
      for (let j = 0; j < 3; j++) {
        let leg = rootAt(b, side * 0.321, 0, 0.28 - j * 0.33);
        let mid = [side * (0.59 + 0.075 * j), 0.063, -0.093];
        edge(leg, claw, [0, 0, 0], mid, 0.166);
        point(leg, shell, mid, [side * 0.821, -0.556, -0.311], 0.236);
        extra.push(leg);
      }
    }
    let tail = rootAt(b, 0, 0.02, -0.583),
      segments = [];
    for (let i = 0; i < 7; i++) {
      let n = rootAt(tail, 0, 0, -0.274);
      segments.push(n);
      orb(
        n,
        i % 2 ? shell : claw,
        0,
        0,
        0,
        0.438 - i * 0.021,
        0.4 - i * 0.014,
        0.454,
      );
      tail = n;
    }
    point(tail, 0xffc524, [0, 0, 0], [0, 0, -0.599], 0.319);
    glow(tail, amber, 0, 0, -0.412, 0.722);
    pose = (t, v) => {
      b.position.y = base + 0.038 * cos(t * v);
      segments.forEach(
        (m, i) => (m.rotation.x = 0.42 + 0.074 * sin(3 * t + i * 0.4)),
      );
      extra.forEach((m, i) => (m.rotation.x = 0.27 * sin(i * pi + t * v)));
      joints.forEach(
        (m, i) => (m.rotation.y = (i ? 1 : -1) * 0.23 * sin(4 * t)),
      );
    };
  } else if (k === 1) {
    // Snow golem with a striped wool hat and a swinging mallet.
    base = 0.684;
    orb(b, snow, 0, 0, 0, 1.491, 1.36, 1.475);
    orb(b, 0xc4eeff, 0, 0.682, 0, 1.126, 1.103, 1.117);
    h.position.y = 1.424;
    orb(h, snow, 0, 0, 0, 1.269, 1.188, 1.254);
    eyes(h, 0.216, 0.017, 0.548, 0.235);
    point(h, 0xff681c, [0, -0.072, 0.556], [0, -0.17, 1.204], 0.253);
    rod(h, 0xb81b3d, 0, 0.41, 0, 1.135, 0.206, 1.135);
    orb(h, 0xff3e45, 0, 0.492, 0, 1.053, 0.721, 1.045);
    orb(h, white, 0, 0.898, 0, 0.341, 0.341, 0.341);
    rod(b, 0xd02a40, 0, 1.057, 0, 1.21, 0.246, 1.21);
    for (let i = 0; i < 3; i++)
      orb(
        b,
        night,
        0,
        0.829 - 0.301 * i,
        0.528 + i * 0.079,
        0.149,
        0.145,
        0.116,
      );
    for (let i of [-1, 1]) {
      let arm = rootAt(b, i * 0.478, 0.791, 0);
      joints.push(arm);
      edge(arm, wood, [0, 0, 0], [i * 0.575, -0.229, 0.223], 0.138);
      orb(arm, 0xe82e44, i * 0.556, -0.23, 0.224, 0.426, 0.434, 0.421);
      if (i > 0) {
        edge(arm, wood, [0.56, -0.549, 0.221], [0.56, 0.65, 0.221], 0.105);
        obj(arm, 0x42629e, 0.56, 0.64, 0.221, 0.469, 0.53, 0.963);
        for (let j of [-1, 1])
          obj(
            arm,
            0x92fbff,
            0.56,
            0.64,
            0.221 + j * 0.388,
            0.518,
            0.601,
            0.121,
          );
      }
    }
    pose = (t, v) => {
      let bounce = max(0, sin(t * 7.39));
      b.position.y = base + 0.34 * bounce;
      b.rotation.z = 0.105 * sin(t * 3);
      h.rotation.y = 0.3 * sin(t * 2.1);
      joints[1].rotation.x = 0.51 + 0.64 * cos(t * 3.7);
      joints[0].rotation.z = 0.341 * sin(t * 5);
    };
  } else if (k === 2) {
    // Mammoth with alternating footfalls and a flexible trunk.
    base = 1.022;
    const fur = 0x73455c;
    orb(b, fur, 0, 0.322, -0.178, 1.852, 1.762, 2.13);
    h.position.set(0, 0.518, 0.781);
    orb(h, 0x996075, 0, 0, 0, 1.484, 1.385, 1.17);
    for (let i of [-1, 1]) {
      orb(h, fur, i * 0.763, 0.136, -0.141, 0.713, 0.965, 0.437);
      orb(h, 0xc98294, i * 0.806, 0.152, 0.014, 0.48, 0.638, 0.242);
      for (let j of [-1, 1]) {
        let foot = rootAt(b, i * 0.531, -0.035, j * 0.57);
        joints.push(foot);
        rod(foot, fur, 0, -0.373, 0, 0.58, 0.939, 0.589);
        rod(foot, 0xf1cfba, 0, -0.857, 0, 0.62, 0.235, 0.625);
      }
      let a = [i * 0.37, -0.31, 0.22],
        z = [i * 0.637, -0.616, 0.78];
      edge(h, white, a, z, 0.184);
      point(h, 0xfff9da, z, [i * 0.711, 0.024, 1.323], 0.272);
    }
    for (let j = -2; j <= 2; j++)
      ball(
        h,
        0x5d384a,
        j * 0.244,
        0.483,
        0.274,
        0.438,
        0.62 - 0.086 * abs(j),
        0.448,
      );
    eyes(h, 0.382, 0.055, 0.503, 0.208);
    let root = rootAt(h, 0, -0.066, 0.573);
    for (let j = 0; j < 6; j++) {
      let n = rootAt(root, 0, -0.172, 0.048);
      extra.push(n);
      orb(
        n,
        j % 2 ? 0x995772 : 0x9e6375,
        0,
        0,
        0,
        0.443 - j * 0.023,
        0.323,
        0.41 - j * 0.022,
      );
      root = n;
    }
    pose = (t, v) => {
      b.position.y = base + 0.045 * sin(t * v);
      h.rotation.x = 0.082 * cos(t * 4);
      joints.forEach(
        (m, i) =>
          (m.rotation.x =
            0.369 * sin(t * v * 0.65 + (i === 0 || i === 3 ? 0 : pi))),
      );
      extra.forEach((m, i) => {
        m.rotation.z = 0.104 * sin(t * 3 + i * 0.36);
        m.rotation.x = -0.049 * i;
      });
    };
  } else if (k === 3) {
    // Aurora jellyfish, eight independently rigged tendrils.
    base = 1.641;
    orb(h, 0x733bc3, 0, 0.23, 0, 1.882, 1.26, 1.882);
    orb(h, 0xdb83ff, 0, 0.471, 0, 1.563, 0.866, 1.551);
    crystal(h, aqua, 0, 0.94, 0, 0.408);
    let skirt = lit(h, aqua, 0, 0.087, 0, 2.143, 2.143, 0.88, "hoop");
    skirt.rotation.x = pi / 2;
    eyes(h, 0.29, 0.26, 0.835, 0.243);
    for (let i = 0; i < 8; i++) {
      let n = rootAt(
        b,
        0.687 * cos((i * pi) / 4),
        -0.122,
        0.687 * sin((i * pi) / 4),
      );
      for (let j = 0; j < 4; j++) {
        n = rootAt(n, 0, -0.262, 0);
        extra.push(n);
        orb(n, j === 3 ? 0x7affff : 0xb169e9, 0, 0, 0, 0.168, 0.412, 0.173);
      }
    }
    glow(h, 0xba54fc, 0, 0.519, 0, 2.53);
    pose = (t, v) => {
      b.position.y = base + 0.174 * sin(4 * t);
      h.scale.set(
        1 + 0.1 * cos(t * 4),
        1 - 0.131 * cos(t * 4),
        1 + 0.1 * cos(t * 4),
      );
      extra.forEach((n, i) => {
        n.rotation.x = 0.224 * cos(3 * t + i * 0.718);
        n.rotation.z = 0.243 * sin(3 * t + i * 0.247);
      });
    };
  } else {
    // A sliding penguin carrying a crest shield and a lance.
    base = 0.906;
    orb(b, night, 0, 0, 0, 1.344, 1.628, 1.188);
    orb(b, snow, 0, -0.086, 0.338, 1.082, 1.242, 0.619);
    h.position.y = 0.745;
    orb(h, night, 0, 0, 0, 1.187, 1.088, 1.049);
    for (let i of [-1, 1]) {
      orb(h, white, 0.196 * i, 0.045, 0.375, 0.457, 0.613, 0.296);
      orb(b, amber, 0.392 * i, -0.742, 0.216, 0.542, 0.24, 0.814);
      let f = rootAt(b, 0.536 * i, 0.332, 0);
      joints.push(f);
      orb(f, night, 0.124 * i, -0.295, 0, 0.343, 0.967, 0.46).rotation.z =
        i * 0.402;
    }
    eyes(h, 0.197, 0.061, 0.492, 0.167);
    point(h, amber, [0, -0.065, 0.49], [0, -0.113, 0.89], 0.237);
    orb(h, 0x3f83b9, 0, 0.38, 0, 1.34, 0.736, 1.2);
    rod(h, gold, 0, 0.269, 0, 1.298, 0.103, 1.243);
    orb(h, 0xff4346, 0, 0.814, -0.134, 0.185, 0.373, 0.92);
    let f = joints[0];
    obj(f, 0xdab354, -0.282, -0.266, 0.485, 1.062, 1.118, 1, "ring");
    orb(f, 0x154586, -0.282, -0.266, 0.472, 1.016, 1.069, 0.163);
    crystal(f, aqua, -0.282, -0.266, 0.618, 0.346);
    edge(joints[1], wood, [0.377, -0.826, 0.281], [0.377, 0.79, 0.281], 0.101);
    point(joints[1], aqua, [0.377, 0.77, 0.281], [0.377, 1.42, 0.281], 0.248);
    pose = (t, v) => {
      b.position.y = base + 0.043 * sin(t * v);
      b.rotation.z = 0.151 * sin(t * 4.3);
      b.rotation.x = 0.13 + 0.082 * sin(3.1 * t);
      joints[0].rotation.y = 0.244 * sin(t * 4);
      joints[1].rotation.x = 0.5 + 0.473 * cos(3.1 * t);
    };
  }
  g.huntRig = { k, base, animate: (t, angry) => pose(t, angry ? 10 : 6) };
  g.rig = { b, h, wings: [], arms: [], parts: [] };
  pose(0, 6);
  return g;
}
