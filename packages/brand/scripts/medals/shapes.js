/* ARENA awards: the shapes, the font outlines and the drawings, as distances. Runs in the page (engine.js uses it).
   Units: the medal is 2 tall (y from -1 to 1, y up), centred on (0, 0). Every outline is a signed distance, negative inside,
   so the rim's bevel follows the shape exactly and there are no facets anywhere. */
(function (root) {
  'use strict';
  var hypot = Math.hypot, clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };

  /* ── The four outlines (one per family). Corner radii are wider than the rim, so its bevel never creases. ───── */
  function sdPolygon(px, py, v) {
    var d = Infinity, s = 1, n = v.length;
    for (var i = 0, j = n - 1; i < n; j = i, i++) {
      var ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = px - v[i][0], wy = py - v[i][1];
      var t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t;
      d = Math.min(d, bx * bx + by * by);
      var c1 = py >= v[i][1], c2 = py < v[j][1], c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * Math.sqrt(d);
  }
  /* the shield's core: a flat top with a soft crown, straight sides, convex lower sides meeting at the point */
  var SHIELD = (function () {
    var pts = [[-0.6, 0.73], [-0.3, 0.775], [0, 0.79], [0.3, 0.775], [0.6, 0.73]], i, t, x, y, lower = [];
    for (i = 0; i <= 14; i++) { t = i / 14; x = (1 - t) * (1 - t) * 0.6 + 2 * (1 - t) * t * 0.6 + t * t * 0; y = (1 - t) * (1 - t) * 0.02 + 2 * (1 - t) * t * -0.46 + t * t * -0.735; lower.push([x, y]); }
    pts = pts.concat(lower);
    for (i = lower.length - 2; i >= 0; i--) pts.push([-lower[i][0], lower[i][1]]);
    return pts;
  })();
  var SHAPES = {
    /* tournaments and accolades: the round medal */
    round: { sd: function (x, y) { return hypot(x, y) - 0.95; }, face: [0, 0] },
    /* habits: the upright capsule */
    capsule: { sd: function (x, y) { var a = 0.7; return hypot(x, Math.max(Math.abs(y) - (1 - a), 0)) - a; }, face: [0, 0] },
    /* games: the hexagon, point up */
    hexagon: { sd: function (x, y) {
      var rho = 0.24, r = 0.8660254 * (1 - rho), kx = -0.8660254, ky = 0.5, kz = 0.5773503, px = Math.abs(y), py = Math.abs(x); // swapped: point up
      var m = 2 * Math.min(kx * px + ky * py, 0); px -= m * kx; py -= m * ky;
      px -= clamp(px, -kz * r, kz * r); py -= r;
      return hypot(px, py) * (py < 0 ? -1 : 1) - rho;
    }, face: [0, 0] },
    /* explore and squad: the shield */
    shield: { sd: function (x, y) { return sdPolygon(x, y, SHIELD) - 0.26; }, face: [0, 0.02] },
  };

  /* ── A small TrueType reader: enough for Sora's figures (cmap 4, loca, glyf, hmtx, composite glyphs). ──────── */
  function parseTTF(buf) {
    var dv = new DataView(buf), T = {}, n = dv.getUint16(4), i, o;
    for (i = 0; i < n; i++) { o = 12 + i * 16; T[String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3))] = dv.getUint32(o + 8); }
    if (T.glyf === undefined) throw new Error('not a TrueType font');
    var upem = dv.getUint16(T.head + 18), locFmt = dv.getInt16(T.head + 50), numHM = dv.getUint16(T.hhea + 34), sub = -1, ns = dv.getUint16(T.cmap + 2);
    for (i = 0; i < ns; i++) { var pid = dv.getUint16(T.cmap + 4 + i * 8), off = dv.getUint32(T.cmap + 8 + i * 8); if (dv.getUint16(T.cmap + off) === 4 && (pid === 3 || pid === 0)) sub = T.cmap + off; }
    function gid(code) {
      var seg = dv.getUint16(sub + 6) / 2, ends = sub + 14, starts = ends + seg * 2 + 2, deltas = starts + seg * 2, ranges = deltas + seg * 2;
      for (var k = 0; k < seg; k++) {
        if (code > dv.getUint16(ends + 2 * k)) continue;
        var st = dv.getUint16(starts + 2 * k); if (code < st) return 0;
        var de = dv.getInt16(deltas + 2 * k), ro = dv.getUint16(ranges + 2 * k);
        if (!ro) return (code + de) & 0xffff;
        var g = dv.getUint16(ranges + 2 * k + ro + 2 * (code - st)); return g ? (g + de) & 0xffff : 0;
      }
      return 0;
    }
    var loc = function (g) { return locFmt ? dv.getUint32(T.loca + 4 * g) : dv.getUint16(T.loca + 2 * g) * 2; };
    function contours(g) {
      var s = loc(g), e = loc(g + 1); if (e === s) return [];
      var p = T.glyf + s, nc = dv.getInt16(p), out = [], f, k;
      if (nc < 0) {
        p += 10;
        do {
          f = dv.getUint16(p); var gi = dv.getUint16(p + 2), dx, dy, a = 1, b = 0, c = 0, d = 1; p += 4;
          if (f & 1) { dx = dv.getInt16(p); dy = dv.getInt16(p + 2); p += 4; } else { dx = dv.getInt8(p); dy = dv.getInt8(p + 1); p += 2; }
          if (f & 8) { a = d = dv.getInt16(p) / 16384; p += 2; } else if (f & 0x40) { a = dv.getInt16(p) / 16384; d = dv.getInt16(p + 2) / 16384; p += 4; } else if (f & 0x80) { a = dv.getInt16(p) / 16384; b = dv.getInt16(p + 2) / 16384; c = dv.getInt16(p + 4) / 16384; d = dv.getInt16(p + 6) / 16384; p += 8; }
          contours(gi).forEach(function (ct) { out.push(ct.map(function (q) { return { x: a * q.x + c * q.y + dx, y: b * q.x + d * q.y + dy, on: q.on }; })); });
        } while (f & 0x20);
        return out;
      }
      p += 10; var ends = []; for (k = 0; k < nc; k++) ends.push(dv.getUint16(p + 2 * k)); p += 2 * nc; p += 2 + dv.getUint16(p);
      var np = ends[nc - 1] + 1, fl = [], xs = [], ys = [], v = 0;
      while (fl.length < np) { f = dv.getUint8(p++); fl.push(f); if (f & 8) { var r = dv.getUint8(p++); while (r--) fl.push(f); } }
      for (k = 0; k < np; k++) { f = fl[k]; if (f & 2) { var q1 = dv.getUint8(p++); v += f & 16 ? q1 : -q1; } else if (!(f & 16)) { v += dv.getInt16(p); p += 2; } xs.push(v); }
      v = 0;
      for (k = 0; k < np; k++) { f = fl[k]; if (f & 4) { var q2 = dv.getUint8(p++); v += f & 32 ? q2 : -q2; } else if (!(f & 32)) { v += dv.getInt16(p); p += 2; } ys.push(v); }
      var st0 = 0; ends.forEach(function (en) { var ct = []; for (k = st0; k <= en; k++) ct.push({ x: xs[k], y: ys[k], on: !!(fl[k] & 1) }); out.push(ct); st0 = en + 1; });
      return out;
    }
    return { upem: upem, gid: gid, adv: function (g) { return dv.getUint16(T.hmtx + 4 * Math.min(g, numHM - 1)); }, contours: contours };
  }
  /* a glyph's contours as closed polylines (quadratic curves cut into short pieces), in font units */
  function glyphLines(font, ch) {
    var g = font.gid(ch.charCodeAt(0)), out = [];
    font.contours(g).forEach(function (ct) {
      var n = ct.length, pts = [], i, start = 0;
      while (start < n && !ct[start].on) start++;
      var P = function (k) { return ct[(start + k) % n]; }, cur = P(0), ctrl = null;
      pts.push([cur.x, cur.y]);
      var quad = function (a, c, b) { for (var t = 1; t <= 12; t++) { var u = t / 12, w = 1 - u; pts.push([w * w * a.x + 2 * w * u * c.x + u * u * b.x, w * w * a.y + 2 * w * u * c.y + u * u * b.y]); } };
      if (start === n) { /* no on-curve point: start at a midpoint */ cur = { x: (ct[0].x + ct[1].x) / 2, y: (ct[0].y + ct[1].y) / 2 }; pts = [[cur.x, cur.y]]; }
      for (i = 1; i <= n; i++) {
        var q = P(i);
        if (q.on) { if (ctrl) { quad(cur, ctrl, q); ctrl = null; } else pts.push([q.x, q.y]); cur = q; }
        else if (ctrl) { var mid = { x: (ctrl.x + q.x) / 2, y: (ctrl.y + q.y) / 2 }; quad(cur, ctrl, mid); cur = mid; ctrl = q; }
        else ctrl = q;
      }
      out.push(pts);
    });
    return { lines: out, adv: font.adv(g) };
  }

  /* ── SVG path data to polylines (M L H V C S Q T A Z, absolute and relative), for the 24-grid drawings ───────── */
  function pathLines(d) {
    var re = /([MmLlHhVvCcSsQqTtAaZz])|(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g, toks = [], m;
    while ((m = re.exec(d))) toks.push(m[1] ? { c: m[1] } : m[2]);
    /* arc flags may be written without spaces ("0 010 5.4"): re-split numbers where an arc expects a flag */
    var subs = [], pts = null, x = 0, y = 0, sx = 0, sy = 0, cmd = null, i = 0, lcx = 0, lcy = 0, lq = null;
    var num = function () { return parseFloat(toks[i++]); };
    var flag = function () { var t = toks[i]; if (t.length > 1 && (t[0] === '0' || t[0] === '1')) toks.splice(i, 1, t[0], t.slice(1)); return +toks[i++]; };
    var push = function (px, py) { pts.push([px, py]); };
    var cubic = function (x1, y1, x2, y2, x3, y3) { for (var t = 1; t <= 16; t++) { var u = t / 16, w = 1 - u; push(w * w * w * x + 3 * w * w * u * x1 + 3 * w * u * u * x2 + u * u * u * x3, w * w * w * y + 3 * w * w * u * y1 + 3 * w * u * u * y2 + u * u * u * y3); } };
    var quadr = function (x1, y1, x2, y2) { for (var t = 1; t <= 12; t++) { var u = t / 12, w = 1 - u; push(w * w * x + 2 * w * u * x1 + u * u * x2, w * w * y + 2 * w * u * y1 + u * u * y2); } };
    function arc(rx, ry, rot, large, sweep, x2, y2) {
      if (!rx || !ry) { push(x2, y2); return; }
      rx = Math.abs(rx); ry = Math.abs(ry); var ph = rot * Math.PI / 180, c = Math.cos(ph), s = Math.sin(ph);
      var dx = (x - x2) / 2, dy = (y - y2) / 2, x1p = c * dx + s * dy, y1p = -s * dx + c * dy, L = x1p * x1p / (rx * rx) + y1p * y1p / (ry * ry);
      if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
      var num2 = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p, den = rx * rx * y1p * y1p + ry * ry * x1p * x1p, k = Math.sqrt(Math.max(0, num2 / den)) * (large === sweep ? -1 : 1);
      var cxp = k * rx * y1p / ry, cyp = -k * ry * x1p / rx, cx = c * cxp - s * cyp + (x + x2) / 2, cy = s * cxp + c * cyp + (y + y2) / 2;
      var ang = function (ux, uy, vx, vy) { var a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
      var t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry), dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
      if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
      var steps = Math.max(8, Math.ceil(Math.abs(dt) / (Math.PI / 24)));
      for (var q = 1; q <= steps; q++) { var t = t1 + dt * q / steps; push(c * rx * Math.cos(t) - s * ry * Math.sin(t) + cx, s * rx * Math.cos(t) + c * ry * Math.sin(t) + cy); }
    }
    while (i < toks.length) {
      if (typeof toks[i] === 'object') cmd = toks[i++].c;
      var rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0, a, b, c2, d2, e, f;
      if (C === 'Z') { if (pts) { pts.closed = true; x = sx; y = sy; } lq = null; continue; }
      if (C === 'M') { a = num() + ox; b = num() + oy; pts = [[a, b]]; subs.push(pts); x = sx = a; y = sy = b; cmd = rel ? 'l' : 'L'; lq = null; continue; }
      if (C === 'L') { a = num() + ox; b = num() + oy; push(a, b); x = a; y = b; }
      else if (C === 'H') { a = num() + (rel ? x : 0); push(a, y); x = a; }
      else if (C === 'V') { b = num() + (rel ? y : 0); push(x, b); y = b; }
      else if (C === 'C') { a = num() + ox; b = num() + oy; c2 = num() + ox; d2 = num() + oy; e = num() + ox; f = num() + oy; cubic(a, b, c2, d2, e, f); lcx = c2; lcy = d2; x = e; y = f; lq = 'C'; continue; }
      else if (C === 'S') { a = lq === 'C' ? 2 * x - lcx : x; b = lq === 'C' ? 2 * y - lcy : y; c2 = num() + ox; d2 = num() + oy; e = num() + ox; f = num() + oy; cubic(a, b, c2, d2, e, f); lcx = c2; lcy = d2; x = e; y = f; lq = 'C'; continue; }
      else if (C === 'Q') { a = num() + ox; b = num() + oy; c2 = num() + ox; d2 = num() + oy; quadr(a, b, c2, d2); lcx = a; lcy = b; x = c2; y = d2; lq = 'Q'; continue; }
      else if (C === 'T') { a = lq === 'Q' ? 2 * x - lcx : x; b = lq === 'Q' ? 2 * y - lcy : y; c2 = num() + ox; d2 = num() + oy; quadr(a, b, c2, d2); lcx = a; lcy = b; x = c2; y = d2; lq = 'Q'; continue; }
      else if (C === 'A') { var rx = num(), ry = num(), rot = num(), lg = flag(), sw = flag(); a = num() + ox; b = num() + oy; arc(rx, ry, rot, lg, sw, a, b); x = a; y = b; }
      lq = null;
    }
    return subs.filter(function (s) { return s.length > 1; });
  }

  /* Sora's static cut keeps the variable font's overlaps (a stem drawn through a bar, a kink that crosses itself). Filled
     by the nonzero rule the glyph is right, but distances to every segment would raise a ridge along each line that runs
     inside the ink. So: split each segment where others cross it, and keep a piece only if it has ink on one side and
     none on the other. `segs` are all the segments (for the winding), `pieces` the true outline (for distances). */
  function winding(segs, x, y) {
    var w = 0;
    for (var i = 0; i < segs.length; i++) { var a = segs[i]; if ((a[1] > y) !== (a[3] > y) && x < a[0] + (y - a[1]) * (a[2] - a[0]) / (a[3] - a[1])) w += a[3] > a[1] ? 1 : -1; }
    return w;
  }
  function cleanOutline(lines) {
    var segs = [], out = [];
    lines.forEach(function (l) { for (var i = 0; i < l.length - 1; i++) if (l[i][0] !== l[i + 1][0] || l[i][1] !== l[i + 1][1]) segs.push([l[i][0], l[i][1], l[i + 1][0], l[i + 1][1]]); });
    var span = 0; segs.forEach(function (a) { span = Math.max(span, Math.abs(a[0]), Math.abs(a[1]), Math.abs(a[2]), Math.abs(a[3])); }); var eps = span * 1e-5;
    segs.forEach(function (a, i) {
      var ts = [0, 1], ex = a[2] - a[0], ey = a[3] - a[1];
      segs.forEach(function (b, j) {
        if (i === j) return; var fx = b[2] - b[0], fy = b[3] - b[1], den = ex * fy - ey * fx; if (Math.abs(den) < 1e-14) return;
        var t = ((b[0] - a[0]) * fy - (b[1] - a[1]) * fx) / den, u = ((b[0] - a[0]) * ey - (b[1] - a[1]) * ex) / den;
        if (t > 1e-6 && t < 1 - 1e-6 && u >= -1e-6 && u <= 1 + 1e-6) ts.push(t);
      });
      ts.sort(function (p, q) { return p - q; });
      var l = Math.hypot(ex, ey) || 1, nx = -ey / l * eps, ny = ex / l * eps;
      for (var k = 0; k < ts.length - 1; k++) {
        if (ts[k + 1] - ts[k] < 1e-9) continue;
        var tm = (ts[k] + ts[k + 1]) / 2, mx = a[0] + ex * tm, my = a[1] + ey * tm;
        if ((winding(segs, mx + nx, my + ny) !== 0) !== (winding(segs, mx - nx, my - ny) !== 0)) out.push([a[0] + ex * ts[k], a[1] + ey * ts[k], a[0] + ex * ts[k + 1], a[1] + ey * ts[k + 1]]);
      }
    });
    return { pieces: out, segs: segs };
  }

  root.MedalShapes = { SHAPES: SHAPES, parseTTF: parseTTF, glyphLines: glyphLines, pathLines: pathLines, sdPolygon: sdPolygon, winding: winding, cleanOutline: cleanOutline };
})(window);
