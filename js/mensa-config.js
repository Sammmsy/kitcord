// Mensa data: map areas (overview) and floor plans (per room).
// All coordinates are plain SVG units. Edit this file to add rooms/tables,
// no rendering code needs to change.

/** Builds a column/row of tables: ids group+from … group+to, spaced by `step`. */
function tableRun(group, { x, y, step, from, to, w = 100, h = 36, orient = "h", axis = "y" }) {
  const tables = [];
  for (let n = from; n <= to; n++) {
    const offset = Math.round((n - from) * step);
    tables.push({
      id: `${group}${n}`, group, orient, w, h,
      x: axis === "x" ? x + offset : x,
      y: axis === "y" ? y + offset : y,
    });
  }
  return tables;
}

/** Cafeteria, modelled after the floor plan (walls omitted on purpose). */
// Coordinates below were measured on the screenshot; shift() moves them to the origin.
const shift = (tables, dx = -20, dy = -88) => tables.map(t =>
  t.shape === "round" ? { ...t, cx: t.cx + dx, cy: t.cy + dy } : { ...t, x: t.x + dx, y: t.y + dy });

const COLS_X = [273, 341, 410, 479, 551, 621, 692]; // column centres of the E/F/G/H grid

const cafeteria = {
  width: 705,
  height: 465,
  labelSize: 12,
  walls: [],
  blocks: [],
  groups: {
    A: "#e8381b", B: "#1f7a1f", C: "#1c2fb5", D: "#6a1fb0",
    E: "#e0194d", F: "#9a4a12", G: "#1a6b5a", H: "#d0213b",
  },
  tables: shift([
    ...tableRun("A", { x: 110, y: 96, step: 38.2, from: 1, to: 6, w: 43, h: 24 }),
    ...tableRun("B", { x: 27, y: 355, step: 37.9, from: 1, to: 5, w: 43, h: 24 }),
    ...tableRun("C", { x: 110, y: 360, step: 37.5, from: 1, to: 5, w: 43, h: 24 }),
    // Vertical 28×56 tables
    { id: "D1", group: "D", x: 197, y: 371, w: 28, h: 56, orient: "v" },
    { id: "D2", group: "D", x: 197, y: 441, w: 28, h: 56, orient: "v" },
    ...COLS_X.map((cx, i) => (
      { id: `E${i + 1}`, group: "E", x: cx - 15, y: 286, w: 30, h: 60, orient: "v" }
    )),
    ...["F", "G", "H"].flatMap((group, row) => COLS_X.map((cx, i) => (
      { id: `${group}${i + 1}`, group, shape: "round", cx, cy: 389 + row * 60, r: 16 }
    ))),
  ]),
};

/** Halle 1, modelled after the floor plan (outer wall omitted on purpose). */
const halle1 = {
  width: 621,
  height: 620,
  labelSize: 13,
  walls: [],
  blocks: [
    { label: "Treppen-\nhaus", x: 217, y: 167, w: 194, h: 235, size: 15 },
    { label: "Treppen-\nhaus", x: 19, y: 420, w: 84, h: 65, size: 9 },
  ],
  groups: {
    A: "#e8381b", B: "#1f7a1f", C: "#1c2fb5", D: "#6a1fb0", E: "#e0194d", F: "#9a4a12",
  },
  tables: [
    ...tableRun("A", { x: 25, y: 59, step: 45.6, from: 1, to: 8, w: 70, h: 26 }),
    { id: "A9", group: "A", x: 25, y: 493, w: 70, h: 26, orient: "h" },
    { id: "A10", group: "A", x: 25, y: 533, w: 70, h: 26, orient: "h" },
    { id: "A11", group: "A", x: 25, y: 576, w: 70, h: 26, orient: "h" },
    ...tableRun("B", { x: 138, y: 177, step: 46.2, from: 1, to: 5, w: 70, h: 26 }),
    ...tableRun("C", { x: 421, y: 177, step: 46.2, from: 1, to: 5, w: 70, h: 26 }),
    ...tableRun("D", { x: 531, y: 98, step: 46, from: 1, to: 11, w: 70, h: 26 }),
    // Vertical 24×70 tables
    ...tableRun("E", { x: 218, y: 410, step: 40.3, from: 1, to: 5, w: 24, h: 70, orient: "v", axis: "x" }),
    ...[119, 160, 202, 244, 286, 328, 371, 413, 448, 488].map((x, i) => (
      { id: `F${i + 1}`, group: "F", x, y: 531, w: 24, h: 70, orient: "v" }
    )),
  ],
};


const H2_TABLE_WIDTH = 26;
const H2_TABLE_HEIGHT = 90;

const halle2 = {
  width: 800,
  height: 550,
  labelSize: 13,
  walls: [],
  blocks: [],
  groups: {
    C: "#1c2fb5", D: "#6a1fb0",
    E: "#e8381b", F: "#1f7a1f", G: "#1c2fb5", H: "#6a1fb0",
    I: "#e8381b", J: "#1f7a1f", K: "#1c2fb5", L: "#6a1fb0",
    M: "#e8381b", N: "#1f7a1f", O: "#1c2fb5", P: "6a1fb0",
  },
  tables: [
    ...tableRun("A", {x: 0, y: 420, step: 45.6, from: 4, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "x"}),
    ...tableRun("B", {x: 50, y: 420, step: 45.6, from: 4, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "x"}),
    ...tableRun("C", {x: 100, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("D", {x: 150, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("E", {x: 200, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("F", {x: 250, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("G", {x: 300, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("H", {x: 350, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("I", {x: 400, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("J", {x: 450, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("K", {x: 500, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("L", {x: 550, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("M", {x: 600, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("N", {x: 650, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("O", {x: 700, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
    ...tableRun("P", {x: 750, y: 0, step: 140, from: 1, to: 4, w: H2_TABLE_WIDTH, h: H2_TABLE_HEIGHT, orient: "v", axis: "y"}),
  ],
};

/** [pizza]Werk: a row of 6 small tables (A1–F1) above 5 long vertical tables (A2–E2). */
const pizza = {
  width: 1000,
  height: 390,
  labelSize: 18,
  walls: [],
  blocks: [],
  groups: { A: "#c0151b", B: "#1f5f9a", C: "#1f7a1f", D: "#f57c1f", E: "#e0951a", F: "#7a35b0" },
  tables: [
    // Row 1: small horizontal tables
    ...[72, 247, 421, 579, 745, 903].map((x, i) => (
      { id: `${"ABCDEF"[i]}1`, group: "ABCDEF"[i], orient: "h", x, y: 22, w: 76, h: 26 }
    )),
    // Row 2: long vertical tables
    ...[[76, 65], [267, 61], [474, 60], [678, 60], [870, 60]].map(([x, w], i) => (
      { id: `${"ABCDE"[i]}2`, group: "ABCDE"[i], orient: "v", x, y: 113, w, h: 248 }
    )),
  ],
};

/** [koeri]Werk: A1–A7 long horizontal tables on the right, B1–B3 vertical tables bottom left. */
const koeri = {
  width: 575,
  height: 690,
  labelSize: 20,
  walls: [],
  blocks: [],
  groups: { A: "#f03a1a", B: "#444b52" },
  tables: shift([
    ...[[470, 74, 174], [470, 172, 174], [470, 270, 174], [470, 368, 174], [447, 461, 197], [447, 549, 197], [447, 640, 197]]
      .map(([x, y, w], i) => ({ id: `A${i + 1}`, group: "A", orient: "h", x, y, w, h: 37 })),
    ...[128, 221, 314].map((x, i) => ({ id: `B${i + 1}`, group: "B", orient: "v", x, y: 598, w: 32, h: 115 })),
  ], -100, -50),
};

/** Außenbereich: A1–A7 on the left, three columns B/C/D (7 tables each) on the right. */
const aussen = {
  width: 660,
  height: 460,
  labelSize: 18,
  walls: [],
  blocks: [],
  groups: { A: "#e8381b", B: "#1f7a1f", C: "#1c2fb5", D: "#6a1fb0" },
  tables: shift([
    ...Array.from({ length: 7 }, (_, i) => (
      { id: `A${i + 1}`, group: "A", orient: "h", x: 110, y: Math.round(137 + i * 50.5), w: 64, h: 35 }
    )),
    ...[["B", 564, 44], ["C", 621, 46], ["D", 680, 48]].flatMap(([group, x, w]) =>
      Array.from({ length: 7 }, (_, i) => (
        { id: `${group}${i + 1}`, group, orient: "h", x, y: Math.round(182 + i * 56.2), w, h: 35 }
      ))),
  ], -90, -117),
};

export const MAP_SIZE = { width: 948, height: 704 };

/**
 * Clickable areas of the overview map. `layout: null` = no floor plan yet.
 * `light: true` renders the label in dark ink (for pale fills).
 */
export const AREAS = [
  { id: "halle1", name: "Halle 1", fill: "#ff8a4c", points: "12,20 275,20 275,245 12,245", label: [143, 132], layout: halle1 },
  { id: "koeri", name: "[koeri]Werk", fill: "#ffa45a", points: "12,248 275,248 275,465 12,465", label: [143, 356], layout: koeri },
  { id: "halle2", name: "Halle 2", fill: "#5b8fc9", points: "278,20 646,20 646,242 527,242 527,193 278,193", label: [462, 105], layout: halle2 },
  { id: "pizza", name: "[pizza]Werk", fill: "#3fb6c4", points: "650,20 930,20 930,230 818,230 818,280 664,280 664,242 650,242", label: [788, 135], layout: pizza },
  { id: "aussen", name: "Außenbereich", fill: "#fbe6d8", light: true, points: "280,194 526,194 526,472 280,472", label: [410, 323], layout: aussen },
  { id: "cafeteria", name: "Cafeteria", fill: "#a86a82", points: "538,245 664,245 664,280 752,280 752,343 800,343 800,280 916,280 916,646 606,646 606,561 538,561", label: [734, 432], layout: cafeteria },
];

/** Tables that are already taken, as "areaId:tableId" (e.g. "cafeteria:A3"). Fill from a backend later. */
export const OCCUPIED = [];
