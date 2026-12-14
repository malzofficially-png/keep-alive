"use strict";
const ranks = ["Common", "Rare", "Epic", "Legendary", "Mythic", "Divine"],
  colors = ["#c9d8ed", "#55dcff", "#c481ff", "#ffd166", "#ff547e", "#fff5bc"];
const heroes = [
  [
    "Yuki",
    "Ice Empress",
    "Ice",
    "#7cefff",
    112,
    81,
    1,
    "Tenang",
    "Tembakan memperlahan musuh",
    "Frost Nova",
    "Bekukan musuh dekat selama 2s",
    "Frozen World",
    "Bekukan kawasan luas selama 7s",
  ],
  [
    "Akari",
    "Inferno",
    "Fire",
    "#ff534b",
    105,
    86,
    0,
    "Berani",
    "Damage +12%",
    "Flare",
    "Letusan api di sekitar sasaran",
    "Crimson Apocalypse",
    "Badai api selama 7s",
  ],
  [
    "Miyuki",
    "Holy Medic",
    "Light",
    "#7cffc9",
    126,
    79,
    2,
    "Penyayang",
    "Pulih 1 HP setiap 3s",
    "First Light",
    "Pulih 28 HP",
    "Divine Sanctuary",
    "Pulih penuh dan kebal 6s",
  ],
  [
    "Reina",
    "Time Breaker",
    "Time",
    "#cc89ff",
    98,
    94,
    3,
    "Teliti",
    "Dash pulih dua kali lebih cepat",
    "Time Skip",
    "Perlahankan dunia musuh 3s",
    "Absolute Zero Time",
    "Hentikan semua musuh 5s",
  ],
  [
    "Luna",
    "Shadow Queen",
    "Darkness",
    "#9674ff",
    109,
    88,
    4,
    "Pendiam",
    "Kritikal +12%",
    "Eclipse",
    "Serang 4 sasaran terdekat",
    "Shadow Legion",
    "Panggil 3 bayangan selama 10s",
  ],
  [
    "Hikari",
    "Celestial",
    "Holy",
    "#ffe789",
    138,
    75,
    5,
    "Optimis",
    "Kurangkan damage diterima 20%",
    "Sun Guard",
    "Kebal 3s",
    "Heaven Barrier",
    "Perisai besar menolak musuh selama 9s",
  ],
  [
    "Kuroha",
    "Berserker",
    "Blood",
    "#ff1744",
    117,
    89,
    3,
    "Degil",
    "Pulih 2 HP setiap kill",
    "Red Edge",
    "Serangan kawasan dan curi HP",
    "Blood Awakening",
    "Gandakan kelajuan serangan dan damage 9s",
  ],
  [
    "Aiko",
    "Tech Genius",
    "Tech",
    "#00e5ff",
    104,
    92,
    2,
    "Kreatif",
    "Damage menara +35%",
    "Overclock",
    "Serangan elektrik berantai dan baiki benteng",
    "Mechanical Army",
    "Panggil 4 drone selama 11s",
  ],
].map(([name, title, el, color, hp, speed, rank, mood, passive, skill, detail, ult, info]) => ({
  name,
  title,
  el,
  color,
  hp,
  speed,
  rank,
  mood,
  passive,
  skill,
  detail,
  ult,
  info,
}));
const gears = [
  "Starter",
  "Silver Fang",
  "Crimson Star",
  "Neon Viper",
  "Frost Phantom",
  "Thunder Core",
  "Inferno Dragon",
  "Void Destroyer",
  "Celestial Eclipse",
  "Divine Oblivion",
].map((name, i) => ({
  name,
  cost: [0, 25, 60, 120, 250, 500, 1000, 2500, 5000, 10000][i],
  damage: [38, 49, 62, 79, 96, 120, 147, 184, 225, 285][i],
  rate: 1 + i * 0.14,
  crit: 6 + 3 * i,
  cd: 150 + i * 8,
  rank: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5][i],
  color: [
    "#ffd166",
    "#ddf4ff",
    "#ff395d",
    "#60ff8f",
    "#49dfff",
    "#b589ff",
    "#ff842e",
    "#ba4cff",
    "#fff4a1",
    "#61ffec",
  ][i],
  skin: [0, 4, 8, 1, 7, 22, 27, 19, 21, 5][i],
  el: ["Pulse", "Steel", "Flame", "Venom", "Frost", "Volt", "Solar", "Void", "Star", "Divine"][i],
  ability: [
    "Tolakan",
    "Stun pendek",
    "Bakar",
    "Racun",
    "Beku",
    "Kilat berantai",
    "Letupan",
    "Sedut HP",
    "Nova + pulih",
    "Rantai + beku",
  ][i],
}));
const pets = [
  ["Mochi", "Pulih 2 HP setiap 5s", "#ffacde"],
  ["Kitsune", "Damage +15%", "#ffc055"],
  ["Volt", "Tembakan sokongan", "#57ebff"],
  ["Nyx", "Kritikal +10%", "#ca8bff"],
];
const settings = {
  quality: 2,
  density: 100,
  thick: 110,
  bloom: 95,
  shake: true,
  numbers: true,
  blood: true,
  blur: true,
  light: true,
  flash: false,
  motion: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
  Object.assign(settings, { quality: 1, density: 70, bloom: 70, blur: false });
const key = "keepAlive.V2.0",
  day = () => Math.floor((Date.now() + 28800000) / 86400000);
let P = {
  relics: [],
  sigil: -1,
  rev: 0,
  gems: 0,
  hero: 1,
  xp: Array(8).fill(0),
  tree: heroes.map(() => [0, 0, 0]),
  skin: Array(8).fill(0),
  gun: 0,
  look: -1,
  items: gears.map((g, i) => ({ owned: !i, fav: false, lock: false, lv: 1, evo: false })),
  pets: [1, 0, 0, 0],
  pet: 0,
  total: 0,
  bosses: 0,
  top: 0,
  built: 0,
  records: [],
  badges: [],
  claims: [],
  date: day(),
  daily: 0,
  opts: settings,
  run: null,
  auto: true,
  sound: true,
};
let stale = false,
  saved = true,
  notice,
  homeTime = 0,
  px = 0,
  py = 0,
  lastSave = 0;
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (
    data &&
    Number.isSafeInteger(data.gems) &&
    data.gems >= 0 &&
    heroes[data.hero] &&
    gears[data.gun] &&
    data.items.length === 10
  )
    Object.assign(P, data);
} catch {
  saved = false;
}
const S = P.opts;
auto = P.auto;
sound = P.sound;
function storeGame() {
  if (stale) return;
  P.auto = auto;
  P.sound = sound;
  if ((state === "play" || state === "paused") && heroP) P.run = snapshot();
  try {
    let last = JSON.parse(localStorage.getItem(key));
    if (last?.rev > P.rev) {
      blockStale();
      return;
    }
    P.rev++;
    localStorage.setItem(key, JSON.stringify(P));
    saved = true;
  } catch {
    if (saved) toast("Simpanan disekat oleh pelayar");
    saved = false;
  }
}
function blockStale() {
  if (stale) return;
  stale = true;
  clearInput();
  $("sheet").hidden = false;
  dialogMode = "stale";
  $("name").textContent = "Simpanan lebih baru di tab lain";
  $("above").textContent = "KEEP ALIVE V2.0";
  $("inside").innerHTML =
    "<p>Muat semula untuk sambung dari simpanan terbaru. Gunakan satu tab sahaja.</p>" +
    btn("reload", 0, "MUAT SEMULA", true);
}
addEventListener("storage", (e) => {
  if (e.key === key && ready && e.newValue) {
    try {
      if (JSON.parse(e.newValue).rev > P.rev) blockStale();
    } catch {}
  }
});
function adjust(n) {
  if (stale) return false;
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(P.gems + n) || P.gems + n < 0) return false;
  P.gems += n;
  $("cash").textContent = P.gems;
  return true;
}
function pay(n) {
  if (!Number.isSafeInteger(n) || n < 0 || !adjust(-n)) {
    toast("Diamond tidak cukup");
    return false;
  }
  return true;
}
function resetDaily() {
  if (day() > P.date) {
    P.date = day();
    P.claims = [];
    P.daily = 0;
  }
}
const level = (i) => min(50, 1 + floor(Math.sqrt(P.xp[i] / 35))),
  tree = (n) => P.tree[P.hero][n],
  points = (i) => level(i) - P.tree[i].reduce((a, b) => a + b, 0);
const power = (i) =>
  round(gears[i].damage * (1 + 0.13 * (P.items[i].lv - 1)) * (P.items[i].evo ? 1.5 : 1));
function gearSync() {
  weapon = P.look < 0 ? gears[P.gun].skin : P.look;
}
const figures = {};
function girl(i) {
  let key = i + "-" + P.skin[i];
  if (figures[key]) return figures[key];
  let a = surface(64, 95),
    g = a.getContext("2d");
  g.drawImage(prop("girl"), 0, 0);
  const H = heroes[i],
    rgb = H.color.match(/\w\w/g).map((x) => parseInt(x, 16)),
    buf = g.getImageData(0, 0, 64, 95),
    d = buf.data;
  for (let y = 0; y < 95; y++)
    for (let x = 0; x < 64; x++) {
      let j = (y * 64 + x) * 4;
      if (!d[j + 3]) continue;
      let r = d[j],
        u = d[j + 1],
        b = d[j + 2],
        l = (r + u + b) / 3;
      if (y > 26 && u > 120 && r > 200 && r > u && x > 16 && x < 48) continue;
      if (i !== 1 && (r > u * 1.24 || y < 26 || l < 85)) {
        let f = [1.43, 1, 1.21, 0.92, 0.72, 1.38, 0.69, 1.04][i];
        for (let k = 0; k < 3; k++)
          d[j + k] = l * (0.26 + rgb[k] / 212) * (y < 46 ? f : 0.77) + (l < 72 ? [10, 5, 24][k] : 0);
      }
      if (P.skin[i] && y >= 45 && l < 100) {
        d[j] = l * 1.6;
        d[j + 1] = l * 1.3;
        d[j + 2] = l * 1.8 + 10;
      }
    }
  g.putImageData(buf, 0, 0);
  function dot(x, y, w, h, col = H.color) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  const ink = "#170f2b";
  if (i === 0 || i === 5) {
    for (let j = -2; j <= 2; j++) {
      let h = (i === 0 ? 8 : 5) - abs(j);
      dot(30 + j * 5, 19 - h, 4, h, ink);
      dot(31 + j * 5, 19 - h, 2, h);
      dot(31 + j * 5, 18 - h, 2, 2, "white");
    }
    dot(21, 18, 22, 2);
  }
  if (i === 2) {
    dot(20, 15, 22, 9, "#e7fff9");
    dot(28, 15, 4, 9, "#ff4561");
    dot(26, 18, 8, 3, "#ff4561");
    dot(15, 26, 4, 28);
    dot(45, 24, 3, 31);
  }
  if (i === 3) {
    for (let k = 0; k < 3; k++) {
      dot(12 + k * 2, 22 + k * 4, 8, 7, ink);
      dot(13 + k * 2, 23 + k * 4, 5, 3);
    }
    dot(14, 35, 2, 13);
    dot(15, 45, 4, 4, "#ffe57c");
  }
  if (i === 4 || i === 6) {
    for (let x of [14, 43])
      for (let k = 0; k < 11; k++) {
        dot(x + (x < 30 ? 0 : 8 - floor(k * 0.64)), 15 + k, 2 + floor(k * 0.64), 1, ink);
        if (k > 4) dot(x + (x < 30 ? 2 : 7 - floor(k * 0.4)), 15 + k, 2, 1);
      }
  }
  if (i === 7) {
    for (let x of [14, 44]) {
      dot(x, 25, 8, 14, ink);
      dot(x + 1, 27, 6, 9);
      dot(x + 2, 22, 2, -8);
      dot(x + 1, 13, 4, 3, "#ff65d3");
    }
    dot(19, 19, 22, 2, ink);
    dot(21, 21, 17, 1);
  }
  const snow = "#ecfdff",
    gold = "#ffda88",
    night = "#201636";
  const stitch = (x, y, w, h) => {
    dot(x - 1, y - 1, w + 2, h + 2, ink);
    dot(x, y, w, h);
  };
  const stepLine = (x, y, u, v, color, w = 1) => {
    let n = max(abs(u - x), abs(v - y));
    for (let j = 0; j <= n; j++)
      dot(round(x + ((u - x) * j) / n), round(y + ((v - y) * j) / n), w, w, color);
  };
  if (i === 0) {
    for (let side of [-1, 1])
      for (let j = 0; j < 33; j++) {
        let x = round(30 + side * (16 + j * 0.16 + sin(j * 0.24) * 2));
        dot(x, 31 + j, 5, 1, "#184771");
        dot(x + 1, 31 + j, 3, 1, "#85dbff");
        dot(x + 1, 31 + j, 1, 1, snow);
      }
    for (let j = 0; j < 17; j++) {
      let x = 29 - floor(j * 0.27);
      dot(x, 47 + j, 7 + floor(j * 0.47), 1, j % 6 === 0 ? "#dafaff" : "#578dc4");
      dot(x + 3, 47 + j, 2, 1, snow);
    }
    for (let x of [17, 23, 28, 34, 39, 44]) {
      dot(x, 41 + round(3 * sin(x * 0.26)), 5, 4, "#badafa");
      dot(x, 41 + round(3 * sin(x * 0.26)), 4, 2, snow);
    }
  }
  if (i === 2) {
    for (let y = 45; y < 66; y++) {
      let x = 26 - floor((y - 45) * 0.16);
      dot(x, y, 12 + 2 * (26 - x), 1, "#88b1bf");
      dot(x + 1, y, 9 + 2 * (26 - x), 1, snow);
    }
    dot(25, 54, 15, 3, "#249086");
    dot(31, 46, 2, 7, "#fd4465");
    dot(29, 48, 6, 2, "#fd4465");
    for (let j = 0; j < 17; j++) {
      dot(22 - floor(j * 0.26), 65 + j, 4, 1, "#ddedfa");
      dot(37 + floor(j * 0.3), 65 + j, 4, 1, snow);
    }
  }
  if (i === 3) {
    for (let j = 0; j < 13; j++) {
      dot(14 - j, 21 + j, 10, 2, "#3e2959");
      dot(15 - j, 21 + j, 6, 1, "#a381cf");
      dot(15 - j, 22 + j, 2, 1, "#deafff");
    }
    for (let j = 0; j < 16; j++) {
      let s = floor(j * 0.6);
      dot(16 - s, 47 + j, 6, 3, "#71479e");
      dot(16 - s, 47 + j, 2, 2, gold);
    }
    stepLine(23, 45, 38, 58, gold, 2);
    dot(29, 51, 6, 6, ink);
    dot(30, 52, 4, 4, "#ffce58");
    dot(31, 52, 1, 3, night);
  }
  if (i === 4) {
    for (let j = 0; j < 20; j++) {
      let x = 18 + floor(j * 0.8);
      dot(x, 36 - j, 6, 2, "#362959");
      dot(x, 36 - j, 2, 2, "#9585d9");
      dot(62 - x, 36 - j, 6, 2, "#211837");
    }
    dot(29, 36, 12, 3, "#2f2049");
    dot(30, 39, 9, 2, "#1b1734");
    dot(31, 40, 6, 2, "#554481");
    for (let j = 0; j < 14; j++) {
      dot(23 - floor(j * 0.34), 67 + j, 6, 1, "#271f41");
      dot(35 + floor(j * 0.39), 67 + j, 6, 1, "#211837");
    }
    stepLine(22, 48, 37, 60, "#897add", 2);
    stepLine(40, 46, 25, 60, "#c28aff", 2);
  }
  if (i === 5) {
    for (let side of [-1, 1])
      for (let j = 0; j < 5; j++) {
        let x = 31 + side * 13,
          y = 45 + j * 4;
        stepLine(x, y, x + side * (15 - j), y - 13 + j, gold, 4);
        stepLine(x, y, x + side * (15 - j), y - 13 + j, snow, 2);
      }
    for (let j = 0; j < 19; j++) {
      let x = 27 - floor(j * 0.25);
      dot(x, 47 + j, 10 + 2 * (27 - x), 1, j > 16 ? gold : "#ffedbd");
      dot(x + 4, 47 + j, 2, 1, snow);
    }
    dot(24, 52, 17, 2, "#af7139");
    stitch(30, 49, 4, 6);
  }
  if (i === 6) {
    for (let side of [-1, 1])
      for (let j = 0; j < 28; j++) {
        let x = round(29 + side * (21 + 3 * sin(j * 0.2)));
        dot(x, 26 + j, 7, 1, "#421234");
        dot(x + 1, 26 + j, 3, 1, "#a32541");
        dot(x + 1, 26 + j, 1, 1, "#fe4463");
      }
    dot(24, 42, 16, 5, "#ae1936");
    stepLine(24, 42, 7, 47, "#ca1a3a", 4);
    stepLine(25, 44, 5, 55, "#841631", 3);
    for (let j = 0; j < 5; j++) stepLine(29, 49 + j * 3, 38, 47 + j * 3, j === 3 ? gold : "#b4254c", 2);
  }
  if (i === 7) {
    dot(14, 27, 8, 9, "#263c60");
    dot(16, 27, 5, 8, "#3d6984");
    dot(17, 28, 2, 5);
    dot(45, 27, 6, 8, "#274368");
    dot(46, 28, 2, 5);
    dot(26, 29, 18, 6, "#182643");
    dot(27, 30, 16, 3, "#1c87b2");
    dot(27, 31, 9, 1, "#9fffff");
    dot(39, 31, 4, 1, "#ff9bee");
    for (let x of [19, 39]) {
      dot(x, 46, 7, 10, "#28455a");
      dot(x + 1, 48, 5, 2);
      dot(x + 1, 54, 5, 1, "#ff59ca");
    }
    dot(25, 56, 15, 4, ink);
    dot(26, 57, 13, 1);
    for (let j = 0; j < 15; j++) {
      dot(22 - floor(j * 0.29), 69 + j, 6, 1, "#1d2e49");
      dot(37 + floor(j * 0.29), 69 + j, 6, 1, "#1d2e49");
    }
  }
  if (P.skin[i]) {
    stepLine(25, 44, 36, 54, gold, 2);
    dot(25, 55, 14, 2, gold);
    dot(30, 54, 5, 4, "#ffeacf");
    dot(31, 55, 3, 2);
    for (let x of [16, 45]) {
      dot(x, 34, 3, 5, gold);
      dot(x + 1, 35, 1, 2, snow);
    }
  }
  return (figures[key] = a);
}
function portrait(a, i) {
  let g = a.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, a.width, a.height);
  g.drawImage(girl(i), 9, 5, 48, 48, 0, 0, a.width, a.height);
}
function petArt(i) {
  let a = surface(24, 22),
    g = a.getContext("2d"),
    col = pets[i][2];
  for (let j of [-1, 0]) {
    g.fillStyle = j ? "#101325" : col;
    g.fillRect(4 + j, 6 + j, 16 - 2 * j, 12 - 2 * j);
    for (let x of [4, 16]) g.fillRect(x + j, 2 + j, 4 - 2 * j, 5);
  }
  g.fillStyle = "#180e35";
  g.fillRect(6, 10, 3, 4);
  g.fillRect(15, 10, 3, 4);
  g.fillRect(11, 14, 2, 2);
  g.fillStyle = "white";
  g.fillRect(7, 10, 1, 2);
  g.fillRect(16, 10, 1, 2);
  g.fillRect(10, 5 - i, 4, i + 1);
  return a;
}
const petPics = pets.map((v, i) => petArt(i));
