"use strict";
let cw,
  ch,
  cameraX = 0,
  cameraY = 0,
  small,
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function resize() {
  scene = null;
  $("titleArt").width = 242;
  $("titleArt").height = 151;
  titleArt();
  let width = innerWidth,
    height = innerHeight,
    r = width / height;
  small = r < 1.35;
  let scale = small ? height / (r < 0.8 ? 472 : 408) : min(width / 634, height / 338);
  cw = round(width / scale);
  ch = round(height / scale);
  wld.width = cw * 2;
  wld.height = ch * 2;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
function draw(t) {
  if (state === "home") {
    homeDraw(S.motion ? 0 : homeTime);
    return;
  }
  let p = heroP;
  let centerX = cw >= 632 ? 320 : clamp(p.x, max(82, cw / 2 - 22), min(558, 662 - cw / 2));
  let centerY = clamp(182 + (ch - 370) * 0.32, 182, 214);
  cameraX = round(centerX - cw / 2);
  cameraY = round(centerY - ch / 2);
  let j = S.motion || !S.shake ? 0 : shake * 14;
  c = ctx;
  c.save();
  zoomScene(p);
  c.translate(
    -cameraX + round((Math.random() * 2 - 1) * j),
    -cameraY + round((Math.random() * 2 - 1) * j),
  );
  c.fillStyle = "#091423";
  c.fillRect(cameraX - 3, cameraY - 3, cw + 6, ch + 6);
  c.drawImage(bg, -320, -180);
  floorFX(t);
  paintWorld(t);
  for (let [x, y] of lights) {
    let a = sin(t * 3 + x) * 0.4 + 0.6;
    c.globalAlpha = a;
    glow(x, y, 8, "#ff3315aa");
    box(x - 1, y - 1, 3, 2, "#ff5944");
  }
  c.globalAlpha = 1;
  for (let [x, y] of barrels) firepit(x, y, t);
  for (let i = 0; i < 65; i++) {
    let q = (t * (9 + (i % 5)) + i * 139) % 398;
    box(((i * 187 + q * 0.35) % 660) - 10, 345 - q, 1, 1, i % 3 ? "#a9ccdb66" : "#ffc577ab");
  }
  underlay(t);
  if (aim) {
    let a = aim.world ? atan2(aim.y - p.y, aim.x - p.x) : aim.a;
    for (let i = 17; i < 165; i += 7) {
      let x = p.x + i * cos(a),
        y = p.y + i * sin(a);
      if (!ok(x, y)) break;
      box(x, y - 10, 2, 1, "#ffda6caa");
    }
  }
  for (let z of [...enemies, p, ...devices].sort((a, b) => a.y - b.y)) {
    if (z.kind) {
      deviceArt(z);
      continue;
    }
    if (z === p && p.hurt > 0) c.globalAlpha = 0.48;
    heroine(z, z === p, t);
    c.globalAlpha = 1;
  }
  paintFX(t);
  flanks();
  guide();
  c.restore();
  $("fire").style.setProperty(
    "--charge",
    round(360 * clamp(1 - cool / (heroP.interval || 1), 0, 1)) + "deg",
  );
  $("hurt").style.opacity = S.flash ? 0 : heroP.hurt * 2.3;
}
function stickMove(e) {
  let b = $("stick").getBoundingClientRect(),
    dx = e.clientX - b.left - b.width / 2,
    dy = e.clientY - b.top - b.height / 2;
  let r = b.width * 0.285,
    n = max(hypot(dx, dy), r);
  joy.x = dx / n;
  joy.y = dy / n;
  $("knob").style.transform = "translate(" + joy.x * r + "px," + joy.y * r + "px)";
}
$("stick").onpointerdown = (e) => {
  if (dialogMode || joy.id !== null) return;

  if (state !== "play") return;
  joy.id = e.pointerId;
  $("stick").setPointerCapture(joy.id);
  stickMove(e);
};
function target(e) {
  if (e.currentTarget === wld)
    aim = {
      world: true,
      x: cameraX + (e.clientX * cw) / innerWidth,
      y: cameraY + (e.clientY * ch) / innerHeight + 10,
    };
  else {
    let r = $("fire").getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    aim = hypot(x, y) > r.width * 0.51 ? { a: atan2(y, x) } : null;
  }
}
$("stick").onpointermove = (e) => {
  if (joy.id === e.pointerId) stickMove(e);
};
function release(e) {
  if (joy.id === e.pointerId) {
    joy = { x: 0, y: 0, id: null };
    $("knob").style.transform = "";
  }
  if (trigger === e.pointerId) trigger = null;
  if (!queued && trigger === null) aim = null;
}
for (let name of ["pointerup", "pointercancel", "lostpointercapture"]) addEventListener(name, release);
$("manual").onclick = () => changeMode(false);
$("auto").onclick = () => changeMode(true);
$("sound").onclick = () => {
  sound = !sound;
  audioOn();
  effect(620, 900, 0.13, 0.13);
  $("waves").setAttribute("d", sound ? "M16 7q5 5 0 10M19 4q8 8 0 16" : "M16 9l6 6m0-6-6 6");
  storeGame();
  $("sound").setAttribute("aria-label", sound ? "Senyapkan bunyi" : "Hidupkan bunyi");
};
$("full").hidden = !document.fullscreenEnabled;
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    $("full").hidden = true;
  }
};
let prevTime = performance.now(),
  bank = 0,
  animation = 0,
  renderTime = 0,
  hudTime = 0;
function frame(now) {
  let dt = clamp((now - prevTime) / 1000, 0, 0.1);
  prevTime = now;
  if (!portraitMode() && !document.hidden) {
    if (state === "home") homeTime += dt;
    if (state === "play" && !dialogMode && !build) {
      if (cutTime > 0) {
        cutTime = max(0, cutTime - dt);
        if (!cutTime) {
          $("cut").hidden = true;
          if (pending) unleash();
        } else dt *= 0.14;
      }
      if (hitStop > 0) {
        hitStop -= dt;
        dt = 0;
      }
      bank += dt;
      while (bank >= 1 / 60 && state === "play") {
        step(1 / 60);
        updateFX(1 / 60);
        bank -= 1 / 60;
      }
      animation += dt;
      if (now - hudTime > 65) {
        hud();
        hudTime = now;
      }
    } else bank = 0;
    if (now - renderTime > (dialogMode ? 160 : state === "play" && S.quality > 0 ? 12 : 31)) {
      draw(animation);
      renderTime = now;
    }
  }
  requestAnimationFrame(frame);
}
function loading(n, msg) {
  $("progress").style.width = n + "%";
  $("loadLabel").textContent = msg + "   /   " + n + "%";
}
function boot() {
  let a = $("zface"),
    g = a.getContext("2d"),
    s = sprite(4);
  g.imageSmoothingEnabled = false;
  g.drawImage(s, s.width * 0.2, 0, s.width * 0.72, s.height * 0.38, 3, 0, 90, 78);
  g.globalCompositeOperation = "destination-over";
  g.fillStyle = "#65784c";
  g.fillRect(39, 15, 34, 42);
  g.fillRect(34, 22, 44, 27);
  g.globalCompositeOperation = "source-over";
  g.fillStyle = "#ff7644";
  g.fillRect(33, 32, 6, 6);
  g.fillStyle = "#ffed9c";
  g.fillRect(34, 32, 3, 3);
  loading(9, "Mengesan jangkitan");
  let work = [
    () => {
      girl(P.hero);
      sprite(21);
      loading(33, "Memuat pasukan");
    },
    () => {
      resize();
      nightscape();
      loading(56, "Menyalakan kota");
    },
    () => {
      arena();
      loading(83, "Mencari laluan");
    },
    () => {
      menuInit();
      state = "home";
      homeDraw(0);
      loading(100, "Sedia");
    },
    () => {
      ready = true;
      $("boot").hidden = true;
      document.body.classList.add("loaded");
      prevTime = performance.now();
      requestAnimationFrame(frame);
    },
  ];
  function next() {
    if (portraitMode()) return setTimeout(next, 200);
    work.shift()();
    if (work.length) setTimeout(next, work.length === 1 ? 260 : 185);
  }
  setTimeout(next, 250);
}
async function startGame() {
  try {
    await loadSheet("zombies");
    await Promise.all(["heroine", "rooftops", "gear"].map(loadSheet));
    boot();
  } catch (error) {
    console.error(error);
    $("loadLabel").textContent = "Gambar gagal dimuat. Semak folder Assets/png dan muat semula.";
  }
}
startGame();
