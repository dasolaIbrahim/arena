/* ARENA awards: one shape and one brand colour per category. Every award is four things and nothing else:
     the container   the category's solid shape, a thick slab
     the colour      the category's brand colour on the face (tokens.json medal.family)
     the outline     a raised band round the face in a step of the same colour family; the step shows the tier
     the icon        one drawing from the icon set, cut into the middle of the face
   The owner, 22 Dec 2026: about 14:35 "each award category should have different shape and different design"; 14:47 "only
   the icon in the middle, the container and the color and outline... strip of anything else. simplicity is the ultimate
   sophistication"; 14:53 not Apple's finishing; 14:58 "all the badges should be in our brand colors, each categroy per
   shape and brand color".
     games        hexagon, point up        Pitch
     habits       upright capsule          Mint
     explore      the Live Pin and its dot Chalk (the dot lit Signal)
     squad        shield                   Night
     tournaments  disc                     Signal
     accolades    rounded square           Stone
   Units: the award is about 2 tall, y up. Each outline is a signed distance (negative inside). The icon sits at the point
   farthest from the outline, as wide as that distance (the icon grid's live area, 2 to 22). */
(function (root) {
  'use strict';
  var S = root.MedalShapes, hypot = Math.hypot, abs = Math.abs, max = Math.max, min = Math.min;
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var roundBox = function (x, y, hx, hy, r) { var qx = abs(x) - hx + r, qy = abs(y) - hy + r; return hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r; };
  var hexagon = function (x, y) { /* point up, 2 tall, corners rounded 0.24 */
    var rho = 0.24, r = 0.8660254 * (1 - rho), kx = -0.8660254, ky = 0.5, kz = 0.5773503, px = abs(y), py = abs(x);
    var m = 2 * min(kx * px + ky * py, 0); px -= m * kx; py -= m * ky; px -= clamp(px, -kz * r, kz * r); py -= r;
    return hypot(px, py) * (py < 0 ? -1 : 1) - rho;
  };

  /* the Live Pin with its dot, as the logo draws them (packages/brand/src/web.tsx HEAD_PATH and DOT: the dot r 4.25 at
     40.5, 5.5 in a ring cut 6.5 out of the head), the point rounded for a casting; the mark is 2 tall. The dot is an island,
     always lit: the one surprise that is the brand itself. */
  var PIN_PATH = 'M19.5 4H28.5A13.5 13.5 0 0 1 39.39 25.47L26.098 43.633A2.6 2.6 0 0 1 21.902 43.633L8.61 25.47A13.5 13.5 0 0 1 19.5 4Z';
  var PIN = (function () {
    var l = S.pathLines(PIN_PATH)[0], y0 = 5.5 - 4.25, y1 = -Infinity, x0 = Infinity, x1 = 40.5 + 4.25;
    l.forEach(function (p) { x0 = min(x0, p[0]); y1 = max(y1, p[1]); });
    var k = 2 / (y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, at = function (x, y) { return [(x - cx) * k, (cy - y) * k]; };
    return { poly: l.map(function (p) { return at(p[0], p[1]); }), dot: at(40.5, 5.5), r: 4.25 * k, ring: 6.5 * k };
  })();

  var DESIGNS = {
    games: { sd: hexagon },
    habits: { sd: function (x, y) { var a = 0.7; return hypot(x, max(abs(y) - (1 - a), 0)) - a; }, iconK: 0.62 }, /* a narrow face: the drawing takes more of its width, so it weighs as much as the others */
    explore: {
      sd: function (x, y) { return max(S.sdPolygon(x, y, PIN.poly), PIN.ring - hypot(x - PIN.dot[0], y - PIN.dot[1])); },
      island: { c: PIN.dot, r: PIN.r },
    },
    squad: { sd: function (x, y) { return S.SHAPES.shield.sd(x, y); } },
    tournaments: { sd: function (x, y) { return hypot(x, y) - 1; } },
    accolades: { sd: function (x, y) { return roundBox(x, y, 0.88, 0.88, 0.34); } },
  };

  /* the icon's place: the deepest point inside the outline (ties go to the middle), and how far the outline is from it
     left, right, up and down (the engine takes the band off these to size the icon to the face) */
  Object.keys(DESIGNS).forEach(function (name) {
    var D = DESIGNS[name], best = [0, 0, 9], x, y;
    for (y = -1.1; y <= 1.1; y += 0.01) for (x = -1.1; x <= 1.1; x += 0.01) {
      var d = D.sd(x, y); if (d < best[2] - 1e-4 || (d < best[2] + 1e-4 && hypot(x, y) < hypot(best[0], best[1]))) best = [x, y, d];
    }
    D.pole = [best[0], best[1]]; D.inner = -best[2];
    var reach = function (dx, dy) { var a = 0, b = 2.5; for (var i = 0; i < 40; i++) { var m = (a + b) / 2; if (D.sd(D.pole[0] + dx * m, D.pole[1] + dy * m) < 0) a = m; else b = m; } return a; };
    D.extent = { w: reach(-1, 0) + reach(1, 0), h: reach(0, 1) + reach(0, -1) };
    /* the outline as seen from the pole, by angle, with its length so far: the reeded edge is spaced along it */
    var K = 2048, pts = [], len = [0];
    for (var i = 0; i < K; i++) { var t = 2 * Math.PI * i / K, r = (function () { var a = 0, b = 2.5; for (var n = 0; n < 40; n++) { var m = (a + b) / 2; if (D.sd(D.pole[0] + Math.cos(t) * m, D.pole[1] + Math.sin(t) * m) < 0) a = m; else b = m; } return a; })(); pts.push([D.pole[0] + Math.cos(t) * r, D.pole[1] + Math.sin(t) * r]); }
    for (i = 1; i <= K; i++) len.push(len[i - 1] + hypot(pts[i % K][0] - pts[i - 1][0], pts[i % K][1] - pts[i - 1][1]));
    D.edge = { K: K, len: len, perimeter: len[K] };
  });
  root.MedalDesigns = DESIGNS;
})(window);
