"use strict";
const plans = [
  "Brown Wooden Box",
  "Medkit Station",
  "Iron Wall",
  "Auto Turret",
  "Ice Tower",
  "Healing Station",
  "Electric Barrier",
  "Drone Station",
  "Diamond Generator",
  "Energy Shield",
  "Mystic Tower",
  "Divine Guardian",
].map((name, i) => ({
  name,
  cost: [5, 10, 15, 20, 35, 50, 75, 100, 150, 200, 300, 500][i],
  hp: [90, 70, 240, 96, 115, 132, 210, 156, 140, 270, 208, 325][i],
  desc: [
    "Halang zombie",
    "Rawat 10 HP dekat",
    "Dinding tebal",
    "Tembak automatik",
    "Bekukan sasaran",
    "Rawat kawasan",
    "Renjatan jarak dekat",
    "Drone sokongan",
    "Hasil 2 DM / 12s",
    "Kebal dalam radius",
    "Nova kawasan",
    "Serang dan pulih HP",
  ][i],
  art: [
    "block",
    "medbox",
    "metalbox",
    null,
    "bluebox",
    "med",
    "power",
    "pc",
    "chest",
    "tank",
    "greenbox",
    "yellowbox",
  ][i],
  color: [
    "#ea9848",
    "#ff677a",
    "#aebacd",
    "#39e6ff",
    "#71b3ff",
    "#6bffb4",
    "#fff066",
    "#74a5ff",
    "#4deeff",
    "#aa98ff",
    "#ce67ff",
    "#ffdb71",
  ][i],
}));
let devices = [],
  build = null,
  cursor = null,
  drag = null;
const repairCost = (b) => ceil((1 - b.hp / b.maxhp) * plans[b.id].cost * 0.55),
  upCost = (b) => ceil(plans[b.id].cost * (0.45 + b.lv * 0.1)),
  sale = (b) => floor((b.paid * 0.45 * b.hp) / b.maxhp);
function buildMenu(k) {
  if (k === "build")
    return (
      '<p>Pilih bangunan lalu seret di arena. Hijau bermakna sah. Ketuk bangunan yang sudah dipasang untuk mengurusnya.</p><div class="grid">' +
      plans
        .map((p, i) =>
          tile(
            "place",
            i,
            pic("build", i),
            p.name + " · " + p.cost + " DM",
            p.desc,
            p.color,
            false,
            P.gems < p.cost,
          ),
        )
        .join("") +
      "</div>"
    );
  let b = manage;
  return (
    '<div class="lead">' +
    pic("build", b.id) +
    "<div><h3>" +
    plans[b.id].name +
    " · LV " +
    b.lv +
    "</h3><p>" +
    plans[b.id].desc +
    " · " +
    b.hp +
    " / " +
    b.maxhp +
    ' HP</p></div></div><div class="toolbar">' +
    btn("up", 0, b.lv < 10 ? "UPGRADE " + upCost(b) + " DM" : "LV MAX", true, b.lv >= 10) +
    btn("repair", 0, "BAIKI " + repairCost(b) + " DM", false, b.hp >= b.maxhp) +
    btn("move", 0, "PINDAH") +
    btn("turn", 0, "PUTAR " + b.rot * 90 + "°") +
    btn("sell", 0, "JUAL +" + sale(b) + " DM") +
    "</div>"
  );
}
const snap = (p) => ({ x: round(p.x / 20) * 20, y: round((p.y - 10) / 20) * 20 + 10 });
function planBuild(id, old = null) {
  if (state !== "play" || !plans[id] || (!old && P.gems < plans[id].cost))
    return toast("Diamond tidak cukup");
  closeSheet();
  build = { id, old, rot: old?.rot || 0 };
  cursor = snap(old || { x: heroP.x + 36, y: heroP.y });
  $("placing").hidden = false;
  document.body.classList.add("buildMode");
  $("placeText").textContent = plans[id].name + " · " + (old ? 0 : plans[id].cost) + " DM";
}
function cancelBuild() {
  build = cursor = drag = null;
  $("placing").hidden = true;
  document.body.classList.remove("buildMode");
}
function valid(p) {
  if (!build || !ok(p.x, p.y)) return false;
  for (let x of [-9, 9]) for (let y of [-9, 9]) if (!ok(p.x + x, p.y + y)) return false;
  return (
    !devices.some((b) => b !== build.old && abs(b.x - p.x) < 20 && abs(b.y - p.y) < 20) &&
    ![heroP, ...enemies, ...marks].some((z) => dist(p, z) < (z.r || 8) + 14) &&
    !clutter.some((z) => dist(p, z) < 11 + z.r) &&
    !gates.some(([x, y]) => dist(p, { x, y }) < 22)
  );
}
function putDevice() {
  if (!valid(cursor)) return toast("Petak terhalang. Pilih petak hijau.");
  let { id, old, rot } = build,
    { cost, hp } = plans[id];
  if (old) {
    if (!devices.includes(old)) return cancelBuild();
    Object.assign(old, cursor, { rot });
  } else {
    if (!pay(cost)) return;
    devices.push({
      ...cursor,
      id,
      hp,
      maxhp: hp,
      rot,
      kind: id === 0 ? "box" : "bot",
      paid: cost,
      lv: 1,
      cd: id === 8 ? 12 : 0.4,
      pulse: 0,
      angle: 0,
    });
    P.built++;
  }
  burst(cursor.x, cursor.y, plans[id].color, 22);
  effect(210, 650, 0.2, 0.12);
  cancelBuild();
  storeGame();
}
function doManage(a) {
  let b = manage;
  if (dialogMode !== "manage" || !devices.includes(b)) return;
  if (a === "move") return planBuild(b.id, b);
  if (a === "sell") {
    devices.splice(devices.indexOf(b), 1);
    adjust(sale(b));
    closeSheet();
    return;
  }
  if (a === "turn") b.rot = (b.rot + 1) % 4;
  if (a === "up") {
    let cost = upCost(b);
    if (b.lv >= 10 || !pay(cost)) return;
    b.paid += cost;
    b.lv++;
    b.maxhp += ceil(plans[b.id].hp * 0.32);
    b.hp = b.maxhp;
  }
  if (a === "repair" && pay(repairCost(b))) b.hp = b.maxhp;
  effect(460, 1050, 0.16, 0.09);
  burst(b.x, b.y, "#54dfff", 28);
  storeGame();
  page("manage");
}
function drawDevice(g, b) {
  let id = b.id,
    p = plans[id];
  g.save();
  g.translate(0, -7);
  g.rotate((b.rot * pi) / 2);
  g.translate(0, 7);
  if (id === 3 || !id) buildSprite(g, { ...b, angle: (b.angle || 0) - (b.rot * pi) / 2 });
  else {
    g.drawImage(prop(p.art), -10, -17, 20, 21);
    g.fillStyle = "#0c1125";
    g.fillRect(-6, -13, 12, 10);
    g.fillStyle = p.color;
    let symbols = [
      "",
      "00100/00100/11111/00100/00100",
      "11111/00100/00100/00100/11111",
      "",
      "10101/01110/11111/01110/10101",
      "01010/11111/11111/01110/00100",
      "00110/01100/11111/00110/01100",
      "10001/01110/11011/01110/10001",
      "01110/11011/11111/01110/00100",
      "11111/10101/10001/01010/00100",
      "00100/01110/11011/01110/00100",
      "10101/11111/01110/00100/11111",
    ];
    symbols[id].split("/").forEach((row, y) =>
      [...row].forEach((bit, x) => {
        if (bit === "1") g.fillRect(x * 2 - 5, y * 2 - 13, 2, 2);
      }),
    );
    if (id >= 4) {
      g.fillRect(-7, -20, 14, 2);
      g.fillRect(-2, -23, 4, 4);
    }
  }
  if (b.lv >= 3) {
    g.fillStyle = b.lv >= 7 ? "#ffcf66" : "#a8def0";
    for (let x of [-10, 8]) g.fillRect(x, -16, 2, 20);
  }
  g.fillStyle = p.color;
  g.fillRect(-3, -18, 6, 2);
  if (b.lv === 10) g.fillRect(-8, 1, 16, 3);
  for (let n = 1; n <= 3; n++)
    if (b.hp / b.maxhp < 1 - n * 0.24) {
      g.fillStyle = "#160a09";
      for (let j = 0; j < 10; j++)
        g.fillRect(-11 + n * 5 + round(sin(j * 0.6) * 2), -17 + j + n * 2, 2, 2);
    }
  g.restore();
}
function deviceArt(b) {
  let { x, y } = b;
  oval(x, y + 2, 13, 4, "#080a1599");
  c.save();
  c.translate(x, y);
  drawDevice(c, b);
  c.restore();
  box(x - 10, y + 5, 20, 2, "#091126");
  box(x - 10, y + 5, ceil((20 * b.hp) / b.maxhp), 2, plans[b.id].color);
  if (b.id === 9 || b.id === 5) ring(x, y, 60, plans[b.id].color + "84", 1);
  if (b.id === 7) drone(x + cos(clock * 3) * 14, y - 30 + sin(clock * 3) * 6, "#62eaff");
}
function guide() {
  if (!build) return;
  for (let x = 60; x <= 580; x += 20)
    for (let y = 110; y <= 270; y += 20)
      if (ok(x, y)) {
        box(x - 10, y - 10, 19, 19, "#080a193e");
        box(x - 10, y - 10, 2, 2, "#bcefff77");
      }
  let { x, y } = cursor,
    col = valid(cursor) ? "#42ff97" : "#ff1744";
  box(x - 10, y - 10, 20, 20, col + "77");
  ring(x, y, 15, col, 2);
  c.save();
  c.globalAlpha = 0.72;
  c.translate(x, y);
  drawDevice(c, { ...build, lv: 1, kind: build.id ? "bot" : "box", hp: 1, maxhp: 1 });
  c.restore();
}
function walkable(p, x, y) {
  return p.jump > 0 || !devices.some((b) => abs(b.x - x) < 14 && abs(b.y - y) < 13);
}
function tickDevices(dt) {
  for (let b of devices) {
    let id = b.id,
      k = 1 + 0.24 * (b.lv - 1),
      r = [0, 42, 0, 130, 118, 60, 46, 197, 0, 60, 132, 176][id],
      p = heroP;
    b.pulse -= dt;
    if (!r && id !== 8) continue;
    if ((b.cd -= dt) > 0) continue;
    b.cd = 0.22;
    if (id === 8) {
      if (phase === "active") {
        gain(b, 1 + b.lv);
        b.cd = 12;
      }
      continue;
    }
    if (id === 9 && dist(b, p) < r) {
      p.guard = max(p.guard, 0.55);
      b.cd = max(0.6, 3 / k);
      continue;
    }
    if ([1, 5, 11].includes(id) && dist(b, p) < r && p.hp < p.maxhp) {
      heal(round((id === 1 ? 10 : 16) * k));
      burst(b.x, b.y, "#64ffbd", 21);
      b.cd = id === 1 ? 9 : 4;
      if (id !== 11) continue;
    }
    if (![3, 4, 6, 7, 10, 11].includes(id)) continue;
    let targets = near(b, r);
    if (!targets.length) continue;
    for (let z of targets.slice(0, [6, 10].includes(id) ? 6 : id === 11 ? 3 : 1)) {
      b.angle = atan2(z.y - b.y, z.x - b.x);
      b.pulse = 0.15;
      if (id === 4) z.frost = 2;
      ray(b, z, plans[id].color, id === 6 || id === 10 ? 5 : 1);
      hurt(
        z,
        round([0, 0, 0, 18, 15, 0, 34, 36, 0, 0, 55, 92][id] * k * (P.hero === 7 ? 1.35 : 1)),
        plans[id].color,
      );
    }
    b.cd = [0, 0, 0, 0.93, 1.2, 0, 1.1, 0.55, 0, 0, 1.15, 0.68][id] / (1 + b.lv * 0.025);
  }
}
