page("missions");
ui("claim", 0);
closeSheet();
play(1);
for (let j = 0; j < 30000 && wave <= 15 && state === "play"; j++) {
  if (cutTime) {
    cutTime = 0;
    if (pending) unleash();
  }
  if (j % 30 === 0) {
    if (enemies.length >= 3) skillUse("ability");
    if (boss || enemies.length > 5) skillUse("ult");
  }
  if (j % 60 === 0) {
    let next = P.gun + 1;
    if (gears[next]?.cost <= P.gems) {
      page("shop");
      ui("buy", next);
      closeSheet();
    }
  }
  step(1 / 60);
  updateFX(1 / 60);
  if (phase === "rest" && rest === 4)
    console.log(
      "wave",
      wave,
      "seconds",
      round(clock),
      "hp",
      heroP.hp,
      "coins",
      P.gems,
      "gear",
      gears[P.gun].name,
    );
}
console.log("normal stats", state, wave, score, P.gems, P.bosses, round(clock));
