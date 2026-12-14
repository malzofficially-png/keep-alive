"use strict";
const mobs = [
  "Walker",
  "Runner",
  "Tank",
  "Spitter",
  "Bomber",
  "Shadow",
  "Screamer",
  "Mutant",
  "Necromancer",
  "Crawler",
  "Jumper",
  "Armored",
  "Toxic",
  "Frozen",
  "Elite",
].map((name, i) => ({
  name,
  type: [2, 4, 18, 7, 14, 9, 5, 19, 10, 13, 6, 11, 8, 12, 20][i],
  hp: [32, 29, 156, 56, 65, 59, 79, 114, 92, 23, 62, 85, 76, 88, 198][i],
  speed: [13, 31, 8, 14, 18, 24, 12, 15, 11, 22, 20, 10, 16, 17, 21][i],
  h: [30, 27, 47, 31, 36, 33, 35, 43, 37, 19, 29, 39, 34, 32, 46][i],
  color: [
    "#ff6b72",
    "#ff953e",
    "#ffc042",
    "#8efc47",
    "#ff5e25",
    "#976bfd",
    "#f96bca",
    "#98c548",
    "#d482fa",
    "#dc6360",
    "#bbbde9",
    "#a2d6ff",
    "#76ed81",
    "#5fdcff",
    "#ff2370",
  ][i],
  first: [1, 3, 6, 5, 6, 7, 8, 9, 11, 2, 7, 4, 9, 10, 12][i],
  reward: [1, 2, 5, 4, 4, 5, 5, 7, 8, 3, 4, 6, 6, 6, 12][i],
}));
const bossTitles = [
  "THE BUTCHER",
  "QUEEN OF DECAY",
  "ABYSS TITAN",
  "PLAGUE EMPRESS",
  "CRIMSON DEVOURER",
  "NIGHTMARE GOD",
  "FROST WARDEN",
  "VOID MONARCH",
  "ASH SERAPH",
  "THE APOCALYPSE",
];
function bossInfo(n) {
  let i = (n / 5 - 1) % 10;
  return {
    name: bossTitles[i] + (n > 50 ? " Ω" + floor((n - 1) / 50) : ""),
    index: i,
    type: [0, 17, 20, 8, 19, 1, 16, 3, 15, 18][i],
    color: [
      "#ff284c",
      "#84f54b",
      "#a44bff",
      "#7add68",
      "#ff312d",
      "#c768ff",
      "#4cecff",
      "#fe54e4",
      "#ff8c43",
      "#fff2c1",
    ][i],
  };
}
let zones = [],
  drops = [],
  combo = 0,
  chain = 0,
  deadPool = [],
  totalWave = 0,
  cutTime = 0,
  hitStop = 0,
  beat = 0,
  cinema = "",
  pending = false,
  multi = 0;
function snapshot() {
  return JSON.parse(
    JSON.stringify({
      wave,
      startingWave,
      demo,
      hero: P.hero,
      heroP,
      clock,
      score,
      devices,
      enemies,
      marks,
      waiting,
      phase,
      rest,
      spawnIn,
      waveHits,
      invul,
      cool,
      num,
      zones,
      deadPool,
      drops,
      combo,
      chain,
      totalWave,
      pending,
      seed,
    }),
  );
}
function play(n, s = null) {
  dialogMode = "";
  $("sheet").hidden = true;
  clearInput();
  cancelBuild();
  audioOn();
  gearSync();
  $("overlay").hidden = $("home").hidden = $("cut").hidden = $("alert").hidden = true;
  document.body.classList.remove("onHome");
  state = "play";
  clock = score = num = cool = shake = hitStop = cutTime = beat = combo = chain = lastSave = multi = 0;
  invul = 1.6;
  fx = [];
  zones = [];
  devices = [];
  drops = [];
  enemies = [];
  stainList = [];
  deadPool = [];
  boss = null;
  pending = false;
  cinema = "";
  if (s) {
    ({
      wave,
      startingWave,
      demo,
      heroP,
      clock,
      score,
      devices,
      enemies,
      marks,
      waiting,
      phase,
      rest,
      spawnIn,
      waveHits,
      invul,
      cool,
      num,
      zones,
      deadPool,
      drops,
      combo,
      chain,
      totalWave,
      pending,
      seed,
    } = JSON.parse(JSON.stringify(s)));
    P.hero = s.hero;
    actorLayers = null;
    boss = enemies.find((z) => z.chief && z.hp > 0);
    if (pending) unleash();
  } else {
    startingWave = n;
    demo = n > P.top + 1;
    let hp = heroes[P.hero].hp + tree(1) * 12;
    heroP = {
      x: 320,
      y: 192,
      face: 1,
      angle: 0,
      dist: 0,
      hp,
      maxhp: hp,
      recoil: 0,
      hurt: 0,
      dash: 0,
      dashing: 0,
      dx: 1,
      dy: 0,
      skill: 0,
      energy: 100,
      aura: 0,
      guard: 0,
      slow: 0,
      delay: 0,
      petCD: 0,
      pulse: 0,
      regen: 3,
      petHeal: 5,
      interval: 1,
    };
    newWave(n);
  }
  refresh();
  hud();
  storeGame();
}
function newWave(n) {
  wave = n;
  phase = "active";
  waveHits = 0;
  marks = [];
  spawnIn = 0.15;
  waiting = [];
  rest = 0;
  deadPool = [];
  totalWave = min(82, 4 + floor(n * 1.36));
  let available = mobs.map((m, i) => (m.first <= n ? i : -1)).filter((i) => i >= 0);
  for (let i = 0; i < totalWave; i++)
    waiting.push(i === 0 ? available.at(-1) : rnd() < 0.37 ? 0 : pick(available));
  if (n % 5 === 0) waiting.splice(0, 1, -1);
  else if (n >= 4 && n % 5 === 4) waiting[waiting.length - 1] = -2;
  if (n === startingWave && heroP.x === 320 && score === 0) {
    let positions =
      n % 5
        ? [
            [235, 184],
            [410, 203],
            [158, 169],
            [493, 159],
            [184, 232],
            [446, 234],
          ]
        : [
            [197, 192],
            [460, 189],
            [236, 224],
            [414, 238],
          ];
    for (let [x, y] of positions.slice(0, min(waiting.length - 1, n < 5 ? 3 : n < 10 ? 4 : 6))) {
      if (!ok(x, y)) continue;
      let role = waiting.shift();
      if (role < 0) marks.push({ x, y, type: 20, role, life: 0.55 });
      else spawn(role, x, y);
    }
    cool = 0.58;
  }
  flash("WAVE " + pad(n) + "  /  " + (n < 6 ? "SENJA" : n < 16 ? "RIBUT" : "GERHANA"));
  effect(280, 500, 0.3, 0.11);
}
function spawn(r, x, y) {
  let chief = r === -1,
    mini = r === -2,
    role = r < 0 ? 14 : r,
    m = mobs[role],
    info = chief ? bossInfo(wave) : null;
  let hp = round(
    chief
      ? 260 + wave * 44 + wave * wave * 0.34
      : mini
        ? 142 + wave * 14
        : m.hp * (1 + max(0, wave - 4) * 0.038),
  );
  let z = {
    id: ++num,
    x,
    y,
    role,
    chief,
    mini,
    hp,
    maxhp: hp,
    type: chief ? info.type : mini ? 3 : m.type,
    speed: (chief ? 13 : mini ? 14 : m.speed) * (1 + min(0.85, wave * 0.013)),
    h: chief ? 64 : mini ? 49 : m.h,
    r: chief ? 13 : m.h >= 39 ? 9 : 6,
    heavy: m.h >= 39 || chief,
    face: 1,
    angle: 0,
    dist: 0,
    wind: 0,
    attack: 1,
    cd: 1.8 + rnd(),
    stun: 0,
    flash: 0,
    frost: 0,
    burn: 0,
    tick: 0.5,
    armor: role === 11 ? 42 : 0,
    jump: 0,
    cloak: 0,
    stage: 1,
    turn: 0,
    color: info?.color || m.color,
  };
  enemies.push(z);
  effect(74 + role * 12, 38 + role * 3, 0.19, 0.035);
  if (chief) {
    boss = z;
    cinematic("WARNING", info.name, z.color, 1.55);
    burst(x, y, z.color, 66, true);
    shake = 0.4;
  }
  return z;
}
function summon(role, from) {
  if (enemies.length + marks.length >= 32) return;
  let p = spots().sort((a, b) => dist(a, from) - dist(b, from))[0];
  if (!p) return;
  marks.push({ ...p, type: mobs[role].type, role, life: 0.9 });
  totalWave++;
}
function spots() {
  return gates
    .map(([x, y]) => ({ x, y }))
    .filter(
      (p) =>
        ok(p.x, p.y) &&
        dist(p, heroP) > 65 &&
        !devices.some((b) => dist(p, b) < 21) &&
        !marks.some((a) => dist(a, p) < 18) &&
        !enemies.some((z) => dist(z, p) < 13),
    );
}
function waves(dt) {
  if (phase === "rest") {
    if ((rest -= dt) <= 0) newWave(wave + 1);
    return;
  }
  if (waiting.length && (spawnIn -= dt) <= 0 && enemies.length + marks.length < min(32, 5 + wave)) {
    let a = spots();
    if (a.length) {
      let role = waiting.shift(),
        p = role === -1 ? a.sort((a, b) => dist(a, heroP) - dist(b, heroP))[0] : pick(a);
      marks.push({ ...p, role, type: role < 0 ? 20 : mobs[role].type, life: 0.72 });
      spawnIn = max(0.23, 1.22 - wave * 0.052);
    }
  }
  marks = marks.filter((m) => {
    if ((m.life -= dt) > 0) return true;
    spawn(m.role, m.x, m.y);
    return false;
  });
  if (!waiting.length && !marks.length && !enemies.length && !drops.length && !pending) {
    phase = "rest";
    rest = 4;
    if (!demo) P.top = max(P.top, wave);
    let bonus = 5 + wave;
    adjust(bonus);
    heal(35);
    heroP.energy = min(100, heroP.energy + 20);
    zones = [];
    if (wave === 50) {
      cinematic("50 WAVE SELESAI", "ENDLESS MODE", "#ffd166", 2);
      rest = 8;
    }
    flash("WAVE " + pad(wave) + " SELESAI   +" + bonus + " DM", 3);
    effect(420, 970, 0.46, 0.12);
    storeGame();
  }
}
function near(p, r = Infinity) {
  return enemies
    .filter((z) => z.hp > 0 && dist(p, z) < r && z.cloak <= 0)
    .sort((a, b) => dist(a, p) - dist(b, p));
}
function heal(n) {
  let p = heroP,
    nx = min(n, p.maxhp - p.hp);
  p.hp += nx;
  if (nx) label(p, "+" + nx, "#66ffbe");
}
function gain(z, value) {
  drops.push({ x: z.x, y: z.y - 8, origin: z.y, age: 0, value, dx: R(-22, 22) });
}
function tickDrops(dt) {
  for (let d of drops) {
    d.age += dt;
    if (d.age < 0.45) {
      d.x += dt * d.dx;
      d.y = d.origin - 5 - abs(sin(d.age * 12)) * (22 - d.age * 38);
    } else {
      d.x += (heroP.x - d.x) * dt * 9;
      d.y += (heroP.y - 17 - d.y) * dt * 9;
    }
    if (d.age > 0.45 && (hypot(d.x - heroP.x, d.y - heroP.y + 17) < 7 || d.age > 1.32)) {
      adjust(d.value);
      label(heroP, "+" + d.value + " DM", "#54dfff");
      d.done = true;
      effect(980, 1700, 0.096, 0.047);
      flyGem();
    }
  }
  drops = drops.filter((d) => !d.done);
}
function hurt(z, n, col, crit = false) {
  if (z.hp <= 0 || z.phaseGuard > 0) return;
  if (z.armor > 0) {
    let absorb = min(z.armor, ceil(n * 0.6));
    z.armor -= absorb;
    n -= absorb;
  }
  z.hp = max(0, z.hp - max(1, n));
  if (z.chief && z.stage < 3) {
    let threshold = floor(z.maxhp * (z.stage === 1 ? 0.66 : 0.32));
    if (z.hp <= threshold) {
      z.hp = threshold;
      advanceBoss(z, z.stage + 1);
    }
  }
  z.flash = 0.09;
  z.stun = z.chief ? 0.025 : 0.12;
  let a = atan2(z.y - heroP.y, z.x - heroP.x),
    k = z.heavy ? 1 : crit ? 7 : 3;
  move(z, k * cos(a), k * sin(a));
  burst(z.x, z.y - 12, col, crit ? 25 : 12);
  if (S.blood) spray(z.x, z.y - 11, "#f51d44", 6, 40);
  if (S.numbers) label(z, (crit ? "CRIT " : "") + n, crit ? "#ffd166" : "#ffffff", crit);
  if (crit) {
    hitStop = 0.043;
    shake = max(shake, 0.14);
  }
  if (z.hp) return;
  score++;
  waveHits++;
  resetDaily();
  P.daily++;
  P.total++;
  P.xp[P.hero] += z.chief ? 90 : 8;
  if (P.hero === 6) heal(2);
  heroP.energy = min(100, heroP.energy + 6 * (1 + tree(2) * 0.1));
  combo = chain > 0 ? combo + 1 : 1;
  chain = 2.3;
  multi++;
  let value = z.chief
    ? min(200, 50 + wave * 3)
    : z.mini
      ? 30
      : z.role === 14
        ? R(10, 20)
        : mobs[z.role].reward;
  if (combo >= 5 && !z.chief && !z.mini) value += floor(value * min(1, combo * 0.08));
  if (rnd() < 0.035) value += 5;
  gain(z, value);
  effect(170 + z.role * 19, 32 + z.role * 4, 0.24, 0.082, true);
  effect(120 + z.role * 18, 30 + z.role * 5, 0.18, 0.06);
  if (S.blood) stainList.push({ x: z.x, y: z.y, life: 6 });
  if (z.role < 8) deadPool.push(z.role);
  if (z.chief) {
    P.bosses++;
    let relic = bossInfo(wave).index;
    if (!P.relics.includes(relic)) {
      P.relics.push(relic);
      P.sigil = relic;
      flash("RELIK BARU  /  " + bossTitles[relic], 3.4);
    }
    cinematic("BOSS DOWN  /  +" + value + " DM", bossInfo(wave).name, z.color, 1.6);
    burst(z.x, z.y, z.color, 87, true);
    boss = null;
  } else if (z.role === 4) {
    zone(z, 42, 0.55, 19, "blast");
    burst(z.x, z.y, "#ff8032", 38, true);
  } else if (z.role === 12) zone(z, 31, 0.3, 8, "toxic", 4);
  else if (z.role === 13) zone(z, 28, 0.5, 6, "ice");
  death(z);
  if (multi === 3) {
    flash("MULTI KILL  ×" + combo, 0.92);
    burst(heroP.x, heroP.y, "#54dfff", 51);
  }
}
function suffer(n, ice = false) {
  let p = heroP;
  if (invul > 0 || p.guard > 0 || p.dashing > 0 || p.hp <= 0) return;
  p.hp = max(0, p.hp - round(n * (P.hero === 5 ? 0.8 : 1)));
  p.hurt = 0.28;
  invul = 0.83;
  if (ice) p.slow = 2;
  shake = 0.28;
  effect(115, 32, 0.29, 0.15);
  burst(p.x, p.y - 12, "#ff1744", 21);
}
function zone(a, r, delay, dmg, type, life = 0.18) {
  zones.push({ x: a.x, y: a.y, r, wait: delay, dmg, type, life, cd: 0 });
}
function hazards(dt) {
  if (dt <= 0) return;
  zones = zones.filter((q) => {
    if ((q.wait -= dt) > 0) return true;
    if (!q.live) {
      q.live = true;
      let col = q.type === "ice" ? "#3dceff" : q.type === "toxic" ? "#78f654" : "#ff7639";
      burst(q.x, q.y, col, q.r, q.type === "blast");
      effect(90, 28, 0.27, 0.13, true);
      if (q.type === "blast") for (let z of near(q, q.r)) hurt(z, 52, col);
    }
    if ((q.cd -= dt) <= 0) {
      if (dist(q, heroP) < q.r) suffer(q.dmg, q.type === "ice");
      for (let b of devices) if (dist(q, b) < q.r) b.hp -= q.dmg;
      q.cd = 0.85;
    }
    return (q.life -= dt) > 0;
  });
}
function bossCast(z) {
  let i = bossInfo(wave).index,
    p = heroP,
    a = atan2(p.y - z.y, p.x - z.x),
    pattern = z.turn++ % 3;
  let type = ["blast", "toxic", "hit", "toxic", "blast", "hit", "ice", "hit", "blast", "blast"][i],
    dmg = 14 + z.stage * 3;
  if (pattern === 0)
    for (let n = 0; n < z.stage + 1; n++)
      zone(
        { x: p.x + cos(a) * n * 32, y: p.y + sin(a) * n * 32 },
        27,
        0.82 + n * 0.18,
        dmg,
        type,
        type === "toxic" ? 2 : 0.2,
      );
  if (pattern === 1) {
    zone(z, 51 + z.stage * 10, 1.02, dmg + 3, "blast");
    summon([9, 12, 2, 3, 1, 5, 13, 10, 4, 14][i], z);
  }
  if (pattern === 2) {
    flash(
      "WARNING   /   " +
        [
          "CLEAVER",
          "ROT",
          "RIFT",
          "PLAGUE",
          "DRAIN",
          "DREAD",
          "BLIZZARD",
          "VOID",
          "CINDERS",
          "EXTINCTION",
        ][i],
      1.1,
    );
    burst(z.x, z.y, z.color, 48);
    let count = 4 + z.stage + (i % 3);
    for (let j = 0; j < count; j++) {
      let angle = (j * tau) / count + i;
      zone({ x: p.x + cos(angle) * 49, y: p.y + sin(angle) * 49 }, 22, 1.16 + 0.08 * j, dmg, type);
    }
    zone(p, 29, 0.85, dmg + 4, type);
    if (i === 4) z.hp = min(z.maxhp, z.hp + 16);
  }
  if (pattern === 2) {
    if (i === 0)
      for (let j = -2; j <= 2; j++)
        zone({ x: p.x + 34 * j, y: p.y }, 17, 0.76 + abs(j) * 0.18, dmg, "hit");
    if (i === 1) for (let n = 0; n < 2; n++) summon(12, z);
    if (i === 2)
      for (let j = 0; j < 4; j++)
        zone(
          { x: p.x + sin((j * pi) / 2) * 85, y: p.y + cos((j * pi) / 2) * 85 },
          32,
          1.48,
          dmg,
          "blast",
        );
    if (i === 3) zone(p, 45, 1.38, dmg, "toxic", 4.5);
    if (i === 5) {
      z.cloak = 0.8;
      summon(5, z);
    }
    if (i === 6) zone(z, 95, 1.36, dmg, "ice");
    if (i === 7) {
      let b = spots().sort((a, b) => dist(a, p) - dist(b, p))[0];
      if (b) {
        z.x = b.x;
        z.y = b.y;
        burst(z.x, z.y, z.color, 47);
      }
    }
    if (i === 8) for (let b of devices.slice(0, 5)) zone(b, 25, 1.22, dmg, "blast");
    if (i === 9) {
      summon(14, z);
      zone(p, 65, 1.74, dmg, "blast");
    }
  }
  z.cd = 4.8 - z.stage * 0.68;
}
function advanceBoss(z, stage) {
  z.stage = stage;
  z.speed *= 1.22;
  z.phaseGuard = 0.74;
  z.cd = 0.3;
  z.frost = 0;
  cinematic(stage === 3 ? "RAGE MODE" : "FASE 02", bossInfo(wave).name, z.color, 0.88);
  burst(z.x, z.y, z.color, 51);
  if (stage === 3) {
    z.turn = 2;
    shake = 0.42;
  }
}
function enemyAI(z, dt) {
  if (!z.hp) return;
  let p = heroP,
    r = z.role,
    d = dist(z, p),
    a = atan2(p.y - z.y, p.x - z.x);
  z.flash -= dt;
  z.burn -= dt;
  if (z.burn > 0 && (z.tick -= dt) <= 0) {
    z.tick = 0.5;
    hurt(z, 11, "#ff7835");
    if (!z.hp) return;
  }
  if (z.phaseGuard > 0) {
    z.phaseGuard -= dt;
    z.moving = false;
    return;
  }
  z.stun -= dt;
  z.frost -= dt;
  z.cloak -= dt;
  z.jump -= dt;
  z.attack -= dt;
  if (z.stun > 0 || z.frost > 0 || dt === 0) {
    z.moving = false;
    return;
  }
  if (z.chief) {
    let stage = z.hp <= z.maxhp * 0.32 ? 3 : z.hp <= z.maxhp * 0.66 ? 2 : 1;
    if (stage > z.stage) advanceBoss(z, stage);
  }
  if ((z.cd -= dt) <= 0) {
    z.cd = 4.5;
    if (z.chief) bossCast(z);
    else if (r === 3 && d < 165) {
      zone(p, 28, 0.82, 8, "toxic", 3);
      z.cd = 3.1;
    } else if (r === 5) z.cloak = 1.65;
    else if (r === 6 && z.turn++ < 2) {
      summon(0, z);
      burst(z.x, z.y, z.color, 29);
    } else if (r === 8 && deadPool.length && z.turn++ < 3) summon(deadPool.pop(), z);
    else if (r === 10 && d > 45) {
      let x = z.x + cos(a) * 60,
        y = z.y + sin(a) * 60;
      if (ok(x, y) && walkable(z, x, y)) {
        z.jump = 0.62;
        z.jx = x;
        z.jy = y;
      }
    } else if (r === 14) {
      zone(p, 26, 0.8, 16, "hit");
      z.cd = 3.8;
    }
  }
  if (r === 7 && !z.evolved && z.hp < z.maxhp * 0.55) {
    z.evolved = true;
    z.h += 9;
    z.speed *= 1.9;
    z.hp += 22;
    burst(z.x, z.y, z.color, 28);
  }
  if (z.jump > 0) {
    z.x += (z.jx - z.x) * min(1, dt / z.jump);
    z.y += (z.jy - z.y) * min(1, dt / z.jump);
    return;
  }
  if (!ok(z.x, z.y)) {
    z.x = z.jx;
    z.y = z.jy;
  }
  if (p.aura > 0 && P.hero === 5 && d < 86) {
    move(z, -cos(a) * dt * 75, -sin(a) * dt * 75);
    return;
  }
  z.face = z.x < p.x ? 1 : -1;
  let b = devices.find((b) => abs(b.x - z.x) < 18 && abs(b.y - z.y) < 17);
  if (z.wind > 0) {
    if ((z.wind -= dt) <= 0) {
      if (b) b.hp -= z.heavy ? 24 : 12;
      else if (d < z.r + 15 && visible(z, p))
        suffer((z.chief ? 24 : z.heavy ? 16 : 10) + floor(wave / 12), r === 13);
      z.attack = 0.82;
    }
    return;
  }
  if (b || (d <= z.r + 7 && visible(z, p))) {
    z.moving = false;
    if (z.attack <= 0) z.wind = z.heavy ? 0.48 : 0.32;
    return;
  }
  let n = route(z),
    l = dist(n, z) || 1,
    v = min(l, z.speed * dt);
  move(z, ((n.x - z.x) / l) * v, ((n.y - z.y) / l) * v);
}
function fire() {
  const p = heroP,
    j = P.gun,
    g = gears[j],
    k = P.pet,
    boost = 1 + (P.pets[k] - 1) * 0.1;
  let targets = near(p, 260).filter((z) => visible(p, z)),
    z = targets[0],
    a = z ? atan2(z.y - p.y, z.x - p.x) : p.angle;
  if (aim) {
    a = aim.world ? atan2(aim.y - p.y, aim.x - p.x) : aim.a;
    z = targets.find((t) => {
      let h = atan2(t.y - p.y, t.x - p.x) - a;
      return cos(h) > 0 && abs(sin(h)) * dist(t, p) < t.r + 7;
    });
  }
  if (!z && !aim && auto && !queued && !keys.has("Space") && trigger === null) return;
  p.angle = a;
  p.face = cos(a) >= 0 ? 1 : -1;
  p.recoil = 1;
  let rage = P.hero === 6 && p.aura > 0;
  cool = p.interval = 1 / g.rate / (rage ? 2 : 1);
  shake = max(shake, 0.085);
  effect(165 + j * 17, 34, 0.18, 0.13);
  effect(2100, 130, 0.13, 0.16, true);
  let col = g.color;
  ray(p, z || { x: p.x + cos(a) * 193, y: p.y + sin(a) * 193 }, col, j);
  if (!z) return;
  let crit = rnd() * 100 < g.crit + (P.hero === 4 ? 12 : 0) + (k === 3 ? 10 * boost : 0);
  let n = round(
    power(j) *
      (rage ? 2 : 1) *
      (1 +
        tree(0) * 0.08 +
        (level(P.hero) - 1) * 0.018 +
        (P.hero === 1 ? 0.12 : 0) +
        (k === 1 ? 0.15 * boost : 0)) *
      (crit ? g.cd / 100 : 1),
  );
  hurt(z, n, col, crit);
  if (P.hero === 0) z.frost = max(z.frost, 0.31);
  if (j === 1) z.stun = 0.24;
  if (j === 2 || j === 3) {
    z.burn = j === 3 ? 3 : 1.7;
    z.tick = 0.3;
  }
  if (j === 4 || j === 9) z.frost = 0.8;
  if (j === 5 || j === 9)
    for (let t of near(z, 86)
      .filter((t) => t !== z)
      .slice(0, j === 5 ? 2 : 5)) {
      ray(z, t, col, 5);
      hurt(t, round(n * 0.6), col);
    }
  if (j === 6 || j === 8) {
    burst(z.x, z.y, col, 48, true);
    for (let t of near(z, 49)) if (t !== z) hurt(t, round(n * 0.55), col);
  }
  if (j === 7 || j === 8) heal(4);
}
function skillUse(a) {
  if (state !== "play" || build || dialogMode || cutTime > 0) return;
  let p = heroP,
    i = P.hero,
    H = heroes[i],
    col = H.color;
  if (a === "dash") {
    if (p.dash > 0) return;
    p.dash = i === 3 ? 1.2 : 2.4;
    p.dashing = 0.18;
    burst(p.x, p.y, col, 18);
    effect(180, 840, 0.13, 0.1, true);
    return;
  }
  if (a === "ult") {
    if (p.energy < 100) return toast("Tenaga ultimate belum penuh");
    p.energy = 0;
    pending = true;
    cinematic(H.name + "  /  " + H.el, H.ult, col, 1.24, i);
    burst(p.x, p.y, col, 58);
    return;
  }
  if (p.skill > 0) return;
  p.skill = 6;
  effect(310, 890, 0.3, 0.12);
  flash(H.skill, 0.85);
  let target = near(p, 180)[0] || p;
  if (i === 2) heal(28);
  if (i === 3) p.delay = 3;
  if (i === 5) p.guard = 3;
  if (i === 7) devices.forEach((b) => (b.hp = min(b.maxhp, b.hp + 20)));
  for (let z of near(i === 1 ? target : p, [97, 58, 66, 120, 208, 75, 88, 165][i]).slice(
    0,
    i === 4 ? 4 : i === 7 ? 6 : 40,
  )) {
    if (i === 0) z.frost = 2;
    if (i === 6) heal(4);
    if (i === 7 || i === 4) ray(p, z, col, 5);
    hurt(z, round((52 + power(P.gun) * 0.67) * (i === 2 || i === 5 ? 0.45 : 1)), col);
  }
  let center = i === 1 ? target : p;
  burst(center.x, center.y, col, 68, i === 1);
}
function unleash() {
  pending = false;
  let p = heroP,
    i = P.hero,
    H = heroes[i];
  p.aura = [7, 7, 6, 5, 10, 9, 9, 11][i];
  p.pulse = 0;
  if (i === 2) {
    heal(p.maxhp);
    p.guard = 6;
  }
  if (i === 5) p.guard = 9;
  for (let z of near(p, 184)) {
    if (i === 0) z.frost = 7;
    hurt(z, 65 + power(P.gun), H.color);
  }
  burst(p.x, p.y, H.color, 134, true);
  effect(100, 24, 0.56, 0.23);
  shake = 0.4;
}
function assist(dt) {
  let p = heroP,
    i = P.hero,
    k = P.pet,
    H = heroes[i],
    boost = 1 + (P.pets[k] - 1) * 0.1;
  if (i === 2 && (p.regen -= dt) <= 0) {
    heal(1);
    p.regen = 3;
  }
  if (k === 0 && (p.petHeal -= dt) <= 0) {
    heal(round(2 * boost));
    p.petHeal = 5;
  }
  if (k === 2 && (p.petCD -= dt) <= 0) {
    let t = near(p, 126)[0];
    if (t) {
      ray(p, t, "#52eeff", 5);
      hurt(t, round(14 * boost), "#52eeff");
      p.petCD = 1.6;
    }
  }
  if (p.aura > 0 && (p.pulse -= dt) <= 0) {
    p.pulse = 0.59;
    burst(p.x, p.y, H.color, 45);
    if ([1, 4, 7].includes(i))
      for (let [j, z] of near(p, i === 1 ? 156 : 222)
        .slice(0, i === 1 ? 30 : i === 4 ? 3 : 4)
        .entries()) {
        let a = allyPos(j);
        if (i !== 1) ray(a, z, H.color, 5);
        else burst(z.x, z.y, H.color, 26);
        hurt(z, round(37 + power(P.gun) * 0.56), H.color);
      }
  }
}
function step(dt) {
  let p = heroP;
  clock += dt;
  multi = 0;
  invul -= dt;
  cool -= dt;
  shake = max(0, shake - dt * 1.65);
  chain -= dt;
  if ((announceTime -= dt) <= 0) $("alert").hidden = true;
  for (let k of ["hurt", "guard", "aura", "dash", "skill", "slow", "delay", "dashing", "recoil"])
    p[k] -= dt * (k === "recoil" ? 7 : 1);
  p.recoil = max(0, p.recoil);
  p.energy = min(100, p.energy + dt * 1.6);
  let x = joy.x + keys.has("KeyD") + keys.has("ArrowRight") - keys.has("KeyA") - keys.has("ArrowLeft"),
    y = joy.y + keys.has("KeyS") + keys.has("ArrowDown") - keys.has("KeyW") - keys.has("ArrowUp"),
    l = hypot(x, y);
  if (l > 0.08 && p.dashing <= 0) {
    p.dx = x / l;
    p.dy = y / l;
    if (x) p.face = x < 0 ? -1 : 1;
  }
  p.running = l > 0.7;
  let speed = dt * (p.dashing > 0 ? 306 : heroes[P.hero].speed * min(l, 1) * (p.slow > 0 ? 0.5 : 1));
  move(p, p.dx * speed, p.dy * speed);
  weights = null;
  if (p.dashing > 0 && S.blur && !S.motion) addFX("ghost", p.x, p.y, heroes[P.hero].color, 0.21, 1);
  waves(dt);
  let ed = P.hero === 3 && p.aura > 0 ? 0 : p.delay > 0 ? dt * 0.27 : dt;
  if (cool <= 0 && (auto || queued || trigger !== null || keys.has("Space"))) {
    fire();
    queued = false;
    if (trigger === null) aim = null;
  }
  assist(dt);
  tickDevices(dt);
  for (let z of enemies) enemyAI(z, ed);
  for (let j = 0; j < enemies.length && ed; j++)
    for (let k = 0; k < j; k++) {
      let a = enemies[j],
        b = enemies[k],
        d = dist(a, b),
        r = a.r + b.r;
      if (d >= r || a.jump > 0 || b.jump > 0) continue;
      let u = (a.x - b.x) / (d || 1) || 0.11,
        v = (a.y - b.y) / (d || 1),
        f = min(1, (r - d) * 0.32);
      move(a, u * f, v * f);
      move(b, -u * f, -v * f);
    }
  hazards(ed);
  enemies = enemies.filter((z) => z.hp > 0);
  devices = devices.filter((b) => {
    if (b.hp <= 0) burst(b.x, b.y, plans[b.id].color, 26, true);
    return b.hp > 0;
  });
  tickDrops(dt);
  stainList = stainList.filter((s) => (s.life -= dt) > 0);
  if (!S.blood) stainList = [];
  if ((beat -= dt) <= 0) {
    let note = (boss ? [110, 82, 110, 73, 98, 73, 65, 82] : [73, 110, 146, 98, 82, 123, 146, 98])[
      floor(clock / (boss ? 0.25 : 0.5)) % 8
    ];
    effect(note, note * 0.98, 0.34, 0.032);
    if (boss) effect(140, 39, 0.19, 0.05);
    beat = boss ? 0.25 : 0.5;
  }
  if (p.hp <= 0) {
    for (let d of drops) adjust(d.value);
    drops = [];
    if (!demo) P.records.push({ wave, hero: P.hero, time: clock, score });
    P.records.sort((a, b) => b.score - a.score || b.wave - a.wave);
    P.records.length = min(P.records.length, 10);
    P.run = null;
    state = "dead";
    showPause();
    storeGame();
  }
  if (clock - lastSave > 2) {
    storeGame();
    lastSave = clock;
  }
}
