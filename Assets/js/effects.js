"use strict";
const rand = Math.random;
function ring(x, y, r, col, w = 2, a = 0, b = tau) {
  c.beginPath();
  c.arc(x, y, max(0, r), a, b);
  c.lineWidth = (w * S.thick) / 100;
  c.strokeStyle = col;
  c.stroke();
}
function lumin(x, y, r, col) {
  if (!S.bloom) return;
  c.save();
  c.globalCompositeOperation = "lighter";
  c.globalAlpha *= min(1, S.bloom / 135) * (S.flash ? 0.5 : 1);
  glow(x, y, r * (0.56 + S.bloom / 178), col);
  c.restore();
}
function addFX(type, x, y, color, dur, r, props = {}) {
  let f = { type, x, y, color, life: dur, dur, r, dx: 0, dy: 0, ...props };
  if (fx.length < [125, 240, 430, 620, 850][S.quality] || !["spark", "cloud", "shard"].includes(type))
    fx.push(f);
  return f;
}
function spray(x, y, color, count, speed, kind = "spark") {
  for (let i = 0; i < round((count * S.density) / 100); i++) {
    let a = rand() * tau,
      v = (0.25 + rand()) * speed;
    addFX(kind, x, y, color, 0.21 + rand() * 0.4, 1 + rand() * 1.8, {
      dx: v * cos(a),
      dy: v * sin(a) - 14,
    });
  }
}
function label(p, text, col, big = false) {
  if (text.endsWith(" DM")) {
    let f = fx.find((f) => f.type === "text" && f.text.endsWith(" DM") && f.life > 0.32);
    if (f) {
      f.text = "+" + (parseInt(f.text) + parseInt(text)) + " DM";
      f.life = 0.78;
      f.x = p.x;
      f.y = p.y - 46;
      return;
    }
  }
  addFX("text", p.x, p.y - (p.h || 36) - (col === "#66ffbe" ? 19 : 5), col, 0.78, big ? 13 : 10, {
    text,
    dy: -23,
    dx: rand() * 12 - 6,
  });
}
function burst(x, y, col, r, big = false) {
  addFX("shock", x, y, col, big ? 0.62 : 0.32, r);
  spray(x, y, col, big ? 28 : 7, r + 22);
  spray(x, y, "#fff4d1", big ? 11 : 3, r * 1.4);
  addFX("core", x, y, col, big ? 0.35 : 0.16, r * (big ? 0.63 : 0.68));
  for (let i = 0; i < (big ? 9 : 2); i++)
    addFX("cloud", x + (rand() - 0.5) * r * 0.7, y, "#241a36", big ? 1.38 : 0.56, r * 0.31, {
      dy: -13 - rand() * 19,
      dx: rand() * 20 - 10,
    });
  if (big) {
    shake = max(shake, 0.42 * clamp(1 - hypot(x - heroP.x, y - heroP.y) / 300, 0.14, 1));
    effect(170, 32, 0.36, 0.16, true);
    addFX("crack", x, y, "#170819", 3.5, r * 0.7);
    addFX("shock", x, y, "#fff3b0", 0.38, r * 0.75);
    for (let i = 0; i < 8; i++) {
      let a = (i * pi) / 4;
      addFX(
        "core",
        x + r * cos(a) * 0.32,
        y + r * sin(a) * 0.24,
        i % 2 ? col : "#ff9133",
        0.24 + rand() * 0.25,
        r * 0.28,
        { dy: -25 },
      );
    }
    spray(x, y, "#ffa345", 17, 89, "shard");
  }
}
function ray(from, to, col, j) {
  let x = from.x,
    y = from.y - (from === heroP ? 17 : 10),
    X = to.x,
    Y = to.y - 12,
    l = hypot(X - x, Y - y),
    a = atan2(Y - y, X - x);
  let path = [[0, 0]];
  for (let u = 8; u < l; u += 9) path.push([u, j === 5 ? (rand() - 0.5) * 11 : sin(u * 0.12) * j * 0.11]);
  path.push([l, 0]);
  addFX("ray", x, y, col, 0.19 + j * 0.009, 2.95 + j * 0.18, { path, a, l, j });
  burst(x + cos(a) * 15, y + sin(a) * 15, col, 13);
  for (let k = 0; k < l; k += 14)
    if (rand() * 100 < S.density)
      addFX("spark", x + k * cos(a), y + k * sin(a), col, 0.35, 1.6, {
        dx: 18 * cos(a),
        dy: 18 * sin(a) - 10,
      });
}
function death(z) {
  let img = sprite(z.type),
    n = z.chief ? 20 : 5 + (z.role % 4);
  addFX("fall", z.x, z.y, z.color, 0.38, z.h, { img, dir: z.face, style: z.role % 3 });
  for (let i = 0; i < n; i++)
    addFX(
      "shard",
      z.x,
      z.y - z.h * 0.53,
      i % 2 ? z.color : "#40213b",
      0.4 + rand() * 0.44,
      2 + rand() * 3,
      { dx: (rand() - 0.5) * 85, dy: -rand() * (45 + z.role * 3) },
    );
  addFX("cloud", z.x, z.y - z.h / 2, "#170f28", 1.1, 16, { dy: -20 });
  addFX("shock", z.x, z.y, z.color, 0.41, 12 + z.role);
}
function updateFX(dt) {
  let cap = [150, 290, 500, 690, 980][S.quality];
  if (fx.length > cap) fx.splice(0, fx.length - cap);
  fx = fx.filter((f) => {
    f.x += f.dx * dt;
    f.y += f.dy * dt;
    if (f.type === "shard") f.dy += 188 * dt;
    return (f.life -= dt) > 0;
  });
}
function cinematic(title, name, col, time, i = -1) {
  cinema = title;
  cutTime = time;
  $("cut").hidden = false;
  $("cut").style.setProperty("--accent", col);
  $("cutFace").hidden = i < 0;
  if (i >= 0) portrait($("cutFace"), i);
  $("callout").textContent = title;
  $("moveTitle").textContent = name;
  effect(i < 0 ? 135 : 270, i < 0 ? 52 : 1070, 0.62, 0.15);
  effect(1200, 78, 0.34, 0.08, true);
}
function zoomScene(p) {
  if (!cutTime || S.motion) return;
  let a = pending ? p : boss || p,
    s = 1 + 0.16 * min(1, cutTime * 3);
  c.translate(a.x - cameraX, a.y - cameraY);
  c.scale(s, s);
  c.translate(cameraX - a.x, cameraY - a.y);
}
function weather(t, W, H, home = false) {
  let n = round(((home ? 108 : wave < 6 ? 25 : 108) * S.density) / 100);
  if (!S.motion)
    for (let i = 0; i < n; i++) {
      let y = (i * 73 + t * (104 + (i % 61))) % H,
        x = (i * 139 - y * 0.27 + W) % W;
      line(x, y, x - 2, y + 7, "#afe7ff33");
    }
  if (home) {
    for (let j = 0; j < 7; j++) {
      let x = W * (j * 0.143 + 0.06),
        y = H * (0.58 + sin(j * 7) * 0.046);
      if (S.light) lumin(x, y, 23 + 5 * sin(5 * t + j), "#ff521a99");
      for (let k = 0; k < 5; k++) {
        let v = (t * 14 + 9 * k) % 46;
        box(x + sin(k + v * 0.2) * 4 + v * 0.23, y - v, 4 + v * 0.22, 5, "#30213446");
      }
      box(x - 3, y, 8, 2, sin(t * 5 + j) > 0.14 ? "#ff5b2f" : "#b43336");
    }
    for (let i = 0; i < 5; i++) {
      let x = W * (0.46 + i * 0.035) + sin(i + t * 0.49) * 4,
        y = H * 0.824 + sin(t * 2 + i);
      c.save();
      c.globalAlpha = 0.43;
      c.filter = "brightness(0.12)";
      c.drawImage(sprite(2 + i), x - 7, y - 26, 14, 26);
      c.restore();
    }
    if (!S.flash && !S.motion && t % 11 > 10.78) {
      let x = W * 0.5;
      for (let j = 0; j < 14; j++) {
        let end = x + sin(j * 17) * 11;
        line(x, j * 13, end, j * 13 + 13, "#fffaff", 2);
        x = end;
      }
      box(0, 0, W, H, "#d0edff22");
    }
  }
}
function floorFX(t) {
  box(32, 95, 242, 184, "#2259c317");
  box(358, 95, 247, 184, "#b143281a");
  if (boss) box(cameraX, cameraY, cw, ch, boss.color + "24");
  else if (wave >= 16) box(cameraX, cameraY, cw, ch, "#92185335");
  if (S.light) {
    lumin(99, 161, 104, "#398cff42");
    lumin(495, 173, 89, "#ff625146");
  }
  for (let f of fx)
    if (f.type === "crack") {
      c.save();
      c.globalAlpha = f.life / f.dur;
      for (let j = 0; j < 8; j++) {
        let x = f.x + cos(j * 2.4) * f.r,
          y = f.y + sin(j * 2.4) * f.r * 0.62;
        line(f.x, f.y, x, y, f.color);
        line(x, y, x + sin(j) * 7, y + 6, f.color);
      }
      c.restore();
    }
}
function rune(x, y, r, col, t, i) {
  ring(x, y, r, col + "c9", 2.5);
  ring(x, y, r - 4, col + "75", 1);
  let n = 4 + i;
  for (let j = 0; j < n; j++) {
    let a = t * (1 + i * 0.11) + (j * tau) / n;
    ring(x, y, r + 5, col, 2, a, a + pi / n);
    let u = x + cos(a) * r,
      v = y + sin(a) * r;
    box(u - 1, v - 1, 3, 3, "#fff5f4");
    if (i === 0 || i === 3 || i === 5)
      line(u, v, x + cos(a + (4 * pi) / n) * r, y + sin(a + (4 * pi) / n) * r, col + "77");
  }
}
function underlay(t) {
  let p = heroP,
    i = P.hero,
    h = heroes[i],
    col = h.color;
  if (P.sigil >= 0) {
    let relic = bossInfo((P.sigil + 1) * 5);
    ring(p.x, p.y - 3, 16, relic.color, 1.8, t, t + 2.5);
    ring(p.x, p.y - 3, 16, relic.color, 1.8, t + pi, t + pi + 2.5);
    lumin(p.x, p.y, 25, relic.color + "55");
  }
  if (cutTime > 0) box(cameraX, cameraY, cw, ch, "#04031871");
  if (S.light)
    for (let z of [p, ...enemies]) {
      let d = fx.find((f) => f.type === "core" && abs(z.x - f.x) < 55 && abs(z.y - f.y) < 58);
      if (d) oval(z.x + (z.x - d.x) * 0.22, z.y + (z.y - d.y) * 0.19, 11, 4, "#07071870");
    }
  if (p.guard > 0) {
    ring(p.x, p.y - 15, 25, "#fff9a5", 2);
    lumin(p.x, p.y - 13, 36, "#ffe79977");
  }
  if (p.aura > 0 || pending) {
    let r = i === 5 ? 86 : 35 + sin(4 * t) * 4;
    lumin(p.x, p.y - 15, 69, col + "b0");
    rune(p.x, p.y, r, col, t, i);
    for (let j = 0; j < 16; j++) {
      let a = j * 2.4 + t,
        v = (t * 33 + j * 6) % 52;
      box(p.x + r * cos(a), p.y + sin(a) * r * 0.6 - v, 2, 4, col);
    }
  }
  for (let z of enemies) {
    if (z.phaseGuard > 0) rune(z.x, z.y - 20, 33, z.color, t, 2);
    if (z.role === 14 || z.chief || z.evolved) {
      lumin(z.x, z.y - 13, 37, z.color + "bb");
      ring(z.x, z.y, z.r + 4, z.color, 1.4);
    }
    if (z.burn > 0) lumin(z.x, z.y - 7, 22, "#ff6a21bb");
  }
  for (let q of zones) {
    let col = q.type === "toxic" ? "#8af051" : q.type === "ice" ? "#64e4ff" : "#ff314f";
    c.beginPath();
    c.arc(q.x, q.y, q.r, 0, tau);
    c.fillStyle = col + (q.wait > 0 ? "39" : "68");
    c.fill();
  }
}
function drone(x, y, col) {
  box(x - 8, y - 3, 17, 6, "#0a1027");
  box(x - 6, y - 2, 13, 3, col);
  box(x - 2, y - 4, 5, 8, "#494965");
  box(x - 1, y - 1, 3, 2, "#efffff");
  lumin(x, y, 10, col + "aa");
}
function allyPos(j) {
  let n = P.hero === 4 ? 3 : 4,
    a = clock * 2 + (j * tau) / n;
  return { x: heroP.x + cos(a) * 35, y: heroP.y + sin(a) * 24 - 8 };
}
function drawBeam(f, u) {
  c.save();
  c.translate(f.x, f.y);
  c.rotate(f.a);
  c.lineJoin = c.lineCap = "round";
  function trace(w, col, alpha) {
    c.globalAlpha = min(1, Math.sqrt(u) * alpha);
    c.strokeStyle = col;
    c.lineWidth = (w * S.thick) / 100;
    c.beginPath();
    c.moveTo(0, 0);
    for (let v of f.path) c.lineTo(...v);
    c.stroke();
  }
  if (S.light) {
    c.translate(0, 10);
    trace(f.r * 4, f.color, 0.13);
    c.translate(0, -10);
  }
  c.globalCompositeOperation = "lighter";
  trace(f.r * 3.7, f.color, (0.22 * S.bloom) / 100);
  trace(f.r * 1.58, f.color, 0.57);
  trace(f.r * 0.64, "#ffffea", 1);
  let head = (1 - u * u * u) * f.l;
  c.globalAlpha = u;
  lumin(head, 0, 14, f.color);
  box(head - 7, -2, 15, 4, "#fffeeb");
  if (S.light && f.j !== 5) {
    c.globalAlpha = u * 0.56;
    for (let m = 1; m < 6; m++) box(head - m * 5, -1, 3, 2, f.color);
  }

  if (f.j === 5) for (let [x, y] of f.path) if (x % 3 === 2) line(x, y, x + 6, y - 9, f.color, 2);
  if (f.j >= 6) for (let j = 0; j < 4; j++) ring((f.l * (j + 1)) / 5, 0, 3 + 5 * (1 - u), f.color, 1);
  c.restore();
}
function paintFX(t) {
  let p = heroP;
  weather(t, 640, 360);
  if (p.aura > 0 && [4, 7].includes(P.hero))
    for (let j = 0; j < (P.hero === 4 ? 3 : 4); j++) {
      let { x, y } = allyPos(j);
      if (P.hero === 7) drone(x, y - 7, "#41ebff");
      else {
        c.globalAlpha = 0.68;
        c.drawImage(girl(4), x - 11, y - 31, 22, 32);
        c.globalAlpha = 1;
      }
    }
  if (p.moving || P.items[P.gun].evo || gears[P.gun].rank >= 2) {
    let tier = gears[P.gun].rank,
      col = gears[P.gun].color;
    for (let k = 0; k <= tier; k++) {
      let a = (k * tau) / (tier + 1) + t;
      box(p.x + cos(a) * 15, p.y + sin(a) * 4 - 5, 1 + tier * 0.24, 2, col);
    }
  }
  let pic = petPics[P.pet];
  c.drawImage(pic, p.x - p.face * 22 - 8, p.y - 28 + 2 * sin(t * 4), 16, 15);
  for (let f of fx) {
    let { x, y, r, color: col, type: k } = f,
      u = f.life / f.dur,
      v = 1 - u;
    c.globalAlpha = min(1, u * 1.4);
    if (k === "ray") drawBeam(f, u);
    else if (k === "spark" || k === "shard") {
      if (S.blur && !S.motion) line(x, y, x - f.dx * 0.045, y - f.dy * 0.045, col + "88");
      box(x, y, r, r, col);
    } else if (k === "core") {
      if (S.light) lumin(x, y + 10, r * 2.6, col + "a0");
      lumin(x, y, r * 1.85, col);
      c.globalAlpha = u * (S.flash ? 0.28 : 0.75);
      ring(x, y, r * 0.5 * (1 - u * u), col, 4 * u);
      box(x - r * u, y - 1, 2 * r * u, 3, "#fff8ce");
      box(x - 1, y - r * u * 0.6, 3, r * u * 1.2, "white");
    } else if (k === "shock") {
      let size = r * (1 - u * u);
      ring(x, y, size, col, min(9, r * 0.14) * u + 1);
      ring(x, y, size * 0.86, "#fff5e5", u * 1.4);
      if (S.quality >= 3 && r > 34 && !S.motion && u > 0.45 && !cutTime) {
        let a = round(x - size),
          b = round(y - size * 0.3);
        c.globalAlpha = 0.48;
        c.drawImage(
          wld,
          2 * (a - cameraX),
          2 * (b - cameraY),
          size * 4,
          9,
          a + sin(t * 26) * 2,
          b,
          size * 2,
          4.5,
        );
      }
    } else if (k === "cloud") {
      c.globalAlpha = u * 0.33;
      glow(x, y, r * (0.55 + v), col);
    } else if (k === "ghost") {
      c.globalAlpha = u * 0.33;
      c.drawImage(girl(P.hero), x - 13, y - 40, 26, 40);
    } else if (k === "fall") {
      c.save();
      c.translate(x, y);
      c.rotate(f.dir * v * [1.52, -1.35, 0.4][f.style]);
      c.drawImage(f.img, -r * 0.27, -r * u, r * 0.54, r * u);
      c.restore();
    }
  }
  c.globalAlpha = 1;
  for (let d of drops) {
    let { x, y } = d;
    lumin(x, y, 14, "#54dfffaa");
    for (let j = -3; j <= 4; j++) {
      let w = j < 0 ? 4 + j + 2 : 4 - j;
      box(x - w, y + j, w * 2 + 1, 1, j < 0 ? "#9fffff" : "#1caaff");
    }
    box(x - 2, y - 2, 2, 2, "white");
  }
  for (let f of fx)
    if (f.type === "text") {
      c.globalAlpha = min(1, f.life * 4);
      c.font = "bold " + f.r + "px monospace";
      c.textAlign = "center";
      c.lineWidth = 2.7;
      c.strokeStyle = "#0a101b";
      c.strokeText(f.text, f.x, f.y);
      c.fillStyle = f.color;
      c.fillText(f.text, f.x, f.y);
    }
  c.globalAlpha = 1;
  for (let q of zones)
    if (q.wait > 0) {
      ring(q.x, q.y, q.r, "#ff264a", 2.5);
      ring(q.x, q.y, q.r * clamp(1 - q.wait, 0.07, 1), "#ffdf8c", 1);
      box(q.x - 1, q.y - 7, 3, 8, "#fff5a1");
      box(q.x - 1, q.y + 3, 3, 2, "#fff5a1");
    }
  if (enemies.length <= 10)
    for (let z of enemies)
      if (
        !fx.some((f) => f.type === "text" && abs(f.x - z.x) < 24 && abs(f.y - z.y + z.h) < 20) &&
        z.role > 0 &&
        !z.chief &&
        z.cloak <= 0 &&
        z.wind <= 0
      ) {
        c.textAlign = "center";
        c.font = "bold 7px monospace";
        c.lineWidth = 2;
        c.strokeStyle = "#090c1c";
        c.fillStyle = z.color;
        let name = z.mini ? "Mini Boss" : mobs[z.role].name;
        c.strokeText(name, z.x, z.y - z.h - 9);
        c.fillText(name, z.x, z.y - z.h - 9);
      }
  if (chain > 0 && combo >= 3) {
    c.textAlign = "center";
    c.font = "bold 10px monospace";
    c.fillStyle = "#ffdb75";
    c.strokeStyle = "#090518";
    c.lineWidth = 3;
    c.strokeText("×" + combo + " COMBO", p.x, p.y + 17);
    c.fillText("×" + combo + " COMBO", p.x, p.y + 17);
  }
}
function flyGem() {
  if (S.motion || !document.body.animate) return;
  let el = document.createElement("div");
  el.className = "fly";
  el.innerHTML = gem;
  document.body.append(el);
  let to = $("wallet").getBoundingClientRect(),
    x = ((heroP.x - cameraX) * innerWidth) / cw,
    y = ((heroP.y - 16 - cameraY) * innerHeight) / ch;
  el.animate(
    [
      { transform: "translate(" + x + "px," + y + "px)" },
      { transform: "translate(" + to.left + "px," + to.top + "px) scale(.55)" },
    ],
    { duration: 460, easing: "ease-in" },
  ).onfinish = () => el.remove();
}
