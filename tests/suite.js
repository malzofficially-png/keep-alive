function simulate(frames) {
  for (let j = 0; j < frames && state === "play"; j++) {
    if (cutTime) {
      cutTime = 0;
      if (pending) unleash();
    }
    step(1 / 60);
    updateFX(1 / 60);
  }
}
assert(!adjust(-1));
assert(!adjust(-0.3));
assert(!adjust(NaN));
assert(!adjust(Infinity));
page("missions");
ui("claim", 0);
ui("claim", 0);
assert.equal(P.gems, 25);
page("shop");
ui("buy", 1);
assert.equal(P.gems, 0);
assert.equal(P.gun, 1);
ui("buy", 1);
assert.equal(P.gems, 0);
ui("buy", 2);
assert.equal(P.gun, 1);
adjust(30000);
ui("lock", 1);
ui("upgrade", 1);
assert.equal(P.gems, 30000);
ui("lock", 1);
for (let j = 0; j < 10; j++) ui("upgrade", 1);
assert.equal(P.items[1].lv, 5);
ui("evo", 1);
assert(P.items[1].evo);
play(1);
let amt = P.gems;
planBuild(0);
for (let v of [
  { x: 320, y: 190 },
  { x: 40, y: 140 },
  { x: 200, y: 40 },
  { x: 80, y: 150 },
  { x: 400, y: 110 },
]) {
  cursor = v;
  putDevice();
  assert.equal(P.gems, amt);
}
cursor = { x: 280, y: 190 };
putDevice();
assert.equal(P.gems, amt - 5);
planBuild(3);
cursor = { x: 280, y: 190 };
putDevice();
assert.equal(P.gems, amt - 5);
cursor = { x: 360, y: 190 };
putDevice();
assert.equal(P.gems, amt - 25);
for (let j = 1; j < 12; j++) {
  if (j === 3) continue;
  planBuild(j);
  let a = [];
  for (let x = 60; x < 600; x += 20)
    for (let y = 110; y < 280; y += 20) if (valid({ x, y })) a.push({ x, y });
  cursor = a[0];
  putDevice();
}
assert.equal(devices.length, 12);
manage = devices[0];
page("manage");
for (let n = 0; n < 11; n++) doManage("up");
assert.equal(manage.lv, 10);
manage.hp--;
doManage("repair");
assert.equal(manage.hp, manage.maxhp);
doManage("turn");
assert.equal(manage.rot, 1);
doManage("move");
cursor = { x: 260, y: 190 };
putDevice();
assert.equal(devices[0].x, 260);
draw(0);
simulate(500);
draw(8);
pauseGame();
showHome();
let before = P.run;
play(1, before);
assert.deepStrictEqual(snapshot(), before);
console.log(
  "Save & resume, wallet, upgrades, daily, shop, all 12 buildings OK",
);
let coins = P.gems;
enemies = [];
drops = [];
for (let i = 0; i < 15; i++) {
  let z = spawn(i, 216, 168);
  hurt(z, 9999, z.color);
  hurt(z, 9999, z.color);
}
assert.equal(drops.length, 15);
for (let i = 0; i < 90; i++) tickDrops(1 / 60);
assert(P.gems >= coins + 15);
assert.equal(drops.length, 0);
console.log("15 monsters, drops, kill once OK");
for (let i = 0; i < 8; i++) {
  P.hero = i;
  play(10);
  let p = heroP;
  p.hp -= 45;
  let victim = spawn(2, 255, 182);
  skillUse("ability");
  skillUse("dash");
  skillUse("ult");
  cutTime = 0;
  unleash();
  assert(p.aura > 0);
  let pos = victim.x;
  auto = false;
  draw(i);
  simulate(60);
  draw(i + 1);
  auto = true;
  if (i === 2) assert.equal(p.hp, p.maxhp);
  if (i === 3) assert.equal(victim.x, pos);
}
console.log("8 skills, ultimates, dash OK");
for (let w = 5; w <= 65; w += 5) {
  P.gun = 0;
  play(w);
  let z = spawn(-1, 227, 178);
  z.hp = floor(z.hp * 0.6);
  enemyAI(z, 0.05);
  assert.equal(z.stage, 2);
  z.phaseGuard = 0;
  z.hp = floor(z.maxhp * 0.21);
  enemyAI(z, 0.05);
  assert.equal(z.stage, 3);
  for (let x = 0; x < 3; x++) bossCast(z);
  draw(0.9);
}
console.log("bosses to 65 OK");
P.hero = 1;
P.gun = 0;
P.items[0].evo = false;
play(1);
changeMode(false);
simulate(220);
assert.equal(score, 0);
keys.add("Space");
simulate(180);
assert(score > 0);
keys.clear();
changeMode(true);
console.log("manual OK");
play(5);
let huge = spawn(-1, 225, 182);
hurt(huge, 99999, "#ff4444");
assert.equal(huge.stage, 2);
let remaining = huge.hp;
hurt(huge, 99999, "#ff4444");
assert.equal(huge.hp, remaining);
for (let i = 0; i < 50; i++) enemyAI(huge, 1 / 60);
hurt(huge, 99999, "#ff4444");
assert.equal(huge.stage, 3);
assert(huge.hp > 0);
console.log("High damage phase checks OK");
P.top = 2;
play(50);
assert(demo);
let testRun = snapshot();
play(1, testRun);
assert(demo);
enemies = [];
waiting = [];
marks = [];
waves(0.1);
assert.equal(P.top, 2);
console.log("Training & records OK");
