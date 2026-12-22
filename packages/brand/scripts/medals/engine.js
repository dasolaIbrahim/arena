/* ARENA awards: the solid 3D renderer. Runs in a page in headless Chrome (render.mjs drives it), WebGL 2, no libraries.

   The finish is ARENA's own (owner, 22 Dec 2026: about 14:53 not Apple's finishing; 15:25 "when i say depth i dont mean
   shadows.. i mean the details in each award"): a floodlit matte cast. Each award is one solid slab: a narrow chamfer on
   the outside, the band's flat top in a step of the category's colour family (reeded like a coin's edge on the top tier),
   a rounded inner lip down to the face, a hairline ring just inside it, the face in the category's brand colour, very
   gently domed, with a fine matte grain. The drawing (or a count milestone's number) is an inlay: a raised Chalk or Black
   piece with its own small bevel, in a shallow channel; one small surprise per category lives inside it (catalog.mjs).
   Lit like a pitch at night: one cool floodlight from high above (a shadow map sampled softly, as the owner's Reddington
   hospital engine does), a soft fill, light occlusion, a thin satin line along the top edges. Shadows stay light.

   The slab is a height field (1024 texels across for the hero) built from exact distances, drawn on a finely divided grid
   with smooth normals per pixel: no slices, no glass, no wires, no facets, nothing see-through but the cut-throughs. */
(function (root) {
  'use strict';
  var S = root.MedalShapes, DS = root.MedalDesigns, hypot = Math.hypot;
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var E = 1.12; /* the field covers -E..E in x and y */

  /* ── The slab, about 2 tall. ──────────────────────────────────────────────────────────────────────────────── */
  var T = 0.3, WALL = 0.008, CH = 0.024, BAND_IN = 0.125, LIP = 0.032, STEP = 0.03;
  var RING_GAP = 0.03, RING_W = 0.0065, RING_H = 0.0045, DOME = 0.012, DOME_R = 1.5, GRAIN = 0.00022, REED = 0.0065;
  var GAP = 0.011, RD = 0.016, IP = 0.007, IP_PROUD = 0.02, IB = 0.009, CUT_W = 0.004, OPTIC = 0.025, RIM_AO = 0.08;
  var FACE_IN = BAND_IN + LIP, RING_D = FACE_IN + RING_GAP;
  /* a word on the face (the month's three letters) may run a little wider than a count: it is the whole drawing */
  var WORD_W = 0.62;
  /* the rim's height by distance in from the outline: the side, the chamfer, the band's top, the rounded inner lip */
  function rim(d) {
    if (d < WALL) return (T - CH) * d / WALL;
    if (d < WALL + CH) return T - CH + (d - WALL);
    if (d < BAND_IN) return T;
    if (d < FACE_IN) { var u = (d - BAND_IN) / LIP; return T - STEP + STEP * Math.sqrt(Math.max(0, 1 - u * u)); }
    return -1;
  }
  /* the matte grain: two octaves of value noise, a few texels across, a fraction of a hair deep */
  function hash(i, j) { var n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); }
  function vnoise(x, y) {
    var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function grain(x, y) { return (vnoise(x / 0.0075, y / 0.0075) - 0.5) + 0.6 * (vnoise(x / 0.019 + 17.3, y / 0.019 + 5.1) - 0.5); }

  /* ── Distances from polylines and filled shapes, stamped into a field near the lines only (quick). ───────── */
  function stampLines(field, N, s, lines, reach) {
    var r = reach / s + 1;
    lines.forEach(function (pts) {
      for (var a = 0; a < pts.length - 1; a++) {
        var ax = pts[a][0], ay = pts[a][1], bx = pts[a + 1][0], by = pts[a + 1][1], ex = bx - ax, ey = by - ay, ee = ex * ex + ey * ey || 1e-12;
        var i0 = Math.max(0, Math.floor((Math.min(ax, bx) + E) / s - r)), i1 = Math.min(N - 1, Math.ceil((Math.max(ax, bx) + E) / s + r));
        var j0 = Math.max(0, Math.floor((E - Math.max(ay, by)) / s - r)), j1 = Math.min(N - 1, Math.ceil((E - Math.min(ay, by)) / s + r));
        for (var j = j0; j <= j1; j++) { var y = E - (j + 0.5) * s; for (var i = i0; i <= i1; i++) {
          var x = -E + (i + 0.5) * s, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / ee, 0, 1), dx = wx - ex * t, dy = wy - ey * t, d = Math.sqrt(dx * dx + dy * dy), k = j * N + i;
          if (d < field[k]) field[k] = d;
        } }
      }
    });
  }
  /* signed distance of filled shapes (nonzero winding: letters keep their counters, overlapping contours stay solid) */
  function stampFills(field, N, s, polys, reach) {
    var minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    polys.forEach(function (p) { p.forEach(function (q) { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); }); });
    var i0 = Math.max(0, Math.floor((minx - reach + E) / s)), i1 = Math.min(N - 1, Math.ceil((maxx + reach + E) / s)), j0 = Math.max(0, Math.floor((E - maxy - reach) / s)), j1 = Math.min(N - 1, Math.ceil((E - miny + reach) / s));
    for (var j = j0; j <= j1; j++) { var y = E - (j + 0.5) * s; for (var i = i0; i <= i1; i++) {
      var x = -E + (i + 0.5) * s, d = Infinity, wind = 0;
      for (var pi = 0; pi < polys.length; pi++) { var p = polys[pi]; for (var a = 0, b = p.length - 1; a < p.length; b = a++) {
        var ax = p[b][0], ay = p[b][1], ex = p[a][0] - ax, ey = p[a][1] - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-12), 0, 1), dx = wx - ex * t, dy = wy - ey * t;
        d = Math.min(d, dx * dx + dy * dy);
        if ((p[a][1] > y) !== (ay > y) && x < ax + (y - ay) * ex / (ey || 1e-12)) wind += ey > 0 ? 1 : -1;
      } }
      var sd = wind !== 0 ? -Math.sqrt(d) : Math.sqrt(d), k = j * N + i; if (sd < field[k]) field[k] = sd;
    } }
  }
  /* signed distance to a figure's true outline (inside where the winding says ink), for Sora's overlapping contours */
  function stampOutline(field, N, s, clean, reach) {
    var segs = clean.segs, P = clean.pieces, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    segs.forEach(function (a) { x0 = Math.min(x0, a[0], a[2]); x1 = Math.max(x1, a[0], a[2]); y0 = Math.min(y0, a[1], a[3]); y1 = Math.max(y1, a[1], a[3]); });
    var i0 = Math.max(0, Math.floor((x0 - reach + E) / s)), i1 = Math.min(N - 1, Math.ceil((x1 + reach + E) / s)), j0 = Math.max(0, Math.floor((E - y1 - reach) / s)), j1 = Math.min(N - 1, Math.ceil((E - y0 + reach) / s));
    for (var j = j0; j <= j1; j++) { var y = E - (j + 0.5) * s; for (var i = i0; i <= i1; i++) {
      var x = -E + (i + 0.5) * s, d = Infinity;
      for (var q = 0; q < P.length; q++) { var a = P[q], ex = a[2] - a[0], ey = a[3] - a[1], wx = x - a[0], wy = y - a[1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-12), 0, 1), dx = wx - ex * t, dy = wy - ey * t, dd = dx * dx + dy * dy; if (dd < d) d = dd; }
      var sd = S.winding(segs, x, y) !== 0 ? -Math.sqrt(d) : Math.sqrt(d), k = j * N + i; if (sd < field[k]) field[k] = sd;
    } }
  }
  function blur(src, N, r, passes) { /* separable box blur, `passes` times (3 is close to a gaussian) */
    var a = new Float32Array(src), b = new Float32Array(src.length), i, j, k, acc, w = 2 * r + 1;
    for (var p = 0; p < passes; p++) {
      for (j = 0; j < N; j++) { acc = 0; var row = j * N; for (k = -r; k <= r; k++) acc += a[row + clamp(k, 0, N - 1)]; for (i = 0; i < N; i++) { b[row + i] = acc / w; acc += a[row + Math.min(N - 1, i + r + 1)] - a[row + Math.max(0, i - r)]; } }
      for (i = 0; i < N; i++) { acc = 0; for (k = -r; k <= r; k++) acc += b[clamp(k, 0, N - 1) * N + i]; for (j = 0; j < N; j++) { a[j * N + i] = acc / w; acc += b[Math.min(N - 1, j + r + 1) * N + i] - b[Math.max(0, j - r) * N + i]; } }
    }
    return a;
  }
  function bounds(lines) { var b = [Infinity, Infinity, -Infinity, -Infinity]; lines.forEach(function (l) { l.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }); }); return b; }

  /* ── The drawing in its place: the parts without a reach or a hole are its body, fitted into the box at the face's
        optical centre; parts are grouped by reach (none, "ring", "edge"), proudness and polish, each group its own field. */
  function glyphPlace(parts, c, bw, bh, sw) {
    var all = parts.map(function (part) { return { part: part, lines: S.pathLines(part.d).map(function (l) { var m = l.slice(); if (l.closed) m.push(m[0]); return m; }) }; }), core = [];
    all.forEach(function (q) { if (!q.part.reach && !q.part.hole) core = core.concat(q.lines); });
    var b = bounds(core); b = [b[0] - sw / 2, b[1] - sw / 2, b[2] + sw / 2, b[3] + sw / 2];
    var k = Math.min(bw / (b[2] - b[0]), bh / (b[3] - b[1])), gx = (b[0] + b[2]) / 2, gy = (b[1] + b[3]) / 2;
    var map = function (p) { return [c[0] + (p[0] - gx) * k, c[1] - (p[1] - gy) * k]; }, groups = {}, holes = [];
    all.forEach(function (q) {
      var m = q.lines.map(function (l) { return l.map(map); });
      if (q.part.hole) { holes.push({ polys: m, inset: sw / 2 * k }); return; }
      var key = (q.part.reach || '') + (q.part.proud ? 'p' : '') + (q.part.polish ? 'x' : '');
      var g = groups[key] || (groups[key] = { reach: q.part.reach || null, proud: !!q.part.proud, polish: !!q.part.polish, strokes: [], fills: [] });
      if (q.part.fill) g.fills.push(m); else g.strokes = g.strokes.concat(m);
    });
    return { groups: Object.keys(groups).map(function (n) { return groups[n]; }), holes: holes, hw: sw / 2 * k };
  }

  /* ── A count milestone's number in Sora ExtraBold (the brand display face), filled outlines, centred and fitted; the
        last figure's counter (a 0's middle) is returned too: it is cut right through, like the pitch's centre circle. ─ */
  var FONT = null;
  function numeral(text, c, bw, bh, fit, cut) {
    var f = FONT, track = -0.02 * f.upem;
    var set = function (t) {
      var pen = 0, polys = [], last = null;
      for (var i = 0; i < t.length; i++) { var g = S.glyphLines(f, t[i]), x0 = pen, mine = g.lines.map(function (l) { return l.map(function (p) { return [p[0] + x0, p[1]]; }); }); polys = polys.concat(mine); last = mine; pen += g.adv + track; }
      return { polys: polys, last: last };
    };
    var w = set(text), polys = w.polys, last = w.last, b = bounds(polys), W = b[2] - b[0], H = b[3] - b[1], cy = (b[1] + b[3]) / 2;
    /* a set of words that must share one size (the months): the widest sets it, and every word sits on the cap box
       of a flat H, so a round letter's overshoot or a J's tail never moves a word off the line its neighbours keep */
    if (fit) { var hb = bounds(set('H').polys); H = hb[3] - hb[1]; cy = (hb[1] + hb[3]) / 2; fit.forEach(function (t) { var q = bounds(set(t).polys); W = Math.max(W, q[2] - q[0]); }); }
    var k = Math.min(bw / W, bh / H), cx = (b[0] + b[2]) / 2;
    var map = function (l) { return l.map(function (p) { return [c[0] + (p[0] - cx) * k, c[1] + (p[1] - cy) * k]; }); }, counter = null;
    if (cut !== false && last.length >= 2) { var area = last.map(function (l) { var q = bounds([l]); return (q[2] - q[0]) * (q[3] - q[1]); }); counter = map(last[area.indexOf(Math.min.apply(null, area))]); }
    return { polys: polys.map(map), counter: counter };
  }

  /* ── The height field and what each point is made of. ───────────────────────────────────────────────────── */
  var outlineCache = {};
  function outline(family, N) {
    var key = family + N; if (outlineCache[key]) return outlineCache[key];
    var D = DS[family], s = 2 * E / N, sd = new Float32Array(N * N);
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) sd[j * N + i] = D.sd(-E + (i + 0.5) * s, E - (j + 0.5) * s);
    return (outlineCache[key] = sd);
  }
  function build(spec) {
    var N = spec.N, s = 2 * E / N, NN = N * N, D = DS[spec.family], O = outline(spec.family, N), k, i, j, q;
    var cov = function (d) { return clamp(d / s + 0.5, 0, 1); };
    var fw = D.extent.w - 2 * FACE_IN, fh = D.extent.h - 2 * FACE_IN, c = [D.pole[0], D.pole[1] + OPTIC], G, holes, hw;
    if (spec.number) {
      var nm = numeral(spec.number, c, (spec.numberFit ? WORD_W : 0.56) * fw, 0.42 * fh, spec.numberFit, spec.cut);
      hw = 0; G = [{ reach: null, proud: false, polish: false, clean: S.cleanOutline(nm.polys) }]; holes = nm.counter ? [{ polys: [nm.counter], inset: 0 }] : [];
    } else { var ik = D.iconK || 0.48, gp = glyphPlace(spec.parts, c, ik * fw, 0.48 * fh, spec.stroke); G = gp.groups; holes = gp.holes; hw = gp.hw; }
    var reach = hw + GAP + CUT_W + 3 * s;
    G.forEach(function (g) {
      g.d = new Float32Array(NN).fill(9);
      if (g.clean) stampOutline(g.d, N, s, g.clean, reach);
      if (g.strokes && g.strokes.length) { var ds = new Float32Array(NN).fill(9); stampLines(ds, N, s, g.strokes, reach); for (var n = 0; n < NN; n++) g.d[n] = Math.min(g.d[n], ds[n] - hw); }
      if (g.fills) g.fills.forEach(function (polys) { stampFills(g.d, N, s, polys, reach); });
      g.clip = g.reach === 'edge' ? WALL + CH * 0.5 : g.reach === 'ring' ? FACE_IN - 0.004 : RING_D + RING_W + GAP + 0.008;
    });
    var dH = null;
    if (holes.length) { dH = new Float32Array(NN).fill(9); holes.forEach(function (hl) { var t = new Float32Array(NN).fill(9); stampFills(t, N, s, hl.polys, reach); for (var n = 0; n < NN; n++) dH[n] = Math.min(dH[n], t[n] + hl.inset); }); }
    var isl = D.island, reedN = spec.reed ? Math.max(24, Math.round(D.edge.perimeter / spec.reed)) : 0;
    var h = new Float32Array(NN), sil = new Float32Array(NN), band = new Float32Array(NN), ink = new Float32Array(NN), acc = new Float32Array(NN), pol = new Float32Array(NN);
    for (j = 0; j < N; j++) { var y = E - (j + 0.5) * s; for (i = 0; i < N; i++) {
      k = j * N + i; var x = -E + (i + 0.5) * s, depth = -O[k], dI = 9;
      /* the Live Pin's dot: its own small slab, a soft dome on top, lit Signal */
      if (isl) {
        var ri = hypot(x - isl.c[0], y - isl.c[1]); dI = ri - isl.r;
        if (dI < 0) { var dd = -dI, hi = dd < WALL ? (T - CH) * dd / WALL : dd < WALL + CH ? T - CH + (dd - WALL) : T; h[k] = hi + 0.025 * Math.max(0, 1 - (ri / isl.r) * (ri / isl.r)); sil[k] = dI; acc[k] = 1; continue; }
      }
      /* the silhouette for the edge's smoothing: the outline, the cut-throughs and the dot (the hole's distance is only
         known near it, so it is capped: past 0.02 the outline decides, and the field stays continuous) */
      var silv = Math.min(isl ? dI : 9, dH ? Math.max(O[k], -Math.min(dH[k], 0.02)) : O[k]);
      if (depth <= 0) { h[k] = 0; sil[k] = silv; band[k] = 1; continue; }
      var r0 = rim(depth), dx = x - c[0], dy = y - c[1], faceH = T - STEP + DOME * Math.max(0, 1 - (dx * dx + dy * dy) / (DOME_R * DOME_R));
      var base = r0 < 0 ? faceH : depth > BAND_IN ? Math.max(r0, faceH) : r0;
      /* the hairline ring, just inside the lip, in the band's colour */
      var rt = Math.abs(depth - RING_D) / RING_W; if (rt < 1) base += RING_H * Math.sqrt(1 - rt * rt);
      var bnd = Math.max(cov(FACE_IN - depth), cov(RING_W - Math.abs(depth - RING_D)));
      /* the top tier's reeded edge: fine grooves across the chamfer, spaced evenly along the outline */
      if (reedN && depth < WALL + CH + 0.002) {
        var gx = (O[j * N + Math.min(N - 1, i + 1)] - O[j * N + Math.max(0, i - 1)]) / (2 * s), gy = (O[Math.max(0, j - 1) * N + i] - O[Math.min(N - 1, j + 1) * N + i]) / (2 * s), gl = hypot(gx, gy) || 1;
        var qx = x - O[k] * gx / gl, qy = y - O[k] * gy / gl, ang = Math.atan2(qy - D.pole[1], qx - D.pole[0]); if (ang < 0) ang += 2 * Math.PI;
        var fi = ang / (2 * Math.PI) * D.edge.K, f0 = Math.floor(fi), arc = D.edge.len[f0] + (D.edge.len[f0 + 1] - D.edge.len[f0]) * (fi - f0);
        base -= REED * (0.5 + 0.5 * Math.cos(2 * Math.PI * arc * reedN / D.edge.perimeter)) * Math.sqrt(clamp((WALL + CH - depth) / CH, 0, 1));
      }
      var gr = depth > FACE_IN ? GRAIN * grain(x, y) * cov(depth - FACE_IN - 0.004) : 0, hgt = base + gr, inkc = 0, polc = 0, dmin = 9;
      /* the inlay: a shallow channel, the piece standing in it with its own small bevel */
      for (q = 0; q < G.length; q++) if (depth >= G[q].clip) dmin = Math.min(dmin, G[q].d[k]);
      if (dmin < GAP + CUT_W) {
        var floor = base - RD; hgt = floor + (base + gr - floor) * clamp((dmin - GAP) / CUT_W + 0.5, 0, 1);
        for (q = 0; q < G.length; q++) { var g = G[q]; if (depth < g.clip) continue; var dg = g.d[k];
          if (dg < 0) { var top = base + (g.proud ? IP_PROUD : IP), t = clamp(-dg / IB, 0, 1), hp = floor + (top - floor) * Math.sqrt(1 - (1 - t) * (1 - t)); if (hp > hgt) hgt = hp; }
          var cg = cov(-dg); if (cg > inkc) inkc = cg; if (g.polish && cg > polc) polc = cg; }
      }
      /* cut right through: a steep wall down to nothing */
      if (dH && dH[k] < WALL) hgt *= Math.max(0, dH[k]) / WALL;
      h[k] = hgt; sil[k] = silv; band[k] = bnd * (1 - inkc); ink[k] = inkc; pol[k] = polc;
    } }
    /* soften every meeting by a hair (a casting has fillets), then the normals, then a light occlusion */
    var hs = blur(h, N, 1, 2), t1 = new Float32Array(NN * 4), t0 = new Float32Array(NN * 4), t2 = new Float32Array(NN * 4);
    var b1 = blur(hs, N, Math.max(2, Math.round(0.012 / s)), 3), b2 = blur(hs, N, Math.max(4, Math.round(0.05 / s)), 3);
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      k = j * N + i;
      var hx = (hs[j * N + Math.min(N - 1, i + 1)] - hs[j * N + Math.max(0, i - 1)]) / (2 * s), hy = (hs[Math.max(0, j - 1) * N + i] - hs[Math.min(N - 1, j + 1) * N + i]) / (2 * s);
      var l = Math.sqrt(hx * hx + hy * hy + 1); t1[k * 4] = -hx / l; t1[k * 4 + 1] = -hy / l; t1[k * 4 + 2] = 1 / l;
      var ao = 1 - 6 * Math.max(0, b1[k] - hs[k]) - 1.6 * Math.max(0, b2[k] - hs[k]), fd = -O[k] - FACE_IN;
      if (fd > 0) ao *= 1 - RIM_AO * Math.exp(-fd / 0.04);
      t0[k * 4] = hs[k]; t0[k * 4 + 1] = sil[k]; t0[k * 4 + 2] = clamp(ao, 0.45, 1);
      t2[k * 4] = band[k]; t2[k * 4 + 1] = ink[k]; t2[k * 4 + 2] = acc[k]; t2[k * 4 + 3] = pol[k];
    }
    return { N: N, t0: t0, t1: t1, t2: t2 };
  }

  /* ── WebGL 2 ─────────────────────────────────────────────────────────────────────────────────────────────── */
  var H0 = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
  var GRID = 'layout(location=0)in vec2 aG;uniform sampler2D T0;uniform float uE,uZc;uniform mat3 uRot;vec3 place(out vec2 m){float h=textureLod(T0,aG,0.).r;m=vec2(-uE+aG.x*2.*uE,uE-aG.y*2.*uE);return uRot*vec3(m,h-uZc);}';
  var SV = H0 + GRID + 'uniform vec3 uKey,uLR,uLU;out vec2 vUv;void main(){vec2 m;vec3 p=place(m);vUv=aG;vec3 q=vec3(dot(p,uLR),dot(p,uLU),dot(p,uKey))/1.6;gl_Position=vec4(q.xy,-q.z,1.);}';
  var SF = H0 + 'in vec2 vUv;uniform sampler2D T0;void main(){if(texture(T0,vUv).g>0.)discard;}';
  var MV = H0 + GRID + 'uniform vec3 uCam;uniform vec4 uProj,uFit;out vec3 P;out vec2 vUv,vM;out float vH;void main(){vec2 m;vec3 p=place(m);P=p;vUv=aG;vM=m;vH=textureLod(T0,aG,0.).r;vec3 c=p-uCam;float w=-c.z;vec2 xy=c.xy*uProj.x;xy=xy*uFit.xy+uFit.zw*w;gl_Position=vec4(xy,((w-uProj.z)/(uProj.w-uProj.z)*2.-1.)*w,w);}';
  var MF = H0 + [
    'in vec3 P;in vec2 vUv,vM;in float vH;uniform sampler2D T0,T1,T2;uniform sampler2DShadow SH;uniform mat3 uRot;uniform vec3 uCam,uKey,uLR,uLU,uFill;',
    'uniform vec3 uFace,uBand,uIcon,uAccent,uCast,uKeyC;uniform float uLocked,uExpo,uSs,uT;out vec4 o;',
    'const float PI=3.14159265;',
    'float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}',
    'float vis(float nl,float nv,float a){float k=a*.5;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}',
    /* the floodlight's shadow: 12 taps on a spiral, as the Reddington figure takes them */
    'float shade(vec3 p){vec3 q=vec3(dot(p,uLR),dot(p,uLU),dot(p,uKey))/1.6,c=vec3(q.xy*.5+.5,-q.z*.5+.5);float s=0.;for(int i=0;i<12;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)/3.5*uSs;s+=texture(SH,vec3(c.xy+vec2(cos(a),sin(a))*r,c.z-.0012));}return s/12.;}',
    'vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),of=x<.08?x-6.25*x*x:.04;c-=of;float pk=max(c.r,max(c.g,c.b));if(pk<.76)return c;float d=.24,np=1.-d*d/(pk+d-.76);c*=np/pk;float g=1.-1./(.15*(pk-np)+1.);return mix(c,vec3(np),g);}',
    'vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}',
    'void main(){vec4 a=texture(T0,vUv),n4=texture(T1,vUv),m=texture(T2,vUv);float sd=a.g,fw=max(fwidth(sd),1e-5),al=clamp(.5-sd/fw,0.,1.);if(al<.003)discard;',
    ' vec3 N=normalize(uRot*n4.xyz),V=normalize(uCam-P),L=uKey,H=normalize(L+V);float nv=max(dot(N,V),1e-3),nl=max(dot(N,L),0.),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),sh=shade(P);',
    /* the side walls darken a little toward the ground */
    ' float wall=1.-smoothstep(.3,.7,n4.z),ao=a.b*mix(1.,mix(.55,1.,smoothstep(0.,uT,vH)),wall);',
    /* paint: the face, the band and the ring, the inlay, the lit dot; the inlay a touch smoother than the face, the
       accolades' drawing satin-polished; locked is one unpainted cast, the floodlight mostly off it */
    ' bool lk=uLocked>.5;vec3 alb=mix(mix(mix(uFace,uBand,m.r),uIcon,m.g),uAccent,m.b);float ro=mix(mix(.52,.42,m.g),.24,m.a);if(lk){alb=uCast;ro=.62;}float a2=ro*ro,a3=.09;',
    ' float kl=lk?.5:1.,shl=lk?mix(.6,1.,sh):mix(.35,1.,sh),pool=mix(.86,1.,smoothstep(-1.,.9,P.y)),key=nl*shl*kl*pool;',
    ' vec3 hemi=mix(vec3(.02,.026,.023),vec3(.16,.18,.21),.5+.5*N.y);float fl=max(dot(N,uFill),0.);vec3 amb=(hemi+vec3(.12,.125,.13)*fl)*ao*(lk?1.35:1.);',
    ' float F=.04+.96*pow(1.-vh,5.),Fv=.04+.96*pow(1.-nv,5.);',
    ' vec3 dif=alb*(uKeyC*key*mix(1.,ao,.4)+amb);',
    /* satin: one broad soft lobe, and a thin one that draws the top edges (stronger on the polished piece) */
    ' vec3 spc=uKeyC*key*kl*F*(ggx(nh,a2)*vis(nl,nv,a2)*.55+ggx(nh,a3)*vis(nl,nv,a3)*mix(.26,.1,m.a));',
    ' vec3 rr=reflect(-V,N),shn=mix(vec3(.006),vec3(.10,.115,.135),smoothstep(-.2,.7,rr.y))*Fv*ao*mix(.5,1.,m.a);',
    ' vec3 c=(dif*(1.-Fv*.6)+spc+shn)*uExpo;c=srgb(tone(c));o=vec4(c*al,al);}',
  ].join('\n');

  function Renderer(cv) {
    var g = this.g = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!g) throw new Error('no webgl2');
    if (!g.getExtension('OES_texture_float_linear')) throw new Error('no float linear filtering');
    this.cv = cv;
    var mk = function (vs, fs) { var p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(function (x) { var sh = g.createShader(x[0]); g.shaderSource(sh, x[1]); g.compileShader(sh); if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(sh)); g.attachShader(p, sh); }); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); var U = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var k = g.getActiveUniform(p, i).name; U[k] = g.getUniformLocation(p, k); } return { p: p, u: U }; };
    this.pS = mk(SV, SF); this.pM = mk(MV, MF);
    this.tex = [0, 1, 2].map(function () { var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); return t; });
    var SZ = this.sz = 2048, st = this.shT = g.createTexture(); g.bindTexture(g.TEXTURE_2D, st); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, SZ, SZ);
    [[g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); });
    this.shB = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.shB); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, st, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); g.bindFramebuffer(g.FRAMEBUFFER, null);
    this.grid(768);
  }
  Renderer.prototype.grid = function (M) {
    var g = this.g, v = new Float32Array(M * M * 2), i, j, k = 0; for (j = 0; j < M; j++) for (i = 0; i < M; i++) { v[k++] = i / (M - 1); v[k++] = j / (M - 1); }
    var ix = new Uint32Array((M - 1) * (M - 1) * 6); k = 0;
    for (j = 0; j < M - 1; j++) for (i = 0; i < M - 1; i++) { var a = j * M + i, b = a + 1, c = a + M, d = c + 1; ix[k++] = a; ix[k++] = c; ix[k++] = b; ix[k++] = b; ix[k++] = c; ix[k++] = d; }
    this.vao = g.createVertexArray(); g.bindVertexArray(this.vao);
    var vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.enableVertexAttribArray(0);
    var ib = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); this.count = ix.length; g.bindVertexArray(null);
  };
  function lin(hex) { return [1, 3, 5].map(function (i) { var x = parseInt(hex.substr(i, 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); }
  function unit(a) { var l = hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  /* R = Ry(yaw) · Rx(pitch), column-major for GLSL. Leaning back (top away) and turned so the right edge comes forward. */
  function rotation(pitch, yaw) {
    var cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    var rx = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]], ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], m = [];
    for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++) { var s = 0; for (var k = 0; k < 3; k++) s += ry[r][k] * rx[k][c]; m.push(s); }
    return m;
  }
  function apply(m, v) { return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; }

  Renderer.prototype.draw = function (F, spec) {
    var g = this.g, N = F.N, S2 = spec.S, cv = this.cv, self = this;
    if (cv.width !== S2) { cv.width = S2; cv.height = S2; }
    [F.t0, F.t1, F.t2].forEach(function (d, i) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, self.tex[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, N, N, 0, g.RGBA, g.FLOAT, d); });
    var view = spec.view || {}, rot = rotation(view.pitch == null ? VIEW.pitch : view.pitch, view.yaw == null ? VIEW.yaw : view.yaw);
    var cam = [0, 0, 7], f = 1 / Math.tan(17 * Math.PI / 360), zc = T / 2;
    var key = unit(LIGHT.key), fill = unit(LIGHT.fill), lr = unit(cross([0, 1, 0], key)), lu = cross(key, lr);
    /* the frame: the same for every award of a family (from its outline): 84 % of the height, room below for the shadow */
    var minx = 9, maxx = -9, miny = 9, maxy = -9, step = Math.max(1, Math.round(N / 200));
    for (var j = 0; j < N; j += step) for (var i = 0; i < N; i += step) { var k = j * N + i; if (F.t0[k * 4 + 1] > 0) continue;
      var p = apply(rot, [-E + (i + 0.5) * 2 * E / N, E - (j + 0.5) * 2 * E / N, F.t0[k * 4] - zc]), wd = cam[2] - p[2], x = p[0] * f / wd, y = p[1] * f / wd;
      minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
    var sc = Math.min((spec.fill || 0.84) * 2 / (maxy - miny), 0.88 * 2 / (maxx - minx)), top = 1 - 2 * (spec.top || 0.04), fit = [sc, sc, -(minx + maxx) / 2 * sc, top - maxy * sc];
    var u;
    /* 1. depth from the floodlight */
    g.bindFramebuffer(g.FRAMEBUFFER, this.shB); g.viewport(0, 0, this.sz, this.sz); g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.clear(g.DEPTH_BUFFER_BIT);
    u = this.pS.u; g.useProgram(this.pS.p); g.uniform1i(u.T0, 0); g.uniform1f(u.uE, E); g.uniform1f(u.uZc, zc); g.uniformMatrix3fv(u.uRot, false, rot); g.uniform3fv(u.uKey, key); g.uniform3fv(u.uLR, lr); g.uniform3fv(u.uLU, lu);
    g.bindVertexArray(this.vao); g.drawElements(g.TRIANGLES, this.count, g.UNSIGNED_INT, 0);
    /* 2. the award */
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, S2, S2); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.BLEND);
    u = this.pM.u; g.useProgram(this.pM.p);
    g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, this.shT);
    [['T0', 0], ['T1', 1], ['T2', 2], ['SH', 3]].forEach(function (x) { g.uniform1i(u[x[0]], x[1]); });
    g.uniform1f(u.uE, E); g.uniform1f(u.uZc, zc); g.uniformMatrix3fv(u.uRot, false, rot); g.uniform3fv(u.uCam, cam); g.uniform4f(u.uProj, f, 1, 4, 10); g.uniform4fv(u.uFit, fit);
    g.uniform3fv(u.uKey, key); g.uniform3fv(u.uLR, lr); g.uniform3fv(u.uLU, lu); g.uniform3fv(u.uFill, fill); g.uniform1f(u.uSs, 0.003); g.uniform1f(u.uT, T);
    g.uniform3fv(u.uKeyC, LIGHT.colour.map(function (x) { return x * LIGHT.power; }));
    var col = spec.colours;
    g.uniform3fv(u.uFace, lin(col.face)); g.uniform3fv(u.uBand, lin(col.band)); g.uniform3fv(u.uIcon, lin(col.icon)); g.uniform3fv(u.uAccent, lin(col.accent)); g.uniform3fv(u.uCast, lin(col.cast));
    g.uniform1f(u.uLocked, spec.earned ? 0 : 1); g.uniform1f(u.uExpo, spec.earned ? 1 : LIGHT.lockedExpo);
    g.bindVertexArray(this.vao); g.drawElements(g.TRIANGLES, this.count, g.UNSIGNED_INT, 0); g.bindVertexArray(null);
  };

  /* the contact shadow, baked under the award on transparency: light, soft and short */
  function compose(src, S2, spec) {
    var out = document.createElement('canvas'); out.width = S2; out.height = S2; var c = out.getContext('2d'), k = spec.earned ? 1 : 0.75;
    [[0.024, 0.003, 0.03, 0.34], [0.007, 0.001, 0.01, 0.42]].forEach(function (q) {
      c.filter = 'brightness(0) blur(' + (S2 * q[0]).toFixed(1) + 'px)'; c.globalAlpha = q[3] * k; c.drawImage(src, S2 * q[1], S2 * q[2]);
    });
    c.filter = 'none'; c.globalAlpha = 1; c.drawImage(src, 0, 0);
    return out;
  }

  /* the camera and the light, the same for every award: a few degrees off straight-on, the floodlight high and left */
  var VIEW = { pitch: -0.08, yaw: -0.06 };
  var LIGHT = { key: [-0.3, 0.85, 0.45], fill: [0.45, -0.1, 1], colour: [0.9, 0.96, 1.06], power: 2.0, lockedExpo: 0.36 };

  var R = null;
  root.medalInit = function (fontUrl) { return fetch(fontUrl).then(function (r) { return r.arrayBuffer(); }).then(function (b) { FONT = S.parseTTF(b); return true; }); };
  root.medalLook = function (o) { if (o.view) Object.assign(VIEW, o.view); if (o.light) Object.assign(LIGHT, o.light); return { view: VIEW, light: LIGHT }; };
  root.renderMedal = function (spec) {
    if (!R) { var cv = document.createElement('canvas'); document.body.appendChild(cv); R = new Renderer(cv); }
    var t = performance.now(), F = build(spec), tb = performance.now() - t;
    R.draw(F, spec);
    var out = spec.shadow === false ? R.cv : compose(R.cv, spec.S, spec);
    return { png: out.toDataURL('image/png'), ms: Math.round(performance.now() - t), build: Math.round(tb) };
  };
})(window);
