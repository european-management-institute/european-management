/* Animazioni dentro il logo delle pagine ambito (EMI).
   Consulenza strategica: rete di relazioni + radar + rotta verso il decisore.
   Digital Public Policy: cittadini (punti) che rispondono a onde di ascolto + sentiment in tempo reale.
   Academy: globo che ruota con la rete internazionale e competenze che crescono. */
(function () {
  var SCENES = { "/consulenza-strategica": "strategy", "/digital-public-policy": "table", "/academy": "academy", "/institute": "academy" };
  var ROSE = [243, 194, 178], ROSE2 = [227, 164, 147], BLUE = [123, 156, 196], WHITE = [246, 241, 236];
  var reduce = false; /* le illustrazioni restano animate anche con "Riduci movimento": sono lente e senza lampeggi, e ferme risultavano vuote */
  var cur = null; // {canvas, mark, section, raf, scene, state}

  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var VERI = { "/strategic-consulting": "/consulenza-strategica", "/digital-for-public-policy": "/digital-public-policy", "/management-institute": "/institute", "/about": "/chi-siamo", "/cookies": "/cookie" };
  // in produzione gli indirizzi sono veri (/management-institute, /en/...), nell'anteprima restano dopo il #
  function route() { if (window.__EMI_PATHS__) { var p = location.pathname.replace(/^\/en(?=\/|$)/, "").replace(/(.)\/+$/, "$1") || "/"; return VERI[p] || p; } var h = location.hash.replace(/^#/, "").split("?")[0]; return h || "/"; }

  function stop() {
    if (!cur) return;
    cancelAnimationFrame(cur.raf);
    if (cur.io) cur.io.disconnect();
    if (cur.canvas && cur.canvas.parentNode) cur.canvas.parentNode.removeChild(cur.canvas);
    if (cur.section) cur.section.classList.remove("emi-has-scene");
    cur = null;
  }

  function setup() {
    var scene = SCENES[route()];
    var section = document.querySelector(".s-night-hero:not(.has-portrait)");
    var mark = section && section.querySelector(".s-hero-mark");
    if (!scene || !mark) { if (cur && (!scene || !document.body.contains(cur.canvas))) stop(); return; }
    if (cur && cur.mark === mark && cur.scene === scene && document.body.contains(cur.canvas)) return;
    stop();
    var cv = document.createElement("canvas");
    cv.className = "emi-scene";
    cv.setAttribute("aria-hidden", "true");
    mark.insertBefore(cv, mark.firstChild);
    section.classList.add("emi-has-scene");
    cur = { canvas: cv, mark: mark, section: section, scene: scene, state: null, visible: true, mx: 0, my: 0, t0: performance.now() };
    var c = cur;
    if ("IntersectionObserver" in window) {
      c.io = new IntersectionObserver(function (e) { c.visible = e[0].isIntersecting; }, { threshold: 0 });
      c.io.observe(section);
    }
    section.addEventListener("pointermove", function (e) {
      var r = cv.getBoundingClientRect();
      c.mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      c.my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    loop();
  }

  function size(c) {
    var cv = c.canvas, w = cv.clientWidth || 300, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var px = Math.round(w * dpr);
    if (cv.width !== px) { cv.width = px; cv.height = px; c.state = null; }
    return px;
  }

  function loop() {
    var c = cur; if (!c) return;
    c.raf = requestAnimationFrame(loop);
    if (!c.visible && c.state) return;
    var S = size(c), ctx = c.canvas.getContext("2d");
    var t = (performance.now() - c.t0) / 1000;
    if (reduce && c.state && c.drawn) return;
    if (!c.state) c.state = INIT[c.scene](S);
    // centro e raggio dell'interno del logo (coordinate del viewBox 126..412)
    var cx = S * 0.5016, cy = S * 0.4995, R = S * 0.478;
    ctx.save();
    ctx.clearRect(0, 0, S, S);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    var g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.3, R * 0.1, cx, cy, R);
    g.addColorStop(0, "#13264a"); g.addColorStop(0.6, "#0a1631"); g.addColorStop(1, "#040a18");
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    DRAW[c.scene](ctx, c.state, t, S, cx, cy, R, c);
    // vignettatura interna
    var v = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R);
    v.addColorStop(0, "rgba(2,6,14,0)"); v.addColorStop(1, "rgba(2,6,14,0.75)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, S, S);
    ctx.restore();
    c.drawn = true;
  }

  /* ---------------- CONSULENZA STRATEGICA: chi, cosa, con chi ---------------- */
  function initNetwork(S) {
    var nodes = [], i, n = 72;
    for (i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.9;
      var type = i < 6 ? 2 : (i < 16 ? 1 : 0); // 2 = istituzioni/decisori, 1 = alleati, 0 = imprese/mercato
      nodes.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, ox: 0, oy: 0, ph: rnd(0, 6.28), sp: rnd(0.15, 0.35), type: type, lit: 0 });
    }
    nodes.push({ x: -0.6, y: 0.12, ph: 0, sp: 0.1, type: 3, lit: 1 }); // il cliente
    var edges = [];
    for (i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
      var dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
      if (dx * dx + dy * dy < 0.07) edges.push([i, j]);
    }
    return { nodes: nodes, edges: edges, path: null, pathT: 0, next: 0.5 };
  }
  function pickPath(st) {
    // cliente -> alleato -> alleato/impresa -> decisore
    var N = st.nodes, client = N.length - 1;
    function nearest(from, types, avoid) {
      var best = -1, bd = 9;
      for (var k = 0; k < N.length; k++) {
        if (types.indexOf(N[k].type) < 0 || avoid.indexOf(k) >= 0) continue;
        var dx = N[k].x - N[from].x, dy = N[k].y - N[from].y, d = Math.sqrt(dx * dx + dy * dy) + Math.random() * 0.35;
        if (d > 0.12 && d < bd) { bd = d; best = k; }
      }
      return best;
    }
    var p = [client], a = nearest(client, [1], p); if (a < 0) return null; p.push(a);
    var b = nearest(a, [1, 0], p); if (b >= 0) p.push(b);
    var d = nearest(p[p.length - 1], [2], p); if (d < 0) return null; p.push(d);
    return p;
  }
  function drawNetwork(ctx, st, t, S, cx, cy, R, c) {
    var N = st.nodes, k;
    var px = c.mx * 0.04, py = c.my * 0.04;
    // anelli del radar e griglia
    ctx.lineWidth = Math.max(1, S / 700);
    for (k = 1; k <= 4; k++) { ctx.strokeStyle = rgba(BLUE, 0.13); ctx.beginPath(); ctx.arc(cx, cy, R * k / 4.2, 0, 6.283); ctx.stroke(); }
    ctx.strokeStyle = rgba(BLUE, 0.05);
    ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
    // fascio del radar che legge il mercato
    var sw = (t * 0.45) % 6.283;
    var cg = ctx.createConicGradient ? ctx.createConicGradient(sw - 0.9, cx, cy) : null;
    if (cg) {
      cg.addColorStop(0, "rgba(123,156,196,0)"); cg.addColorStop(0.14, "rgba(123,156,196,0.26)"); cg.addColorStop(0.1433, "rgba(123,156,196,0)"); cg.addColorStop(1, "rgba(123,156,196,0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, sw - 0.9, sw); ctx.closePath(); ctx.fill();
    }
    // posizioni
    for (k = 0; k < N.length; k++) {
      var n = N[k];
      n.sx = cx + (n.x + Math.sin(t * n.sp + n.ph) * 0.025 + px * (n.type + 1) * 0.3) * R;
      n.sy = cy + (n.y + Math.cos(t * n.sp * 0.8 + n.ph) * 0.025 + py * (n.type + 1) * 0.3) * R;
      var ang = Math.atan2(n.sy - cy, n.sx - cx); if (ang < 0) ang += 6.283;
      var dA = (sw - ang + 6.283) % 6.283;
      if (dA < 0.12) n.lit = 1;
      n.lit *= 0.985;
    }
    // legami
    for (k = 0; k < st.edges.length; k++) {
      var e = st.edges[k], A = N[e[0]], B = N[e[1]];
      ctx.strokeStyle = rgba(WHITE, 0.10 + 0.25 * Math.max(A.lit, B.lit));
      ctx.beginPath(); ctx.moveTo(A.sx, A.sy); ctx.lineTo(B.sx, B.sy); ctx.stroke();
    }
    // rotta strategica: cliente -> alleati -> decisore
    if (t > st.next) { st.path = pickPath(st); st.pathT = t; st.next = t + 6.5; }
    if (st.path) {
      var age = t - st.pathT, P = st.path, segs = P.length - 1, prog = Math.min(age / 3.2, 1) * segs;
      var fade = age > 5.2 ? Math.max(0, 1 - (age - 5.2) / 1.2) : 1;
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = Math.max(1.5, S / 320); ctx.lineCap = "round";
      for (k = 0; k < segs; k++) {
        var f = Math.max(0, Math.min(1, prog - k)); if (f <= 0) break;
        var a1 = N[P[k]], b1 = N[P[k + 1]];
        var ex = a1.sx + (b1.sx - a1.sx) * f, ey = a1.sy + (b1.sy - a1.sy) * f;
        ctx.strokeStyle = rgba(ROSE, 0.75 * fade); ctx.setLineDash([S / 90, S / 160]); ctx.lineDashOffset = -t * S / 40;
        ctx.beginPath(); ctx.moveTo(a1.sx, a1.sy); ctx.lineTo(ex, ey); ctx.stroke();
        if (f < 1) { glow(ctx, ex, ey, S / 45, ROSE, 0.9 * fade); }
        else N[P[k + 1]].lit = 1;
      }
      ctx.setLineDash([]);
      if (prog >= segs) { var d = N[P[P.length - 1]]; ring(ctx, d.sx, d.sy, S / 40 + (age - 3.2) * S / 30, ROSE, Math.max(0, 0.7 - (age - 3.2) * 0.35) * fade); }
      ctx.restore();
    }
    // nodi
    for (k = 0; k < N.length; k++) {
      var m = N[k], r0 = S / 190 * (m.type === 2 ? 1.9 : m.type === 1 ? 1.5 : m.type === 3 ? 2.4 : 1.1);
      var col = m.type === 2 ? BLUE : (m.type === 1 || m.type === 3) ? ROSE : WHITE;
      var al = 0.5 + 0.5 * m.lit;
      if (m.type === 2) { ctx.fillStyle = rgba(col, al); ctx.fillRect(m.sx - r0, m.sy - r0, r0 * 2, r0 * 2); }
      else { ctx.fillStyle = rgba(col, al); ctx.beginPath(); ctx.arc(m.sx, m.sy, r0, 0, 6.283); ctx.fill(); }
      if (m.lit > 0.3 || m.type === 3) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, m.sx, m.sy, r0 * 5, col, 0.35 * Math.max(m.lit, m.type === 3 ? 0.8 : 0)); ctx.restore(); }
    }
  }

  /* ---------------- DIGITAL PUBLIC POLICY: ascoltare i cittadini ---------------- */
  function initListen(S) {
    var pts = [], step = 0.075, row = 0;
    for (var y = -1; y <= 1; y += step * 0.866, row++) {
      for (var x = -1 + (row % 2) * step / 2; x <= 1; x += step) {
        if (x * x + y * y < 0.93) pts.push({ x: x + rnd(-0.008, 0.008), y: y + rnd(-0.008, 0.008), v: 0, s: Math.random() < 0.62 ? 1 : (Math.random() < 0.6 ? 0 : -1), ph: rnd(0, 6.28) });
      }
    }
    var hist = [], lv = 0.55; for (var i = 0; i < 90; i++) { lv += (0.55 + 0.18 * Math.sin(i * 0.11) + 0.07 * Math.sin(i * 0.37) - lv) * 0.25 + rnd(-0.02, 0.02); hist.push(lv); }
    return { pts: pts, waves: [], next: 0, hist: hist, lastH: 0, level: lv };
  }
  function drawListen(ctx, st, t, S, cx, cy, R, c) {
    var k, P = st.pts;
    if (t > st.next) {
      var a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * 0.7;
      st.waves.push({ x: Math.cos(a) * r, y: Math.sin(a) * r - 0.1, t: t });
      st.next = t + rnd(0.7, 1.5);
      if (st.waves.length > 6) st.waves.shift();
    }
    // onde di ascolto
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineWidth = Math.max(1, S / 500);
    for (k = 0; k < st.waves.length; k++) {
      var w = st.waves[k], age = t - w.t, rad = age * 0.42;
      if (rad > 1.6) continue;
      for (var q = 0; q < 3; q++) {
        var rr = rad - q * 0.05; if (rr <= 0) continue;
        ctx.strokeStyle = rgba(BLUE, Math.max(0, 0.32 - rad * 0.2) * (1 - q * 0.3));
        ctx.beginPath(); ctx.arc(cx + w.x * R, cy + w.y * R, rr * R, 0, 6.283); ctx.stroke();
      }
    }
    ctx.restore();
    // cittadini: si accendono quando l'onda li raggiunge e "rispondono"
    var pos = 0, tot = 0;
    for (k = 0; k < P.length; k++) {
      var p = P[k];
      for (var j = 0; j < st.waves.length; j++) {
        var W = st.waves[j], d = Math.hypot(p.x - W.x, p.y - W.y), rad2 = (t - W.t) * 0.42;
        if (Math.abs(d - rad2) < 0.03) p.v = 1;
      }
      p.v *= 0.975;
      if (p.v > 0.05) { tot++; if (p.s > 0) pos++; }
      var sx = cx + (p.x + c.mx * 0.015) * R, sy = cy + (p.y + c.my * 0.015) * R;
      var col = p.s > 0 ? ROSE : p.s === 0 ? WHITE : BLUE;
      var r0 = S / 330 * (1 + p.v * 0.9);
      ctx.fillStyle = rgba(p.v > 0.05 ? col : WHITE, 0.16 + 0.8 * p.v + 0.04 * Math.sin(t * 1.3 + p.ph));
      ctx.beginPath(); ctx.arc(sx, sy, r0, 0, 6.283); ctx.fill();
      if (p.v > 0.5) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, sx, sy, r0 * 4, col, 0.25 * p.v); ctx.restore(); }
    }
    // indice di sentiment in tempo reale (in basso)
    if (t - st.lastH > 0.12) {
      st.lastH = t;
      var target = tot > 5 ? pos / tot : st.level;
      st.level += (0.3 + target * 0.4 + Math.sin(t * 0.5) * 0.12 + Math.sin(t * 1.7) * 0.05 - st.level) * 0.12;
      st.hist.push(st.level); st.hist.shift();
    }
    var x0 = cx - R * 0.72, x1 = cx + R * 0.02, yb = cy + R * 0.66, hh = R * 0.24;
    ctx.beginPath();
    for (k = 0; k < st.hist.length; k++) {
      var X = x0 + (x1 - x0) * k / (st.hist.length - 1), Y = yb - st.hist[k] * hh;
      if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    var lg = ctx.createLinearGradient(0, yb - hh, 0, yb);
    lg.addColorStop(0, "rgba(243,194,178,0.28)"); lg.addColorStop(1, "rgba(243,194,178,0)");
    ctx.lineTo(x1, yb); ctx.lineTo(x0, yb); ctx.closePath(); ctx.fillStyle = lg; ctx.fill();
    ctx.beginPath();
    for (k = 0; k < st.hist.length; k++) {
      var X2 = x0 + (x1 - x0) * k / (st.hist.length - 1), Y2 = yb - st.hist[k] * hh;
      if (k === 0) ctx.moveTo(X2, Y2); else ctx.lineTo(X2, Y2);
    }
    ctx.strokeStyle = rgba(ROSE, 0.85); ctx.lineWidth = Math.max(1.2, S / 380); ctx.stroke();
    var lx = x1, ly = yb - st.hist[st.hist.length - 1] * hh;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, lx, ly, S / 50, ROSE, 0.9); ctx.restore();
    ctx.strokeStyle = rgba(WHITE, 0.12); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke();
  }


  /* ---------------- DIGITAL PUBLIC POLICY: tavolo rotondo di analisti (politiche pubbliche europee) ---------------- */
  function initTable(S) {
    var seats = [], n = 8;
    for (var i = 0; i < n; i++) seats.push({ a: -Math.PI / 2 + (i + 0.5) / n * Math.PI * 2, ph: rnd(0, 6.28), hue: i % 3 });
    var parts = [];
    for (var k = 0; k < 26; k++) parts.push({ a: rnd(0, 6.28), d: rnd(0.6, 1.25), v: rnd(0.18, 0.35) });
    var bars = []; for (k = 0; k < 6; k++) bars.push(rnd(0.3, 0.9));
    var hist = [], lv = 0.5; for (k = 0; k < 60; k++) { lv += (0.55 + 0.2 * Math.sin(k * 0.15) - lv) * 0.3 + rnd(-0.03, 0.03); hist.push(lv); }
    return { seats: seats, parts: parts, bars: bars, hist: hist, lv: lv, lastH: 0, speaker: 0, nextSp: 0 };
  }
  function drawTable(ctx, st, t, S, cx, cy, R, c) {
    var k, TX = cx - R * 0.45 + c.mx * R * 0.01, TY = cy + R * 0.36 + c.my * R * 0.01, RX = R * 0.34, RY = R * 0.165;
    var seats = st.seats, n = seats.length;
    if (t > st.nextSp) { st.speaker = Math.floor(Math.random() * n); st.nextSp = t + rnd(1.8, 3.2); }
    // --- in alto, sopra le stelle UE: finanza e mercati (candele, euro, tassi) ---
    var FX0 = cx - R * 0.6, FX1 = cx - R * 0.05, FY0 = cy - R * 0.7, FY1 = cy - R * 0.3, k2;
    // andamento dei mercati: barre e linea con crescita graduale e altalenante (niente candele, niente numeri)
    var chY0 = FY0 + R * 0.04, chH = (FY1 - chY0) * 0.9, NB = 7, bwid = (FX1 - FX0) / NB;
    ctx.strokeStyle = rgba(WHITE, 0.07); ctx.lineWidth = 1;
    for (k2 = 0; k2 < 3; k2++) { var gyy = chY0 + chH * k2 / 2; ctx.beginPath(); ctx.moveTo(FX0, gyy); ctx.lineTo(FX1, gyy); ctx.stroke(); }
    for (k2 = 0; k2 < NB; k2++) {
      var bv2 = 0.3 + 0.06 * k2 + 0.06 * Math.sin(t * 0.5 + k2 * 1.7), bh2 = bv2 * chH * 0.75;
      ctx.fillStyle = rgba(BLUE, 0.4); ctx.fillRect(FX0 + k2 * bwid + bwid * 0.22, chY0 + chH - bh2, bwid * 0.56, bh2);
    }
    var NL = 44, offL = t * 1.4;
    ctx.beginPath();
    for (k2 = 0; k2 < NL; k2++) { var gk2 = k2 / (NL - 1), kk2 = k2 + offL, v2 = 0.38 + 0.22 * gk2 + 0.07 * Math.sin(kk2 * 0.42) + 0.04 * Math.sin(kk2 * 1.15 + 1.3);
      var X5 = FX0 + (FX1 - FX0) * gk2, Y5 = chY0 + chH * (1 - v2); if (k2) ctx.lineTo(X5, Y5); else ctx.moveTo(X5, Y5); }
    ctx.strokeStyle = rgba(ROSE, 0.9); ctx.lineWidth = Math.max(1.3, S / 420); ctx.stroke();
    ctx.strokeStyle = rgba(WHITE, 0.18); ctx.beginPath(); ctx.moveTo(FX0, chY0 + chH); ctx.lineTo(FX1, chY0 + chH); ctx.stroke();
    // la finanza influenza le scelte europee: flusso verso le stelle
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (k2 = 0; k2 < 5; k2++) { var fq2 = (t * 0.3 + k2 / 5) % 1; glow(ctx, cx - R * 0.33, FY1 + fq2 * (TY - RY * 2.9 - FY1 - R * 0.06), S / 170, [255, 214, 102], 0.5 * Math.sin(fq2 * Math.PI)); }
    ctx.restore();
    // pavimento: cerchio di luce sotto il tavolo
    var fl = ctx.createRadialGradient(TX, TY + RY * 0.5, RX * 0.3, TX, TY + RY * 0.5, RX * 1.9);
    fl.addColorStop(0, "rgba(123,156,196,0.20)"); fl.addColorStop(1, "rgba(123,156,196,0)");
    ctx.fillStyle = fl; ctx.beginPath(); ctx.ellipse(TX, TY + RY * 0.55, RX * 1.9, RY * 1.9, 0, 0, 6.283); ctx.fill();
    // dati dei cittadini che arrivano al tavolo
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (k = 0; k < st.parts.length; k++) {
      var p = st.parts[k]; p.d -= p.v * 0.012; if (p.d < 0.15) { p.d = rnd(1.0, 1.3); p.a = rnd(0, 6.28); }
      var px = TX + Math.cos(p.a) * RX * 2.2 * p.d, py = TY - R * 0.05 + Math.sin(p.a) * RY * 2.2 * p.d;
      glow(ctx, px, py, S / 150, WHITE, 0.45 * Math.min(1, (p.d - 0.15) * 3));
    }
    ctx.restore();
    function seatPos(s) { return [TX + Math.cos(s.a) * RX * 1.22, TY + Math.sin(s.a) * RY * 1.3]; }
    function analyst(s, idx) {
      var q = seatPos(s), x = q[0], y = q[1], depth = 0.75 + 0.25 * (Math.sin(s.a) + 1) / 2, sc = S / 1000 * depth * 1.75;
      var front = Math.sin(s.a) > 0;
      // spalle e testa (silhouette con luce di bordo rosa)
      ctx.fillStyle = "rgba(10,18,36,0.95)";
      ctx.beginPath(); ctx.ellipse(x, y - 6 * sc, 19 * sc, 13 * sc, 0, Math.PI, 0); ctx.lineTo(x + 19 * sc, y + 4 * sc); ctx.lineTo(x - 19 * sc, y + 4 * sc); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 24 * sc, 8.5 * sc, 0, 6.283); ctx.fill();
      ctx.strokeStyle = rgba(ROSE, 0.55); ctx.lineWidth = Math.max(1, 1.4 * sc);
      ctx.beginPath(); ctx.arc(x, y - 24 * sc, 8.5 * sc, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y - 6 * sc, 19 * sc, 13 * sc, 0, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
      // portatile acceso verso il tavolo
      var lx = x + (TX - x) * 0.22, ly = y + (TY - y) * 0.22 - 4 * sc;
      ctx.fillStyle = rgba(BLUE, 0.85); ctx.fillRect(lx - 7 * sc, ly - 5 * sc, 14 * sc, 9 * sc);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, lx, ly, 22 * sc, BLUE, 0.35); ctx.restore();
      // chi sta parlando
      if (idx === st.speaker) {
        var a2 = 0.5 + 0.5 * Math.sin(t * 6);
        ctx.strokeStyle = rgba(ROSE, 0.5 + 0.4 * a2); ctx.lineWidth = Math.max(1, 1.2 * sc);
        for (var w = 1; w <= 2; w++) { ctx.beginPath(); ctx.arc(x, y - 24 * sc, (11 + w * 5 + a2 * 3) * sc, -2.4, -0.7); ctx.stroke(); }
      }
    }
    // analisti dietro al tavolo
    for (k = 0; k < n; k++) if (Math.sin(seats[k].a) <= 0) analyst(seats[k], k);
    // tavolo
    ctx.fillStyle = "rgba(6,12,26,0.9)"; ctx.beginPath(); ctx.ellipse(TX, TY + RY * 0.18, RX, RY, 0, 0, 6.283); ctx.fill();
    var tg = ctx.createLinearGradient(TX - RX, TY - RY, TX + RX, TY + RY);
    tg.addColorStop(0, "#2a3f68"); tg.addColorStop(0.5, "#16284a"); tg.addColorStop(1, "#0d1a33");
    ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(TX, TY, RX, RY, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = rgba(ROSE, 0.6); ctx.lineWidth = Math.max(1, S / 520); ctx.beginPath(); ctx.ellipse(TX, TY, RX, RY, 0, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = rgba(WHITE, 0.10); ctx.beginPath(); ctx.ellipse(TX, TY, RX * 0.62, RY * 0.62, 0, 0, 6.283); ctx.stroke();
    // flussi tra il centro e chi parla
    var sp = seatPos(seats[st.speaker]);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (k = 0; k < n; k++) {
      var q2 = seatPos(seats[k]), f = (t * 0.6 + k * 0.13) % 1;
      ctx.strokeStyle = rgba(BLUE, k === st.speaker ? 0.5 : 0.14); ctx.lineWidth = Math.max(1, S / 700);
      ctx.beginPath(); ctx.moveTo(TX, TY); ctx.lineTo(q2[0], q2[1] - S / 120); ctx.stroke();
      glow(ctx, TX + (q2[0] - TX) * f, TY + (q2[1] - S / 120 - TY) * f, S / 120, k === st.speaker ? ROSE : BLUE, 0.6);
    }
    // ologramma: cerchio delle 12 stelle europee che ruota sopra il tavolo
    var hy = TY - RY * 2.9, hr = RX * 0.55;
    var cone = ctx.createLinearGradient(0, hy, 0, TY);
    cone.addColorStop(0, "rgba(123,156,196,0.0)"); cone.addColorStop(1, "rgba(123,156,196,0.16)");
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(TX - hr * 1.1, hy); ctx.lineTo(TX + hr * 1.1, hy); ctx.lineTo(TX + RX * 0.25, TY); ctx.lineTo(TX - RX * 0.25, TY); ctx.closePath(); ctx.fill();
    for (k = 0; k < 12; k++) {
      var ang = k / 12 * 6.283 + t * 0.35, sx = TX + Math.cos(ang) * hr, sy = hy + Math.sin(ang) * hr * 0.5, z = (Math.sin(ang) + 1.4) / 2.4;
      star(ctx, sx, sy, S / 95 * z, "rgba(255,214,102," + (0.55 + 0.45 * z) + ")");
    }
    ctx.restore();
    // analisti davanti al tavolo
    for (k = 0; k < n; k++) if (Math.sin(seats[k].a) > 0) analyst(seats[k], k);
    // --- triangoli a destra: i cittadini (molti omini) e le loro opinioni, raccolte e portate al tavolo ---
    if (!st.crowd) {
      st.crowd = [];
      var tris = [[[0.06, -0.1], [0.58, -0.6], [0.84, -0.1]], [[0.06, 0.1], [0.58, 0.6], [0.84, 0.1]]];
      for (var tt = 0; tt < 2; tt++) {
        var T3 = tris[tt];
        for (var gy3 = -0.64; gy3 <= 0.64; gy3 += 0.095) for (var gx3 = 0.04; gx3 <= 0.86; gx3 += 0.08) {
          var px3 = gx3 + ((Math.round(gy3 / 0.095) & 1) ? 0.04 : 0), py3 = gy3;
          var A3 = T3[0], B3 = T3[1], C3 = T3[2];
          var d1 = (px3 - B3[0]) * (A3[1] - B3[1]) - (A3[0] - B3[0]) * (py3 - B3[1]), d2 = (px3 - C3[0]) * (B3[1] - C3[1]) - (B3[0] - C3[0]) * (py3 - C3[1]), d3 = (px3 - A3[0]) * (C3[1] - A3[1]) - (C3[0] - A3[0]) * (py3 - A3[1]);
          var inside = !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
          if (inside && px3 * px3 + py3 * py3 < 0.82 * 0.82) st.crowd.push({ x: px3, y: py3 + 0.02, s: Math.random() < 0.55 ? 1 : (Math.random() < 0.6 ? 0 : -1), ph: rnd(0, 6.28), lit: 0 });
        }
      }
      st.ops2 = []; st.nextOp2 = 0;
    }
    if (t > st.nextOp2) { var who = st.crowd[Math.floor(Math.random() * st.crowd.length)]; who.lit = 1; st.ops2.push({ p: who, t: t }); st.nextOp2 = t + rnd(0.35, 0.7); if (st.ops2.length > 8) st.ops2.shift(); }
    for (k = 0; k < st.crowd.length; k++) {
      var pe = st.crowd[k]; pe.lit *= 0.985;
      var pcol = pe.s > 0 ? ROSE : pe.s === 0 ? WHITE : BLUE;
      person(ctx, cx + pe.x * R, cy + pe.y * R + Math.sin(t * 1.2 + pe.ph) * R * 0.004, S / 820, pe.lit > 0.1 ? pcol : [190, 205, 230], pe.lit > 0.15 ? rgba(pcol, 0.35 + 0.5 * pe.lit) : "rgba(58,82,128,0.95)");
      if (pe.lit > 0.2) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, cx + pe.x * R, cy + pe.y * R - R * 0.02, R * 0.05, pcol, 0.35 * pe.lit); ctx.restore(); }
    }
    for (k = 0; k < st.ops2.length; k++) {                                             // fumetti con il sentiment
      var op2 = st.ops2[k], oa2 = t - op2.t; if (oa2 > 2.4) continue;
      var al2 = Math.min(1, oa2 * 4) * Math.min(1, (2.4 - oa2) * 1.5), bx2 = cx + op2.p.x * R, by3 = cy + op2.p.y * R - R * 0.09 - oa2 * R * 0.015, br2 = R * 0.034;
      ctx.fillStyle = "rgba(246,241,236," + (0.92 * al2) + ")"; ctx.beginPath(); ctx.arc(bx2, by3, br2, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.moveTo(bx2 - br2 * 0.3, by3 + br2 * 0.8); ctx.lineTo(bx2 - br2 * 0.5, by3 + br2 * 1.45); ctx.lineTo(bx2 + br2 * 0.15, by3 + br2 * 0.9); ctx.closePath(); ctx.fill();
      var fc = op2.p.s > 0 ? [190, 110, 90] : op2.p.s === 0 ? [90, 100, 120] : [70, 100, 160];
      ctx.fillStyle = rgba(fc, al2); ctx.beginPath(); ctx.arc(bx2 - br2 * 0.33, by3 - br2 * 0.2, br2 * 0.13, 0, 6.283); ctx.arc(bx2 + br2 * 0.33, by3 - br2 * 0.2, br2 * 0.13, 0, 6.283); ctx.fill();
      ctx.strokeStyle = rgba(fc, al2); ctx.lineWidth = Math.max(1, br2 * 0.15); ctx.beginPath();
      if (op2.p.s > 0) ctx.arc(bx2, by3 + br2 * 0.05, br2 * 0.4, 0.35, Math.PI - 0.35); else if (op2.p.s === 0) { ctx.moveTo(bx2 - br2 * 0.35, by3 + br2 * 0.3); ctx.lineTo(bx2 + br2 * 0.35, by3 + br2 * 0.3); } else ctx.arc(bx2, by3 + br2 * 0.65, br2 * 0.4, Math.PI + 0.45, -0.45);
      ctx.stroke();
      // l'opinione viaggia verso il tavolo degli analisti
      var fly = Math.min(1, oa2 / 2.4);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, bx2 + (TX + RX * 0.6 - bx2) * fly, by3 + (TY - by3) * fly, S / 170, ROSE, 0.6 * Math.sin(fly * Math.PI)); ctx.restore();
    }
  }
  function star(ctx, x, y, r, col) {
    ctx.fillStyle = col; ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }


  /* ---------------- CONSULENZA STRATEGICA: cosa proporre, a chi e con chi ---------------- */
  function initStrategy(S) {
    var win = []; for (var i = 0; i < 60; i++) win.push(Math.random() < 0.7);
    var hist = [], v = 0.2; for (i = 0; i < 40; i++) { v += 0.018 + rnd(-0.02, 0.025); hist.push(v); }
    return { win: win, msgs: [], nextMsg: 0, hits: [], nextHit: 0, hist: hist, lastH: 0 };
  }
  function person(ctx, x, y, sc, rim, fill) {
    ctx.fillStyle = fill || "rgba(10,18,36,0.95)";
    ctx.beginPath(); ctx.ellipse(x, y, 9 * sc, 7 * sc, 0, Math.PI, 0); ctx.lineTo(x + 9 * sc, y + 3 * sc); ctx.lineTo(x - 9 * sc, y + 3 * sc); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 11 * sc, 4.5 * sc, 0, 6.283); ctx.fill();
    ctx.strokeStyle = rgba(rim, 0.6); ctx.lineWidth = Math.max(1, sc);
    ctx.beginPath(); ctx.arc(x, y - 11 * sc, 4.5 * sc, Math.PI * 1.05, Math.PI * 1.8); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, 9 * sc, 7 * sc, 0, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
  }
  function drawStrategy(ctx, st, t, S, cx, cy, R, c) {
    var k, u = R, ox = c.mx * R * 0.01, oy = c.my * R * 0.01, sc = S / 560;
    function P(x, y) { return [cx + x * u + ox, cy + y * u + oy]; }
    // terreno: linea d'orizzonte e luce
    var gr = ctx.createRadialGradient(cx - u * 0.4, cy + u * 0.1, u * 0.05, cx - u * 0.4, cy + u * 0.1, u * 0.8);
    gr.addColorStop(0, "rgba(123,156,196,0.16)"); gr.addColorStop(1, "rgba(123,156,196,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, S, S);
    // --- palazzo delle istituzioni (in alto) ---
    var pb = P(-0.27, -0.33), pw = u * 0.42, ph = u * 0.2;
    var bx = pb[0] - pw / 2, by = pb[1];
    ctx.fillStyle = "#1a2c50"; ctx.fillRect(bx - pw * 0.06, by, pw * 1.12, u * 0.03);            // gradini
    ctx.fillStyle = "#14244a"; ctx.fillRect(bx, by - ph, pw, ph);                                  // corpo
    var inner = ctx.createLinearGradient(0, by - ph, 0, by);                                       // interno visibile: trasparenza
    inner.addColorStop(0, "rgba(255,214,170,0.10)"); inner.addColorStop(1, "rgba(255,214,170," + (0.28 + 0.08 * Math.sin(t * 1.3)) + ")");
    ctx.fillStyle = inner; ctx.fillRect(bx + pw * 0.04, by - ph * 0.9, pw * 0.92, ph * 0.9);
    for (k = 0; k < 5; k++) person(ctx, bx + pw * (0.17 + k * 0.168), by - ph * 0.12, sc * 0.55, ROSE);   // chi lavora dentro
    for (k = 0; k < 6; k++) {                                                                      // colonne
      var x = bx + pw * (0.08 + k * 0.168);
      var cg = ctx.createLinearGradient(x, 0, x + pw * 0.06, 0);
      cg.addColorStop(0, "#4b6597"); cg.addColorStop(1, "#22355e");
      ctx.fillStyle = cg; ctx.fillRect(x, by - ph * 0.92, pw * 0.06, ph * 0.92);
    }
    ctx.fillStyle = "#1d3160"; ctx.fillRect(bx - pw * 0.04, by - ph - u * 0.03, pw * 1.08, u * 0.03); // architrave
    ctx.beginPath(); ctx.moveTo(bx - pw * 0.06, by - ph - u * 0.03); ctx.lineTo(bx + pw / 2, by - ph - u * 0.15); ctx.lineTo(bx + pw * 1.06, by - ph - u * 0.03); ctx.closePath();
    ctx.fillStyle = "#223a6c"; ctx.fill(); ctx.strokeStyle = rgba(ROSE, 0.55); ctx.lineWidth = Math.max(1, sc); ctx.stroke(); // frontone
    // bandiera
    var fx = bx + pw / 2, fy = by - ph - u * 0.15;
    ctx.strokeStyle = rgba(WHITE, 0.5); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - u * 0.1); ctx.stroke();
    ctx.fillStyle = rgba(BLUE, 0.9); ctx.beginPath(); ctx.moveTo(fx, fy - u * 0.1);
    for (k = 0; k <= 8; k++) { var fxx = fx + k / 8 * u * 0.08; ctx.lineTo(fxx, fy - u * 0.1 + Math.sin(t * 3 + k * 0.7) * u * 0.006); }
    for (k = 8; k >= 0; k--) { var fxx2 = fx + k / 8 * u * 0.08; ctx.lineTo(fxx2, fy - u * 0.055 + Math.sin(t * 3 + k * 0.7) * u * 0.006); }
    ctx.fill();
    for (k = 0; k < 6; k++) { var a = k / 6 * 6.283; star(ctx, fx + u * 0.04 + Math.cos(a) * u * 0.014, fy - u * 0.0775 + Math.sin(a) * u * 0.014, u * 0.005, "rgba(255,214,102,0.9)"); }
    // decisori sui gradini
    person(ctx, bx + pw * 0.3, by - u * 0.005, sc * 0.9, BLUE); person(ctx, bx + pw * 0.7, by - u * 0.005, sc * 0.9, BLUE);
    // --- impresa (in basso a sinistra): torri con finestre ---
    var towers = [[-0.66, 0.62, 0.12, 0.4], [-0.49, 0.62, 0.16, 0.54], [-0.32, 0.62, 0.1, 0.3]], wi = 0;
    for (k = 0; k < towers.length; k++) {
      var T = towers[k], q = P(T[0], T[1]), tw = T[2] * u, th = T[3] * u;
      var tg = ctx.createLinearGradient(q[0] - tw / 2, 0, q[0] + tw / 2, 0);
      tg.addColorStop(0, "#2a416f"); tg.addColorStop(1, "#111f3d");
      ctx.fillStyle = tg; ctx.fillRect(q[0] - tw / 2, q[1] - th, tw, th);
      ctx.strokeStyle = rgba(ROSE, 0.45); ctx.lineWidth = Math.max(1, sc * 0.8);
      ctx.beginPath(); ctx.moveTo(q[0] - tw / 2, q[1]); ctx.lineTo(q[0] - tw / 2, q[1] - th); ctx.lineTo(q[0] + tw / 2, q[1] - th); ctx.stroke();
      var rowi = 0;
      for (var yy = q[1] - th + u * 0.035; yy < q[1] - u * 0.03; yy += u * 0.055, rowi++) for (var xx = q[0] - tw / 2 + u * 0.02; xx < q[0] + tw / 2 - u * 0.025; xx += u * 0.042) {
        var idx = wi++ % st.win.length, on = st.win[idx];
        var wave = st.info ? Math.max(0, 1 - Math.abs((t - st.info) * 6 - rowi) / 1.5) : 0;          // le informazioni scendono piano per piano
        var ww = u * 0.026, wh = u * 0.034;
        ctx.fillStyle = on ? "rgba(255,214,170," + (0.55 + 0.4 * wave) + ")" : "rgba(123,156,196," + (0.16 + 0.6 * wave) + ")";
        ctx.fillRect(xx, yy, ww, wh);
        if (on && (idx % 3 !== 1)) {                                                                // una persona alla scrivania, china a studiare
          ctx.fillStyle = "rgba(14,22,40,0.9)";
          ctx.beginPath(); ctx.arc(xx + ww * 0.45, yy + wh * 0.42 + Math.sin(t * 1.5 + idx) * wh * 0.03, ww * 0.2, 0, 6.283); ctx.fill();
          ctx.fillRect(xx + ww * 0.15, yy + wh * 0.62, ww * 0.6, wh * 0.38);
          ctx.fillStyle = "rgba(123,156,196,0.95)"; ctx.fillRect(xx + ww * 0.62, yy + wh * 0.55, ww * 0.3, wh * 0.18);   // schermo/libro
        }
        if (Math.sin(t * 0.25 + idx * 1.7) > 0.995) st.win[idx] = !on;
      }
    }
    // --- sviluppo di mercato: l'impresa comunica e dissemina sul territorio (verso destra) ---
    var ant = P(-0.49, 0.08), mastTop = [ant[0], ant[1] - u * 0.07];
    ctx.strokeStyle = rgba(WHITE, 0.55); ctx.lineWidth = Math.max(1, sc); ctx.beginPath(); ctx.moveTo(ant[0], ant[1]); ctx.lineTo(mastTop[0], mastTop[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mastTop[0] - u * 0.015, mastTop[1] + u * 0.02); ctx.lineTo(mastTop[0] + u * 0.015, mastTop[1] + u * 0.02); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    glow(ctx, mastTop[0], mastTop[1], u * 0.03, ROSE, 0.5 + 0.4 * Math.sin(t * 4));
    for (k = 0; k < 4; k++) {                                                                       // onde di comunicazione verso destra
      var wr = ((t * 0.35 + k / 4) % 1);
      ctx.strokeStyle = rgba(ROSE, 0.7 * (1 - wr)); ctx.lineWidth = Math.max(1.2, sc * 1.5);
      ctx.beginPath(); ctx.arc(mastTop[0], mastTop[1], u * (0.04 + wr * 0.55), -0.55, 0.95); ctx.stroke();
    }
    // il territorio: piccoli centri raggiunti dalla comunicazione
    var towns = [[-0.12, 0.43], [-0.0, 0.57], [0.12, 0.5], [0.2, 0.66], [-0.17, 0.65]];
    for (k = 0; k < towns.length; k++) {
      var tp2 = P(towns[k][0], towns[k][1]), dd = Math.hypot(tp2[0] - mastTop[0], tp2[1] - mastTop[1]) / u;
      var hitw = 0; for (var w2 = 0; w2 < 4; w2++) { var wr2 = ((t * 0.35 + w2 / 4) % 1), rr2 = 0.04 + wr2 * 0.55; if (Math.abs(rr2 - dd) < 0.03) hitw = 1; }
      st.town = st.town || []; st.town[k] = Math.max(hitw, (st.town[k] || 0) * 0.97);
      var lv2 = st.town[k];
      ctx.strokeStyle = rgba(ROSE, 0.08 + 0.25 * lv2); ctx.setLineDash([u * 0.008, u * 0.014]); ctx.beginPath(); ctx.moveTo(mastTop[0], mastTop[1]); ctx.lineTo(tp2[0], tp2[1] - u * 0.02); ctx.stroke(); ctx.setLineDash([]);
      glow(ctx, tp2[0], tp2[1] - u * 0.01, u * 0.07, ROSE, 0.22 + 0.55 * lv2);
      if (lv2 > 0.6) ring(ctx, tp2[0], tp2[1], u * (0.02 + (1 - lv2) * 0.15), ROSE, lv2 * 0.6);
    }
    ctx.restore();
    for (k = 0; k < towns.length; k++) {                                                            // casette
      var tq = P(towns[k][0], towns[k][1]), hs = u * 0.036, lit2 = (st.town && st.town[k]) || 0;
      for (var hcount = 0; hcount < 2; hcount++) {
        var hx2 = tq[0] + (hcount - 0.5) * hs * 1.5;
        ctx.fillStyle = "#2a426f"; ctx.fillRect(hx2 - hs / 2, tq[1] - hs * 0.8, hs, hs * 0.8);
        ctx.fillStyle = "#3a5688"; ctx.beginPath(); ctx.moveTo(hx2 - hs * 0.62, tq[1] - hs * 0.78); ctx.lineTo(hx2, tq[1] - hs * 1.3); ctx.lineTo(hx2 + hs * 0.62, tq[1] - hs * 0.78); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,214,170," + (0.3 + 0.6 * lit2) + ")"; ctx.fillRect(hx2 - hs * 0.15, tq[1] - hs * 0.55, hs * 0.3, hs * 0.3);
      }
    }
    // --- la rotta: impresa -> alleati -> istituzioni ---
    var route = [P(-0.47, 0.06), P(-0.74, -0.06), P(-0.6, -0.27), P(-0.42, -0.32)];
    ctx.strokeStyle = rgba(ROSE, 0.55); ctx.lineWidth = Math.max(1.2, sc * 1.3); ctx.setLineDash([u * 0.03, u * 0.025]); ctx.lineDashOffset = -t * u * 0.06;
    ctx.beginPath(); ctx.moveTo(route[0][0], route[0][1]);
    for (k = 1; k < route.length; k++) ctx.lineTo(route[k][0], route[k][1]);
    ctx.stroke(); ctx.setLineDash([]);
    // alleati lungo la rotta
    person(ctx, route[1][0] - u * 0.03, route[1][1] + u * 0.02, sc, ROSE); person(ctx, route[1][0] + u * 0.035, route[1][1] + u * 0.03, sc, ROSE);
    person(ctx, route[2][0] - u * 0.02, route[2][1] + u * 0.025, sc, ROSE); person(ctx, route[2][0] + u * 0.045, route[2][1] + u * 0.02, sc, ROSE);
    // ritorno: le istituzioni rimandano informazioni all'impresa (circolarità)
    var back = [P(-0.2, -0.31), P(-0.3, -0.13), P(-0.42, 0.04)];
    ctx.strokeStyle = rgba(BLUE, 0.7); ctx.lineWidth = Math.max(1.2, sc * 1.3); ctx.setLineDash([u * 0.012, u * 0.018]); ctx.lineDashOffset = -t * u * 0.05;
    ctx.beginPath(); ctx.moveTo(back[0][0], back[0][1]); ctx.quadraticCurveTo(back[1][0] + u * 0.06, back[1][1], back[2][0], back[2][1]); ctx.stroke(); ctx.setLineDash([]);
    // punte di freccia ai due arrivi: il cerchio si chiude
    function arrow(x, y, ang, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * u * 0.03, y + Math.sin(ang) * u * 0.03); ctx.lineTo(x + Math.cos(ang + 2.5) * u * 0.022, y + Math.sin(ang + 2.5) * u * 0.022); ctx.lineTo(x + Math.cos(ang - 2.5) * u * 0.022, y + Math.sin(ang - 2.5) * u * 0.022); ctx.closePath(); ctx.fill(); }
    arrow(route[3][0], route[3][1], Math.atan2(route[3][1] - route[2][1], route[3][0] - route[2][0]), rgba(ROSE, 0.9));
    arrow(back[2][0], back[2][1] - u * 0.005, 2.1, rgba(BLUE, 0.95));
    if (!st.nextDoc || t > st.nextDoc) { st.info = t; st.nextDoc = t + 2.6; }                      // ogni tanto le informazioni arrivano e i piani si accendono
    // --- triangolo in alto a destra: su quali mercati crescere (grafico che sale) ---
    // andamento economico: crescita lenta e altalenante, a scala fissa (nessuna impennata)
    var x0 = cx + u * 0.3, x1 = cx + u * 0.72, yb = cy - u * 0.12, hh = u * 0.3, N = 48, off = t * 1.6, vals = [];
    for (k = 0; k < N; k++) {
      var gk = k / (N - 1), kk = k + off;
      vals.push(0.32 + 0.2 * gk + 0.07 * Math.sin(kk * 0.42) + 0.04 * Math.sin(kk * 1.15 + 1.3) + 0.01 * Math.sin(kk * 2.6));
    }
    for (k = 0; k < 5; k++) { var bv = 0.3 + 0.06 * k + 0.05 * Math.sin(t * 0.5 + k * 1.7); var bh = bv * hh * 0.7; ctx.fillStyle = rgba(BLUE, 0.32); ctx.fillRect(x0 + k * u * 0.085, yb - bh, u * 0.05, bh); }
    ctx.beginPath();
    for (k = 0; k < N; k++) { var X = x0 + (x1 - x0) * k / (N - 1), Y = yb - vals[k] * hh; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
    ctx.strokeStyle = rgba(ROSE, 0.9); ctx.lineWidth = Math.max(1.3, sc * 1.4); ctx.stroke();
    var ly = yb - vals[N - 1] * hh, py2 = yb - vals[N - 2] * hh, ang2 = Math.atan2(ly - py2, (x1 - x0) / (N - 1));
    ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, x1, ly, u * 0.035, ROSE, 0.8); ctx.restore();
    ctx.strokeStyle = rgba(WHITE, 0.18); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 - u * 0.02, yb); ctx.lineTo(x1 + u * 0.03, yb); ctx.stroke();
    // --- triangolo in basso a destra: a chi parlare (bersaglio dei destinatari) ---
    var tx = cx + u * 0.52, ty = cy + u * 0.3;
    for (k = 3; k >= 1; k--) { ctx.strokeStyle = rgba(k === 1 ? ROSE : BLUE, 0.5); ctx.lineWidth = Math.max(1, sc); ctx.beginPath(); ctx.arc(tx, ty, k * u * 0.055, 0, 6.283); ctx.stroke(); }
    ctx.fillStyle = rgba(ROSE, 0.9); ctx.beginPath(); ctx.arc(tx, ty, u * 0.018, 0, 6.283); ctx.fill();
    if (t > st.nextHit) { st.nextHit = t + 1.1; st.hits.push({ t: t, a: rnd(0, 6.28), r: rnd(0, 0.09) }); if (st.hits.length > 6) st.hits.shift(); }
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (k = 0; k < st.hits.length; k++) {
      var h = st.hits[k]; if (h.a === undefined) continue; var age = t - h.t; if (age > 2) continue;
      var hx = tx + Math.cos(h.a) * h.r * u, hy = ty + Math.sin(h.a) * h.r * u;
      glow(ctx, hx, hy, u * 0.03, WHITE, Math.max(0, 0.9 - age * 0.45)); ring(ctx, hx, hy, u * (0.01 + age * 0.04), ROSE, Math.max(0, 0.6 - age * 0.3));
    }
    ctx.restore();
    // persone/pubblici attorno al bersaglio
    person(ctx, tx - u * 0.13, ty - u * 0.11, sc * 0.85, WHITE); person(ctx, tx + u * 0.15, ty - u * 0.13, sc * 0.85, WHITE); person(ctx, tx + u * 0.17, ty + u * 0.06, sc * 0.85, WHITE);
  }


  /* ---------------- ACADEMY: aula del master, in presenza e online ---------------- */
  function initAcademy(S) {
    var seats = [];
    var rows = [[0.06, 5, 0.075], [0.24, 6, 0.082], [0.44, 6, 0.09]];
    for (var r = 0; r < rows.length; r++) for (var i = 0; i < rows[r][1]; i++) seats.push({ row: r, y: rows[r][0], i: i, n: rows[r][1], gap: rows[r][2], ph: rnd(0, 6.28), hand: 0 });
    var tiles = []; for (i = 0; i < 6; i++) tiles.push({ ph: rnd(0, 6.28) });
    return { seats: seats, tiles: tiles, slide: 0, nextSlide: 4, speak: 0, nextSpeak: 0, nextHand: 2, sparks: [] };
  }
  function drawAcademy(ctx, st, t, S, cx, cy, R, c) {
    var k, u = R, sc = S / 560, ox = c.mx * u * 0.01, oy = c.my * u * 0.01;
    function P(x, y) { return [cx + x * u + ox, cy + y * u + oy]; }
    if (t > st.nextSlide) { st.slide = (st.slide + 1) % 3; st.nextSlide = t + 4.5; }
    // --- schermo con le slide del master ---
    var sp = P(-0.36, -0.5), sw = u * 0.5, sh = u * 0.28;
    var lg = ctx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], sw);
    lg.addColorStop(0, "rgba(123,156,196,0.22)"); lg.addColorStop(1, "rgba(123,156,196,0)");
    ctx.fillStyle = lg; ctx.fillRect(sp[0] - sw, sp[1] - sw, sw * 2, sw * 2);
    ctx.fillStyle = "#0b1428"; ctx.fillRect(sp[0] - sw / 2 - u * 0.012, sp[1] - sh / 2 - u * 0.012, sw + u * 0.024, sh + u * 0.024);
    ctx.fillStyle = "#e9eef7"; ctx.fillRect(sp[0] - sw / 2, sp[1] - sh / 2, sw, sh);
    var L = sp[0] - sw / 2 + u * 0.03, Tp = sp[1] - sh / 2 + u * 0.035;
    ctx.fillStyle = "#1b2d55"; ctx.fillRect(L, Tp, sw * 0.45, u * 0.022);                 // titolo della slide
    ctx.fillStyle = "#b9785f"; ctx.fillRect(L, Tp + u * 0.032, sw * 0.2, u * 0.008);
    if (st.slide === 0) {                                                                     // grafico a barre
      for (k = 0; k < 5; k++) { var bh = (0.25 + 0.14 * k + 0.05 * Math.sin(t + k)) * sh * 0.55; ctx.fillStyle = k === 4 ? "#c97f68" : "#4c6a9e"; ctx.fillRect(L + k * sw * 0.15, sp[1] + sh / 2 - u * 0.03 - bh, sw * 0.09, bh); }
    } else if (st.slide === 1) {                                                              // schema a nodi (capacity building)
      var nx = [[0.2, 0.55], [0.5, 0.35], [0.8, 0.6], [0.5, 0.8]];
      ctx.strokeStyle = "#4c6a9e"; ctx.lineWidth = Math.max(1, sc);
      ctx.beginPath(); for (k = 1; k < 4; k++) { ctx.moveTo(sp[0] - sw / 2 + nx[0][0] * sw, sp[1] - sh / 2 + nx[0][1] * sh); ctx.lineTo(sp[0] - sw / 2 + nx[k][0] * sw, sp[1] - sh / 2 + nx[k][1] * sh); } ctx.stroke();
      for (k = 0; k < 4; k++) { ctx.fillStyle = k ? "#4c6a9e" : "#c97f68"; ctx.beginPath(); ctx.arc(sp[0] - sw / 2 + nx[k][0] * sw, sp[1] - sh / 2 + nx[k][1] * sh, u * 0.018, 0, 6.283); ctx.fill(); }
    } else {                                                                                  // righe di testo + mappa
      for (k = 0; k < 4; k++) { ctx.fillStyle = "#8a9bbb"; ctx.fillRect(L, Tp + u * 0.06 + k * u * 0.03, sw * (0.5 - (k % 2) * 0.12), u * 0.009); }
      ctx.strokeStyle = "#c97f68"; ctx.lineWidth = Math.max(1, sc * 1.2); ctx.beginPath(); ctx.arc(sp[0] + sw * 0.28, sp[1] + sh * 0.12, u * 0.045, 0, 6.283); ctx.stroke();
    }
    // --- docente con il puntatore accanto allo schermo ---
    var tp = P(-0.06, -0.3), ts = sc * 1.25;
    person(ctx, tp[0], tp[1], ts, ROSE);
    ctx.strokeStyle = rgba(ROSE, 0.8); ctx.lineWidth = Math.max(1, sc);
    var pa = -2.6 + Math.sin(t * 1.2) * 0.15;
    ctx.beginPath(); ctx.moveTo(tp[0] - 6 * ts, tp[1] - 4 * ts); ctx.lineTo(tp[0] - 6 * ts + Math.cos(pa) * u * 0.12, tp[1] - 4 * ts + Math.sin(pa) * u * 0.12); ctx.stroke();
    ctx.fillStyle = "rgba(10,18,36,0.95)"; ctx.fillRect(tp[0] - u * 0.035, tp[1] + 3 * ts, u * 0.07, u * 0.07);      // leggio
    ctx.strokeStyle = rgba(ROSE, 0.5); ctx.strokeRect(tp[0] - u * 0.035, tp[1] + 3 * ts, u * 0.07, u * 0.07);
    // --- partecipanti in aula (di spalle, verso lo schermo) con i portatili ---
    if (t > st.nextHand) { var h = st.seats[Math.floor(Math.random() * st.seats.length)]; h.hand = t; st.nextHand = t + rnd(2.5, 4); }
    for (k = 0; k < st.seats.length; k++) {
      var s0 = st.seats[k], x = -0.42 + (s0.i - (s0.n - 1) / 2) * s0.gap * (1 + s0.row * 0.12), pp = P(x, s0.y), ss = sc * (1.0 + s0.row * 0.18);
      ctx.fillStyle = rgba(BLUE, 0.75); ctx.fillRect(pp[0] - 6 * ss, pp[1] - 16 * ss, 12 * ss, 3 * ss);                     // portatile
      ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, pp[0], pp[1] - 16 * ss, 14 * ss, BLUE, 0.25); ctx.restore();
      ctx.fillStyle = "rgba(9,16,32,0.97)";
      ctx.beginPath(); ctx.ellipse(pp[0], pp[1], 10 * ss, 7 * ss, 0, Math.PI, 0); ctx.lineTo(pp[0] + 10 * ss, pp[1] + 6 * ss); ctx.lineTo(pp[0] - 10 * ss, pp[1] + 6 * ss); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(pp[0], pp[1] - 10 * ss, 5 * ss, 0, 6.283); ctx.fill();
      ctx.strokeStyle = rgba(WHITE, 0.25); ctx.lineWidth = Math.max(1, ss * 0.8); ctx.beginPath(); ctx.arc(pp[0], pp[1] - 10 * ss, 5 * ss, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      var ha = t - s0.hand;
      if (s0.hand && ha < 1.8) {                                                                                   // mano alzata: domanda
        var up = Math.min(1, ha * 4) * (ha > 1.4 ? (1.8 - ha) / 0.4 : 1);
        ctx.strokeStyle = "rgba(9,16,32,0.97)"; ctx.lineWidth = 3 * ss; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(pp[0] + 7 * ss, pp[1] - 3 * ss); ctx.lineTo(pp[0] + 9 * ss, pp[1] - 3 * ss - 16 * ss * up); ctx.stroke();
        ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, pp[0] + 9 * ss, pp[1] - 3 * ss - 16 * ss * up, 10 * ss, ROSE, 0.6 * up); ctx.restore();
      }
    }
    // --- triangolo in alto a destra: partecipanti online (videochiamata) ---
    if (t > st.nextSpeak) { st.speak = Math.floor(Math.random() * 6); st.nextSpeak = t + rnd(1.5, 3); }
    for (k = 0; k < 6; k++) {
      var col = k % 3, row = Math.floor(k / 3), vx = cx + u * (0.33 + col * 0.13), vy = cy - u * (0.33 - row * 0.12), vw = u * 0.11, vh = u * 0.09;
      ctx.fillStyle = "#14244a"; ctx.fillRect(vx, vy, vw, vh);
      ctx.strokeStyle = k === st.speak ? rgba(ROSE, 0.95) : rgba(BLUE, 0.4); ctx.lineWidth = Math.max(1, sc * (k === st.speak ? 1.6 : 0.8)); ctx.strokeRect(vx, vy, vw, vh);
      ctx.fillStyle = "rgba(170,190,225,0.55)";
      ctx.beginPath(); ctx.arc(vx + vw / 2, vy + vh * 0.42, vh * 0.17, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(vx + vw / 2, vy + vh, vw * 0.3, vh * 0.3, 0, Math.PI, 0); ctx.fill();
      if (k === st.speak) { for (var b = 0; b < 3; b++) { var bh2 = vh * (0.1 + 0.12 * Math.abs(Math.sin(t * 9 + b))); ctx.fillStyle = rgba(ROSE, 0.9); ctx.fillRect(vx + vw * 0.08 + b * vw * 0.07, vy + vh * 0.9 - bh2, vw * 0.04, bh2); } }
    }
    // --- triangolo in basso a destra: tocco e diploma del master ---
    var gx = cx + u * 0.52, gy = cy + u * 0.3;
    ctx.save(); ctx.translate(gx, gy + Math.sin(t * 1.4) * u * 0.008);
    ctx.fillStyle = "#e9e2d8"; ctx.fillRect(-u * 0.17, u * 0.02, u * 0.17, u * 0.05);                    // diploma arrotolato
    ctx.fillStyle = "#cfc6b8"; ctx.beginPath(); ctx.ellipse(-u * 0.17, u * 0.045, u * 0.012, u * 0.025, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#b9785f"; ctx.fillRect(-u * 0.095, u * 0.02, u * 0.018, u * 0.05);                   // nastro
    ctx.fillStyle = "#0f1b36";                                                                             // tocco
    ctx.beginPath(); ctx.moveTo(0, -u * 0.12); ctx.lineTo(u * 0.16, -u * 0.07); ctx.lineTo(0, -u * 0.02); ctx.lineTo(-u * 0.16, -u * 0.07); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(ROSE, 0.7); ctx.lineWidth = Math.max(1, sc); ctx.stroke();
    ctx.fillStyle = "#0b1428"; ctx.beginPath(); ctx.moveTo(-u * 0.085, -u * 0.05); ctx.lineTo(-u * 0.085, 0); ctx.quadraticCurveTo(0, u * 0.03, u * 0.085, 0); ctx.lineTo(u * 0.085, -u * 0.05); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(ROSE, 0.45); ctx.stroke();
    var sw2 = Math.sin(t * 2) * 0.15;
    ctx.strokeStyle = "rgba(255,214,102,0.9)"; ctx.lineWidth = Math.max(1, sc * 1.2);
    ctx.beginPath(); ctx.moveTo(0, -u * 0.07); ctx.lineTo(u * 0.12, -u * 0.06); ctx.lineTo(u * 0.12 + Math.sin(sw2) * u * 0.01, -u * 0.01); ctx.stroke();
    ctx.fillStyle = "rgba(255,214,102,0.9)"; ctx.fillRect(u * 0.112 + Math.sin(sw2) * u * 0.01, -u * 0.012, u * 0.016, u * 0.03);
    ctx.restore();
    // scintille di competenze che salgono dal diploma
    if (Math.random() < 0.12) st.sparks.push({ x: gx + rnd(-0.12, 0.12) * u, y: gy, t: t });
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (k = st.sparks.length - 1; k >= 0; k--) { var sp2 = st.sparks[k], a2 = t - sp2.t; if (a2 > 2) { st.sparks.splice(k, 1); continue; } glow(ctx, sp2.x, sp2.y - a2 * u * 0.12, u * 0.012, ROSE2, (1 - a2 / 2) * 0.7); }
    ctx.restore();
  }

  /* ---------------- ACADEMY: competenze e rete internazionale ---------------- */
  function initGlobe(S) {
    var dots = [];
    for (var lat = -80; lat <= 80; lat += 8) {
      var n = Math.max(6, Math.round(45 * Math.cos(lat * Math.PI / 180)));
      for (var i = 0; i < n; i++) dots.push([lat * Math.PI / 180, (i / n) * Math.PI * 2]);
    }
    // nodi della rete: Trento, Bruxelles, Rabat, Dubai, Nairobi, Córdoba, Washington, Nuova Delhi
    var hubs = [[46.07, 11.12], [50.85, 4.35], [34.02, -6.84], [25.2, 55.27], [-1.29, 36.82], [-31.42, -64.18], [38.9, -77.04], [28.61, 77.2]]
      .map(function (h) { return [h[0] * Math.PI / 180, h[1] * Math.PI / 180]; });
    var arcs = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 4], [3, 7], [1, 3]];
    var sparks = [];
    for (var s = 0; s < 40; s++) sparks.push({ x: rnd(-0.9, 0.9), y: rnd(-1, 1), v: rnd(0.04, 0.12), r: rnd(0.6, 1.6), ph: rnd(0, 6.28) });
    return { dots: dots, hubs: hubs, arcs: arcs, sparks: sparks };
  }
  function proj(lat, lon, rot, tilt) {
    var x = Math.cos(lat) * Math.sin(lon + rot), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon + rot);
    var y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
    return [x, -y2, z2];
  }
  function drawGlobe(ctx, st, t, S, cx, cy, R, c) {
    var rot = t * 0.12 - 0.2 + c.mx * 0.15, tilt = 0.35 + c.my * 0.08, GR = R * 0.5, gx = cx - R * 0.3, gy = cy + R * 0.04, k;
    // alone del globo
    var hg = ctx.createRadialGradient(gx, gy, GR * 0.8, gx, gy, GR * 1.25);
    hg.addColorStop(0, "rgba(123,156,196,0.10)"); hg.addColorStop(1, "rgba(123,156,196,0)");
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(gx, gy, GR * 1.25, 0, 6.283); ctx.fill();
    ctx.strokeStyle = rgba(BLUE, 0.4); ctx.lineWidth = Math.max(1, S / 500); ctx.beginPath(); ctx.arc(gx, gy, GR, 0, 6.283); ctx.stroke();
    // punti della superficie
    for (k = 0; k < st.dots.length; k++) {
      var p = proj(st.dots[k][0], st.dots[k][1], rot, tilt);
      if (p[2] < 0) continue;
      ctx.fillStyle = rgba(WHITE, 0.2 + 0.6 * p[2]);
      ctx.fillRect(gx + p[0] * GR - S / 700, gy + p[1] * GR - S / 700, S / 350, S / 350);
    }
    // archi della rete internazionale con impulsi
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineWidth = Math.max(1.2, S / 420);
    for (k = 0; k < st.arcs.length; k++) {
      var A = st.hubs[st.arcs[k][0]], B = st.hubs[st.arcs[k][1]], pts = [], vis = true, steps = 32;
      for (var i = 0; i <= steps; i++) {
        var f = i / steps, lat = A[0] + (B[0] - A[0]) * f, lon = A[1] + (B[1] - A[1]) * f;
        var q = proj(lat, lon, rot, tilt), lift = 1 + 0.16 * Math.sin(f * Math.PI);
        pts.push([gx + q[0] * GR * lift, gy + q[1] * GR * lift, q[2]]);
      }
      var zmin = Math.min(pts[0][2], pts[steps][2], pts[steps >> 1][2]);
      if (zmin < -0.15) continue;
      ctx.strokeStyle = rgba(ROSE, 0.55); ctx.beginPath();
      for (i = 0; i <= steps; i++) { if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]); else ctx.lineTo(pts[i][0], pts[i][1]); }
      ctx.stroke();
      var ph = ((t * 0.28 + k * 0.17) % 1), pi = Math.floor(ph * steps);
      glow(ctx, pts[pi][0], pts[pi][1], S / 60, ROSE, 0.85);
    }
    for (k = 0; k < st.hubs.length; k++) {
      var h = proj(st.hubs[k][0], st.hubs[k][1], rot, tilt); if (h[2] < 0) continue;
      var hx = gx + h[0] * GR, hy = gy + h[1] * GR, pulse = 0.5 + 0.5 * Math.sin(t * 2 + k);
      glow(ctx, hx, hy, S / (k === 0 ? 34 : 50), k === 0 ? ROSE : WHITE, 0.6 + 0.3 * pulse);
      ring(ctx, hx, hy, S / 90 + pulse * S / 70, k === 0 ? ROSE : BLUE, 0.35 * (1 - pulse));
    }
    // competenze che crescono: scintille che salgono
    for (k = 0; k < st.sparks.length; k++) {
      var s = st.sparks[k];
      s.y -= s.v * 0.016; if (s.y < -1.05) { s.y = 1.05; s.x = rnd(-0.9, 0.9); }
      var sx = cx + s.x * R, sy = cy + s.y * R, a = 0.25 + 0.35 * Math.sin(t * 3 + s.ph);
      glow(ctx, sx, sy, S / 220 * s.r * 3, ROSE2, Math.max(0, a) * 0.6);
    }
    ctx.restore();
  }

  function glow(ctx, x, y, r, col, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.3, rgba(col, a * 0.35)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }
  function ring(ctx, x, y, r, col, a) {
    if (a <= 0) return; ctx.strokeStyle = rgba(col, a); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke();
  }

  var INIT = { network: initNetwork, listen: initListen, globe: initGlobe, table: initTable, strategy: initStrategy, academy: initAcademy };
  var DRAW = { network: drawNetwork, listen: drawListen, globe: drawGlobe, table: drawTable, strategy: drawStrategy, academy: drawAcademy };

  var pending = false;
  function schedule() { if (pending) return; pending = true; setTimeout(function () { pending = false; markHome(); setup(); }, 60); }
  window.addEventListener("hashchange", schedule);
  function markHome(){ var r = route(); document.documentElement.classList.add("emi-home"); document.documentElement.setAttribute("data-route", r); }
  markHome(); window.addEventListener("hashchange", markHome); window.addEventListener("popstate", markHome);
  document.addEventListener("DOMContentLoaded", function () {
    new MutationObserver(schedule).observe(document.getElementById("root") || document.body, { childList: true, subtree: true });
    schedule();
  });
})();
