"use strict";
const icons = [
  "M5 21v-3a7 6 0 0 1 14 0v3M8 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0M3 7l1-3 2 1m12 0 2-1 1 3",
  "M4 20V8h16v12zM8 8V4h8v4M4 13h16M10 12v3h4v-3",
  "M3 4h3l2 12h11l2-9H7m3 12v1m7-1v1",
  "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM3 3v4M1 5h4M20 17v5M18 20h4",
  "M3 4l6 4h6l6-4v11q-1 6-9 6t-9-6zM8 12v2m8-2v2m-5 3h2",
  "M12 21v-8m-8-3 8 5 8-5M9 3h6v6H9zM1 5h5v5H1zm17 0h5v5h-5zM12 9v5",
  "M4 4h16v17H4zM8 2h8v4H8zM8 13l3 3 6-6",
  "M7 3h10v6q0 6-5 6T7 9zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10",
  "M3 21V10h5v11zm6 0V3h6v18zm7 0V13h5v8z",
  "M3 6h5m5 0h8M3 12h10m5 0h3M3 18h3m5 0h10M8 4h5v4H8zM13 10h5v4h-5zM6 16h5v4H6z",
  "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 17v-6m0-4v1",
  "M4 5l7 7-7 7m9-14 7 7-7 7",
  "M14 2 4 14h7l-1 8 10-13h-7z",
  "M12 2l3 6 7-3-3 12H5L2 5l7 3zM6 21h12",
  "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10",
];
const icon = (i) =>
    '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" d="' +
    icons[i] +
    '"/></svg>',
  gem = '<svg viewBox="0 0 22 18"><use href="#gemIcon"/></svg>';
const pages = [
  "character",
  "inventory",
  "shop",
  "gacha",
  "pet",
  "skill tree",
  "missions",
  "achievements",
  "leaderboard",
  "settings",
  "credits",
];
const action = (a, n) => ' data-a="' + a + '" data-n="' + n + '" ',
  btn = (a, n, label, on = false, no = false) =>
    '<button class="' +
    (on ? "act" : "tab") +
    '" ' +
    action(a, n) +
    (no ? " disabled" : "") +
    ">" +
    label +
    "</button>",
  pic = (type, n) =>
    '<canvas data-pic="' + type + '" data-id="' + n + '" width="96" height="96"></canvas>',
  tile = (a, n, src, title, sub, col, on = false, no = false) =>
    '<button class="tile ' +
    (on ? "on" : "") +
    '" style="--t:' +
    col +
    ";--del:" +
    min(12, n) * 0.023 +
    's" ' +
    action(a, n) +
    (no ? " disabled" : "") +
    ">" +
    src +
    "<span>" +
    title +
    "</span><small>" +
    sub +
    "</small></button>",
  row = (x, y) => '<div class="row"><div>' + x + "</div>" + y + "</div>";
let focusHero = 1,
  focusItem = 0,
  chosen = 1,
  manage = null,
  loot = "",
  confirmStart = false;
function refresh() {
  resetDaily();
  gearSync();
  adjust(0);
  const i = P.hero,
    H = heroes[i];
  document.body.style.setProperty("--hot", H.color);
  document.body.classList.toggle("calm", S.motion);
  $("pilot").innerHTML =
    H.name.toUpperCase() +
    "  /  LV " +
    level(i) +
    "<small>GUEST   ·   V2.0   ·   " +
    (saved ? "LOCAL" : "SESI INI") +
    "</small>";
  portrait($("av"), i);
  $("continue").disabled = !P.run;
  $("continue").innerHTML = P.run ? "CONTINUE <small>" + pad(P.run.wave) + "</small>" : "CONTINUE";
  $("event").innerHTML =
    icon(6) +
    "<span><small>RED MOON  /  HARIAN</small>" +
    (P.claims.includes(0) ? "Kalahkan 25 zombie  ·  " + min(P.daily, 25) + "/25" : "Ambil 25 diamond") +
    "</span>";
}
function menuInit() {
  pages.forEach((k, i) =>
    $(i < 6 ? "mainnav" : "rail").insertAdjacentHTML(
      "beforeend",
      '<button style="--del:' +
        (i * 0.03 + 0.2) +
        's" ' +
        action("page", k) +
        ">" +
        icon(i) +
        k.toUpperCase() +
        "</button>",
    ),
  );
  ["dash", "skill", "ult", "buildKey"].forEach(
    (id, i) => ($(id).innerHTML = icon(11 + i) + "<span></span>"),
  );
  $("waves").setAttribute("d", sound ? "M16 7q5 5 0 10M19 4q8 8 0 16" : "M16 9l6 6m0-6-6 6");
  $("sound").setAttribute("aria-label", sound ? "Senyapkan bunyi" : "Hidupkan bunyi");
  $("auto").setAttribute("aria-pressed", auto);
  $("manual").setAttribute("aria-pressed", !auto);
  refresh();
}
function fillArt() {
  for (const a of $("inside").querySelectorAll("canvas")) {
    let i = +a.dataset.id,
      k = a.dataset.pic,
      g = a.getContext("2d");
    g.imageSmoothingEnabled = false;
    if (k === "face") {
      portrait(a, i);
      continue;
    }
    if (k === "build") {
      g.translate(48, 71);
      g.scale(3, 3);
      drawDevice(g, { id: i, lv: 1, rot: 0, kind: i === 0 ? "box" : "bot", hp: 1, maxhp: 1 });
      continue;
    }
    let s =
        k === "mob"
          ? sprite(i)
          : k === "girl"
            ? girl(i)
            : k === "pet"
              ? petPics[i]
              : sprite(21 + (k === "gear" ? gears[i].skin : i)),
      scale = 88 / max(s.width, s.height);
    g.drawImage(
      s,
      48 - (s.width * scale) / 2,
      48 - (s.height * scale) / 2,
      s.width * scale,
      s.height * scale,
    );
  }
}
function closeSheet() {
  if (stale) return;
  dialogMode = "";
  $("sheet").hidden = true;
  clearInput();
  refresh();
  storeGame();
}
function missions(d) {
  resetDaily();
  return d
    ? [
        ["Log masuk hari ini", 1, 1, 25],
        ["Kalahkan 25 zombie", P.daily, 25, 40],
        ["Kalahkan 80 zombie", P.daily, 80, 80],
      ]
    : [
        ["Darah pertama", P.total, 1, 10],
        ["Jurutera", P.built, 3, 35],
        ["Pemburu bos", P.bosses, 1, 65],
        ["Penakluk", P.top, 20, 200],
        ["Legenda", P.total, 1000, 400],
        ["Akhir dunia", P.top, 50, 600],
      ];
}
const options = {
  density: "Effect Density",
  thick: "Effect Thickness",
  bloom: "Bloom Intensity",
  shake: "Screen Shake",
  numbers: "Damage Numbers",
  blood: "Blood Effects",
  blur: "Motion Blur",
  light: "Dynamic Lighting",
  flash: "Reduced Flash",
  motion: "Reduced Motion",
};
const presets = ["LOW", "MEDIUM", "HIGH", "ULTRA", "CINEMATIC"];
function page(k, keep = false) {
  if (!k || stale) return;
  let panel = $("inside"),
    pos = keep ? panel.scrollTop : 0,
    top = keep ? panel.querySelector(".grid")?.scrollTop : 0;
  clearInput();
  dialogMode = k;
  $("sheet").hidden = false;
  $("name").textContent =
    {
      play: "Pilih wave",
      manage: "Urus pertahanan",
      build: "Bina pertahanan",
      leaderboard: "Leaderboard · tempatan",
    }[k] || k;
  $("above").innerHTML =
    gem + P.gems + " DM   /   " + heroes[P.hero].name.toUpperCase() + "  LV " + level(P.hero);
  let html = "",
    i = focusHero,
    H = heroes[i],
    j = focusItem,
    G = gears[j],
    o = P.items[j],
    d = k === "missions",
    claimed = d ? P.claims : P.badges;
  if (k === "play") {
    let cap = max(50, 10 * ceil((P.top + 1) / 10));
    chosen = clamp(chosen, 1, cap);
    html =
      '<div class="toolbar lineup">' +
      pic(
        "mob",
        chosen % 5 === 0 ? bossInfo(chosen).type : mobs.filter((z) => z.first <= chosen).at(-1).type,
      ) +
      btn("start", chosen, confirmStart ? "GANTI SIMPANAN & MAIN" : "MAIN WAVE " + pad(chosen), true) +
      "<span>" +
      (chosen % 5 === 0
        ? bossInfo(chosen).name
        : "Dua bumbung  /  " + (chosen < 6 ? "Senja" : chosen < 16 ? "Ribut" : "Gerhana")) +
      " · " +
      min(82, 4 + floor(chosen * 1.36)) +
      " zombie</span></div><p>" +
      (chosen > P.top + 1 ? "Latihan. Diamond dan EXP kekal, rekod wave tidak berubah. " : "") +
      (P.run ? "Permainan baru akan menggantikan sesi Continue. " : "") +
      'Analog atau WASD untuk gerak. Space untuk tembak, F untuk tukar mod. Shift untuk dash, Q untuk skill, E untuk ultimate dan B untuk bina.</p><div class="grid waves">' +
      Array.from({ length: cap }, (_, i) =>
        tile(
          "wave",
          i + 1,
          "",
          pad(i + 1),
          i < P.top ? "SELESAI" : (i + 1) % 5 ? "MAIN" : "BOS",
          (i + 1) % 5 ? "#7adfff" : "#ff5578",
          chosen === i + 1,
          false,
        ),
      ).join("") +
      "</div>";
  } else if (k === "character") {
    html =
      '<div class="split"><div class="grid">' +
      heroes
        .map((h, n) =>
          tile(
            "focus",
            n,
            pic("face", n),
            h.name,
            (n === P.hero ? "AKTIF · " : "") + ranks[h.rank],
            colors[h.rank],
            n === i,
          ),
        )
        .join("") +
      '</div><div class="box"><div class="lead" style="--t:' +
      H.color +
      '">' +
      pic("girl", i) +
      "<div><h3>" +
      H.name +
      " · " +
      H.title +
      "</h3>" +
      H.el +
      " / " +
      H.mood +
      "<p>LV " +
      level(i) +
      " · " +
      P.xp[i] +
      " EXP<br>" +
      (H.hp + treeAt(i, 1) * 12) +
      " HP · " +
      H.speed +
      " SPD</p></div></div><p>Pasif — " +
      H.passive +
      "</p><p>" +
      H.skill +
      " — " +
      H.detail +
      "</p><p>" +
      H.ult +
      " — " +
      H.info +
      '</p><div class="toolbar">' +
      btn("hero", i, i === P.hero ? "AKTIF" : "PILIH", true, i === P.hero) +
      btn("skin", i, "SKIN · " + (P.skin[i] ? "FAJAR" : "MALAM")) +
      "</div></div></div>";
  } else if (k === "skill tree") {
    i = P.hero;
    html =
      "<h3>" +
      heroes[i].name +
      "  /  " +
      points(i) +
      " mata tersedia</h3><p>+1 mata setiap level. " +
      (level(i) < 50 ? P.xp[i] + " / " + level(i) ** 2 * 35 + " EXP" : "LV MAX") +
      "</p>" +
      ["Kuasa · +8% damage", "Vitaliti · +12 HP", "Fokus · +10% tenaga ultimate"]
        .map((s, n) =>
          row(s + " · " + tree(n) + "/10", btn("talent", n, "+1", true, points(i) < 1 || tree(n) >= 10)),
        )
        .join("");
  } else if (k === "shop" || k === "inventory") {
    let n = gears[P.gun],
      delta = power(j) - power(P.gun);
    html =
      '<div class="split"><div class="grid">' +
      gears
        .map((g, l) => {
          let a = P.items[l];
          return k === "inventory" && !a.owned
            ? ""
            : tile(
                "item",
                l,
                pic("gear", l),
                g.name,
                (a.fav ? "★ " : "") + (P.gun === l ? "AKTIF" : a.owned ? "LV " + a.lv : g.cost + " DM"),
                colors[g.rank],
                l === j,
              );
        })
        .join("") +
      '</div><div class="box"><div class="lead" style="--t:' +
      G.color +
      '">' +
      pic("gear", j) +
      "<div><h3>" +
      G.name +
      "</h3>" +
      ranks[G.rank] +
      " · " +
      G.el +
      "<p>" +
      G.ability +
      "</p></div></div><p>LV " +
      o.lv +
      (o.evo ? " ✦ EVO" : "") +
      " · " +
      power(j) +
      " DMG (" +
      (delta >= 0 ? "+" : "") +
      delta +
      ") · " +
      G.rate.toFixed(2) +
      "/s<br>Crit " +
      G.crit +
      "% · Crit DMG " +
      G.cd +
      "%<br>Aktif — " +
      n.name +
      " · " +
      power(P.gun) +
      " DMG · " +
      n.rate.toFixed(2) +
      '/s</p><div class="toolbar">' +
      (o.owned
        ? btn("equip", j, P.gun === j ? (j ? "LEPAS" : "AKTIF") : "PAKAI", true, j === 0 && P.gun === 0) +
          btn("lock", j, o.lock ? "BUKA KUNCI" : "KUNCI") +
          btn("fav", j, o.fav ? "BUANG FAVORIT" : "FAVORIT") +
          (o.lv < 5
            ? btn("upgrade", j, "UPGRADE " + upgradeCost(j) + " DM", false, o.lock)
            : btn(
                "evo",
                j,
                o.evo ? "EVOLUSI MAX" : "EVOLUSI " + evoCost(j) + " DM",
                false,
                o.evo || o.lock,
              ))
        : btn("buy", j, "BELI " + G.cost + " DM", true)) +
      "</div><p>Kunci melindungi item daripada upgrade dan evolusi.</p>" +
      btn("page", k === "shop" ? "inventory" : "shop", k === "shop" ? "INVENTORY" : "SHOP") +
      "</div></div>";
    if (k === "inventory")
      html +=
        "<h3>Relik bos · " +
        P.relics.length +
        '/10</h3><p>Setiap kemenangan bos pertama membuka aura khas. Pilih satu untuk dipakai atau dilepas.</p><div class="toolbar">' +
        P.relics.map((n) => btn("sigil", n, bossTitles[n], P.sigil === n)).join("") +
        "</div><h3>Skin V1 · kosmetik</h3>" +
        btn("look", -1, "ASAL", P.look === -1) +
        '<div class="grid">' +
        skinNames
          .map((s, l) => tile("look", l, pic("look", l), s, "", colors[l % 6], P.look === l))
          .join("") +
        "</div>";
  } else if (k === "pet" || k === "gacha") {
    html =
      '<div class="grid">' +
      pets
        .map(([name, desc, col], n) =>
          tile("pet", n, pic("pet", n), name + " · LV " + P.pets[n], desc, col, P.pet === n, !P.pets[n]),
        )
        .join("") +
      '</div><p>Pilih pet untuk ikut bertempur. Setiap level tambahan menguatkan bonus sebanyak 10%.</p><div class="toolbar">' +
      (k === "pet"
        ? btn("page", "gacha", "GACHA", true)
        : btn("pull", 0, "GACHA · 30 DM", true) + btn("chest", 0, "LUCKY CHEST · 10 DM")) +
      "</div><p>" +
      (k === "gacha"
        ? "Peluang setiap pet 25%. Duplikat naikkan level sehingga 10, selepas itu pulang 15 DM. Peti mengandungi 4–18 DM secara rawak. Hanya diamond permainan."
        : "") +
      "</p><h3>" +
      loot +
      "</h3>";
  } else if (d || k === "achievements") {
    html =
      (d ? "<p>Reset setiap tengah malam waktu Malaysia.</p>" : "") +
      missions(d)
        .map(([x, y, z, r], n) =>
          row(
            x + " · " + min(y, z) + " / " + z,
            btn(
              "claim",
              n,
              claimed.includes(n) ? "DIAMBIL" : "AMBIL " + r + " DM",
              true,
              y < z || claimed.includes(n),
            ),
          ),
        )
        .join("");
  } else if (k === "leaderboard") {
    html =
      "<h3>" +
      P.total +
      " kill · " +
      P.bosses +
      " bos · " +
      P.top +
      " wave selesai</h3><p>10 sesi terbaik di pelayar ini, mengikut jumlah kill. Rekod masuk selepas sesi tamat.</p>" +
      P.records
        .map((a, n) =>
          row(
            "#" + (n + 1) + "   " + heroes[a.hero].name + " · Wave " + a.wave,
            a.score + " kill · " + stamp(a.time),
          ),
        )
        .join("");
  } else if (k === "settings") {
    html =
      row(
        "Effect Quality",
        '<select data-opt="quality">' +
          presets
            .map(
              (v, i) =>
                '<option value="' +
                i +
                '" ' +
                (S.quality === i ? "selected" : "") +
                ">" +
                v +
                "</option>",
            )
            .join("") +
          "</select>",
      ) +
      Object.entries(options)
        .map(([a, label]) =>
          row(
            '<label for="opt' + a + '">' + label + "</label>",
            typeof S[a] === "boolean"
              ? '<input id="opt' +
                  a +
                  '" type="checkbox" data-opt="' +
                  a +
                  '" ' +
                  (S[a] ? "checked" : "") +
                  ">"
              : "<output>" +
                  S[a] +
                  '%</output><input id="opt' +
                  a +
                  '" type="range" min="' +
                  (a === "thick" ? 50 : a === "density" ? 20 : 0) +
                  '" max="200" step="5" value="' +
                  S[a] +
                  '" data-opt="' +
                  a +
                  '">',
          ),
        )
        .join("");
  } else if (k === "credits") {
    html =
      "<h3>KEEP ALIVE V2.0 by MALZ</h3><p>Konsep, rujukan dan sprite asal oleh pencipta projek Keep Alive. Adaptasi pixel art, kod permainan dan bunyi sintesis dibina bersama ChatGPT. Fon Oswald oleh The Oswald Project Authors, SIL OFL 1.1.</p><p>Versi offline. Progres disimpan pada pelayar ini jika storan dibenarkan. Gunakan satu tab. Pemain baru bermula dengan Akari dan Mochi.</p><p>Auto menyerang sasaran terdekat. Dalam mod manual tahan Space, seret butang sasaran, atau klik arena. Tekan bangunan untuk menguruskannya. P atau Esc untuk jeda.</p>";
  } else html = buildMenu(k);
  panel.innerHTML = html;
  fillArt();
  panel.scrollTop = pos;
  if (top && panel.querySelector(".grid")) panel.querySelector(".grid").scrollTop = top;
}
const treeAt = (i, n) => P.tree[i][n],
  upgradeCost = (j) => ceil(10 + gears[j].cost * 0.12) * P.items[j].lv,
  evoCost = (j) => 60 + ceil(gears[j].cost * 0.45);
$("inside").oninput = (e) => {
  let a = e.target,
    k = a.dataset.opt;
  if (!k || stale) return;
  if (k === "quality") {
    let n = +a.value;
    Object.assign(S, {
      quality: n,
      density: [35, 65, 100, 140, 180][n],
      thick: [80, 95, 110, 130, 160][n],
      bloom: [22, 60, 95, 120, 150][n],
      light: n > 0,
      blur: n >= 2,
    });
    page("settings", true);
  } else if (a.type === "checkbox") S[k] = a.checked;
  else {
    S[k] = +a.value;
    a.previousElementSibling.textContent = a.value + "%";
  }
  refresh();
  storeGame();
};
