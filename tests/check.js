draw(0);
for (let k of [...pages, "play", "build"]) page(k);
closeSheet();
play(1);
for (let i = 0; i < 240; i++) {
  step(1 / 60);
  updateFX(1 / 60);
}
draw(4);
console.log("wave1", score, P.gems, heroP.hp);
let maps = 0;
for (let x = 60; x < 600; x += 20)
  for (let y = 110; y < 280; y += 20) {
    build = { id: 0 };
    if (valid({ x, y })) maps++;
  }
cancelBuild();
console.log("available tiles", maps);
console.log("Gates", gates.filter(([x, y]) => ok(x, y)).length);
for (let w = 1; w <= 50; w++) {
  P.hero = w % 8;
  actorLayers = null;
  P.gun = Math.floor(w / 6);
  play(w);
  let p = heroP;
  p.hp = 2000;
  p.maxhp = 2000;
  for (let j = 0; j < 6000; j++) {
    if (j % 250 === 0) skillUse("ability");
    if (j === 320) skillUse("ult");
    if (cutTime) {
      cutTime = 0;
      if (pending) unleash();
    }
    step(1 / 60);
    updateFX(1 / 60);
    if (j === 160 && w % 5 === 0) {
      draw(j / 60);
    }
    if (phase === "rest" || state === "dead") break;
  }
  if (w % 5 === 0 || phase !== "rest")
    console.log(
      "wave",
      w,
      phase,
      score,
      round(clock),
      heroP.hp,
      enemies.map((z) => [z.role, z.hp, round(z.x), round(z.y)]).slice(0, 4),
    );
  if (w === 50) console.log("gems", P.gems);
}
