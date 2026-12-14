"use strict";
// Atlas entries are [left, top, width, height] in source pixels.
const propFrames = {
  wood: [0, 0, 74, 50],
  gate: [76, 0, 74, 50],
  brick: [152, 0, 74, 50],
  slab: [228, 0, 74, 45],
  stop: [304, 0, 31, 66],
  cone: [380, 0, 63, 66],
  cab: [456, 0, 28, 66],
  power: [532, 0, 70, 66],
  lamp: [0, 66, 62, 66],
  barrier: [76, 66, 74, 55],
  pc: [152, 66, 64, 66],
  drum: [228, 66, 42, 66],
  pipe: [304, 66, 65, 66],
  torch: [380, 66, 38, 66],
  street: [456, 66, 42, 66],
  vent: [532, 66, 68, 66],
  med: [0, 132, 74, 56],
  crate: [76, 132, 54, 66],
  tank: [152, 132, 44, 66],
  fan: [228, 132, 49, 66],
  rail: [304, 132, 74, 52],
  bigbin: [380, 132, 66, 66],
  bluebin: [456, 132, 61, 66],
  trashbin: [532, 132, 60, 66],
  tin: [0, 198, 47, 66],
  green: [76, 198, 48, 66],
  bag: [152, 198, 71, 66],
  rip: [228, 198, 58, 66],
  greenbag: [304, 198, 61, 66],
  stack: [380, 198, 72, 66],
  heap: [456, 198, 74, 51],
  rubble: [532, 198, 74, 60],
  paper: [0, 264, 70, 66],
  pile: [76, 264, 74, 59],
  bottles: [152, 264, 64, 66],
  tire: [228, 264, 66, 66],
  pallet: [304, 264, 73, 66],
  cart: [380, 264, 74, 60],
  armchair: [456, 264, 66, 66],
  can: [532, 264, 65, 66],
  glass: [0, 330, 74, 55],
  metal: [76, 330, 74, 52],
  news: [152, 330, 74, 54],
  wire: [228, 330, 74, 55],
  blood: [304, 330, 74, 47],
  block: [380, 330, 61, 66],
  reinforced: [456, 330, 62, 66],
  woodbox: [532, 330, 60, 66],
  slats: [0, 396, 57, 66],
  bluebox: [76, 396, 62, 66],
  metalbox: [152, 396, 61, 66],
  redbox: [228, 396, 61, 66],
  medbox: [304, 396, 64, 66],
  greenbox: [380, 396, 62, 66],
  chest: [456, 396, 72, 66],
  tools: [532, 396, 63, 66],
  yellowbox: [0, 462, 69, 66],
  menu: [76, 462, 76, 25],
};
const zombieFrames = {
  0: [0, 0, 71, 104],
  1: [73, 0, 73, 104],
  2: [146, 0, 54, 104],
  3: [219, 0, 63, 104],
  4: [292, 0, 59, 104],
  5: [365, 0, 54, 104],
  6: [438, 0, 63, 104],
  7: [0, 104, 57, 104],
  8: [73, 104, 45, 104],
  9: [146, 104, 58, 104],
  10: [219, 104, 55, 104],
  11: [292, 104, 68, 104],
  12: [365, 104, 44, 104],
  13: [438, 104, 53, 104],
  14: [0, 208, 54, 104],
  15: [73, 208, 54, 104],
  16: [146, 208, 54, 104],
  17: [219, 208, 54, 104],
  18: [292, 208, 59, 104],
  19: [365, 208, 67, 104],
  20: [438, 208, 64, 104],
};
const gearFrames = {
  21: [0, 0, 50, 36],
  22: [52, 0, 52, 35],
  23: [104, 0, 52, 35],
  24: [156, 0, 52, 35],
  25: [208, 0, 52, 35],
  26: [260, 0, 52, 35],
  27: [312, 0, 51, 36],
  28: [364, 0, 50, 36],
  29: [0, 36, 51, 36],
  30: [52, 36, 51, 36],
  31: [104, 36, 52, 35],
  32: [156, 36, 46, 36],
  33: [208, 36, 46, 36],
  34: [260, 36, 48, 36],
  35: [312, 36, 47, 36],
  36: [364, 36, 48, 36],
  37: [0, 72, 50, 36],
  38: [52, 72, 52, 27],
  39: [104, 72, 52, 35],
  40: [156, 72, 52, 26],
  41: [208, 72, 52, 35],
  42: [260, 72, 52, 25],
  43: [312, 72, 52, 33],
  44: [364, 72, 52, 33],
  45: [0, 108, 52, 31],
  46: [52, 108, 52, 30],
  47: [104, 108, 52, 31],
  48: [156, 108, 52, 23],
  49: [208, 108, 52, 32],
  50: [260, 108, 38, 36],
  51: [312, 108, 50, 36],
};
const images = {},
  frames = new Map();
async function loadSheet(name) {
  const image = new Image();
  // Local files can taint a canvas. Only the costume editor reads pixels.
  image.src =
    name === "heroine" && location.protocol === "file:"
      ? "data:image/png;base64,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"
      : "Assets/png/" + name + ".png";
  await image.decode();
  images[name] = image;
}
// Allocate canvases lazily as the scene asks for each sprite.
function getFrame(sheet, id, coords) {
  const key = sheet + "/" + id;
  if (!frames.has(key)) {
    const [x, y, w, h] = coords;
    const canvas = surface(w, h);
    canvas.getContext("2d").drawImage(images[sheet], x, y, w, h, 0, 0, w, h);
    frames.set(key, canvas);
  }
  return frames.get(key);
}
function prop(id) {
  return id === "girl" ? images.heroine : getFrame("rooftops", id, propFrames[id]);
}
function sprite(i) {
  return i < 21 ? getFrame("zombies", i, zombieFrames[i]) : getFrame("gear", i, gearFrames[i]);
}
