// Shared world-space shading for the masonry, moving foliage and mineral seams.
const skyTime = { value: 0 },
  region = { value: 0 },
  unsealed = { value: 0 };
const strata = new T.MeshStandardMaterial({
  flatShading: true,
  roughness: 0.79,
});
const noiseGL = `
float rand2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float value2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rand2(i),rand2(i+vec2(1,0)),f.x),mix(rand2(i+vec2(0,1)),rand2(i+vec2(1)),f.x),f.y);}
`;
strata.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, { tm: skyTime, zone: region });
  shader.vertexShader =
    "varying vec3 place;varying vec2 uvStone;uniform float tm;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
 uvStone=uv;
 place=(instanceMatrix*vec4(position,1.)).xyz;
 #ifdef USE_INSTANCING_COLOR
 if(instanceColor.g>instanceColor.r*1.3&&instanceColor.g>instanceColor.b*1.4){
 transformed.x+=.09*sin(place.x*2.+place.z+tm*2.)*(position.y+.5);
 }
 #endif`,
    );
  shader.fragmentShader =
    "varying vec3 place;varying vec2 uvStone;uniform float tm,zone;\n" +
    noiseGL +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 vec2 st=place.xz+place.y*vec2(.86,.69);
 float t=tm*.46;float n=value2(st*2.72)+.46*value2(st*11.)+.23*value2(st*48.);
 vec2 ends=min(uvStone,1.-uvStone);float rim=min(ends.x,ends.y);
 float edge=1.-smoothstep(.005,.039,rim);
 outgoingLight*=.71+.32*n-.27*edge;
 outgoingLight+=.075*vec3(1.,.97,.82)*(1.-smoothstep(.0,.008,rim));
 float w=value2(st*.71+vec2(t*.21,t*.12))+.31*value2(st*2.1+sin(t)*.22);
 if(zone<.5){
 float mottled=smoothstep(.63,.88,w);
 outgoingLight*=.72+.51*mottled;
 outgoingLight+=mottled*vec3(.115,.121,.033)*smoothstep(.47,1.,n);
 }else if(zone<1.5){
 float heat=sin(st.x*2.+t)*.16+sin(t*3.+st.y)*.12+.8;
 float cracks=(1.-smoothstep(.005,.033,abs(.55-value2(st*1.09+n*.16))))*smoothstep(.5,.86,w);
 outgoingLight*=vec3(.82,.68,.75);
 outgoingLight+=heat*vec3(1.,.14,.009)*(cracks*.86+.54*edge*(.5+.55*w)+.12*max(0.,1.-place.y));
 }else{
 float ice=1.-smoothstep(.0,.028,abs(w-.68));
 outgoingLight*=vec3(.74,.88,1.);
 outgoingLight+=vec3(.21,.73,.91)*(.09*ice+.14*edge+.063*smoothstep(.82,1.,n));
 outgoingLight+=pow(max(0.,sin(st.x*1.2+st.y*.8+t)),14.)*.085*vec3(.68,1.,1.);
 }
 #include <opaque_fragment>`,
    );
};
geos.frond = new T.OctahedronGeometry(0.5);
geos.column = new T.CylinderGeometry(0.43, 0.52, 1, 6);
geos.vortex = new T.CircleGeometry(1, 80);
const vortex = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: { tm: skyTime, zone: region, opened: unsealed },
  vertexShader: `varying vec2 v; void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:
    `uniform float tm,zone,opened;varying vec2 v;
` +
    noiseGL +
    `
void main(){
 float r=length(v),a=atan(v.y,v.x)+tm*.59-4.*r;
 vec2 p=vec2(cos(a),sin(a))*r;
 float w=value2(p*4.+tm*.42)+.55*value2(p*12.-tm*.21);
 float b=pow(max(.0,1.-abs(.78-r+w*.12)),8.);
 float waves=.5+.5*sin(w*7.+r*14.-tm*1.9);
 vec3 glow=zone<.5?vec3(.05,1.,.81):zone<1.5?vec3(1.,.35,.03):vec3(.14,.53,1.);
 vec3 c=glow*(.05+.26*waves+.8*b)+vec3(.02,.04,.16)+.31*b;
 c=mix(c*.17,c,opened);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`,
});
function sanctum(disk) {
  let v = new T.Mesh(geos.vortex, vortex);
  disk.add(v);
  v.scale.setScalar(1.93);
  v.position.z = 0.19;
  for (let i = 0; i < 26; i++) {
    let a = (i * pi) / 13,
      m = obj(
        disk,
        i % 2 ? 0x2b454c : 0x41575b,
        cos(a) * 2.17,
        sin(a) * 2.17,
        0,
        0.39,
        0.489,
        0.66,
      );
    m.rotation.z = a;
    if (i % 2 === 0)
      lit(
        disk,
        0xfad076,
        cos(a) * 2.16,
        sin(a) * 2.16,
        0.345,
        0.16,
        0.16,
        0.035,
        "gem",
      );
  }
}
let botan = seed(99);
function detailWall(x, z, turn) {
  const R = botan;
  for (let side of [-1, 1]) {
    function block(k, c, u, y, v, w, h, d, lean = 0, roll = 0, shine = false) {
      let off = side * v;
      batch(
        k,
        c,
        x + (turn ? off : u),
        y,
        z + (turn ? u : off),
        w,
        h,
        d,
        lean,
        turn ? pi / 2 : 0,
        roll,
        shine,
      );
    }
    if (level === 0) {
      for (let i = 0; i < 5; i++) {
        let u = R() * 4.92 - 2.46,
          h = 0.56 + R() * 1.86;
        block("tube", 0x275739, u, 4 - h * 0.5, 0.62, 0.054, h, 0.054);
        for (let j = 0; j < 6; j++) {
          let k = j % 2 ? 1 : -1;
          block(
            "frond",
            j % 2 ? 0x72bb45 : 0x239461,
            u + k * 0.135,
            4 - (j * h) / 6,
            0.69,
            0.29,
            0.53,
            0.14,
            -0.31 * side,
            k * 0.87,
          );
        }
      }
      for (let i = 0; i < 5; i++) {
        let u = R() * 4.75 - 2.37;
        for (let j = -2; j <= 2; j++)
          block(
            "frond",
            [0x68ad2b, 0x37a957, 0x1b824e][abs(j)],
            u + j * 0.14,
            0.32,
            0.81 + 0.27 * R(),
            0.21,
            0.76 + R() * 0.58,
            0.17,
            0.38 * side,
            j * 0.47,
          );
        if (i % 2 === 0) {
          block("tube", 0x278753, u, 0.39, 1.07, 0.035, 0.65, 0.035);
          block(
            "gem",
            i === 2 ? 0xffaa2a : 0xff5e85,
            u,
            0.75,
            1.07,
            0.19,
            0.25,
            0.19,
            0,
            0,
            true,
          );
        }
      }
    } else if (level === 1) {
      for (let i = -3; i <= 3; i++) {
        let u = i * 0.674,
          h = 0.37 + R() * 1.17;
        block(
          "column",
          i % 2 ? 0x271e31 : 0x493143,
          u,
          h * 0.5,
          0.75,
          0.74,
          h,
          0.75,
        );
        block(
          "column",
          0xff7222,
          u,
          h + 0.016,
          0.75,
          0.57,
          0.026,
          0.57,
          0,
          0,
          true,
        );
      }
      for (let i of [-1, 1]) {
        block("column", 0x241625, i * 1.66, 2.44, 0.59, 0.54, 3.76, 0.48);
        block(
          "box",
          0xff4916,
          i * 1.66,
          2.4,
          0.843,
          0.064,
          3.45,
          0.054,
          0,
          0,
          true,
        );
        block("cone", 0xc08454, i * 1.66, 4.39, 0.6, 0.67, 1.21, 0.67);
      }
      for (let j = -5; j <= 5; j++)
        block(
          "hoop",
          0x916653,
          j * 0.26,
          3.24 + j * j * 0.023,
          0.69,
          0.355,
          0.382,
          1.5,
          0,
          j * 0.15,
        );
    } else {
      for (let i = 0; i < 10; i++) {
        let u = 4.7 * R() - 2.35,
          h = 0.38 + 1.33 * R();
        block(
          "gem",
          i % 2 ? 0x419deb : 0x86e2ff,
          u,
          0.28,
          0.8 + R() * 0.21,
          0.48,
          h * 1.84,
          0.54,
          0.22 * side,
          0.4 * sin(i),
        );
        block("cone", 0xa9e6ff, u, 3.78 - h * 0.28, 0.76, 0.37, h, 0.31, pi);
        block("ball", 0xe4fafa, u, 0.13, 1.12, 1.16, 0.42, 0.8);
      }
      for (let j of [-1, 1]) {
        block("gem", 0x496fcb, j * 1.69, 2.55, 0.6, 1.06, 4.81, 0.67);
        block(
          "gem",
          0xb8faff,
          j * 1.69,
          2.53,
          0.93,
          0.24,
          1.62,
          0.19,
          0,
          0,
          true,
        );
      }
    }
  }
}
function border(x, z) {
  for (let j = 0; j < 8; j++) {
    let a = (j * pi) / 4;
    batch(
      "gem",
      level === 1 ? 0xff9a27 : level === 2 ? 0xcaffff : 0xf6cf70,
      x + cos(a) * 0.76,
      0.032,
      z + sin(a) * 0.76,
      0.073,
      0.035,
      0.22,
      0,
      -a,
      0,
      true,
    );
  }
}
function dress(g) {
  const { head, body, legs, arms } = g.rig;
  const hat = head.children.find((a) => a.isGroup && a.children.length > 4);
  let color = [0x238c81, 0x8e2831, 0x6863bc][level],
    trim = [0xffc55e, 0xff7841, 0x87faff][level];
  if (hat) {
    hat.children[0].material = orbMat(0xad5128);
    hat.children[1].material = orbMat(0xe59949);
    hat.children[2].material = orbMat(color);
    for (let i of [-1, 1]) {
      let strap = orb(
        hat,
        color,
        i * 0.373,
        0.139,
        -0.037,
        0.103,
        0.115,
        0.518,
      );
      strap.rotation.y = -i * 0.18;
      orb(hat, gold, i * 0.379, 0.146, -0.01, 0.117, 0.118, 0.111);
    }
    let pin = rootAt(hat, 0.34, 0.134, 0.08);
    pin.rotation.z = -0.66;
    for (let i = 0; i < 4; i++)
      orb(
        pin,
        [0x11bda6, 0x4bddd3, 0xff7056, 0xffec9c][i],
        0.014 * i,
        0.135 + i * 0.065,
        0,
        0.138,
        0.211,
        0.053,
      );
    g.rig.pin = pin;
  }
  for (let i of [-1, 1]) {
    let arm = arms[i === 1 ? 1 : 0],
      leg = legs[i === 1 ? 1 : 0];
    rod(leg, 0x774132, 0, -0.285, 0, 0.309, 0.14, 0.335);
    rod(leg, trim, 0, -0.233, 0, 0.318, 0.029, 0.344);
    rod(arm, 0x623828, 0, -0.332, 0, 0.239, 0.124, 0.258);
    orb(
      body,
      0x563535,
      0.196 * i,
      0.284,
      0.279,
      0.073,
      0.45,
      0.085,
    ).rotation.z = i * 0.26;
    orb(body, trim, i * 0.169, 0.24, 0.325, 0.081, 0.082, 0.047);
  }
  const bag = rootAt(body, 0, 0.235, -0.37);
  obj(bag, 0x402337, 0, 0, 0, 0.647, 0.48, 0.29);
  obj(bag, 0xa75731, 0, -0.01, -0.05, 0.579, 0.431, 0.272);
  for (let i of [-1, 1])
    obj(bag, 0x562d24, i * 0.192, 0, -0.08, 0.059, 0.447, 0.239);
  rod(bag, trim, 0, 0.025, -0.221, 0.234, 0.064, 0.234).rotation.x = pi / 2;
  rod(bag, ink, 0, 0.025, -0.264, 0.182, 0.035, 0.182).rotation.x = pi / 2;
  lit(bag, aqua, 0, 0.025, -0.295, 0.075, 0.142, 0.033, "gem").rotation.z =
    0.41;
  let ribbons = [];
  for (let i of [-1, 1]) {
    let r = rootAt(body, i * 0.19, 0.508, -0.25);
    for (let j = 0; j < 5; j++) {
      r = rootAt(r, 0, 0, j === 0 ? 0 : -0.14);
      obj(r, j === 3 ? trim : color, 0, 0, -0.065, 0.151, 0.046, 0.16);
      ribbons.push(r);
    }
  }
  g.rig.ribbons = ribbons;
  for (let i of [-1, 1]) {
    let star = orb(
      head,
      0xf7a676,
      i * 0.219,
      -0.095,
      0.307,
      0.027,
      0.027,
      0.03,
    );
    orb(head, 0xf7a676, i * 0.264, -0.072, 0.277, 0.023, 0.023, 0.028);
  }
}
function orbMat(c) {
  return (mats["soft" + c] ??= new T.MeshStandardMaterial({
    color: c,
    roughness: 0.63,
  }));
}
function warden(l) {
  if (l === 2) return frostDragon();
  const g = group(enemies),
    b = rootAt(g),
    arms = [],
    wings = [],
    feet = [],
    frags = [];
  let fire = l === 1,
    e = fire ? 0xff5811 : 0x64ffd7,
    c = fire ? 0x341736 : 0x526b60,
    d = fire ? 0x66233c : 0x7c9683;
  let h = rootAt(b, 0, 2.33, 0.127);
  ball(b, c, 0, 1.36, 0, 2.05, 1.66, 1.26);
  ball(b, ink, 0, 0.78, 0, 1.31, 0.71, 1);
  for (let i of [-1, 1]) {
    let leg = rootAt(b, i * 0.44, 0.75, 0);
    feet.push(leg);
    ball(leg, d, 0, -0.269, 0, 0.68, 0.72, 0.743);
    ball(leg, c, 0, -0.565, 0.125, 0.746, 0.463, 0.96);
    let arm = rootAt(b, i * 1.03, 1.78, 0.01);
    arms.push(arm);
    ball(arm, d, 0, -0.141, 0, 0.778, 1.13, 0.836);
    ball(arm, c, i * 0.115, -0.773, 0, 0.9, 0.819, 1.01);
    rod(
      arm,
      fire ? 0xc57931 : 0x304342,
      i * 0.095,
      -0.536,
      0,
      0.926,
      0.241,
      0.97,
    );
    rod(arm, e, i * 0.095, -0.535, 0, 0.94, 0.073, 0.98).material = unlit(e);
    for (let j = -1; j <= 1; j++)
      ball(arm, d, i * 0.101 + 0.204 * j, -0.968, 0.363, 0.244, 0.454, 0.427);
    ball(arm, c, 0, 0.15, 0, 1.13, 0.85, 1.21);
    for (let j = 0; j < 4; j++) {
      let x = i * (0.25 + 0.1 * j);
      ball(b, d, x, 1.01 + j * 0.193, 0.48, 0.781, 0.365, 0.381).rotation.z =
        i * 0.28;
    }
    for (let j = 0; j < 3; j++)
      spike(
        arm,
        fire ? 0xff6824 : 0x749944,
        new V(i * 0.136 * j, 0.36, 0.2 - j * 0.23),
        new V(i * (0.27 + 0.24 * j), 0.97 - 0.13 * j, -0.16 - j * 0.18),
        0.35,
      );
  }
  if (fire) {
    for (let sign of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        spike(
          b,
          j % 2 ? 0xe93421 : 0xff721b,
          new V(sign * (0.48 + j * 0.13), 1.85, -0.35),
          new V(sign * (0.71 + j * 0.25), 3.16 - 0.16 * j, -0.62),
          0.43,
        );
      for (let j = -1; j <= 1; j++)
        spike(
          arms[sign < 0 ? 0 : 1],
          0xffad4a,
          new V(sign * 0.12 + j * 0.198, -1.08, 0.41),
          new V(sign * 0.164 + j * 0.214, -1.46, 0.62),
          0.155,
        );
    }
    spike(h, 0xab3024, new V(0, -0.29, 0.46), new V(0, -0.795, 0.611), 0.5);
    neon(h, 0xff9714, 0, 0.386, 0.624, 0.162, 0.23, 0.082);
  }
  let heart = crystal(b, e, 0, 1.403, 0.754, 0.526);
  obj(b, fire ? gold : 0x213639, 0, 1.403, 0.659, 0.804, 0.804, 0.78, "ring");
  ball(h, c, 0, 0.04, 0, 1.596, 1.403, 1.345);
  ball(h, 0x161129, 0, -0.058, 0.403, 1.32, 0.755, 0.562);
  for (let i of [-1, 1]) {
    neon(h, e, 0.291 * i, 0.022, 0.679, 0.386, 0.183, 0.102).rotation.z =
      0.34 * i;
    glow(h, e, 0.291 * i, 0.02, 0.737, 0.734);
    ball(h, d, i * 0.32, 0.206, 0.628, 0.763, 0.261, 0.347).rotation.z =
      i * 0.308;
    ball(h, c, i * 0.477, -0.215, 0.472, 0.379, 0.616, 0.447).rotation.z =
      -i * 0.32;
    if (fire) {
      let a = new V(i * 0.475, 0.307, 0);
      for (let j = 0; j < 5; j++) {
        let v = new V(
          i * (0.557 + 0.493 * sin((j + 1) * 0.48)),
          0.41 + j * 0.173,
          -0.076 * j,
        );
        line(h, j < 2 ? 0x7c3629 : 0xff9c23, a, v, 0.38 - j * 0.061);
        a = v;
      }
      spike(h, 0xffdf83, a, new V(i * 0.59, 1.371, -0.36), 0.134);
      spike(
        h,
        white,
        new V(i * 0.279, -0.165, 0.654),
        new V(i * 0.241, -0.398, 0.713),
        0.121,
      );
      let wing = rootAt(b, i * 0.84, 1.87, -0.36);
      wings.push(wing);
      for (let j = 0; j < 5; j++)
        spike(
          wing,
          j % 2 ? 0xff6a22 : 0x992030,
          new V(),
          new V(i * (1.15 - 0.12 * j), 1.31 - j * 0.384, -0.65),
          0.49,
        );
    } else {
      ball(h, 0x348149, 0.33 * i, 0.534, 0.07, 1.039, 0.46, 0.991);
      for (let j = 0; j < 5; j++)
        obj(
          h,
          j % 2 ? 0x8cbd31 : 0x58a346,
          i * (0.16 + j * 0.114),
          0.64,
          0.11 * sin(j),
          0.218,
          0.45,
          0.229,
          "gem",
        ).rotation.z = -i * 0.81;
      for (let j = 0; j < 3; j++)
        ball(h, d, i * (j + 0.5) * 0.118, -0.337, 0.604, 0.122, 0.275, 0.16);
    }
  }
  for (let j = 0; j < 8; j++) {
    let m = obj(
      g,
      fire ? 0xff7126 : 0x6eb890,
      0,
      0,
      0,
      0.174,
      0.33,
      0.181,
      "rock",
    );
    frags.push(m);
  }
  g.rig = { b, h, arms, wings, feet, heart, frags };
  monsterLight.color.set(e);
  return g;
}
const motes = group(),
  motesList = [],
  slashes = [],
  streaks = [];
let travel = 0,
  companion,
  showcase = false,
  dragAngle = 0,
  dragX = null,
  freeAngle = 0;
const veilMat = new T.MeshBasicMaterial({
  color: 0x78ffed,
  transparent: true,
  opacity: 0.14,
  wireframe: true,
  depthWrite: false,
});
let shieldDome = new T.Mesh(geos.smooth, veilMat);
scene.add(shieldDome);
shieldDome.scale.set(2.18, 2.71, 2.18);
function dragonDetails(g) {
  let { b, wings, h } = g.rig;
  let parts = [];
  for (let i of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      spike(
        h,
        j % 2 ? 0x559fec : 0x8de9ff,
        new V(i * 0.5, 0.16 - j * 0.148, 0),
        new V(i * (1.15 - j * 0.082), 0.48 - j * 0.29, -0.416),
        0.35,
      );
    glow(h, 0x00eeff, i * 0.39, 0.053, 0.735, 0.469);
  }
  for (let j = 0; j < 5; j++)
    spike(
      b,
      0xb0f9ff,
      new V(0, 1.58, -j * 0.226),
      new V(0, 2.38 - j * 0.138, -0.26 - j * 0.237),
      0.28,
    );
  crystal(h, 0xa7ffff, 0, 0.51, 0.36, 0.26);
  for (let [i, w] of wings.entries()) {
    let side = i === 0 ? -1 : 1;
    for (let j of [0, 2, 4]) {
      let a = new V(side * 1.11, 1.13, -0.43);
      line(w, 0x376dbc, new V(), a, 0.122);
      spike(
        w,
        0x95e7ff,
        a,
        new V(side * (2.05 - j * 0.23), 1.54 - j * 0.54, -0.91),
        0.17,
      );
    }
  }
  for (let child of b.children.slice(-7))
    parts.push({ m: child, x: child.position.x });
  g.rig.parts = parts;
}
let lastDraw = new V(-999, 0, -999);
function quality(choice) {
  cfg.graphics = choice;
  saveCfg();
  renderer.setPixelRatio(
    choice === "light" ? min(1, devicePixelRatio) : min(1.4, devicePixelRatio),
  );
  renderer.shadowMap.enabled = choice !== "light";
  renderer.setSize(innerWidth, innerHeight);
  lastDraw.x = -999;
}
function trimScene(p) {
  if (!s || showcase || lastDraw.distanceToSquared(p) < 9) return;
  lastDraw.copy(p);
  const maxRange = cfg.graphics === "light" ? 20 : 25;
  for (let m of terrain.children) {
    let count = 0;
    for (let [mat, color] of m.cells) {
      let e = mat.elements;
      if ((e[12] - p.x) ** 2 + (e[14] - p.z) ** 2 > maxRange * maxRange)
        continue;
      m.setMatrixAt(count, mat);
      m.setColorAt(count++, color);
    }
    m.count = count;
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }
}
function newScene() {
  lastDraw.x = -999;
  motes.clear();
  motesList.length = 0;
  streaks.length = 0;
  slashes.length = 0;
  region.value = level;
  travel = 0;
  botan = seed(123456 + level);
  for (let i = 0; i < 49; i++) {
    let m = obj(
      motes,
      level === 2
        ? 0xdafaff
        : level === 1
          ? 0xff5f23
          : i % 2
            ? 0xc3d846
            : 0x56b547,
      0,
      0,
      0,
      0.054,
      0.153,
      0.033,
      level === 0 ? "frond" : "gem",
    );
    if (level === 1) m.material = unlit(i % 2 ? 0xff622a : 0xffc451);
    m.castShadow = false;
    motesList.push(m);
  }
  for (let i = 0; i < 12; i++) {
    let m = lit(motes, theme[3], 0, 0, 0, 0.12, 0.15, 0.16, "gem");
    streaks.push(m);
  }
  for (let i = 0; i < 16; i++) {
    let m = lit(
      motes,
      level === 2 ? 0x9cfbff : level === 1 ? 0xff7c11 : 0xc5ff3a,
      0,
      0,
      0,
      0.064,
      0.14,
      0.069,
      "gem",
    );
    slashes.push(m);
  }
  companion = group(motes);
  let wings = [];
  for (let i of [-1, 1]) {
    let w = rootAt(companion);
    wings.push(w);
    for (let j = 0; j < 2; j++) {
      let m = orb(
        w,
        j ? 0x039aa5 : 0x56ffe3,
        i * (j ? 0.108 : 0.166),
        0,
        j ? 0.09 : -0.04,
        0.29,
        0.039,
        0.19,
      );
      m.rotation.y = i * (j ? 0.41 : -0.4);
    }
  }
  companion.wings = wings;
  orb(companion, ink, 0, 0, 0, 0.067, 0.07, 0.273);
  glow(companion, aqua, 0, 0, 0, 0.8);
}
function tickArt(dt) {
  const t = clock,
    p = hero.position,
    { pin, ribbons } = hero.rig;
  trimScene(p);
  skyTime.value = s && viewState.lowMotion ? 0.19 * t : t;
  unsealed.value = !s || s.found.length === 4 ? 1 : 0;
  if (pin) pin.rotation.z = -0.66 + 0.108 * sin(t * 6);
  ribbons.forEach((m, i) => {
    m.rotation.x = -0.091 + 0.234 * cos(t * 5 - i * 0.723);
    m.rotation.y = 0.184 * sin(t * 4 + i * 0.67);
  });
  if (active) travel += dt;
  if (guardian && !guardian.huntRig) {
    const { b, h, frags, heart, feet, parts, wings } = guardian.rig;
    if (!s?.ice) {
      h.rotation.y = 0.19 * sin(t * 1.83);
      h.rotation.x = 0.099 * cos(t * 2.47);
      if (parts) {
        parts.forEach(
          ({ m, x }, i) =>
            (m.position.x = x + 0.092 * i * sin(4.76 * t - i * 0.47)),
        );
        b.position.y = 0.29 + 0.189 * sin(3 * t);
        wings.forEach(
          (w, i) => (w.rotation.z = (i ? 1 : -1) * (0.35 * sin(t * 5) - 0.12)),
        );
      } else {
        heart.rotation.y = t * 2.54;
        feet.forEach((m, i) => (m.rotation.x = 0.42 * sin(t * 6 + i * pi)));
        frags.forEach((m, i) => {
          m.position.set(
            1.45 * cos(t + i * 0.785),
            1.2 + sin(i * 4 + t * 2),
            1.045 * sin(t + i * 0.785),
          );
          m.rotation.set(t + i, t * 3, 0.2);
        });
      }
    }
  }
  if ((shieldDome.visible = !!(s && (s.guard || s.invis)))) {
    shieldDome.position.copy(p);
    shieldDome.position.y = 1.14;
    shieldDome.rotation.y = t;
    veilMat.color.set(s.guard ? gold : aqua);
  }
  companion.visible = level === 0 && !showcase && (!s || !viewState.lowMotion);
  companion.position.set(
    p.x + 1.39 * cos(t * 1.64),
    p.y + (s ? 2.36 : 3.42) + 0.23 * sin(t * 3),
    p.z + 0.71 * sin(t * 1.64),
  );
  companion.rotation.y = -t * 1.64;
  companion.wings.forEach(
    (w, i) => (w.rotation.z = (i ? 1 : -1) * 0.86 * sin(t * 17)),
  );
  motesList.forEach((m, i) => {
    m.visible = !s || !viewState.lowMotion || i % 6 === 0;
    let y =
      (i * 0.974 + t * (level === 1 ? 1.36 : level === 2 ? 1.1 : 0.763)) % 6;
    m.position.set(
      p.x + 7 * sin(3.74 * i) + 0.72 * sin(t + i),
      level === 1 ? y : 6 - y,
      p.z + 7 * cos(i * 2.24) + sin(i + t * 0.75),
    );
    m.rotation.set(i + t, i * 0.4 + t * 1.32, 0.78 * sin(i + t * 2));
  });
  streaks.forEach((m, i) => {
    let r = (i / 12 + t * 1.21) % 1;
    m.visible = !!(s && active);
    m.position.set(
      p.x + sin(i * 2.4) * r,
      0.06 + sin(pi * r) * 0.53,
      p.z + cos(i * 2.4) * r,
    );
    m.scale.setScalar((1 - r) * 0.119);
  });
  slashes.forEach((m, i) => {
    m.visible =
      (!s || !viewState.lowMotion) &&
      !!guardian &&
      (!guardian.huntRig || (level === 1 && guardian.huntRig.k === 0)) &&
      guardian.visible &&
      !s?.ice;
    if (!m.visible) return;
    let r = (t * 1.21 + i / 16) % 1;
    if (level === 2) {
      m.position.set(0.44 * sin(i * 14) * r, 2.01 - r * 0.6, 1.74 + r * 1.252);
      m.position.applyQuaternion(guardian.quaternion).add(guardian.position);
    } else if (level === 1) {
      const a = i * 2.61 + t * 0.61 + r * 2.43;
      m.position.copy(guardian.position);
      m.position.x += cos(a) * (0.43 + 1.31 * r);
      m.position.z += sin(a) * (0.43 + 1.31 * r);
      m.position.y += 0.2 + 2.88 * r;
    } else {
      m.position.copy(guardian.position);
      m.position.x += 1.18 * sin(i * 3.41);
      m.position.y += 0.13 + r * 2.98;
      m.position.z += cos(i * 3.41);
    }
    m.scale.setScalar(sin(r * pi) * 0.121);
  });
}
function gallery(n) {
  if (n === -1) {
    showcase = false;
    $("gallery").hidden = true;
    homeScreen();
    return;
  }
  s = null;
  $("hud").hidden = true;
  showcase = true;
  dragAngle = freeAngle = 0;
  clean();
  viewIndex = n;
  level = n < 3 ? 0 : n < 8 ? 1 : 2;
  let kind = n - [0, 3, 8][level];
  n = level;
  theme = palettes[n];
  rng = seed(9973);
  newScene();
  $("gallery").hidden = false;
  $("home").hidden = $("shade").hidden = $("top").hidden = true;
  $("beastname").textContent = roster[n][kind];
  $("traits").textContent = traits[n][kind];
  const start = [0, 3, 8][level];
  $("realm").textContent =
    (kind === 0 ? "★ THỦ LĨNH" : "QUÁI TUẦN TRA") +
    "　 /　 " +
    (viewIndex + 1) +
    " TRÊN 15";
  $("gallery").style.setProperty(
    "--spectrum",
    ["#87ffd5", "#ffad74", "#96ebff"][level],
  );
  Array.from($("realms").children).forEach((e, i) =>
    e.setAttribute("aria-pressed", i === n),
  );
  $("portraits").innerHTML = roster[level]
    .map(
      (name, i) =>
        `<button onclick="gallery(${start + i})" aria-pressed="${i === kind}" title="${name}"><img alt="${name}" src="portraits/${String(start + i).padStart(2, "0")}.jpg"></button>`,
    )
    .join("");
  scene.fog = new T.FogExp2(theme[6], 0.073);
  scene.background = new T.Color(theme[6]);
  light.color.set(theme[7]);
  for (let j = -2; j <= 2; j++) {
    wall(j * 6, -5, false);
    pillar(j * 6 - 3, -5);
  }
  for (let i of [-1, 1]) {
    pillar(i * 3.4, -1);
    flame(props, i * 2.94, 1.3, -0.22);
  }
  bake();
  equip();
  hero.visible = false;
  guardian = creature(n, kind);
  monsterLight.color.set([aqua, 0xff5824, 0x35cdff][n]);
  rod(props, theme[0], 0, -0.44, 0, 40, 0.44, 40);
  rod(props, theme[1], 0, -0.152, 0, 5.5, 0.302, 5.5);
  for (let j of [4.41, 5.12])
    lit(props, theme[3], 0, 0.014, 0, j, j, 1, "hoop").rotation.x = pi / 2;
  // Constellation dial inlaid into the rotating pedestal.
  const rim = rootAt(props);
  guardian.dial = rim;
  for (let i = 0; i < 24; i++) {
    const angle = (i * pi) / 12,
      size = i % 3 === 0 ? 0.212 : 0.088;
    lit(
      rim,
      i % 3 ? theme[3] : gold,
      2.38 * cos(angle),
      0.025,
      2.38 * sin(angle),
      size,
      0.044,
      size * 1.66,
      "gem",
    ).rotation.y = pi / 2 - angle;
  }
  monsterLight.position.set(1, 2.9, -1.75);
  monsterLight.intensity = 36;
  gateLight.intensity = 0;
  torchLight.intensity = 0;
  hemi.intensity = 1.7;
  light.position.set(4, 8, 4);
  light.target.position.set(0, 1, 0);
}
function exhibit(dt) {
  const t = clock,
    r = guardian.rig;
  if (dragX === null) freeAngle += dt;
  guardian.rotation.y = dragAngle + 0.56 * sin(freeAngle * 0.94);
  r.arms.forEach((a, i) => (a.rotation.x = -0.54 + 0.32 * sin(4 * t + i * pi)));
  r.wings.forEach((w, i) => (w.rotation.y = (i ? 1 : -1) * 0.51 * sin(5 * t)));
  r.b.position.y = 0.143 + 0.103 * cos(t * 4);
  tickArt(dt);
  animateCreature(guardian, t);
  guardian.dial.rotation.y = t * 0.119;
  // Reserve clear space for the region selector and the card strip.
  const small = innerHeight <= 520 && camera.aspect > 1.3;
  const targetHeights = [
    1.76, 1.68, 1.15, 1.93, 1.78, 1.02, 0.84, 1.46, 2.16, 1.57, 1.28, 1.38,
    1.45, 1.12, 1.29,
  ];
  const distance = [
    6.4, 5.26, 5.2, 6.49, 5.6, 5.22, 5.05, 5.08, 6.82, 5.61, 5.3, 5.48, 5.34,
    5.12, 5.33,
  ];
  const range = max(
    distance[viewIndex] * (small ? 1.1 : 1),
    (viewIndex === 8 ? 5.17 : 4.22) / camera.aspect,
  );
  camera.position.set(0, 2.65, range);
  camera.lookAt(
    0,
    targetHeights[viewIndex] -
      range * (camera.aspect < 0.8 ? 0.062 : small ? 0.102 : 0.084),
    0,
  );
}
cv.addEventListener("pointerdown", (e) => {
  if (showcase) {
    dragX = e.clientX;
    cv.setPointerCapture(e.pointerId);
  }
});
cv.addEventListener("pointermove", (e) => {
  if (showcase && dragX !== null) {
    dragAngle += (e.clientX - dragX) * 0.016;
    dragX = e.clientX;
  }
});
cv.addEventListener("lostpointercapture", () => (dragX = null));
quality(cfg.graphics || "high");
homeScreen();
frame();
