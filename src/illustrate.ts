import { operators, simulate } from "./trace";
const previews = Object.fromEntries(
  operators.map((op) => [op, simulate(op, 2400, 1000, op === "mergeMap")]),
);
import { sceneAt } from "./stories";
const purple = "#b29aff",
  teal = "#51e2c1",
  gold = "#ffca74",
  red = "#ff867f",
  white = "#f8f7ff",
  dark = "#191932",
  blue = "#7cbcff";
const colors = [purple, blue, teal];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function paint(canvas: HTMLCanvasElement, id: string, time: number) {
  const c = canvas.getContext("2d")!;
  const { index: k, progress: p } = sceneAt(time);
  const travel = clamp(p * 1.45);
  const f = 1 - (1 - travel) ** 3;
  c.setTransform(canvas.width / 660, 0, 0, canvas.height / 240, 0, 0);
  c.clearRect(0, 0, 660, 240);
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r = 10,
    stroke = "",
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 1.7;
      c.stroke();
    }
  }
  function circle(x: number, y: number, r: number, color: string) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function path(points: number[][], color: string, width = 3, dash = false) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.lineJoin = "round";
    c.lineCap = "round";
    c.strokeStyle = color;
    c.lineWidth = width || 1;
    if (dash) c.setLineDash([6, 7]);
    if (width === 0) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else c.stroke();
    c.setLineDash([]);
  }
  function text(
    s: string,
    x: number,
    y: number,
    color = white,
    size = 19,
    max = 190,
  ) {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "600 " + size + 'px "Inter Variable",sans-serif';
    c.fillStyle = color;
    c.fillText(s, x, y, max);
  }
  function packet(x: number, y: number, col: string) {
    c.save();
    c.shadowColor = col;
    c.shadowBlur = 15;
    circle(x, y, 8, col);
    circle(x, y, 3, white);
    c.restore();
  }
  function link(
    x: number,
    y: number,
    X: number,
    Y: number,
    active: boolean,
    enabled = true,
    col = teal,
  ) {
    path(
      [
        [x, y],
        [X, Y],
      ],
      enabled ? col : "#777196",
      2.5,
      !enabled,
    );
    if (enabled && active)
      packet(x + (X - x) * travel, y + (Y - y) * travel, col);
  }
  function box(x: number, y: number, t: string, col = purple, w = 150) {
    rect(x - w / 2, y - 24, w, 48, "#282745", 12, col);
    text(t, x, y, col, 19, w - 12);
  }
  function file(x: number, y: number, label: string, col: string) {
    rect(x - 43, y - 45, 76, 96, "#51477b", 9);
    path(
      [
        [x - 31, y - 53],
        [x + 16, y - 53],
        [x + 41, y - 29],
        [x + 41, y + 40],
        [x - 31, y + 40],
      ],
      col,
      0,
    );
    path(
      [
        [x + 16, y - 53],
        [x + 16, y - 29],
        [x + 41, y - 29],
      ],
      white,
      0,
    );
    text(label, x + 4, y + 1, dark, 24, 65);
    rect(x - 19, y + 21, 44, 4, dark, 2);
  }
  function windowAt(x: number, y: number, value: string, col = teal) {
    rect(x - 74, y - 49, 148, 98, "#24243f", 11, col);
    for (let j = 0; j < 3; j++)
      circle(x - 60 + j * 11, y - 36, 3, [red, gold, teal][j]);
    rect(x - 71, y - 24, 142, 70, "#363652", 7);
    if (value === "chart") {
      [23, 43, 31, 53].forEach((h, i) =>
        rect(x - 47 + i * 25, y + 37 - h, 16, h, colors[i % 3], 3),
      );
    } else if (value === "profile") {
      circle(x, y - 4, 12, purple);
      rect(x - 21, y + 10, 42, 8, purple, 5);
      text("Mia", x, y + 32, white, 15);
    } else if (value === "localhost") {
      path(
        [
          [x, y - 14],
          [x + 20, y - 7],
          [x + 16, y + 14],
          [x, y + 23],
          [x - 16, y + 14],
          [x - 20, y - 7],
        ],
        purple,
        0,
      );
      text("A", x, y + 3, white, 22);
      text("localhost", x, y + 34, white, 14);
    } else text(value, x, y + 10, white, 19, 132);
  }
  function gear() {
    c.save();
    c.rotate((k + f) * 1.57);
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      rect(-9, -51, 18, 23, blue, 4);
    }
    circle(0, 0, 40, blue);
    circle(0, 0, 24, dark);
    c.restore();
    text("CLI", 0, 0, white, 17);
  }
  const X = [103, 330, 557];
  if (id.endsWith("Map")) {
    const trace = previews[id];
    const bars = trace.tasks.map((t) => [
      (t.start ?? t.arrival) / 1000,
      (t.end ?? t.arrival) / 1000,
    ]);
    const span = trace.end / 1000;
    const pos = (t: number) => 95 + (475 * t) / span;
    text(id, 330, 26, white, 21);
    const cuts = id === "concatMap" ? [0, 2.4, 4.8, 7.2] : [0, 1, 2, span];
    const now = cuts[k] + p * (cuts[k + 1] - cuts[k]);
    bars.forEach(([a, b], i) => {
      const y = 72 + i * 58;
      circle(52, y, 17, colors[i]);
      text("ABC"[i], 52, y, dark);
      path(
        [
          [95, y],
          [570, y],
        ],
        "#494560",
        2,
      );
      if (now < i) return;
      if (a > i)
        path(
          [
            [pos(i), y],
            [pos(Math.min(now, a)), y],
          ],
          colors[i],
          3,
          true,
        );
      if (now < a) return;
      if (a !== b)
        rect(
          pos(a),
          y - 9,
          Math.max(1, pos(Math.min(now, b)) - pos(a)),
          18,
          colors[i],
          7,
        );
      if (now >= b - 0.0001)
        text(
          a === b || (id === "switchMap" && i < 2) ? "×" : "✓",
          pos(b) + 19,
          y,
          a === b || (id === "switchMap" && i < 2) ? red : teal,
          25,
        );
      else packet(pos(now), y, white);
    });
    return;
  }
  switch (id) {
    case "angular-json": {
      // The command is typed, resolved to a local executable, then served.
      const command = ["$ npm start", "> ng serve", "http://localhost:4200"][k];
      rect(160, 8, 340, 37, "#101022", 9, "#635a92");
      const typed = command.slice(0, Math.ceil(command.length * clamp(p * 2)));
      text(typed + (p < 0.52 ? "▏" : ""), 330, 27, colors[k], 19, 305);
      for (let i = 0; i < 2; i++) {
        const y = 128,
          from = X[i] + 65,
          to = X[i + 1] - 67;
        link(from, y, to, y, false, k > i, colors[i + 1]);
        if (k === i + 1) {
          const x = from + (to - from) * travel;
          packet(x, y, colors[k]);
          if (travel < 1) {
            rect(x - 13, y - 34, 26, 22, colors[k], 6);
            text(i ? "JS" : "ng", x, y - 23, dark, 14);
          }
        }
      }
      c.save();
      c.translate(103, 126);
      c.scale(0.85, 0.85);
      file(0, 0, "{ }", purple);
      c.restore();
      c.save();
      c.globalAlpha = k === 0 ? 0.42 : 1;
      c.translate(330, 126);
      c.scale(0.85, 0.85);
      gear();
      c.restore();
      c.save();
      c.globalAlpha = k < 2 ? 0.4 : 1;
      c.translate(557, 126);
      const z = k === 2 ? 0.85 + 0.15 * f : 0.85;
      c.scale(z, z);
      windowAt(0, 0, k === 2 && travel > 0.7 ? "localhost" : "…");
      c.restore();
      for (const [i, title] of [
        "package.json",
        "angular.json",
        "Dev server",
      ].entries()) {
        text(title, X[i], 203, i === k ? colors[i] : white, 20);
        if (i === k) rect(X[i] - 40, 222, 80, 3, colors[i]);
      }
      break;
    }
    case "package-json": {
      text("^22.3.4", 330, 30, white, 23);
      rect(53, 128, 554, 13, "#494865", 6);
      rect(201, 128, 269 * (k ? 1 : f), 13, teal, 3);
      for (const [x, s] of [
        [201, "22.3.4"],
        [470, "23.0.0"],
      ] as const) {
        circle(x, 134, 10, teal);
        text(s, x, 166, white, 18);
      }
      circle(470, 134, 6, dark);
      if (k > 0) {
        const at = 70 + ((k === 1 ? 101 : 346) - 70) * f;
        box(at, 80, k === 1 ? "22.3.3" : "22.4.0", k === 1 ? red : teal, 110);
        path(
          [
            [at, 105],
            [at, 126],
          ],
          white,
          2,
        );
      }
      text(
        k === 0
          ? "Allowed releases"
          : k === 1
            ? "Too old · rejected"
            : "Inside the range · allowed",
        330,
        209,
        k === 1 ? red : teal,
        20,
        440,
      );
      break;
    }
    case "package-lock-json": {
      file(97, 114, "{ }", purple);
      text("^22.3.4", 97, 195);
      for (let i = 0; i < 2; i++) {
        const y = 62 + i * 116;
        link(145, 112, 258, y, k === 0, true, colors[i]);
        box(328, y, i ? "No lock" : "Locked", colors[i], 130);
        link(393, y, 490, y, k === 1, true, colors[i]);
        windowAt(560, y, k === 0 ? "…" : i ? "22.4.0" : "22.3.4", colors[i]);
      }
      if (k === 2) text("≠", 560, 120, gold, 22);
      break;
    }
    case "budgets": {
      const portion = k === 0 ? 0 : k === 1 ? f : 1 - f;
      text("Initial download", 163, 32, white, 19);
      rect(48, 80, 564, 52, "#433c65");
      rect(48, 80, 329 * (k ? 1 : f), 52, purple);
      text("App · 350 kB", 212, 106, dark, 18);
      rect(377, 80, 169 * portion, 52, gold, 4);
      if (portion > 0.78) text("+180", 443, 106, dark);
      path(
        [
          [518, 56],
          [518, 151],
        ],
        red,
        3,
        true,
      );
      text("500 kB", 518, 36, red);
      text(
        Math.round(350 * (k ? 1 : f) + 180 * portion) + " kB",
        208,
        183,
        portion > 0.84 ? red : teal,
        28,
      );
      if (k === 2) {
        rect(382, 80 + 83 * f, 169 * f, 44, gold, 7);
        if (f > 0.9) text("Later · 180 kB", 467, 185, dark, 16);
      }
      break;
    }

    case "signals":
    case "http": {
      const sig = id === "signals",
        single = k === 2;
      link(205, 62, 446, 111, k !== 1 || !sig, true, purple);
      if (!sig && single) {
        path(
          [
            [205, 173],
            [277, 173],
            [277, 77],
          ],
          blue,
          3,
        );
      } else link(205, 173, 446, 111, k !== 0, sig ? single : true, blue);
      box(119, 62, sig ? "show = " + single : "Name", purple, 172);
      box(119, 173, sig ? "count = " + (k ? 2 : 1) : "City", blue, 172);
      if (sig) {
        windowAt(521, 106, single ? "2" : "Hidden");
        text("computed()", 521, 193, teal);
        if (k === 1) text("×", 320, 140, red, 30);
      } else {
        for (let i = 0; i < 3; i++) {
          rect(445, 62 + i * 34, 144, 29, "#443969", 6, teal);
          circle(461, 77 + i * 34, 4, teal);
          rect(510, 74 + i * 34, 60, 5, "#8175ac", 3);
        }
        text(single ? "1 GET" : "2 GETs", 518, 187, teal, 21);
      }
      break;
    }
    case "di": {
      box(330, 42, "Root · " + (k === 1 ? 1 : 0), purple);
      for (let i = 0; i < 2; i++) {
        const x = i ? 491 : 169;
        link(330, 67, x, 122, k === 1, k !== 2);
        windowAt(
          x,
          164,
          (k === 1 && travel === 1) || (k === 2 && !i) ? "1 edit" : "0 edits",
          colors[i],
        );
        text(
          (k === 2 ? "Local " : "Editor ") + (i ? "B" : "A"),
          x,
          93,
          white,
          16,
        );
      }
      break;
    }
    case "defer": {
      windowAt(485, 112, k === 2 ? "chart" : "Placeholder");
      text("Viewport", 485, 193);
      for (let i = 0; i < 3; i++) {
        const y =
          155 -
          i * 24 -
          (i === 2 ? (k === 2 ? 0 : k === 1 ? 39 * (1 - f) : 39) : 0);
        path(
          [
            [95, y],
            [184, y - 35],
            [273, y],
            [184, y + 35],
          ],
          colors[i],
          0,
        );
        path(
          [
            [95, y],
            [184, y + 35],
            [273, y],
          ],
          dark,
          2,
        );
      }
      link(279, 103, 409, 103, k === 1, k > 0);
      text(k === 0 ? "Chart deferred" : "Chart requested", 184, 213, teal);
      break;
    }
    case "hydration": {
      for (let j = 0; j < 2; j++) {
        const x = j ? 483 : 177,
          bad = j === 1 && k === 1;
        text(j ? "Browser" : "Server", x, 22, colors[j]);
        path(
          [
            [x, 79],
            [x, 178],
          ],
          bad ? red : teal,
        );
        box(x, 61, "article", purple, 143);
        if (bad) box(x, 124, "aside", red, 116);
        box(x, bad ? 145 + 42 * f : 145, "h1", teal, 100);
      }
      text(k === 1 ? "≠" : "=", 330, 112, k === 1 ? red : teal, 36);
      break;
    }
    default: {
      const cases: Record<string, [string, string, string]> = {
        "npm-ci": [
          "^7.8.2",
          k === 2 ? "7.8.2" : "7.5.0",
          k === 2 ? "Installed" : "CI stopped",
        ],
        build: ["Base: off", "Dev: on", "CLI: off"],
        environments: ["Import", "Staging file", "test.example"],
        templates: ["null", "@if guard", "Mia"],
        "dev-server": ["Source", "esbuild", "Vite"],
        onpush: [
          k ? "Neha" : "Mia",
          k === 2 ? "New #2" : "Same #1",
          k === 2 ? "Neha" : "Mia",
        ],
        zoneless: ["Timer", "ready = true", k === 2 ? "Ready" : "Loading…"],
      };
      const names = cases[id];
      const blocked = k === 1 && ["onpush", "zoneless", "npm-ci"].includes(id);
      for (let i = 0; i < 2; i++)
        link(
          X[i] + 74,
          109,
          X[i + 1] - 74,
          109,
          k === i + 1,
          !(blocked && i === 1),
          colors[i + 1],
        );
      for (let i = 0; i < 3; i++) {
        const x = X[i];
        c.save();
        c.globalAlpha = i <= k ? 1 : 0.44;
        c.translate(x, 107);
        const scale = i === k ? 1 + 0.08 * Math.sin(Math.PI * f) : 1;
        c.scale(scale, scale);
        if (i === 2) {
          const display: Record<string, string> = {
            "dev-server": "localhost",
            templates: "profile",
            build: "No maps",
          };
          windowAt(
            0,
            0,
            display[id] ?? names[i],
            blocked || (id === "npm-ci" && k === 0) ? red : teal,
          );
        } else if (id === "onpush" || id === "templates") {
          if (i === 0) {
            circle(0, -18, 24, purple);
            rect(-40, 11, 80, 28, purple, 14);
            text(id === "templates" ? "?" : k ? "N" : "M", 0, -18, dark, 22);
          } else
            box(
              0,
              0,
              id === "templates" ? "@if" : "OnPush",
              blocked ? red : blue,
              128,
            );
        } else if (id === "zoneless" && i === 0) {
          circle(0, 0, 45, purple);
          circle(0, 0, 39, dark);
          const angle = 2 * Math.PI * f;
          path(
            [
              [0, -24],
              [0, 0],
              [31 * Math.sin(angle), -31 * Math.cos(angle)],
            ],
            white,
            4,
          );
        } else if (i === 1 && ["dev-server", "npm-ci"].includes(id)) {
          for (let j = 0; j < 3; j++) {
            const y = 22 - j * 22;
            path(
              [
                [-60, y],
                [0, y - 28],
                [60, y],
                [0, y + 28],
              ],
              blocked ? red : colors[j],
              0,
            );
            path(
              [
                [-60, y],
                [0, y + 28],
                [60, y],
              ],
              dark,
              2,
            );
          }
        } else
          file(
            0,
            0,
            i === 0 ? "{ }" : id === "environments" ? "TS" : "⚙",
            colors[i],
          );
        c.restore();
        text(names[i], x, 197, i === k ? white : "#b9b7d4", 19, 200);
        if (i === k) rect(x - 23, 217, 46, 4, colors[i], 2);
      }
      if (blocked) text("×", 445, 109, red, 36);
    }
  }
}
