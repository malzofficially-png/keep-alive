"use strict";
const $ = (id) => document.getElementById(id),
  pi = Math.PI,
  tau = 2 * pi,
  { min, max, abs, floor, ceil, round, sin, cos, hypot, atan2 } = Math;
let seed = 20983;
function rnd() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const R = (a, b) => floor(a + rnd() * (b - a + 1)),
  pick = (a) => a[R(0, a.length - 1)],
  clamp = (v, a, b) => max(a, min(b, v));
function surface(w, h) {
  const s = document.createElement("canvas");
  s.width = w;
  s.height = h;
  return s;
}
function logo() {
  let l = $("logo").getContext("2d");
  l.resetTransform();
  l.clearRect(0, 0, 720, 152);
  l.transform(1, 0, -0.15, 1, 25, 0);
  l.font = "166px Head,Impact,sans-serif";
  l.textBaseline = "alphabetic";
  let tw = l.measureText("KEEP ALIVE").width;
  l.scale(690 / tw, 1);
  for (let i = 0; i < 2; i++) {
    l.fillStyle = i ? "#ffca32" : "#fff9e9";
    l.fillText(i ? "ALIVE" : "KEEP", i ? l.measureText("KEEP ").width : 0, 142);
  }
  l.resetTransform();
  l.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 1400; i++) l.fillRect(R(0, 720), R(10, 143), R(1, 6), R(1, 3));
  for (let i = 0; i < 40; i++) l.fillRect(R(0, 720), R(10, 143), R(5, 34), R(1, 3));
  l.globalCompositeOperation = "source-over";
}
logo();
document.fonts.load("166px Head").then(logo);
const wld = $("world"),
  ctx = wld.getContext("2d");
let c = ctx;
function box(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(round(x), round(y), w, h);
}
function line(x, y, u, v, col, n = 1) {
  let m = ceil(max(abs(x - u), abs(y - v), 1));
  c.fillStyle = col;
  for (let j = 0; j <= m; j++)
    c.fillRect(round(x + ((u - x) * j) / m), round(y + ((v - y) * j) / m), n, n);
}
function oval(x, y, w, h, col) {
  for (let t = -h; t <= h; t++) {
    let a = round(w * Math.sqrt(1 - (t * t) / (h * h)));
    box(x - a, y + t, a * 2 + 1, 1, col);
  }
}
function glow(x, y, r, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "transparent");
  box(x - r, y - r, 2 * r, 2 * r, g);
}
function grad(x, y, w, h, ...a) {
  let g = c.createLinearGradient(0, y, 0, y + h);
  a.forEach((k, i) => g.addColorStop(i / (a.length - 1), k));
  box(x, y, w, h, g);
}
function wire(x, y, X, Y, b, col = "#0a1322") {
  for (let i = 0; i < X - x; i++) {
    let f = i / (X - x);
    box(x + i, y + (Y - y) * f + 4 * b * f * (1 - f), 1, 1, col);
  }
}
const bg = surface(1280, 720),
  dark = "#0b1421",
  black = "#08101b",
  amber = "#ffb444",
  lights = [];
const clutter = [],
  blocks = [],
  barrels = [
    [71, 161],
    [254, 251],
    [518, 133],
  ],
  units = [
    [97, 102, 49, 26],
    [46, 229, 33, 31],
    [379, 103, 40, 27],
    [530, 228, 54, 27],
  ];
function city() {
  grad(-320, -180, 1280, 360, "#020716", "#0f1d39", "#274264", "#608d9e", "#223754");
  glow(393, 43, 90, "#83e2eb57");
  for (let i = 0; i < 800; i++)
    box(R(-320, 960), R(-100, 95), pick([1, 1, 1, 2]), 1, pick(["#91bbee99", "#ffffff66", "#ffffff99"]));
  oval(393, 45, 17, 17, "#c2ebec");
  oval(393, 44, 16, 16, "#f1fff1");
  oval(386, 47, 5, 4, "#dcf2e7");
  oval(391, 51, 3, 2, "#dcf2e7");
  oval(401, 38, 4, 2, "#e2f5e9");
  for (let i = 0; i < 47; i++) {
    let x = R(-320, 960),
      y = R(16, 84);
    for (let j = 0; j < 6; j++) box(x + R(-26, 24), y + R(-3, 4), R(6, 66), R(1, 3), "#b3dfed15");
  }
  for (let k = 0; k < 3; k++) {
    let col = ["#395773", "#223b58", "#11223b"][k];
    for (let x = -320; x < 960; ) {
      let w = R(11, 24) + k * 9,
        y = R(38, 78) + k * 12;
      if (x < 410 && x + w > 373) y = max(y, 67 + k * 7);
      box(x, y, w, 320, col);
      box(x + 1, y + 2, round(w * 0.21), 316, "#080e2627");
      box(x, y, w, 1, "#78a6be66");
      if (rnd() > 0.33) {
        box(x + 4, y - 5, w - 10, 5, col);
        box(x + 6, y - R(6, 15), 1, 15, col);
      }
      if (rnd() > 0.74 && abs(x + w - 5 - 393) > 18) {
        box(x + w - 5, y - 16, 1, 16, col);
        lights.push([x + w - 5, y - 16]);
      }
      for (let v = y + 4; v < 320; v += 4 + k * 2)
        for (let u = x + 2; u < x + w - 3; u += 4 + k * 2) {
          box(u, v, 2 + k, 2 + k, pick(["#09162d55", "#15264177", "#6881a82e"]));
          if (rnd() < 0.21)
            box(
              u,
              v,
              2 + k,
              1 + k,
              pick(["#ffbf7199", "#fee190cc", "#7fbadeaa", "#ff8b5088", "#65c3d0aa"]),
            );
        }
      x += w + R(0, 4);
    }
  }
  grad(-320, 105, 1280, 350, "#4e709635", "#06132966", "#050c1b");
  for (let x = -320; x < 960; ) {
    let y = R(154, 295),
      w = R(44, 84);
    box(x, y, w, 420, "#09152b");
    box(x, y, w, 3, "#435774");
    for (let v = y + 10; v < 436; v += 14)
      for (let u = x + 5; u < x + w - 9; u += 11) {
        box(
          u,
          v,
          6,
          8,
          pick(["#243754", "#182944", "#101e37", "#0c1a31", "#111e32", "#c2864c", "#447293"]),
        );
        box(u + 3, v, 1, 8, "#101d32");
        box(u, v + 4, 6, 1, "#101d32");
      }
    x += w + R(4, 15);
  }
  grad(-320, 200, 1280, 340, "#162a4a33", "#060e20aa", "#040816");
}
function tower(x, y, h) {
  let t = y - h;
  line(x - 9, y, x - 2, t, dark, 2);
  line(x + 9, y, x + 2, t, dark, 2);
  box(x, t - 14, 1, h + 14, dark);
  for (let j = 0; j < h - 6; j += 8) {
    let a = 2 + (j * 7) / h;
    line(x - a, t + j, x + a, t + j + 8, dark);
    line(x + a, t + j, x - a, t + j + 8, dark);
    box(x - a, t + j, round(a * 2), 1, dark);
  }
  box(x - 6, t, 14, 2, dark);
  box(x - 8, t + 3, 3, 10, "#142337");
  box(x - 8, t + 3, 1, 10, "#7890a1");
  lights.push([x, t - 14]);
}
function fence(x, y, w) {
  for (let j = 0; j < w; j += 5) {
    line(x + j, y, x + j + 5, y - 6, "#19283a");
    line(x + j, y - 6, x + j + 5, y, "#19283a");
    line(x + j, y - 6, x + j + 5, y - 12, "#19283a");
    line(x + j, y - 12, x + j + 5, y - 6, "#19283a");
  }
  for (let i = 0; i <= w; i += 20) {
    box(x + i, y - 15, 2, 16, dark);
    box(x + i, y - 15, 1, 14, "#617785");
  }
  box(x, y - 13, w, 2, "#18263a");
  box(x, y - 13, w, 1, "#637d8f");
}
function stripe(x, y, w, h) {
  box(x, y, w, h, "#1c2026");
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) if ((i + j) % 9 < 4) box(x + i, y + j, 1, 1, "#cea044");
}
function wall(x, y, w) {
  box(x, y, w, 12, "#111f30");
  box(x, y, w, 5, "#506177");
  box(x, y, w, 1, "#94a0a8");
  box(x, y + 6, w, 4, "#2e3c50");
  for (let i = 2; i < w - 1; i += R(11, 22)) {
    box(x + i, y, 1, 10, "#0b162a99");
    box(x + i + 1, y + 1, 1, 3, "#8c99a2");
  }
}
function stain(x, y, s) {
  for (let j = 0; j < 44; j++) {
    let a = rnd() * tau,
      d = rnd() * s;
    box(
      x + d * cos(a),
      y + d * sin(a) * 0.64,
      R(1, 3),
      R(1, 2),
      pick(["#481e2bc9", "#661d2cbb", "#782939aa"]),
    );
  }
}
function rooftop(x, b) {
  const W = 252,
    y = 91,
    h = 196;
  // The facade descends into the street below the playable deck.
  box(x - 3, y + 106, W + 6, 285, "#0b1422");
  grad(x, 287, W, 230, "#1b2c40", "#0a1425", "#060d18");
  for (let i = x + 6; i < x + 242; i += 30) {
    box(i - 5, 286, 4, 180, "#081123");
    box(i - 4, 287, 1, 170, "#40536b77");
    for (let j = 299; j < 470; j += 29) {
      let lit = rnd() < 0.22;
      box(i, j, 17, 20, "#040d1a");
      box(i + 1, j + 2, 15, 16, lit ? pick(["#e09850", "#73a6c2", "#ffc777"]) : "#233956");
      box(i + 1, j + 2, 15, 3, "#111522aa");
      box(i + 8, j, 1, 18, "#0b1729");
      box(i + 1, j + 9, 15, 1, "#0b1729");
      box(i - 1, j + 19, 19, 2, "#334055");
      if (lit) glow(i + 8, j + 10, 19, "#ffa64539");
    }
  }
  for (let v = 323; v < 472; v += 29) {
    box(x, v, W, 3, "#081329");
    box(x, v, W, 1, "#475469");
  }
  for (let u of [x + 28, x + 204]) {
    box(u, 283, 6, 164, dark);
    box(u + 1, 283, 3, 154, "#374b5c");
    for (let v = 300; v < 446; v += 30) box(u - 1, v, 7, 2, "#101d2d");
  }
  box(x - 4, y, W + 8, h + 3, dark);
  for (let v = 0; v < h; v += 16)
    for (let u = 0; u < W; u += 21) {
      box(x + u, y + v, 21, 16, pick(["#455268", "#47556a", "#435166", "#425064", "#465469", "#414f65"]));
      box(x + u, y + v, 21, 1, "#29374caa");
      box(x + u, y + v, 1, 16, "#25384d99");
      box(x + u + 1, y + v + 1, 19, 1, "#a7bcc01f");
      box(x + u + 1, y + v + 1, 1, 14, "#a7bcc018");
    }
  for (let j = 0; j < 1800; j++) {
    let a = R(x, x + 246),
      d = R(97, 277);
    box(a, d, R(1, 4), R(1, 2), pick(["#aabbc31a", "#18223432", "#131c291e"]));
  }
  for (let j = 0; j < 28; j++) {
    let a = R(x + 9, x + 238),
      d = R(103, 270);
    for (let i = 0; i < 4; i++) {
      let q = a + R(-5, 4),
        t = d + R(-1, 4);
      line(a, d, q, t, "#1b273c88");
      a = q;
      d = t;
    }
  }
  grad(x, 91, W, 29, "#080e20aa", "#080e2000");
  grad(x, 245, W, 38, "#080e2000", "#080e2044");
  for (let i = 0; i < 24; i++) {
    let a = R(x + 10, x + 230),
      d = R(105, 269);
    oval(a, d, R(5, 15), R(2, 7), "#192b411c");
  }
  let mid = b ? x + 45 : x + 207;
  c.save();
  c.font = "bold 31px monospace";
  c.textAlign = "center";
  c.fillStyle = "#cfdfda50";
  c.fillText(b ? "B" : "A", mid, 202);
  c.restore();
  for (let j of [-1, 1])
    for (let i = 0; i < 3; i++) {
      let f = mid + j * (16 + i * 5);
      line(f, 186, f + 4 * j, 191, "#d8c58777", 2);
      line(f + 4 * j, 191, f, 196, "#d8c58777", 2);
    }
  for (let j of [168, 215]) for (let u = 0; u < 8; u++) box(x + 11 + u * 29, j, 13, 1, "#c5d4c529");
  for (let j of [x - 3, x + W - 3]) {
    let inner = (j === x - 3) === b;
    for (let [a, d] of inner
      ? [
          [87, 79],
          [218, 66],
        ]
      : [[87, 197]]) {
      box(j, a, 7, d, dark);
      box(j + 1, a, 5, d, "#5d7081");
      box(j + 1, a, 1, d, "#9ca7a9");
      box(j + 5, a, 1, d, "#374153");
      for (let t = a; t < a + d; t += 17) box(j, t, 6, 1, "#192a3d");
    }
  }
  fence(x + 14, 87, 80);
  fence(x + 143, 87, 100);
  wall(x - 4, 82, W + 8);
  wall(x - 4, 279, W + 8);
  for (let j of [x + 5, x + W - 37]) {
    stripe(j, 84, 32, 4);
    stripe(j, 281, 32, 4);
  }
  let edge = b ? x : x + W;
  for (let v of [155, 217]) {
    box(edge - 5, v, 10, 12, dark);
    box(edge - 4, v, 8, 7, "#526278");
    stripe(edge - 4, v, 8, 5);
    lights.push([edge, v - 1]);
  }
  glow(x + 126, 180, 154, "#6d8caa19");
  for (let j = 0; j < 36; j++) {
    let a = R(x + 6, x + W - 10),
      d = R(96, 274);
    if (abs(d - 190) < 26 && abs(a - mid) < 28) continue;
    let k = pick(["#8a8d8b", "#716957", "#bab7a3", "#4d617a", "#19253a"]);
    box(a, d + 1, 4, 2, "#1e3046");
    box(a, d, 3, 2, k);
    box(a + 2, d - 1, 2, 1, k);
  }
}
function bridge() {
  for (let j of [166, 216]) {
    box(277, j, 86, 5, black);
    box(278, j, 84, 1, "#9ca9b1");
  }
  for (let i = 0; i < 11; i++) {
    let x = 282 + i * 7,
      y = R(165, 168);
    box(x, y, 7, 53, "#171e2a");
    box(x, y, 6, 50, pick(["#907155", "#835f4e", "#7a604f", "#94735b"]));
    box(x, y, 1, 49, "#b79973");
    box(x, y, 6, 1, "#c2a279");
    for (let k = 0; k < 9; k++) box(x + R(1, 5), R(170, 208), 1, R(1, 9), "#362c3466");
    for (let j of [y + 3, y + 45]) box(x + 2, j, 2, 2, "#362f37");
  }
  for (let y of [167, 220]) {
    for (let x of [281, 319, 357]) {
      box(x, y - 10, 3, 12, black);
      box(x, y - 10, 3, 2, "#7d8d99");
    }
    for (let j of [0, 5]) {
      wire(282, y - 9 + j, 320, y - 9 + j, 3);
      wire(320, y - 9 + j, 358, y - 9 + j, 3);
    }
  }
  for (let x of [276, 360]) {
    stripe(x, 168, 4, 48);
  }
}
function vent(x, y, w, h) {
  blocks.push([x, y + 3, w, h - 2]);
  box(x - 2, y + 2, w + 8, h + 6, "#0b162992");
  box(x - 1, y - 6, w + 2, h + 8, dark);
  box(x, y - 5, w, h + 5, "#2b3949");
  box(x, y - 5, w, h - 3, "#84929a");
  box(x + 1, y - 4, w - 2, h - 6, "#677887");
  box(x, y - 5, w, 2, "#acb5b4");
  box(x, y + h - 8, w, 1, "#9da8a7");
  for (let j = 0; j < 3; j++) box(x + 3, y + h - 6 + 2 * j, w - 10, 1, "#0e1928");
  box(x + w - 5, y + h - 6, 2, 2, "#6edda7");
  let n = w > 38 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    let a = x + round((w * (i + 0.5)) / n),
      b = y + round(h / 2) - 7;
    oval(a, b, 9, 8, "#a6b1b7");
    oval(a, b, 9, 7, "#243242");
    oval(a, b, 7, 6, "#0f1926");
    for (let k = 0; k < 5; k++) {
      let f = (k * tau) / 5;
      line(a, b, a + 5 * cos(f), b + 4 * sin(f), "#4f6070", 3);
    }
    oval(a, b, 2, 2, "#768999");
    for (let v = -5; v < 6; v += 3) box(a - 6, b + v, 13, 1, "#8d9da956");
  }
}
function trash(x, y) {
  for (let i = 0; i < 20; i++) {
    let a = x + R(-16, 18),
      b = y + R(-6, 5);
    box(a, b, 4, 2, "#142034");
    box(a, b - 1, 3, 2, pick(["#a3a59e", "#926b4d", "#91433f", "#3c7064"]));
  }
  for (let i = 0; i < 3; i++) {
    let a = x + i * 8 - 7,
      b = y + [0, -3, 2][i];
    oval(a + 1, b + 1, 8, 3, "#0c152699");
    oval(a, b - 3, 6, 5, "#101625");
    oval(a - 1, b - 4, 4, 4, "#202b38");
    box(a - 2, b - 10, 4, 2, "#1a2130");
    line(a - 1, b - 7, a - 4, b - 4, "#495369");
    box(a + 2, b - 4, 2, 3, "#131d2b");
    box(a - 1, b - 9, 2, 1, "#949488");
  }
}
function crate(x, y) {
  blocks.push([x, y, 17, 14]);
  box(x, y, 21, 17, "#0a142488");
  let kind =
    {
      54: "woodbox",
      72: "slats",
      243: "bluebox",
      374: "greenbox",
      396: "yellowbox",
      560: "metalbox",
      577: "redbox",
      128: "reinforced",
    }[x] || "woodbox";
  propAt(kind, x + 8, y + 14, 19, 20);
}
function background() {
  c = bg.getContext("2d");
  c.translate(320, 180);
  seed = 983;
  city();
  tower(202, 88, 56);
  tower(567, 87, 41);
  for (let x of [27, 131, 456, 615]) {
    box(x, 54, 2, 34, dark);
    box(x - 5, 56, 12, 2, dark);
    box(x - 2, 53, 6, 1, dark);
  }
  wire(-35, 35, 27, 56, 18);
  wire(27, 56, 131, 56, 13);
  wire(131, 56, 202, 32, 14);
  wire(456, 56, 567, 44, 21);
  wire(567, 44, 615, 56, 7);
  wire(615, 56, 692, 31, 16);
  wire(201, 48, 456, 56, 34);
  wire(201, 47, 456, 57, 27);
  rooftop(32, false);
  rooftop(356, true);
  bridge();
  for (let [x, y, d] of [
    [90, 210, 18],
    [212, 125, 13],
    [235, 226, 11],
    [403, 245, 16],
    [488, 184, 17],
    [570, 148, 11],
    [313, 180, 9],
    [141, 266, 9],
  ])
    stain(x, y, d);
  for (let [x, y, w, h] of units) {
    for (let i = 0; i < 2; i++) {
      let a = x + w - 7 + i * 5,
        b = y > 200 ? 279 : 94;
      box(a - 2, min(b, y + 10), 4, abs(b - y - 10), "#182133");
      box(a - 1, min(b, y + 10), 1, abs(b - y - 10), "#687783");
    }
    vent(x, y, w, h);
  }
  for (let p of [
    [54, 110],
    [72, 114],
    [243, 112],
    [374, 251],
    [396, 253],
    [560, 107],
    [577, 107],
    [128, 248],
  ])
    crate(...p);
  scenery();
  for (let [x, y] of barrels) {
    oval(x, y + 1, 12, 5, "#11162877");
    blocks.push([x - 6, y - 5, 12, 9]);
    glow(x, y - 8, 59, "#ff792456");
    glow(x, y, 30, "#ff7a3166");
  }
  wire(-5, 282, 118, 289, 20);
  wire(118, 289, 270, 283, 21);
  wire(118, 290, 270, 289, 28);
  wire(370, 285, 555, 288, 23);
  wire(555, 288, 690, 274, 11);
  c = ctx;
}
function firepit(x, y, t) {
  let f = t * 8 + x;
  glow(x, y - 10, 46 + 3 * sin(f), "#ff832987");
  oval(x, y, 8, 3, "#311e24");
  box(x - 7, y - 13, 15, 14, "#291d25");
  box(x - 6, y - 12, 13, 13, "#713c30");
  box(x - 4, y - 12, 4, 13, "#ac5434");
  box(x + 3, y - 12, 3, 13, "#472a30");
  for (let j of [-10, -4, 0]) {
    box(x - 7, y + j, 15, 2, "#37242b");
    box(x - 6, y + j, 12, 1, "#ce6439");
  }
  oval(x, y - 13, 7, 2, "#ffaf4d");
  oval(x, y - 13, 6, 1, "#a73520");
  for (let k = 0; k < 8; k++) {
    let r = (t * 0.66 + k * 0.127 + x) % 1;
    box(
      x - 4 + k + r * 8 + sin(r * 16 + k) * 3,
      y - 18 - 31 * r,
      1,
      2,
      "rgba(255,185,65," + (1 - r) + ")",
    );
  }
  for (let i = -5; i <= 5; i++) {
    let h = round((13 - abs(i) * 1.4) * (1 + 0.34 * sin(f + i * 1.7) + 0.24 * sin(2 * f + i)));
    for (let j = 0; j < h; j++)
      box(
        x + i + sin(j * 0.4 + f) * j * 0.18,
        y - 12 - j,
        2,
        1,
        j < h * 0.29 ? "#fffcd4" : j < h * 0.58 ? "#ffda3d" : j < h * 0.78 ? "#ff8016" : "#ff4114",
      );
  }
  glow(x, y - 18, 19, "#ff882988");
}
// Title scene and sprite layers, rendered in logical pixel coordinates.
function propAt(id, x, y, w, h) {
  const a = prop(id);
  h = h || round((w * a.height) / a.width);
  c.drawImage(a, round(x - w / 2), round(y - h), w, h);
}
function scenery() {
  const stuff = [
    ["brick", 191, 90, 38],
    ["wood", 79, 89, 32],
    ["gate", 535, 92, 49],
    ["slab", 431, 90, 36],
    ["rail", 222, 89, 22],
    ["lamp", 265, 100, 16],
    ["street", 365, 99, 15],
    ["barrier", 44, 99, 22],
    ["stop", 594, 96, 10],
    ["power", 83, 110, 18],
    ["cab", 175, 106, 11],
    ["pc", 187, 105, 12],
    ["pipe", 415, 136, 13],
    ["torch", 365, 272, 8],
    ["greenbag", 169, 106, 10],
    ["bigbin", 55, 124, 23],
    ["rip", 66, 131, 12],
    ["bag", 50, 136, 11],
    ["can", 65, 136, 6],
    ["bottles", 83, 151, 10],
    ["metal", 124, 136, 10],
    ["news", 214, 157, 12],
    ["glass", 201, 211, 9],
    ["paper", 129, 231, 14],
    ["rubble", 49, 218, 16],
    ["cart", 100, 270, 24],
    ["heap", 85, 271, 20],
    ["tire", 109, 270, 10],
    ["stack", 226, 270, 22],
    ["bag", 215, 266, 11],
    ["green", 235, 267, 12],
    ["can", 202, 266, 7],
    ["trashbin", 268, 133, 21],
    ["pile", 255, 137, 17],
    ["drum", 270, 112, 11],
    ["cone", 270, 155, 8],
    ["bluebin", 452, 107, 20],
    ["pile", 467, 108, 15],
    ["greenbag", 443, 113, 10],
    ["pallet", 437, 144, 16],
    ["tools", 437, 140, 12],
    ["pipe", 433, 150, 11],
    ["wire", 395, 230, 11],
    ["news", 372, 171, 14],
    ["tin", 373, 145, 12],
    ["bottles", 386, 147, 11],
    ["cone", 370, 229, 9],
    ["rubble", 499, 270, 25],
    ["bag", 512, 268, 12],
    ["bag", 503, 265, 11],
    ["greenbag", 490, 267, 12],
    ["glass", 531, 186, 11],
    ["news", 493, 226, 10],
    ["wire", 542, 259, 12],
    ["stack", 578, 268, 19],
    ["cart", 584, 173, 24],
    ["paper", 565, 170, 12],
    ["heap", 590, 178, 14],
    ["tin", 593, 266, 13],
    ["pallet", 549, 111, 14],
    ["lamp", 405, 277, 16],
    ["torch", 46, 276, 9],
    ["rail", 464, 285, 28],
    ["slab", 191, 286, 24],
    ["wood", 560, 285, 18],
    ["brick", 76, 287, 26],
  ];
  for (let [i, x, y, w] of stuff) {
    clutter.push({ x, y: y - 4, r: min(11, w * 0.35) });
    oval(x, y - 1, max(3, round(w * 0.52)), 2, "#0a111e6a");
    propAt(i, x, y, w);
  }
  for (let [x, y] of [
    [265, 84],
    [405, 261],
    [368, 77],
    [46, 265],
    [365, 260],
  ]) {
    glow(x, y, 25, "#ffbe615c");
    box(x - 1, y, 3, 1, "#ffeda6");
  }
}
const glyphs = {
  A: ["01110", "11011", "11011", "11111", "11011", "11011", "11011"],
  K: ["11011", "11011", "11110", "11100", "11110", "11011", "11011"],
  E: ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
  P: ["11110", "11011", "11011", "11110", "11000", "11000", "11000"],
  L: ["11000", "11000", "11000", "11000", "11000", "11000", "11111"],
  I: ["1111", "0110", "0110", "0110", "0110", "0110", "1111"],
  V: ["110011", "110011", "110011", "110011", "110011", "011110", "001100"],
};
function titleArt() {
  const title = $("titleArt"),
    a = title.getContext("2d");
  const prev = c;
  c = a;
  const row = (word, y, scale, colors) => {
    const pixels = [];
    let x = 5;
    for (let letter of word) {
      let m = glyphs[letter];
      m.forEach((r, j) =>
        [...r].forEach((v, i) => {
          if (v === "1") pixels.push([x + i * scale, y + j * scale, j]);
        }),
      );
      x += (m[0].length + 1) * scale;
    }
    for (let [u, v] of pixels) box(u - 3, v - 3, scale + 6, scale + 12, "#100d20");
    for (let [u, v] of pixels) box(u, v + 6, scale, scale, "#511932");
    for (let [u, v] of pixels) box(u, v + 3, scale, scale, "#96303b");
    for (let [u, v, j] of pixels) {
      box(u, v, scale, scale, colors[j]);
      if (!j) box(u, v, scale, 2, "#fff5cf");
    }
  };
  row("KEEP", 4, 10, ["#fffdf1", "#fff9df", "#fff7de", "#fff5da", "#ffedc5", "#ffe2b3", "#ffd39e"]);
  row("ALIVE", 84, 8, ["#ffbb78", "#ff9466", "#ff805a", "#ff655a", "#fa505a", "#ec3b50", "#e4314b"]);
  c = prev;
}
let actorLayers;
function actress(g, t, walking = 0, inMenu = false) {
  let src = girl(P.hero);
  if (!actorLayers) {
    let body = surface(64, 95),
      halo = surface(64, 95),
      left = surface(64, 95),
      right = surface(64, 95);
    let parts = [body, halo, left, right].map((el) => el.getContext("2d"));
    let orig = src.getContext("2d").getImageData(0, 0, 64, 95),
      arr = parts.map((i) => i.createImageData(64, 95));
    for (let y = 0; y < 95; y++)
      for (let x = 0; x < 64; x++) {
        let i = (y * 64 + x) * 4,
          col = orig.data,
          red = col[i],
          blue = col[i + 2];
        let slot =
          y < 16 || (y < 25 && red > 213 && blue > 118 && col[i + 1] > 104)
            ? 1
            : y > 64 && x > 16 && x < 48 && (red > 181 || y > 84)
              ? x < 32
                ? 2
                : 3
              : 0;
        arr[slot].data.set(col.subarray(i, i + 4), i);
      }
    parts.forEach((el, k) => el.putImageData(arr[k], 0, 0));
    actorLayers = { body, halo, left, right };
  }
  let { body, halo, left, right } = actorLayers;
  const sway = round(sin(t * 2.4) * 1.1),
    bob = round(sin(t * 2.6) * 0.85 - abs(walking) * 2),
    wind = sin(t * 3.2);
  g.save();
  g.translate(-32, -95);
  g.drawImage(halo, sway, round(sin(t * 2.5) * 2) - 2);
  for (let j of [-1, 1]) {
    g.save();
    g.translate(j * round(walking * 3), -round(max(0, walking * j) * 4));
    g.drawImage(j < 0 ? left : right, 0, 0);
    g.restore();
  }
  g.translate(0, bob);
  for (let y = 0; y < 95; y++) {
    let d = round((wind + sin(t * 3 - y * 0.11)) * clamp((y - 47) / 25, 0, 1) * 1.6);
    let hair = y > 24 && y < 46 ? round(sin(y * 0.13 + t * 3) * 1.22) : 0;
    g.drawImage(body, 0, y, 17, 1, d + hair, y, 17, 1);
    g.drawImage(body, 17, y, 30, 1, 17, y, 30, 1);
    g.drawImage(body, 47, y, 17, 1, 47 + d - hair, y, 17, 1);
  }
  if (inMenu && P.hero !== 7 && t % 4.6 > 4.43) {
    g.fillStyle = "#ffe3c8";
    g.fillRect(29, 30, 6, 4);
    g.fillRect(39, 32, 4, 3);
    g.fillStyle = "#24152f";
    g.fillRect(29, 32, 6, 1);
    g.fillRect(39, 34, 4, 1);
  }
  if (inMenu) {
    g.fillStyle = "rgba(255,240,200," + (0.08 + 0.055 * sin(t * 2)) + ")";
    g.fillRect(30, 31, 11, 6);
    g.fillStyle = heroes[P.hero].color;
    g.fillRect(45 + sway, 35, 1, 5);
    g.fillRect(44 + sway, 39, 3, 2);
  }
  g.restore();
}
let scene = null,
  scW,
  scH,
  feet,
  sx,
  sy,
  sceneScale;
function nightscape() {
  let prev = c,
    oldSeed = seed;
  seed = 12885;
  let cv = $("night"),
    ratio = innerWidth / innerHeight,
    vertical = ratio < 0.89;
  let H = vertical ? 440 : 340,
    W = round(H * ratio);
  cv.width = W;
  cv.height = H;
  let stage = surface(W, H);
  c = stage.getContext("2d");
  c.imageSmoothingEnabled = false;
  scW = W;
  scH = H;
  feet = round(H * (vertical ? 0.55 : 0.836));
  sx = round(W * (vertical ? 0.5 : 0.716));
  sceneScale = min(vertical ? 1.87 : 2.48, (W * (vertical ? 0.65 : 0.41)) / 64);
  sy = feet - 95 * sceneScale;
  let mx = sx + round(sceneScale * 13),
    my = round(sy + 36 * sceneScale),
    rad = round(31 * sceneScale);
  grad(0, 0, W, feet, "#09091c", "#221336", "#55305b", "#bd505b", "#fa8564");
  for (let i = 0; i < W * 0.76; i++) {
    let a = R(0, W),
      b = R(0, floor(feet * 0.8));
    box(a, b, 1, 1, pick(["#ffd7cc99", "#ffe4bf", "#ab96ef", "#ff929ab5"]));
    if (i % 21 === 0) {
      box(a - 1, b, 3, 1, "#ffe2e8a1");
      box(a, b - 1, 1, 3, "#fff6ebaa");
    }
  }
  glow(mx, my, rad * 2.45, "#ff584caa");
  glow(mx, my, rad + 28, "#ff795756");
  for (let h = -rad; h <= rad; h++) {
    let extent = round(Math.sqrt(rad * rad - h * h)),
      q = (h + rad) / (2 * rad);
    box(
      mx - extent,
      my + h,
      extent * 2,
      1,
      "rgb(255," + round(185 - q * 122) + "," + round(139 - q * 58) + ")",
    );
  }
  for (let i = 0; i < 75; i++) {
    let x = R(-rad + 6, rad - 6),
      y = R(-rad + 5, rad - 5);
    if (hypot(x, y) < rad - 12) oval(mx + x, my + y, R(3, 10), R(1, 4), "#e55e581e");
  }
  for (let i = 0; i < 28; i++) {
    let x = R(-80, W),
      y = R(floor(feet * 0.2), floor(feet * 0.84));
    if (abs(x - mx) < rad && y < my) continue;
    let tint = pick(["#3c204fa6", "#55245c99", "#48225089"]);
    for (let k = 0; k < 10; k++) box(x + R(-22, 22), y + R(-4, 3), R(12, 78), R(1, 3), tint);
    box(x - 8, y + 6, R(27, 82), 1, "#ff967e80");
  }
  for (let j = 0; j < 4; j++) {
    let col = ["#77365c", "#46234f", "#281c40", "#120f27"][j],
      w = 0;
    for (let a = -14; a < W; a += w + R(-2, 3)) {
      w = R(8 + j * 3, 18 + j * 6);
      let y = round(feet * (0.49 + j * 0.098)) + R(-23, 19);
      if (abs(a - mx) < rad * 0.8) y = max(y, my + round(rad * 0.54));
      box(a, y, w, feet - y, col);
      box(a, y, 1, feet - y, "#ff847841");
      box(a, y, w, 1, "#ff987243");
      if (rnd() < 0.68) box(a + 2, y - 3, round(w / 2), 3, col);
      if (rnd() < 0.44) {
        let d = R(7, 29);
        box(a + 4, y - d, 1, d, col);
        box(a + 4, y - d, 1, 1, "#ff8777");
      }
      for (let v = y + 4; v < feet; v += 4 + j)
        for (let u = a + 3; u < a + w - 3; u += 3 + j) {
          if (rnd() < 0.3)
            box(
              u,
              v,
              j > 1 ? 2 : 1,
              j > 2 ? 3 : 2,
              pick(["#ff6d60b8", "#faae7d88", "#fe58938a", "#8b79fc8c", "#ffcc8577"]),
            );
        }
      if (j === 3 && w > 19 && rnd() < 0.48) {
        box(a + 3, y + 5, 4, 17, "#cb326b");
        for (let i = 0; i < 4; i++) box(a + 4, y + 6 + i * 4, 2, 2, "#ffb697");
        glow(a + 5, y + 14, 15, "#f935583d");
      }
    }
  }
  // Foreground aerials, sagging cables and warning beacons.
  for (let x of [round(W * 0.035), round(W * 0.936)]) {
    let y = round(feet * (x < W / 2 ? 0.38 : 0.32));
    box(x, y, 4, feet - y, "#0d0b20");
    box(x + 4, y, 1, feet - y, "#8a4162");
    for (let b of [0, 13, 36]) {
      box(x - 11, y + b, 26, 3, "#100e26");
      for (let k of [-7, 0, 10]) box(x + k, y + b - 4, 2, 5, "#100e26");
    }
    for (let k = 0; k < 3; k++) {
      if (x > W / 2) {
        wire(x - 124, y + 74 + k * 7, x, y + 1 + 9 * k, 17, "#17112d");
        wire(x, y + 9 * k, W + 32, y - 33, 17, "#161127");
      } else wire(x, y + k * 5, x + 120, y + 78 + 3 * k, 17, "#161127");
    }
  }
  let floorY = feet - 13;
  box(0, floorY, W, H, "#110f25");
  box(0, floorY, W, 2, "#ad4f64");
  box(0, floorY + 3, W, 2, "#4c2c48");
  grad(0, floorY + 6, W, H - floorY, "#42253c", "#140f24", "#080917");
  for (let k = 0; k < 36; k++)
    line(round((W * k) / 35), floorY, round(W * (k / 35 - 0.55) * 2 + 0.55 * W), H, "#0f1022a3");
  for (let k = 0; k < 6; k++) box(0, floorY + 5 + 3 * k * k, W, 1, "#121224c4");
  for (let i = 0; i < W * 0.6; i++)
    box(R(0, W), R(floorY + 3, H), R(1, 9), 1, pick(["#100c2590", "#ff80662a"]));
  if (!vertical) {
    for (let [id, x, y, w] of [
      ["brick", 0.97, -5, 58],
      ["bluebox", 0.935, 4, 27],
      ["rip", 0.902, 6, 22],
      ["bottles", 0.89, 7, 14],
      ["heap", 0.482, -2, 38],
      ["bag", 0.51, -5, 19],
      ["tin", 0.46, -6, 15],
      ["wood", 0.46, -12, 42],
    ]) {
      propAt(id, round(W * x), feet + y, w);
    }
    box(0, floorY - 36, W, 85, "#160d293b");
  }
  let shade = c.createLinearGradient(0, 0, W, 0);
  shade.addColorStop(0, "#090818df");
  shade.addColorStop(0.32, "#0c0920ab");
  shade.addColorStop(0.58, "#16163000");
  shade.addColorStop(1, "#13091b33");
  if (!vertical) box(0, 0, W, H, shade);
  glow(sx, feet - 9, 76, "#ff553952");
  oval(sx, feet - 1, round(32 * sceneScale), round(4 * sceneScale), "#13091dcc");
  scene = stage;
  c = prev;
  seed = oldSeed;
}
function homeDraw(t) {
  if (!scene) nightscape();
  const saved = c;
  c = $("night").getContext("2d");
  c.imageSmoothingEnabled = false;
  c.drawImage(scene, -6 + px * 5, -4 + py * 3, scW + 12, scH + 8);
  const W = scW,
    H = scH;
  for (let i = 0; i < 12; i++) {
    let x = ((i * 157 + t * (3 + (i % 4))) % (W + 115)) - 115,
      y = round(feet * (0.22 + i * 0.051));
    box(x, y, 76, 1, "#ffad9645");
    box(x - 12, y + 1, 64, 2, "#4b235438");
  }
  glow(sx - 6, sy + 26, 70 + round(5 * sin(t * 3)), "#ff557866");
  c.save();
  weather(t, W, H, true);
  c.translate(sx - px * 6, feet - py * 3);
  c.scale(-sceneScale, sceneScale);
  actress(c, t, 0, true);
  c.restore();
  for (let i = 0; i < 84; i++) {
    let v = (t * (8 + (i % 13)) + i * 139) % H,
      u = round((i * 53 + v * 0.42 + 6 * sin(i + t * 0.8)) % W),
      y = round(H - v);
    if (i % 4 === 0) glow(u, y, 5, "#ff5038a6");
    box(u, y, i % 6 ? 1 : 2, i % 13 ? 1 : 2, i % 3 ? "#ff997cca" : "#ffdda9");
  }
  glow(sx - 7, sy + 80, 32, heroes[P.hero].color + "32");
  c = saved;
}
function heroine(p, player, t) {
  if (!player) {
    paintMob(p, t);
    return;
  }
  let x = round(p.x),
    y = round(p.y),
    walk = p.moving ? sin(p.dist * (p.running ? 0.34 : 0.21)) * (p.running ? 1.35 : 0.74) : 0;
  oval(x, y, 11, 3, "#09081cbb");
  glow(x, y - 16, 26, heroes[P.hero].color + "55");
  c.save();
  c.translate(x - 2 * p.recoil * p.face, y - (phase === "rest" ? abs(sin(t * 5)) * 6 : 0));
  c.scale(p.face, 1);
  c.rotate(
    state === "dead"
      ? 1.25
      : p.dashing > 0
        ? 0.28
        : p.hurt > 0
          ? -0.18
          : p.moving && p.running
            ? 0.085
            : 0,
  );
  c.save();
  c.scale(0.423, 0.423);
  actress(c, t, walk);
  c.restore();
  c.translate(4, -17);
  c.rotate(atan2(sin(p.angle), abs(cos(p.angle))));
  c.translate(-round(3 * p.recoil), 0);
  box(0, -1, 8, 4, "#211730");
  box(2, -1, 5, 2, "#ebc2ab");
  let skin = sprite(21 + weapon),
    h = round((13 * skin.height) / skin.width);
  c.drawImage(skin, 4, -4, 13, h);
  box(4, 0, 3, 2, "#ffe0c2");
  if (p.recoil > 0.4) {
    glow(20, -2, 16, "#ffb633ad");
    box(17, -3, 7, 2, "#ffe798");
    box(19, -5, 2, 6, "#fffcea");
  }
  c.restore();
  if (clock < 4) {
    let v = y - 48 + round(sin(t * 4) * 1.6);
    for (let k = 0; k < 4; k++) box(x - 4 + k, v + k, 9 - k * 2, 1, "#ffdb45");
  }
}
function paintMob(z, t) {
  let { h, type } = z,
    img = sprite(type),
    w = round((img.width * h) / img.height),
    x = round(z.x),
    y = round(z.y),
    step = z.moving ? sin(z.dist * (z.heavy ? 0.16 : 0.29)) : 0,
    bob = round(abs(step) * (z.heavy ? 2.5 : 1.5)),
    f = z.face * (type < 6 || type >= 18 ? -1 : 1);
  oval(x, y, max(7, round(w * 0.49)), z.heavy ? 4 : 3, "#030919b8");
  if (z.chief) {
    glow(x, y - 16, 44, "#f6392944");
    oval(x, y, 15, 4, "#eb3f393e");
  }
  c.save();
  c.translate(x, y);
  c.scale(f, 1);
  let top = -h - bob + round(sin(t * 3 + z.id) * 0.6),
    left = -round(w / 2);
  if (type === 2 || type === 4) left += round(w * 0.14);
  if (type === 11) left += round(w * 0.11);
  if (z.cloak > 0) c.globalAlpha = 0.18;
  if (z.jump > 0) c.translate(0, -sin((pi * z.jump) / 0.62) * 28);
  c.rotate(z.role === 9 ? 0.84 : sin(z.id + t * (3 + z.role * 0.48)) * (0.026 + z.role * 0.002));
  if (z.flash > 0 && !S.flash) c.filter = "brightness(4) saturate(.1)";
  else if (z.frost > 0) c.filter = "sepia(1) hue-rotate(145deg) saturate(4)";

  let leg = round(img.height * 0.8),
    join = round(h * 0.8),
    part = round(img.width / 2),
    cut = round(w / 2);
  c.drawImage(img, 0, 0, img.width, leg, left, top, w, join);
  for (let side of [0, 1]) {
    let walk = step * (side ? 1 : -1);
    c.drawImage(
      img,
      side * part,
      leg,
      side ? img.width - part : part,
      img.height - leg,
      left + cut * side + round(walk * 1.45),
      top + join - 0.5,
      side ? w - cut : cut,
      h - join + bob + 0.5 + round(min(0, walk * 2)),
    );
  }
  c.restore();
  if (z.wind > 0) {
    glow(x, y - 11, 20, "#ff174499");
    box(x - 1, y - h - 12, 3, 6, "#ffcb32");
    box(x - 1, y - h - 5, 3, 2, "#ffcb32");
  }
  if (z.maxhp > 100 && !z.chief) {
    let bar = z.heavy ? 23 : 15;
    box(x - floor(bar / 2) - 1, y - h - 7, bar + 2, 4, "#09101a");
    box(x - floor(bar / 2), y - h - 6, round((z.hp / z.maxhp) * bar), 2, z.heavy ? "#ff6647" : "#ffbe45");
  }
  if (z.chief) {
    let Y = y - h - 9;
    box(x - 5, Y, 11, 3, "#ff6449");
    for (let k of [-5, 0, 5]) box(x + k - 1, Y - 3, 3, 4, "#ffca3a");
  }
}
function paintWorld(t) {
  for (let s of stainList) {
    oval(s.x, s.y, 6, 2, "#5a12268c");
    for (let k = 0; k < 8; k++)
      box(s.x + sin(k * 7 + s.y) * 9, s.y + cos(k * 3 + s.x) * 5, 2, 1, "#651e2cb7");
  }
  for (let m of marks) {
    let v = 4 + round(sin(t * 11) * 2),
      p = m.type >= 18 ? "#ffcc44" : "#ff7260";
    glow(m.x, m.y, 25, "#fc38375e");
    oval(m.x, m.y, 10, 3, "#a72d3044");
    for (let f of [-1, 1]) {
      line(m.x - 6, m.y + f * 3, m.x + 6, m.y + f * 3, p);
      box(m.x + f * 7, m.y - 2, 1, 5, p);
    }
    box(m.x - 2, m.y - v - 14, 5, 13, "#240f19");
    box(m.x - 1, m.y - v - 13, 3, 7, p);
    box(m.x - 1, m.y - v - 4, 3, 2, p);
  }
}
function flanks() {
  if (cw >= 632 || state !== "play") return;
  for (let dir of [-1, 1]) {
    let edge = dir === 1 ? cameraX + cw : cameraX,
      target = null,
      nearest = 46;
    for (let z of enemies) {
      let dx = (z.x - edge) * dir;
      if (dx > 2 && dx < nearest) {
        target = z;
        nearest = dx;
      }
    }
    if (target) {
      c.globalAlpha = 1 - nearest / 68;
      let x = edge - dir * 5,
        y = round(target.y - 13);
      for (let i = 0; i < 6; i++)
        box(x - dir * i, y - i, 1, i * 2 + 1, target.heavy ? "#ffd44c" : "#ff7c5b");
      c.globalAlpha = 1;
    }
  }
}

let state = "ready",
  clock = 0,
  score = 0,
  bestTime = 0,
  heroP,
  enemies,
  fx,
  cool,
  invul,
  spawnIn,
  num = 0,
  auto = true,
  sound = true,
  shake = 0;
let ac, noise;
try {
  bestTime = Number(localStorage.keepAliveTime) || 0;
} catch {}
function audioOn() {
  if (!sound) return;
  try {
    if (!ac) {
      ac = new AudioContext();
      noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
      let d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = 2 * Math.random() - 1;
    }
    if (ac.state === "suspended") ac.resume();
  } catch {}
}
function effect(hz, end, len, vol, noisy = false) {
  if (!sound || !ac) return;
  const t = ac.currentTime,
    g = ac.createGain(),
    s = noisy ? ac.createBufferSource() : ac.createOscillator(),
    a = noisy ? ac.createBiquadFilter() : s;
  if (noisy) {
    s.buffer = noise;
    s.connect(a);
  } else s.type = "triangle";
  a.frequency.setValueAtTime(hz, t);
  a.frequency.exponentialRampToValueAtTime(end, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  a.connect(g);
  g.connect(ac.destination);
  s.start();
  s.stop(t + len);
}
let keys = new Set(),
  joy = { x: 0, y: 0, id: null },
  trigger = null,
  aim = null,
  queued = false;
function clearInput() {
  keys.clear();
  queued = false;
  joy = { x: 0, y: 0, id: null };
  trigger = aim = null;
  $("knob").style.transform = "";
}
const pad = (n) => ("" + n).padStart(2, "0");
const skinNames = [
  "Karbon",
  "Neon",
  "Asap",
  "Kayu",
  "Bulan",
  "Emas",
  "Batu",
  "Perak",
  "Kopi",
  "Aurora",
  "Gangsa",
  "Pasir",
  "Fajar",
  "Keluli",
  "Senja",
  "Bayang",
  "Malam",
  "Gerhana",
  "Ribut",
  "Abu",
  "Jelaga",
  "Salji",
  "Suria",
  "Awan",
  "Grafit",
  "Tembaga",
  "Arang",
  "Bara",
  "Musim luruh",
  "Oniks",
  "Runtuhan",
];
let weapon = 0,
  wave = 1,
  startingWave = 1,
  phase = "active",
  rest = 0,
  waveHits = 0,
  waiting = [],
  marks = [],
  announceTime = 0,
  record = 0;
let stainList = [],
  demo = false,
  boss = null,
  selection,
  dialogMode = "";
const pools = [
  [251, 156],
  [90, 232],
  [414, 208],
  [495, 151],
  [549, 214],
  [119, 151],
  [456, 256],
  [195, 114],
  [546, 132],
  [394, 152],
  [84, 187],
  [222, 249],
  [508, 258],
  [169, 246],
  [443, 130],
  [234, 183],
  [577, 190],
  [135, 211],
  [396, 236],
];
const gates = [
  [43, 141],
  [43, 204],
  [165, 104],
  [210, 272],
  [438, 103],
  [597, 146],
  [597, 205],
  [470, 273],
  [381, 151],
  [202, 103],
  [232, 272],
  [93, 273],
  [371, 224],
  [515, 270],
  [44, 174],
  [519, 103],
  [594, 261],
];
function stamp(n) {
  return [floor(n / 60), floor(n % 60)].map(pad).join(":");
}
function flash(text, time = 1.8) {
  $("alert").textContent = text;
  announceTime = time;
  $("alert").hidden = false;
}
function changeMode(mode) {
  auto = mode;
  $("auto").setAttribute("aria-pressed", auto);
  $("manual").setAttribute("aria-pressed", !auto);
  audioOn();
  effect(420, auto ? 780 : 270, 0.11, 0.14);
  storeGame();
}
function toast(msg) {
  $("message").textContent = msg;
  $("message").hidden = false;
  clearTimeout(notice);
  notice = setTimeout(() => {
    $("message").hidden = true;
  }, 1850);
}
function buildSprite(g, unit) {
  g.save();
  g.imageSmoothingEnabled = false;
  if (unit.kind === "box") {
    g.drawImage(prop("block"), -10, -17, 20, 21);
  } else {
    g.fillStyle = "#060c1a";
    g.fillRect(-10, -7, 21, 11);
    g.fillRect(-7, -10, 15, 14);
    g.fillStyle = "#788ba2";
    g.fillRect(-9, -6, 19, 5);
    g.fillStyle = "#293853";
    g.fillRect(-7, -8, 15, 6);
    for (let k = -7; k <= 6; k += 4) {
      g.fillStyle = "#61eff9";
      g.fillRect(k, 0, 2, 2);
    }
    g.translate(0, -10);
    g.rotate(unit.angle || 0);
    g.fillStyle = "#09101e";
    g.fillRect(-7, -6, 14, 13);
    g.fillRect(5, -3, 10, 7);
    g.fillStyle = "#627d9e";
    g.fillRect(-6, -5, 12, 10);
    g.fillRect(5, -2, 8, 4);
    g.fillStyle = "#bfd6de";
    g.fillRect(-5, -5, 10, 2);
    g.fillRect(6, -2, 7, 1);
    g.fillStyle = "#1f2b43";
    g.fillRect(-4, -3, 8, 6);
    g.fillStyle = "#7bffff";
    g.fillRect(-2, -2, 4, 4);
    g.fillRect(12, -2, 1, 4);
    if (unit.pulse > 0) {
      g.fillStyle = "#d4ffff";
      g.fillRect(15, -2, 7, 4);
    }
  }
  g.restore();
}
let obstacles, nodes, paths, count;
const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
function arena() {
  background();
  const margin = 6;
  obstacles = blocks.map(([x, y, w, h]) => [x - margin, y - margin, x + w + margin, y + h + margin]);
  obstacles.push([274, 0, 366, 174], [274, 211, 366, 360]);
  nodes = [];
  for (let [l, t, r, b] of obstacles)
    for (let x of [max(42, l - 0.5), min(598, r + 0.5)])
      for (let y of [max(102, t - 0.5), min(273, b + 0.5)]) if (ok(x, y)) nodes.push({ x, y });
  count = nodes.length;
  paths = nodes.map((a, i) => nodes.map((b, j) => (visible(a, b) ? dist(a, b) : Infinity)));
  for (let k = 0; k < count; k++)
    for (let i = 0; i < count; i++)
      for (let j = 0; j < count; j++) paths[i][j] = min(paths[i][j], paths[i][k] + paths[k][j]);
}
const ok = (x, y) =>
  x >= 42 &&
  x <= 598 &&
  y >= 102 &&
  y <= 273 &&
  !obstacles.some(([l, t, r, b]) => x > l && x < r && y > t && y < b);
function visible(a, b) {
  let dx = b.x - a.x,
    dy = b.y - a.y;
  for (let [l, t, r, d] of obstacles) {
    if (max(a.x, b.x) <= l || min(a.x, b.x) >= r || max(a.y, b.y) <= t || min(a.y, b.y) >= d) continue;
    if (!dx || !dy) return false;
    let x1 = (l - a.x) / dx,
      x2 = (r - a.x) / dx,
      y1 = (t - a.y) / dy,
      y2 = (d - a.y) / dy;
    if (max(min(x1, x2), min(y1, y2)) < min(max(x1, x2), max(y1, y2)) - 1e-7) return false;
  }
  return true;
}
function move(p, x, y) {
  let a = p.x,
    b = p.y;
  if (ok(a + x, b) && walkable(p, a + x, b)) p.x += x;
  if (ok(p.x, b + y) && walkable(p, p.x, b + y)) p.y += y;
  let d = hypot(p.x - a, p.y - b);
  p.moving = d > 0.01;
  p.dist += d;
}
let weights;
function route(z) {
  if (visible(z, heroP)) return heroP;
  if (!weights) {
    let direct = nodes.map((n) => (visible(n, heroP) ? dist(n, heroP) : Infinity));
    weights = paths.map((row) => row.reduce((m, d, i) => min(m, d + direct[i]), Infinity));
  }
  let choice = heroP,
    best = Infinity;
  for (let i = 0; i < count; i++) {
    let n = nodes[i],
      d = dist(z, n);
    if (d < 0.05 || d + weights[i] >= best) continue;
    if (visible(z, n)) {
      best = d + weights[i];
      choice = n;
    }
  }
  return choice;
}
