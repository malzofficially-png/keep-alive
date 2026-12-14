"use strict";
const portraitMode = () => innerHeight >= innerWidth;
let ready = false;
function hud() {
  let p = heroP;
  $("life").textContent = p.hp;
  $("hp").style.clipPath = "inset(0 " + (100 - (100 * p.hp) / p.maxhp) + "% 0 0)";
  $("time").textContent = stamp(clock);
  $("score").textContent = pad(score);
  $("waveTag").textContent = (demo ? "LATIHAN " : "WAVE ") + pad(wave);
  $("waveHUD").textContent =
    phase === "rest"
      ? "WAVE " + pad(wave + 1) + " DALAM " + ceil(rest) + "s"
      : waiting.length + enemies.length + marks.length + " ZOMBIE LAGI";
  $("trackWave").style.transform = "scaleX(" + max(0, (totalWave - waveHits) / totalWave) + ")";
  $("bossbar").hidden = !(boss && boss.hp > 0);
  if (boss && boss.hp > 0) {
    $("bossName").textContent =
      bossInfo(wave).name + " · " + boss.hp + " HP  /  " + (boss.stage === 3 ? "RAGE" : "P" + boss.stage);
    $("bossfill").style.transform = "scaleX(" + boss.hp / boss.maxhp + ")";
  }
  for (let [id, v, label] of [
    ["dash", p.dash, "DASH"],
    ["skill", p.skill, "SKILL"],
    ["ult", 100 - p.energy, "ULT"],
    ["buildKey", 0, "BINA"],
  ]) {
    $(id).classList.toggle("cold", v > 0);
    $(id).querySelector("span").textContent =
      label + (v > 0 ? " " + (id === "ult" ? floor(p.energy) + "%" : v.toFixed(1)) : "");
  }
}
function showPause() {
  clearInput();
  $("cut").hidden = true;
  $("overlay").hidden = false;
  $("heading").textContent = state === "dead" ? "GAME OVER" : "JEDA";
  $("result").textContent = "WAVE " + wave + "  ·  " + score + " KILL  ·  " + stamp(clock);
  $("resume").hidden = state === "dead";
}
function pauseGame() {
  if (stale || state !== "play") return;
  if (dialogMode) closeSheet();
  cancelBuild();
  state = "paused";
  showPause();
  storeGame();
}
function resume() {
  if (state !== "paused" || portraitMode() || dialogMode) return;
  state = "play";
  $("overlay").hidden = true;
  $("cut").hidden = cutTime <= 0;
  audioOn();
}
function showHome() {
  storeGame();
  state = "home";
  $("cut").hidden = $("overlay").hidden = true;
  $("home").hidden = false;
  document.body.classList.add("onHome");
  clearInput();
  refresh();
}
$("optionsBtn").onclick = () => page("settings");
$("pause").onclick = pauseGame;
$("resume").onclick = resume;
$("reset").onclick = () => play(startingWave);
$("homeBtn").onclick = showHome;
$("wearBtn").onclick = () => {
  focusItem = P.gun;
  page("shop");
};
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-a]");
  if (stale) {
    if (el?.dataset.a === "reload") location.reload();
    return;
  }
  if (!el || el.disabled || !ready || portraitMode()) return;
  let a = el.dataset.a,
    k = el.dataset.n,
    n = Number(k);
  audioOn();
  effect(430, 680, 0.07, 0.048);
  if (a === "page") {
    focusHero = P.hero;
    focusItem = P.gun;
    return page(k);
  }
  if (a === "close") return closeSheet();
  if (a === "begin") {
    chosen = P.top + 1;
    confirmStart = false;
    return page("play");
  }
  if (a === "wave") {
    chosen = n;
    confirmStart = false;
    return page("play", true);
  }
  if (a === "start" && n >= 1 && n <= max(50, ceil((P.top + 1) / 10) * 10)) {
    if (P.run && !confirmStart) {
      confirmStart = true;
      return page("play", true);
    }
    return play(n);
  }
  if (a === "continue" && P.run) return play(1, P.run);
  if (["dash", "ability", "ult"].includes(a)) return skillUse(a);
  if (a === "place") return planBuild(n);
  if (a === "rotate" && build) {
    build.rot = (build.rot + 1) % 4;
    return;
  }
  if (a === "cancel") return cancelBuild();
  if (["turn", "repair", "move", "up", "sell"].includes(a)) return doManage(a);
  if (a === "focus") focusHero = n;
  if (a === "item") focusItem = n;
  if (a === "hero") {
    P.hero = n;
    actorLayers = null;
  }
  if (a === "skin") {
    P.skin[n] = 1 - P.skin[n];
    actorLayers = null;
  }
  if (a === "talent" && points(P.hero) > 0 && tree(n) < 10) {
    P.tree[P.hero][n]++;
    if (n === 1 && P.run?.hero === P.hero) {
      P.run.heroP.maxhp += 12;
      P.run.heroP.hp += 12;
    }
  }
  if (a === "sigil" && P.relics.includes(n)) P.sigil = P.sigil === n ? -1 : n;
  if (a === "pet" && P.pets[n]) P.pet = n;
  if (a === "look" && (skinNames[n] || n === -1)) P.look = n;
  let item = P.items[n];
  if (a === "buy" && item && !item.owned && pay(gears[n].cost)) {
    item.owned = true;
    P.gun = n;
    P.look = -1;
    toast(gears[n].name + " dipakai");
  }
  if (item?.owned) {
    if (a === "equip") {
      P.gun = P.gun === n ? 0 : n;
      P.look = -1;
    }
    if (a === "lock" || a === "fav") item[a] = !item[a];
    if (!item.lock && a === "upgrade" && item.lv < 5 && pay(upgradeCost(n))) item.lv++;
    if (!item.lock && a === "evo" && item.lv === 5 && !item.evo && pay(evoCost(n))) item.evo = true;
  }
  if (a === "pull" && pay(30)) {
    let j = floor(Math.random() * 4);
    loot = pets[j][0] + " · " + (P.pets[j] < 10 ? "LV " + ++P.pets[j] : (adjust(15), "MAX +15 DM"));
    effect(450, 1480, 0.52, 0.11);
  }
  if (a === "chest" && pay(10)) {
    let v = 4 + floor(Math.random() * 15);
    adjust(v);
    loot = "Lucky Chest  +" + v + " DM";
  }
  if (a === "claim" && ["missions", "achievements"].includes(dialogMode)) {
    let d = dialogMode === "missions",
      task = missions(d)[n],
      claims = d ? P.claims : P.badges;
    if (task && task[1] >= task[2] && !claims.includes(n) && adjust(task[3])) {
      claims.push(n);
      toast("+" + task[3] + " diamond");
    }
  }
  refresh();
  storeGame();
  page(dialogMode, true);
});
const positionFor = (e) => ({
  x: cameraX + (e.clientX * cw) / innerWidth,
  y: cameraY + (e.clientY * ch) / innerHeight,
});
for (let item of [wld, $("fire")]) {
  item.onpointerdown = (e) => {
    if (state !== "play" || dialogMode || trigger !== null || e.button !== 0 || portraitMode()) return;
    if (item === wld) {
      let p = positionFor(e);
      if (build) {
        cursor = snap(p);
        drag = e.pointerId;
        item.setPointerCapture(drag);
        return;
      }
      let b = devices.find((b) => abs(b.x - p.x) < 12 && abs(b.y - 6 - p.y) < 13);
      if (b) {
        manage = b;
        return page("manage");
      }
    }
    queued = true;
    trigger = e.pointerId;
    item.setPointerCapture(trigger);
    target(e);
  };
  item.onpointermove = (e) => {
    if (build && item === wld) cursor = snap(positionFor(e));
    else if (e.pointerId === trigger) target(e);
  };
  item.onpointerup = (e) => {
    if (build && drag === e.pointerId) {
      drag = null;
      cursor = snap(positionFor(e));
      putDevice();
    }
  };
  item.onpointercancel = () => {
    drag = null;
  };
}
document.addEventListener("pointermove", (e) => {
  if (!S.motion) {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  }
});
addEventListener("keydown", (e) => {
  if (stale || e.ctrlKey || e.altKey || e.metaKey || !ready || portraitMode()) return;
  let k = e.code;
  if (dialogMode) {
    if (k === "Escape") closeSheet();
    return;
  }
  if (state === "home") {
    if (k === "Enter" && document.activeElement === document.body) $("begin").click();
    return;
  }
  if (build) {
    if (k === "Escape") cancelBuild();
    if (k === "KeyR") build.rot = (build.rot + 1) % 4;
    return;
  }
  if (k === "Escape" || k === "KeyP") {
    if (!e.repeat) {
      if (state === "play") pauseGame();
      else resume();
    }
    return;
  }
  if (state !== "play") return;
  if (!e.repeat) {
    let a = { ShiftLeft: "dash", ShiftRight: "dash", KeyQ: "ability", KeyE: "ult" }[k];
    if (a) return skillUse(a);
    if (k === "KeyB") return page("build");
    if (k === "Digit1" || k === "Digit2") return planBuild(k === "Digit1" ? 0 : 3);
    if (k === "KeyF") return changeMode(!auto);
  }
  if (
    ![
      "KeyA",
      "KeyW",
      "KeyD",
      "KeyS",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Space",
    ].includes(k)
  )
    return;
  e.preventDefault();
  if (k === "Space" && !e.repeat) queued = true;
  keys.add(k);
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("resize", () => {
  if (portraitMode()) pauseGame();
  else resize();
});
addEventListener("blur", () => {
  if (!dialogMode) pauseGame();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseGame();
});
addEventListener("pagehide", () => {
  if (ready) storeGame();
});
