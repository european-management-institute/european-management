/* Illustrazioni animate della sezione "Public Policy Innovation" (pagina Digital Public Policy).
   qm = Quality Monitor, cs = Citizen Satisfaction, mt = Microtargeting con IA. Dati dimostrativi. */
(function () {
  var NAVY = [12, 31, 54], RUST = [139, 58, 47], RUSTL = [227, 164, 147], RUSTM = [176, 84, 63], SAND = [239, 229, 222], LINE = [221, 205, 196], SOFT = [91, 78, 73], BLUE = [76, 106, 158];
  function c(a, al) { return "rgba(" + a[0] + "," + a[1] + "," + a[2] + "," + (al == null ? 1 : al) + ")"; }
  function mix(a, b, f) { return [Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), Math.round(a[2] + (b[2] - a[2]) * f)]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var reduce = false; /* le illustrazioni restano animate anche con "Riduci movimento": sono lente e senza lampeggi, e ferme risultavano vuote */
  var FONT = "Montserrat, 'Helvetica Neue', Arial, sans-serif";

  window.EMI_PPI = function (cv, kind, lang) {
    var it = lang !== "en", raf = 0, vis = true, st = {}, t0 = performance.now(), io = null;
    var ctx = cv.getContext("2d");
    if ("IntersectionObserver" in window) { io = new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { threshold: 0 }); io.observe(cv); }
    function frame() {
      raf = requestAnimationFrame(frame);
      if (!vis && st.done) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 400, H = cv.clientHeight || 300;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var t = (performance.now() - t0) / 1000;
      if (reduce && st.done) return;
      DRAW[kind](ctx, W, H, t, st, it);
      st.done = true;
    }
    frame();
    return function () { cancelAnimationFrame(raf); if (io) io.disconnect(); };
  };

  function label(ctx, txt, x, y, size, col, weight, align, spacing) {
    if (ctx.canvas.clientWidth < 520 && size < 7.6) size = 7.6;
    ctx.font = (weight || 500) + " " + size + "px " + FONT; ctx.fillStyle = col; ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
    if (spacing && ctx.letterSpacing !== undefined) ctx.letterSpacing = spacing + "px";
    ctx.fillText(txt, x, y);
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0px";
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* ---------- QUALITY MONITOR: canali -> questionari -> cruscotto ---------- */
  function drawQM(ctx, W, H, t, st, it) {
    var u = Math.min(W / 400, H / 300);
    if (!st.init) { st.init = 1; st.cards = []; st.next = 0; st.count = 1240; st.bars = [0.72, 0.64, 0.81, 0.58, 0.69]; st.score = 7.8; st.hist = []; for (var i = 0; i < 24; i++) st.hist.push(7.4 + Math.sin(i * 0.5) * 0.25 + i * 0.012); }
    var chans = it ? ["Sportello", "Telefono", "Online"] : ["Desk", "Phone", "Online"];
    var cx0 = 46 * u;
    // canali a sinistra
    for (var k = 0; k < 3; k++) {
      var y = (70 + k * 80) * u;
      ctx.fillStyle = c(SAND); rr(ctx, 14 * u, y - 22 * u, 64 * u, 44 * u, 10 * u); ctx.fill();
      ctx.strokeStyle = c(LINE); ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = c(NAVY);
      if (k === 0) { ctx.fillRect(cx0 - 12 * u, y - 4 * u, 24 * u, 12 * u); ctx.beginPath(); ctx.arc(cx0, y - 10 * u, 5 * u, 0, 6.283); ctx.fill(); }
      else if (k === 1) { rr(ctx, cx0 - 6 * u, y - 13 * u, 12 * u, 22 * u, 3 * u); ctx.fill(); ctx.fillStyle = c(SAND); ctx.fillRect(cx0 - 4 * u, y - 10 * u, 8 * u, 13 * u); }
      else { rr(ctx, cx0 - 13 * u, y - 10 * u, 26 * u, 17 * u, 2 * u); ctx.fill(); ctx.fillRect(cx0 - 16 * u, y + 7 * u, 32 * u, 3 * u); ctx.fillStyle = c(SAND); ctx.fillRect(cx0 - 10 * u, y - 7 * u, 20 * u, 11 * u); }
      label(ctx, chans[k], cx0, y + 30 * u, 9 * u, c(SOFT), 500, "center");
    }
    // questionari in viaggio verso il cruscotto
    if (t > st.next) { st.cards.push({ k: Math.floor(Math.random() * 3), t: t, s: 3 + Math.floor(Math.random() * 3) }); st.next = t + rnd(0.35, 0.7); if (st.cards.length > 10) st.cards.shift(); }
    var dx = 150 * u, dy = 22 * u, dw = W - dx - 12 * u, dh = H - 44 * u;
    for (k = 0; k < st.cards.length; k++) {
      var q = st.cards[k], f = (t - q.t) / 1.6; if (f > 1) { if (!q.done) { q.done = 1; st.count++; var b = Math.floor(Math.random() * 5); st.bars[b] = Math.max(0.4, Math.min(0.95, st.bars[b] + (q.s - 3.8) * 0.03)); st.score = Math.max(6.5, Math.min(9.2, st.score + (q.s - 3.9) * 0.025)); } continue; }
      var e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      var sx = 80 * u, sy = (70 + q.k * 80) * u, ex = dx + 14 * u, ey = dy + 40 * u;
      var x = sx + (ex - sx) * e, y2 = sy + (ey - sy) * e - Math.sin(f * Math.PI) * 26 * u;
      ctx.fillStyle = "#fff"; ctx.strokeStyle = c(LINE); rr(ctx, x - 13 * u, y2 - 9 * u, 26 * u, 18 * u, 3 * u); ctx.fill(); ctx.stroke();
      for (var sI = 0; sI < 5; sI++) { ctx.fillStyle = sI < q.s ? c(RUSTM) : c(LINE); ctx.beginPath(); ctx.arc(x - 9 * u + sI * 4.5 * u, y2 - 2 * u, 1.6 * u, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = c(LINE); ctx.fillRect(x - 9 * u, y2 + 3 * u, 16 * u, 1.6 * u);
    }
    // cruscotto
    ctx.fillStyle = "#fff"; ctx.strokeStyle = c(LINE); rr(ctx, dx, dy, dw, dh, 10 * u); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c(NAVY); rr(ctx, dx, dy, dw, 26 * u, 10 * u); ctx.fill(); ctx.fillRect(dx, dy + 14 * u, dw, 12 * u);
    label(ctx, "QUALITY MONITOR", dx + 12 * u, dy + 13 * u, 9 * u, "#fff", 600, "left", 1.5 * u);
    label(ctx, (it ? "risposte " : "answers ") + st.count.toLocaleString(it ? "it-IT" : "en-GB"), dx + dw - 12 * u, dy + 13 * u, 9 * u, c(RUSTL), 500, "right");
    // indice di soddisfazione (semicerchio)
    var gx = dx + dw * 0.27, gy = dy + 108 * u, gr = 46 * u;
    ctx.lineWidth = 9 * u; ctx.lineCap = "round";
    ctx.strokeStyle = c(SAND); ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI, 0); ctx.stroke();
    var frac = (st.score - 5) / 5;
    ctx.strokeStyle = c(RUST); ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI, Math.PI + Math.PI * frac); ctx.stroke(); ctx.lineCap = "butt";
    label(ctx, st.score.toFixed(1).replace(".", it ? "," : "."), gx, gy - 12 * u, 22 * u, c(NAVY), 600, "center");
    label(ctx, it ? "soddisfazione /10" : "satisfaction /10", gx, gy + 10 * u, 8 * u, c(SOFT), 500, "center");
    // barre per servizio
    var bx = dx + dw * 0.53, bw = dw * 0.43, svc = it ? ["Anagrafe", "Tributi", "Mobilità", "Ambiente", "Sociale"] : ["Registry", "Taxes", "Mobility", "Environment", "Social"];
    for (k = 0; k < 5; k++) {
      var by = dy + 48 * u + k * 17 * u;
      label(ctx, svc[k], bx, by, 7 * u, c(SOFT), 500, "left");
      ctx.fillStyle = c(SAND); ctx.fillRect(bx + bw * 0.5, by - 3 * u, bw * 0.5, 6 * u);
      ctx.fillStyle = c(k % 2 ? BLUE : NAVY); ctx.fillRect(bx + bw * 0.5, by - 3 * u, bw * 0.5 * st.bars[k], 6 * u);
    }
    // andamento nel tempo
    if (!st.lh || t - st.lh > 0.8) { st.lh = t; st.hist.push(st.score + rnd(-0.08, 0.08)); st.hist.shift(); }
    var lx = dx + 16 * u, lw = dw - 32 * u, ly = dy + dh - 16 * u, lh = 52 * u;
    ctx.strokeStyle = c(LINE); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + lw, ly); ctx.stroke();
    ctx.beginPath();
    for (k = 0; k < st.hist.length; k++) { var X = lx + lw * k / (st.hist.length - 1), Y = ly - (st.hist[k] - 6.5) / 3 * lh; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
    ctx.strokeStyle = c(RUSTM); ctx.lineWidth = 2 * u; ctx.stroke();
    var lastY = ly - (st.hist[st.hist.length - 1] - 6.5) / 3 * lh;
    ctx.fillStyle = c(RUST); ctx.beginPath(); ctx.arc(lx + lw, lastY, 3.5 * u, 0, 6.283); ctx.fill();
    label(ctx, it ? "media del settore 7,4" : "sector average 7.4", lx, ly - (7.4 - 6.5) / 3 * lh - 8 * u, 7 * u, c(SOFT), 500, "left");
    ctx.setLineDash([3 * u, 3 * u]); ctx.strokeStyle = c(SOFT, 0.5); ctx.beginPath(); ctx.moveTo(lx, ly - (7.4 - 6.5) / 3 * lh); ctx.lineTo(lx + lw, ly - (7.4 - 6.5) / 3 * lh); ctx.stroke(); ctx.setLineDash([]);
  }

  /* ---------- CITIZEN SATISFACTION: mappa per aree, temi e mesi ---------- */
  function drawCS(ctx, W, H, t, st, it) {
    var u = Math.min(W / 400, H / 300);
    var topics = it ? ["Giudizio complessivo", "Trasporti e mobilità", "Sanità", "Sicurezza", "Ambiente e rifiuti", "Scuola e sociale", "Lavori pubblici", "Tributi e sportelli"] : ["Overall rating", "Transport and mobility", "Healthcare", "Safety", "Environment and waste", "Schools and welfare", "Public works", "Taxes and front desks"], NT = topics.length;
    var months = it ? ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    if (!st.init) {
      st.init = 1; st.cells = [];
      var hr = 11.5 * u, hw = hr * 1.732, MX = W * 0.33, MY = H * 0.47;
      for (var gy = -9; gy <= 9; gy++) for (var gx = -9; gx <= 9; gx++) {
        var x = gx * hw + (gy & 1) * hw / 2, y = gy * hr * 1.5, th = Math.atan2(y, x / 1.25), rb = 86 * u * (1 + 0.14 * Math.sin(3 * th + 0.6) + 0.08 * Math.sin(5 * th + 2) + 0.05 * Math.sin(7 * th));
        if (Math.hypot(x / 1.25, y) < rb) st.cells.push({ x: MX + x, y: MY + y, a: rnd(0, 6.28), b: rnd(0, 6.28), zone: (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0) });
      }
      st.hr = hr;
    }
    var mf = (t * 0.45) % 12, m = Math.floor(mf), topic = Math.floor(t / 5) % NT;
    // celle colorate dal sentiment del tema scelto nel mese corrente
    var sum = 0;
    for (var k = 0; k < st.cells.length; k++) {
      var ce = st.cells[k];
      var v = 0.5 + 0.22 * Math.sin(mf * 0.55 + ce.a + topic * 1.7) + 0.12 * Math.sin(ce.b + topic) + 0.06 * (ce.zone - 1.5) * ((topic % 3) - 1) + mf * 0.012;
      v = Math.max(0, Math.min(1, v)); sum += v;
      var col = v > 0.5 ? mix(SAND, RUSTM, (v - 0.5) * 2) : mix(BLUE, SAND, v * 2);
      ctx.beginPath();
      for (var j = 0; j < 6; j++) { var a = Math.PI / 6 + j * Math.PI / 3; ctx[j ? "lineTo" : "moveTo"](ce.x + Math.cos(a) * st.hr * 0.93, ce.y + Math.sin(a) * st.hr * 0.93); }
      ctx.closePath(); ctx.fillStyle = c(col); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1; ctx.stroke();
    }
    var avg = Math.round(sum / st.cells.length * 100);
    // pannello laterale: tema, indice, legenda
    var px = W * 0.66, py = 30 * u;
    label(ctx, it ? "OPERATO DELL'AMMINISTRAZIONE · quartiere per quartiere" : "LOCAL GOVERNMENT PERFORMANCE · district by district", 24 * u, 14 * u, 7 * u, c(RUST), 600, "left", 0.8 * u);
    py = 34 * u;
    label(ctx, "CITIZEN SATISFACTION", px, py, 7.5 * u, c(RUST), 600, "left", 1 * u);
    label(ctx, it ? "Soddisfazione dei cittadini" : "Citizens' satisfaction with", px, py + 12 * u, 7 * u, c(SOFT), 500, "left");
    label(ctx, it ? "sul governo locale, per ambito" : "local government, by area", px, py + 21 * u, 7 * u, c(SOFT), 500, "left");
    var w0 = Math.max(0, Math.min(NT - 5, topic - 2));
    for (k = 0; k < 5; k++) {
      var ti = w0 + k, yy = py + 40 * u + k * 15.5 * u, on = ti === topic;
      ctx.fillStyle = on ? c(NAVY) : "#fff"; ctx.strokeStyle = c(on ? NAVY : LINE); rr(ctx, px, yy - 6.5 * u, 112 * u, 13 * u, 6.5 * u); ctx.fill(); ctx.stroke();
      label(ctx, topics[ti], px + 9 * u, yy, 7.4 * u, on ? "#fff" : c(SOFT), on ? 600 : 500, "left");
    }
    label(ctx, (topic + 1) + " / " + NT + (it ? " ambiti misurati" : " areas measured"), px, py + 122 * u, 6.8 * u, c(SOFT), 500, "left");
    label(ctx, String(avg), px, py + 146 * u, 28 * u, c(NAVY), 600, "left");
    label(ctx, "/100 · " + months[m], px + 38 * u, py + 143 * u, 8.5 * u, c(SOFT), 500, "left");
    label(ctx, it ? "indice di gradimento" : "approval index", px + 38 * u, py + 153 * u, 6.8 * u, c(SOFT), 500, "left");
    // legenda
    var ly = py + 170 * u;
    for (k = 0; k < 5; k++) { var vv = k / 4; ctx.fillStyle = c(vv > 0.5 ? mix(SAND, RUSTM, (vv - 0.5) * 2) : mix(BLUE, SAND, vv * 2)); ctx.fillRect(px + k * 20 * u, ly, 20 * u, 6 * u); }
    label(ctx, it ? "insoddisfatti" : "dissatisfied", px, ly + 14 * u, 7 * u, c(SOFT), 500, "left");
    label(ctx, it ? "soddisfatti" : "satisfied", px + 100 * u, ly + 14 * u, 7 * u, c(SOFT), 500, "right");
    // linea dei mesi in basso
    var tx0 = 24 * u, tx1 = W - 24 * u, ty = H - 22 * u;
    ctx.strokeStyle = c(LINE); ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(tx1, ty); ctx.stroke();
    for (k = 0; k < 12; k++) {
      var mx = tx0 + (tx1 - tx0) * k / 11;
      ctx.fillStyle = k <= m ? c(RUST) : c(LINE); ctx.beginPath(); ctx.arc(mx, ty, 2.5 * u, 0, 6.283); ctx.fill();
      if (k % 2 === 0 || k === m) label(ctx, months[k], mx, ty - 11 * u, 7 * u, k === m ? c(RUST) : c(SOFT), k === m ? 600 : 500, "center");
    }
    var cur = tx0 + (tx1 - tx0) * mf / 11; if (mf > 11) cur = tx1;
    ctx.strokeStyle = c(RUST); ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(Math.min(cur, tx1), ty); ctx.stroke();
  }

  /* ---------- MICROTARGETING: fonti (a sinistra) -> dati -> IA -> personas -> messaggi ---------- */
  function drawMT(ctx, W, H, t, st, it) {
    var u = Math.min(W / 400, H / 300);
    var src = it ? ["Interviste", "Sondaggi", "Web listening"] : ["Interviews", "Surveys", "Web listening"];
    var srcCol = [NAVY, RUSTM, BLUE];
    var groups = [{ n: "Marco, 42", col: NAVY, msg: it ? "Efficienza e merito" : "Efficiency and merit" }, { n: "Sara, 28", col: RUSTM, msg: it ? "Sostenibilità" : "Sustainability" }, { n: it ? "Famiglie" : "Families", col: BLUE, msg: it ? "Servizi vicini" : "Local services" }];
    var sy = [H * 0.2, H * 0.47, H * 0.74], cardX = 10 * u, cardW = 74 * u, cardH = 40 * u;
    if (!st.init) {
      st.init = 1; st.dots = [];
      for (var i = 0; i < 84; i++) st.dots.push({ s: i % 3, g: Math.floor(Math.random() * 3), ox: Math.random(), oy: rnd(-1, 1), ph: rnd(0, 6.28), d: Math.random() });
    }
    var cyc = 10, p = (t % cyc) / cyc;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    var ax = W * 0.55, ay = H * 0.47, pool0 = cardX + cardW + 14 * u, poolW = W * 0.2;
    // schede delle fonti, una sotto l'altra a sinistra
    for (var k = 0; k < 3; k++) {
      var y = sy[k], col = srcCol[k];
      ctx.fillStyle = "#fff"; ctx.strokeStyle = c(col, 0.55); ctx.lineWidth = 1.5 * u; rr(ctx, cardX, y - cardH / 2, cardW, cardH, 8 * u); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c(col); var ix = cardX + 14 * u, iy = y - 4 * u;
      if (k === 0) { ctx.beginPath(); ctx.arc(ix, iy - 3 * u, 4 * u, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(ix, iy + 6 * u, 6.5 * u, 4.5 * u, 0, Math.PI, 0); ctx.fill(); rr(ctx, ix + 7 * u, iy - 9 * u, 9 * u, 6 * u, 2 * u); ctx.fill(); }
      else if (k === 1) { ctx.fillRect(ix - 6 * u, iy - 8 * u, 12 * u, 15 * u); ctx.fillStyle = "#fff"; for (var l = 0; l < 3; l++) { ctx.fillRect(ix - 4 * u, iy - 5 * u + l * 4.5 * u, 2 * u, 2 * u); ctx.fillRect(ix - 1 * u, iy - 4.6 * u + l * 4.5 * u, 5 * u, 1.2 * u); } }
      else { ctx.lineWidth = 1.4 * u; ctx.strokeStyle = c(col); ctx.beginPath(); ctx.arc(ix, iy, 7 * u, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.ellipse(ix, iy, 3 * u, 7 * u, 0, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ix - 7 * u, iy); ctx.lineTo(ix + 7 * u, iy); ctx.stroke(); }
      label(ctx, src[k], cardX + cardW / 2 + 6 * u, y + 12 * u, 7 * u, c(SOFT), 600, "center");
      // freccia: dalla fonte ai suoi dati
      ctx.strokeStyle = c(col, 0.35); ctx.lineWidth = 1.2 * u; ctx.setLineDash([3 * u, 3 * u]); ctx.lineDashOffset = -t * 12 * u;
      ctx.beginPath(); ctx.moveTo(cardX + cardW + 2 * u, y); ctx.lineTo(pool0 + poolW, y); ctx.stroke(); ctx.setLineDash([]);
    }
    // nodo IA
    var pulse = 0.5 + 0.5 * Math.sin(t * 3), busy = p > 0.36 && p < 0.6;
    ctx.fillStyle = c(RUSTL, (busy ? 0.45 : 0.22) + 0.2 * pulse); ctx.beginPath(); ctx.arc(ax, ay, 26 * u + pulse * 4 * u, 0, 6.283); ctx.fill();
    ctx.fillStyle = c(NAVY); ctx.beginPath(); ctx.arc(ax, ay, 21 * u, 0, 6.283); ctx.fill();
    label(ctx, it ? "IA" : "AI", ax, ay, 12 * u, "#fff", 600, "center");
    var gpos = [[W * 0.76, H * 0.2], [W * 0.76, H * 0.47], [W * 0.76, H * 0.74]];
    // i dati: nascono dalla propria fonte, poi vanno all'IA, poi ai gruppi
    for (k = 0; k < st.dots.length; k++) {
      var d = st.dots[k], x, y2;
      var sx = cardX + cardW, syy = sy[d.s];
      var px = pool0 + d.ox * poolW + Math.sin(t + d.ph) * 2 * u, py = syy + d.oy * 15 * u + Math.cos(t * 0.8 + d.ph) * 2 * u;
      var a1 = ease(cl((p - d.d * 0.2) / 0.14)), a2 = ease(cl((p - 0.36 - d.d * 0.12) / 0.12)), a3 = ease(cl((p - 0.56 - d.d * 0.1) / 0.12));
      var g = gpos[d.g], gx = g[0] - 30 * u + Math.cos(d.ph) * 12 * u, gy = g[1] + Math.sin(d.ph) * 10 * u;
      if (a2 <= 0) { x = sx + (px - sx) * a1; y2 = syy + (py - syy) * a1; }
      else if (a3 <= 0) { x = px + (ax - px) * a2; y2 = py + (ay - py) * a2; }
      else { x = ax + (gx - ax) * a3; y2 = ay + (gy - ay) * a3; }
      if (a1 <= 0) continue;
      var colr = a3 > 0 ? groups[d.g].col : srcCol[d.s];
      ctx.fillStyle = c(colr, 0.85); ctx.beginPath(); ctx.arc(x, y2, 2.6 * u, 0, 6.283); ctx.fill();
    }
    // schede personas e messaggi su misura
    for (k = 0; k < 3; k++) {
      var g2 = gpos[k], show = cl((p - 0.62) / 0.08);
      ctx.globalAlpha = 0.3 + 0.7 * show;
      ctx.fillStyle = "#fff"; ctx.strokeStyle = c(LINE); rr(ctx, g2[0] - 6 * u, g2[1] - 15 * u, 84 * u, 30 * u, 6 * u); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c(groups[k].col); ctx.beginPath(); ctx.arc(g2[0] + 8 * u, g2[1] - 4 * u, 4 * u, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(g2[0] + 8 * u, g2[1] + 7 * u, 6 * u, 4 * u, 0, Math.PI, 0); ctx.fill();
      label(ctx, groups[k].n, g2[0] + 18 * u, g2[1] - 4 * u, 8 * u, c(NAVY), 600, "left");
      ctx.globalAlpha = 1;
      var mm = cl((p - 0.74 - k * 0.04) / 0.08);
      if (mm > 0) { ctx.globalAlpha = mm; ctx.fillStyle = c(groups[k].col); rr(ctx, g2[0] + 4 * u, g2[1] + 2 * u, 70 * u, 11 * u, 5 * u); ctx.fill(); label(ctx, groups[k].msg, g2[0] + 39 * u, g2[1] + 7.5 * u, 6.8 * u, "#fff", 500, "center"); ctx.globalAlpha = 1; }
    }
    var ph = p < 0.36 ? 0 : p < 0.56 ? 1 : p < 0.74 ? 2 : 3, names = it ? ["1 · Raccolta dei dati dalle fonti", "2 · L'IA trova i pattern", "3 · Personas di opinione", "4 · Messaggi su misura"] : ["1 · Collecting data from sources", "2 · AI finds the patterns", "3 · Opinion personas", "4 · Tailored messages"];
    label(ctx, names[ph], 12 * u, H - 12 * u, 8.5 * u, c(RUST), 600, "left", 0.8 * u);
  }


  /* ---------- CONSULENZA: politiche pubbliche, dialogo trasparente impresa-istituzioni ---------- */
  function drawPA(ctx, W, H, t, st, it) {
    var u = Math.min(W / 400, H / 300), k;
    // in alto: le politiche che arrivano (UE e nazionali) e vengono lette
    var docs = it ? ["Direttiva UE", "Regolamento UE", "Legge nazionale", "Bandi e gare", "Piano regionale"] : ["EU directive", "EU regulation", "National law", "Calls & tenders", "Regional plan"];
    for (k = 0; k < 5; k++) {
      var f = ((t * 0.08 + k / 5) % 1), x = W * (1.05 - f * 1.1), y = 34 * u;
      ctx.globalAlpha = Math.min(1, Math.min(f, 1 - f) * 6);
      ctx.fillStyle = "#fff"; ctx.strokeStyle = c(LINE); rr(ctx, x - 40 * u, y - 13 * u, 80 * u, 26 * u, 5 * u); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c(k < 2 ? BLUE : RUSTM); ctx.fillRect(x - 34 * u, y - 7 * u, 4 * u, 14 * u);
      label(ctx, docs[k], x - 26 * u, y, 7.2 * u, c(NAVY), 600, "left");
      ctx.globalAlpha = 1;
    }
    label(ctx, it ? "ANTICIPAZIONE NORMATIVA · regole in arrivo" : "REGULATORY ANTICIPATION · upcoming rules", 10 * u, 12 * u, 7 * u, c(RUST), 600, "left", 0.8 * u);
    // impresa a sinistra, istituzioni a destra
    var gy = H * 0.78;
    ctx.fillStyle = c(SAND); ctx.fillRect(0, gy, W, 2 * u);
    var tx = W * 0.16;
    for (k = 0; k < 2; k++) { var tw = (k ? 30 : 40) * u, th = (k ? 70 : 110) * u, xx = tx + (k ? 30 : -14) * u; ctx.fillStyle = c(k ? BLUE : NAVY); ctx.fillRect(xx - tw / 2, gy - th, tw, th); ctx.fillStyle = "rgba(255,255,255,0.55)"; for (var yy = gy - th + 8 * u; yy < gy - 8 * u; yy += 12 * u) for (var wx = xx - tw / 2 + 5 * u; wx < xx + tw / 2 - 5 * u; wx += 8 * u) ctx.fillRect(wx, yy, 4 * u, 6 * u); }
    label(ctx, it ? "Impresa" : "Company", tx, gy + 14 * u, 8 * u, c(SOFT), 600, "center");
    var px = W * 0.83, pw = 86 * u, ph = 56 * u;
    ctx.fillStyle = c(SAND); ctx.fillRect(px - pw / 2 - 6 * u, gy - 6 * u, pw + 12 * u, 6 * u);
    for (k = 0; k < 5; k++) { ctx.fillStyle = c(NAVY, 0.85); ctx.fillRect(px - pw / 2 + 6 * u + k * (pw - 12 * u) / 4.4, gy - ph, 7 * u, ph - 6 * u); }
    ctx.fillStyle = c(NAVY); ctx.fillRect(px - pw / 2 - 4 * u, gy - ph - 7 * u, pw + 8 * u, 7 * u);
    ctx.beginPath(); ctx.moveTo(px - pw / 2 - 8 * u, gy - ph - 7 * u); ctx.lineTo(px, gy - ph - 30 * u); ctx.lineTo(px + pw / 2 + 8 * u, gy - ph - 7 * u); ctx.closePath(); ctx.fill();
    for (k = 0; k < 12; k++) { var a = k / 12 * 6.283; ctx.fillStyle = "#e5b84a"; ctx.beginPath(); ctx.arc(px + Math.cos(a) * 9 * u, gy - ph - 17 * u + Math.sin(a) * 6 * u, 1.2 * u, 0, 6.283); ctx.fill(); }
    label(ctx, it ? "Istituzioni" : "Institutions", px, gy + 14 * u, 8 * u, c(SOFT), 600, "center");
    // al centro: due persone che si tendono la mano, sotto lo scudo di etica e compliance
    var cx = W * 0.5, cyc = (t % 7) / 7, ext = Math.min(1, Math.max(0, (cyc - 0.08) / 0.3)), ee = ext * ext * (3 - 2 * ext);
    var shake = cyc > 0.4 && cyc < 0.72 ? Math.sin((cyc - 0.4) * 60) * 1.6 * u * (1 - (cyc - 0.4) / 0.32) : 0;
    function person(x, dir, body) {
      var hy = gy - 74 * u;
      ctx.fillStyle = c(body); ctx.beginPath(); ctx.arc(x, hy, 8.5 * u, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 13 * u, gy - 10 * u); ctx.lineTo(x - 11 * u, gy - 54 * u); ctx.quadraticCurveTo(x, gy - 62 * u, x + 11 * u, gy - 54 * u); ctx.lineTo(x + 13 * u, gy - 10 * u); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 10 * u, gy - 12 * u, 8 * u, 12 * u); ctx.fillRect(x + 2 * u, gy - 12 * u, 8 * u, 12 * u);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x - 3 * u, gy - 58 * u); ctx.lineTo(x, gy - 50 * u); ctx.lineTo(x + 3 * u, gy - 58 * u); ctx.closePath(); ctx.fill();
      var sxh = x + dir * 9 * u, syh = gy - 50 * u, mx = cx - dir * 2 * u, my = gy - 40 * u + shake;
      var rx0 = x + dir * 12 * u, ry0 = gy - 26 * u, hx = rx0 + (mx - rx0) * ee, hyy = ry0 + (my - ry0) * ee;
      ctx.strokeStyle = c(body); ctx.lineWidth = 6 * u; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(sxh, syh); ctx.quadraticCurveTo(sxh + dir * 10 * u * ee, syh + 8 * u, hx, hyy); ctx.stroke(); ctx.lineCap = "butt";
      ctx.fillStyle = c([233, 205, 190]); ctx.beginPath(); ctx.arc(hx, hyy, 3.6 * u, 0, 6.283); ctx.fill();
    }
    person(cx - 40 * u, 1, NAVY); person(cx + 40 * u, -1, BLUE);
    if (ext >= 1) { ctx.fillStyle = c([233, 205, 190]); rr(ctx, cx - 5 * u, gy - 44 * u + shake, 10 * u, 8 * u, 3 * u); ctx.fill(); }
    // scudo grande
    var sx = cx, sy = gy - 140 * u, S = 1.9;
    var glow = 0.25 + 0.2 * Math.sin(t * 1.6);
    ctx.fillStyle = c(RUST, glow * 0.35); ctx.beginPath(); ctx.arc(sx, sy + 2 * u, 36 * u, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.strokeStyle = c(RUST); ctx.lineWidth = 2.6 * u;
    ctx.beginPath(); ctx.moveTo(sx, sy - 14 * S * u); ctx.lineTo(sx + 12 * S * u, sy - 9 * S * u); ctx.lineTo(sx + 11 * S * u, sy + 4 * S * u); ctx.quadraticCurveTo(sx + 6 * S * u, sy + 12 * S * u, sx, sy + 15 * S * u); ctx.quadraticCurveTo(sx - 6 * S * u, sy + 12 * S * u, sx - 11 * S * u, sy + 4 * S * u); ctx.lineTo(sx - 12 * S * u, sy - 9 * S * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    var ck = Math.min(1, Math.max(0, (cyc - 0.35) / 0.15));
    ctx.strokeStyle = c(RUST); ctx.lineWidth = 3.6 * u; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    var c1x = sx - 9 * u, c1y = sy + 1 * u, c2x = sx - 2 * u, c2y = sy + 8 * u, c3x = sx + 11 * u, c3y = sy - 7 * u;
    if (ck > 0) { ctx.moveTo(c1x, c1y); var a1 = Math.min(1, ck / 0.4); ctx.lineTo(c1x + (c2x - c1x) * a1, c1y + (c2y - c1y) * a1); if (ck > 0.4) { var a2 = (ck - 0.4) / 0.6; ctx.lineTo(c2x + (c3x - c2x) * a2, c2y + (c3y - c2y) * a2); } ctx.stroke(); }
    ctx.lineCap = "butt"; ctx.lineJoin = "miter";
    label(ctx, it ? "ETICA E COMPLIANCE" : "ETHICS AND COMPLIANCE", sx, sy + 47 * u, 9 * u, c(RUST), 700, "center", 1.6 * u);
    ctx.strokeStyle = c(RUST, 0.35); ctx.lineWidth = 1 * u; ctx.setLineDash([3 * u, 3 * u]); ctx.beginPath(); ctx.moveTo(sx, sy + 55 * u); ctx.lineTo(sx, gy - 62 * u); ctx.stroke(); ctx.setLineDash([]);
  }

  /* ---------- CONSULENZA: comunicazione e relazioni internazionali, porte aperte a partner verificati ---------- */
  function drawCI(ctx, W, H, t, st, it) {
    var u = Math.min(W / 400, H / 300), k;
    // mappa a punti del mondo (stilizzata)
    if (!st.init) { st.init = 1; st.dots = []; for (var y = 0; y < 15; y++) for (var x = 0; x < 34; x++) { var lx = x / 33, ly = y / 14; var land = Math.sin(lx * 9 + 1) * Math.cos(ly * 5) + Math.sin(lx * 4 - ly * 3) > 0.2; if (land) st.dots.push([lx, ly]); } }
    for (k = 0; k < st.dots.length; k++) { ctx.fillStyle = c(LINE, 0.9); ctx.beginPath(); ctx.arc(20 * u + st.dots[k][0] * (W - 40 * u), 40 * u + st.dots[k][1] * (H - 110 * u), 1.6 * u, 0, 6.283); ctx.fill(); }
    var cx0 = W * 0.42, cy0 = H * 0.46;
    var nodes = it ? [["Investitori", 0.12, 0.2], ["Partner strategici", 0.78, 0.18], ["Media", 0.86, 0.58], ["Eventi", 0.62, 0.8], ["Istituzioni", 0.14, 0.72]] : [["Investors", 0.12, 0.2], ["Strategic partners", 0.78, 0.18], ["Media", 0.86, 0.58], ["Events", 0.62, 0.8], ["Institutions", 0.14, 0.72]];
    var cyc = 10, p = (t % cyc) / cyc;
    for (k = 0; k < nodes.length; k++) {
      var nx = nodes[k][1] * W, ny = nodes[k][2] * H, start = 0.08 + k * 0.13, f = Math.max(0, Math.min(1, (p - start) / 0.1));
      if (f > 0) {
        ctx.strokeStyle = c(RUST, 0.7); ctx.lineWidth = 1.6 * u; ctx.setLineDash([4 * u, 4 * u]); ctx.lineDashOffset = -t * 10 * u;
        ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + (nx - cx0) * f, cy0 + (ny - cy0) * f); ctx.stroke(); ctx.setLineDash([]);
      }
      var on = f >= 1;
      ctx.fillStyle = on ? "#fff" : c(SAND); ctx.strokeStyle = c(on ? NAVY : LINE); ctx.lineWidth = 1.2 * u;
      var lw = (nodes[k][0].length * 4.6 + 22) * u; rr(ctx, nx - lw / 2, ny - 11 * u, lw, 22 * u, 11 * u); ctx.fill(); ctx.stroke();
      label(ctx, nodes[k][0], nx, ny, 7.5 * u, c(on ? NAVY : SOFT), 600, "center");
      if (on) { var bx = nx + lw / 2 - 2 * u, byy = ny - 11 * u; ctx.fillStyle = c(RUSTM); ctx.beginPath(); ctx.arc(bx, byy, 6 * u, 0, 6.283); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(bx - 2.6 * u, byy); ctx.lineTo(bx - 0.6 * u, byy + 2.2 * u); ctx.lineTo(bx + 2.8 * u, byy - 2 * u); ctx.stroke(); }
    }
    // l'azienda al centro: porta che si apre
    var open = Math.min(1, Math.max(0, Math.sin(p * Math.PI) * 1.4));
    ctx.fillStyle = c(RUSTL, 0.35); ctx.beginPath(); ctx.arc(cx0, cy0, 34 * u, 0, 6.283); ctx.fill();
    ctx.fillStyle = c(NAVY); rr(ctx, cx0 - 15 * u, cy0 - 22 * u, 30 * u, 44 * u, 3 * u); ctx.fill();
    ctx.fillStyle = "#fff8ee"; ctx.fillRect(cx0 - 12 * u, cy0 - 19 * u, 24 * u, 38 * u);
    ctx.fillStyle = c(RUST); ctx.beginPath(); ctx.moveTo(cx0 - 12 * u, cy0 - 19 * u); ctx.lineTo(cx0 - 12 * u + 24 * u * (1 - open * 0.75), cy0 - 19 * u + 4 * u * open); ctx.lineTo(cx0 - 12 * u + 24 * u * (1 - open * 0.75), cy0 + 19 * u - 4 * u * open); ctx.lineTo(cx0 - 12 * u, cy0 + 19 * u); ctx.closePath(); ctx.fill();
    label(ctx, it ? "Apriamo le porte" : "We open doors", cx0, cy0 + 36 * u, 8 * u, c(RUST), 600, "center");

  }

  /* ---------- CONSULENZA: sviluppo di mercato e strumenti proprietari ---------- */
  function drawMD(ctx, W, H, t, st, it) {
    var u = Math.min(W / 400, H / 300), k, n;
    var tools = it ? ["Mappa gruppi di interesse", "Lead potenziali", "Agenda del management", "OSINT fonti aperte"] : ["Interest group map", "Potential leads", "Management agenda", "OSINT open sources"];
    var DUR = [5.2, 3.4, 3.4, 3.4], tt = t % 15.4, active = 0; while (tt > DUR[active]) { tt -= DUR[active]; active++; } var ph = tt / DUR[active];
    // area mappa (sinistra)
    var X0 = 14 * u, Y0 = 22 * u, X1 = W * 0.63, Y1 = H - 40 * u, MW = X1 - X0, MH = Y1 - Y0;
    if (!st.init) {
      st.init = 1; var seed = 11; var R = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; };

      var spots = [[0.30, 0.30], [0.52, 0.22], [0.70, 0.34], [0.40, 0.50], [0.62, 0.55], [0.26, 0.62], [0.48, 0.72], [0.76, 0.66], [0.56, 0.40], [0.36, 0.38], [0.68, 0.46], [0.44, 0.60], [0.30, 0.46], [0.60, 0.70]];
      st.nodes = spots.map(function (q, ix) { return { x: q[0], y: q[1], kind: ix % 3, score: 0.35 + R() * 0.6 }; });
      st.edges = [];
      st.nodes.forEach(function (a, ia) {
        var d = st.nodes.map(function (b, ib) { return [ib, (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)]; }).filter(function (q) { return q[0] !== ia; }).sort(function (p1, p2) { return p1[1] - p2[1]; });
        for (var e = 0; e < 2; e++) { var ib = d[e][0]; if (!st.edges.some(function (q) { return (q[0] === ia && q[1] === ib) || (q[0] === ib && q[1] === ia); })) st.edges.push([ia, ib]); }
      });
      var vis = [], par = {}, dep = {}, rest = st.nodes.map(function (q, ix) { return ix; }), ent = { x: 0.2, y: 0.5 };
      st.tree = [];
      [[-1.6, -0.6], [-0.6, 0], [0, 0.6], [0.6, 1.6]].forEach(function (sec) {
        var pick = null; rest.forEach(function (ib) { var q = st.nodes[ib], an = Math.atan2(q.y - ent.y, q.x - ent.x), d2 = (q.x - ent.x) * (q.x - ent.x) + (q.y - ent.y) * (q.y - ent.y); if (an >= sec[0] && an < sec[1] && (!pick || d2 < pick[1])) pick = [ib, d2]; });
        if (pick) { dep[pick[0]] = 0; st.tree.push([-1, pick[0], 0]); vis.push(pick[0]); rest.splice(rest.indexOf(pick[0]), 1); }
      });
      while (rest.length) {
        var best = null;
        rest.forEach(function (ib) { var q = st.nodes[ib]; [-1].concat(vis).forEach(function (ia) { var a2 = ia < 0 ? ent : st.nodes[ia], d2 = (a2.x - q.x) * (a2.x - q.x) + (a2.y - q.y) * (a2.y - q.y); if (!best || d2 < best[2]) best = [ia, ib, d2]; }); });
        var dd = best[0] < 0 ? 0 : dep[best[0]] + 1; dep[best[1]] = dd; st.tree.push([best[0], best[1], dd]); vis.push(best[1]); rest.splice(rest.indexOf(best[1]), 1);
      }
      st.maxDep = Math.max.apply(null, st.tree.map(function (e) { return e[2]; }));
      st.rank = st.nodes.map(function (q, ix) { return ix; }).sort(function (a, b) { return st.nodes[b].score - st.nodes[a].score; }).slice(0, 3);
    }
    var G = 10, GH = Math.max(6, Math.round(G * MH / MW));
    if (st.GH !== GH) { st.G = G; st.GH = GH; st.cells = [];
      for (var gx = 0; gx < G; gx++) for (var gy = 0; gy < GH; gy++) {
        var nx = (gx + 0.5) / G - 0.5, ny = (gy + 0.5) / GH - 0.5;
        var f = 1 - Math.sqrt(nx * nx * 1.2 + ny * ny * 1.5) * 1.7 + 0.16 * Math.sin(gx * 1.7 + gy * 0.9) + 0.1 * Math.cos(gy * 2.1 - gx * 0.5);
        if (f > 0.05) st.cells.push({ gx: gx, gy: gy, d: Math.min(3, Math.floor(f * 4.2)) });
      } }
    var cw = MW / st.G, ch = MH / st.GH;
    // reticolo e assi
    ctx.strokeStyle = c(LINE, 0.55); ctx.lineWidth = 0.6 * u;
    for (k = 0; k <= st.G; k++) { ctx.beginPath(); ctx.moveTo(X0 + k * cw, Y0); ctx.lineTo(X0 + k * cw, Y1); ctx.stroke(); }
    for (k = 0; k <= st.GH; k++) { ctx.beginPath(); ctx.moveTo(X0, Y0 + k * ch); ctx.lineTo(X1, Y0 + k * ch); ctx.stroke(); }
    // celle del territorio (densita')
    var SH = [[238, 241, 245], [221, 228, 238], [198, 210, 226], [170, 188, 212]];
    st.cells.forEach(function (q) { ctx.fillStyle = c(SH[q.d]); ctx.fillRect(X0 + q.gx * cw + 0.8 * u, Y0 + q.gy * ch + 0.8 * u, cw - 1.6 * u, ch - 1.6 * u); });
    ctx.strokeStyle = c(SOFT, 0.5); ctx.lineWidth = 0.8 * u; ctx.strokeRect(X0, Y0, MW, MH);
    var narrow = W < 520;
    if (!narrow) label(ctx, it ? "MAPPA DEL TERRITORIO" : "TERRITORY MAP", X0, Y0 - 9 * u, 6.6 * u, c(SOFT), 600, "left", 1 * u);
    var phaseT = it ? ["Sviluppo della rete di contatti", "Lead ordinati per potenziale", "Incontri pianificati", "Scansione fonti aperte"] : ["Building the contact network", "Leads ranked by potential", "Planned meetings", "Open-source scan"];
    label(ctx, phaseT[active], narrow ? X0 : X1, Y0 - 9 * u, 6.6 * u, c(RUST), 600, narrow ? "left" : "right");
    function NX(q) { return X0 + q.x * MW; } function NY(q) { return Y0 + q.y * MH; }
    // rete di relazioni: parte dall'ingresso a sinistra e si ramifica in piu' direzioni
    var EX = X0 + MW * 0.2, EYc = Y0 + MH * 0.5, grow = active === 0 ? ph * (st.maxDep + 2.2) : 99;
    st.edges.forEach(function (e) { var a = st.nodes[e[0]], b = st.nodes[e[1]]; ctx.strokeStyle = c(NAVY, active === 0 ? 0.06 : 0.1); ctx.lineWidth = 0.7 * u; ctx.beginPath(); ctx.moveTo(NX(a), NY(a)); ctx.lineTo(NX(b), NY(b)); ctx.stroke(); });
    st.reach = {};
    st.tree.forEach(function (e) {
      var g = Math.max(0, Math.min(1, grow - e[2])); if (g <= 0) return;
      var ax = e[0] < 0 ? EX : NX(st.nodes[e[0]]), ay = e[0] < 0 ? EYc : NY(st.nodes[e[0]]), b = st.nodes[e[1]], bx = ax + (NX(b) - ax) * g, by2 = ay + (NY(b) - ay) * g;
      ctx.strokeStyle = c(active === 0 ? RUST : NAVY, active === 0 ? 0.75 : 0.3); ctx.lineWidth = (active === 0 ? 1.5 : 1) * u; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by2); ctx.stroke();
      if (active === 0 && g < 1) { ctx.fillStyle = c(RUST); ctx.beginPath(); ctx.arc(bx, by2, 2.2 * u, 0, 6.283); ctx.fill(); }
      if (g >= 1) st.reach[e[1]] = Math.min(1, grow - e[2] - 1 + 1);
    });
    if (active === 0) { var pr = 6 * u + (ph * 30 % 1) * 10 * u; ctx.strokeStyle = c(RUST, 0.5 * (1 - (ph * 30 % 1))); ctx.lineWidth = 1 * u; ctx.beginPath(); ctx.arc(EX, EYc, pr, 0, 6.283); ctx.stroke(); ctx.fillStyle = c(RUST); ctx.beginPath(); ctx.arc(EX, EYc, 3.2 * u, 0, 6.283); ctx.fill(); }
    // scansione OSINT
    var sweepX = X0 + ph * MW;
    if (active === 3) {
      var gr = ctx.createLinearGradient(sweepX - 40 * u, 0, sweepX, 0); gr.addColorStop(0, c(BLUE, 0)); gr.addColorStop(1, c(BLUE, 0.16));
      ctx.fillStyle = gr; ctx.fillRect(sweepX - 40 * u, Y0, 40 * u, MH);
      ctx.strokeStyle = c(BLUE, 0.8); ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.moveTo(sweepX, Y0); ctx.lineTo(sweepX, Y1); ctx.stroke();
    }
    // nodi
    var COLS = [NAVY, BLUE, RUSTM];
    st.nodes.forEach(function (q, ix) {
      var x = NX(q), y = NY(q), col = COLS[q.kind], r = 4 * u, a = 1;
      if (active === 0) a = st.reach[ix] ? 1 : 0.18;
      if (active === 1) a = st.rank.indexOf(ix) >= 0 ? 1 : 0.3;
      if (active === 3) { var dx = sweepX - x; a = dx > 0 && dx < 60 * u ? 1 : 0.35; if (dx > 0 && dx < 22 * u) { ctx.strokeStyle = c(BLUE, 1 - dx / (22 * u)); ctx.lineWidth = 1 * u; ctx.beginPath(); ctx.arc(x, y, r + dx * 0.4, 0, 6.283); ctx.stroke(); } }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r + 1.6 * u, 0, 6.283); ctx.fill();
      ctx.fillStyle = c(col, a);
      if (q.kind === 0) ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      else if (q.kind === 1) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.1, y + r * 0.85); ctx.lineTo(x - r * 1.1, y + r * 0.85); ctx.closePath(); ctx.fill(); }
    });
    // lead: classifica con barre di punteggio
    if (active === 1) st.rank.forEach(function (ix, rk) {
      var q = st.nodes[ix], x = NX(q), y = NY(q), g = Math.min(1, ph * 2.2 - rk * 0.25); if (g <= 0) return;
      ctx.strokeStyle = c(RUST, g); ctx.lineWidth = 1.3 * u; ctx.beginPath(); ctx.arc(x, y, 9 * u, 0, 6.283); ctx.stroke();
      ctx.fillStyle = c(RUST, g); ctx.beginPath(); ctx.arc(x + 9 * u, y - 9 * u, 5.5 * u, 0, 6.283); ctx.fill(); label(ctx, String(rk + 1), x + 9 * u, y - 9 * u, 6.5 * u, "#fff", 700, "center");
      var bx = x + 14 * u, by = y + 4 * u; ctx.fillStyle = c(LINE); ctx.fillRect(bx, by, 26 * u, 3 * u); ctx.fillStyle = c(RUST, g); ctx.fillRect(bx, by, 26 * u * q.score * g, 3 * u);
    });
    // agenda: incontri collegati alla timeline
    var TY = Y1 + 16 * u;
    ctx.strokeStyle = c(SOFT, 0.5); ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.moveTo(X0, TY); ctx.lineTo(X1, TY); ctx.stroke();
    var months = it ? ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    for (k = 0; k < 6; k++) { var mx = X0 + (k + 0.5) * MW / 6; ctx.beginPath(); ctx.moveTo(mx, TY - 2 * u); ctx.lineTo(mx, TY + 2 * u); ctx.stroke(); label(ctx, months[k], mx, TY + 9 * u, 6 * u, c(SOFT), 500, "center"); }
    if (active === 2) [[1, 0.5], [6, 1.5], [4, 2.5], [8, 3.5], [10, 4.5]].forEach(function (m, mi) {
      var g = Math.min(1, ph * 2.6 - mi * 0.3); if (g <= 0) return;
      var q = st.nodes[m[0]], x = NX(q), y = NY(q), mx2 = X0 + m[1] * MW / 6;
      ctx.strokeStyle = c(RUST, 0.55 * g); ctx.lineWidth = 0.9 * u; ctx.setLineDash([2.5 * u, 2.5 * u]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(mx2, TY); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c(RUST, g); ctx.beginPath(); ctx.arc(mx2, TY, 3.2 * u, 0, 6.283); ctx.fill();
    });
    // ingresso dell'azienda
    var EY = Y0 + MH * 0.5, prog = (t * 0.22) % 1;
    ctx.fillStyle = c(NAVY); rr(ctx, X0 - 9 * u, EY - 8 * u, 13 * u, 16 * u, 2 * u); ctx.fill();
    ctx.strokeStyle = c(RUST); ctx.lineWidth = 1.4 * u; ctx.setLineDash([4 * u, 3 * u]); ctx.beginPath(); ctx.moveTo(X0 + 6 * u, EY); ctx.lineTo(X0 + MW * 0.2, EY); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = c(RUST); ctx.beginPath(); ctx.arc(X0 + 6 * u + prog * (MW * 0.2 - 6 * u), EY, 2 * u, 0, 6.283); ctx.fill();
    // legenda
    var LY = Y0 + 9 * u, LX = X0 + 6 * u, leg = it ? ["Istituzioni", "Imprese", "Associazioni"] : ["Institutions", "Companies", "Associations"];
    ctx.fillStyle = "rgba(255,255,255,0.92)"; rr(ctx, LX - 4 * u, LY - 7 * u, 78 * u, 58 * u, 3 * u); ctx.fill();
    for (k = 0; k < 4; k++) { ctx.fillStyle = c(SH[k]); ctx.fillRect(LX + k * 9 * u, LY + 37 * u, 8 * u, 6 * u); }
    label(ctx, it ? "densità" : "density", LX + 39 * u, LY + 40 * u, 6 * u, c(SOFT), 500, "left");
    for (k = 0; k < 3; k++) { var ly2 = LY + k * 12 * u, sx = LX + 3 * u; ctx.fillStyle = c(COLS[k]);
      if (k === 0) ctx.fillRect(sx - 3 * u, ly2 - 3 * u, 6 * u, 6 * u); else if (k === 1) { ctx.beginPath(); ctx.arc(sx, ly2, 3 * u, 0, 6.283); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(sx, ly2 - 3.5 * u); ctx.lineTo(sx + 3.4 * u, ly2 + 2.6 * u); ctx.lineTo(sx - 3.4 * u, ly2 + 2.6 * u); ctx.closePath(); ctx.fill(); }
      label(ctx, leg[k], sx + 8 * u, ly2, 6.4 * u, c(SOFT), 500, "left"); }
    // pannello strumenti (destra)
    var px = W * 0.67, py = 22 * u, pw = W * 0.31, phh = H - 44 * u;
    ctx.fillStyle = "#fff"; ctx.strokeStyle = c(LINE); ctx.lineWidth = 1 * u; rr(ctx, px, py, pw, phh, 6 * u); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c(NAVY); rr(ctx, px, py, pw, 22 * u, 6 * u); ctx.fill(); ctx.fillRect(px, py + 12 * u, pw, 10 * u);
    label(ctx, it ? "STRUMENTI EMI" : "EMI TOOLS", px + 10 * u, py + 11 * u, 7.2 * u, "#fff", 600, "left", 1.2 * u);
    var rowH = (phh - 30 * u) / 4;
    for (k = 0; k < 4; k++) {
      var ty = py + 28 * u + k * rowH + rowH / 2, on = k === active;
      ctx.fillStyle = on ? c(SAND, 0.7) : "#fff"; rr(ctx, px + 5 * u, ty - rowH / 2 + 2 * u, pw - 10 * u, rowH - 4 * u, 4 * u); ctx.fill();
      if (on) { ctx.fillStyle = c(RUST); ctx.fillRect(px + 5 * u, ty - rowH / 2 + 2 * u, 2.5 * u, rowH - 4 * u); ctx.fillStyle = c(RUST, 0.25); ctx.fillRect(px + 12 * u, ty + rowH / 2 - 7 * u, (pw - 24 * u) * ph, 1.6 * u); }
      label(ctx, "0" + (k + 1), px + 13 * u, ty, 6.6 * u, c(on ? RUST : SOFT), 600, "left");
      var words = tools[k].split(" "), l1 = words.slice(0, 2).join(" "), l2 = words.slice(2).join(" ");
      label(ctx, l1, px + 28 * u, ty - (l2 ? 5 * u : 0), 7 * u, c(on ? NAVY : SOFT), on ? 600 : 500, "left");
      if (l2) label(ctx, l2, px + 28 * u, ty + 5 * u, 7 * u, c(on ? NAVY : SOFT), on ? 600 : 500, "left");
    }
  }

  /* ---------- MANAGEMENT INSTITUTE ---------- */
  function box(W, H) { var u = Math.min(W / 400, H / 300); return { u: u, ox: (W - 400 * u) / 2, oy: (H - 300 * u) / 2 }; }
  // mappare i bisogni con rigore metodologico
  function drawCMAP(ctx, W, H, t, st, it) {
    var B = box(W, H), u = B.u, ox = B.ox, oy = B.oy, k;
    function X(v) { return ox + v * u; } function Y(v) { return oy + v * u; }
    var DUR = 4, ph = (t % (DUR * 3)) / DUR, rule = Math.floor(ph) % 3, f = ph % 1;
    if (!st.init) { st.init = 1; var seed = 5, R = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; }; st.cells = []; for (var gx = 0; gx < 8; gx++) for (var gy = 0; gy < 7; gy++) { var nx = gx / 7 - 0.5, ny = gy / 6 - 0.5, v = 1 - Math.sqrt(nx * nx * 1.4 + ny * ny * 1.6) * 1.6 + 0.15 * Math.sin(gx * 1.9 + gy); if (v > 0.05) st.cells.push({ gx: gx, gy: gy, a: R(), b: R() }); }
      st.pts = []; for (k = 0; k < 26; k++) { var cc = st.cells[Math.floor(R() * st.cells.length)]; st.pts.push({ gx: cc.gx + R(), gy: cc.gy + R(), g: k % 4, w: k % 2 }); } }
    label(ctx, it ? "MAPPA GEOREFERENZIATA DEI BISOGNI" : "GEO-REFERENCED MAP OF NEEDS", X(12), Y(14), 6.8 * u, c(SOFT), 600, "left", 1 * u);
    var MX = 12, MY = 26, CS = 26;
    var SH = [[238, 241, 245], [221, 228, 238], [198, 210, 226], [170, 188, 212]];
    var wave = rule === 1 ? (f > 0.5 ? 1 : 0) : 0;
    st.cells.forEach(function (q) { var d = Math.min(3, Math.floor((wave ? q.b : q.a) * 4)); ctx.fillStyle = c(SH[d]); ctx.fillRect(X(MX + q.gx * CS) + 1, Y(MY + q.gy * CS) + 1, CS * u - 2, CS * u - 2); });
    ctx.strokeStyle = c(SOFT, 0.45); ctx.lineWidth = 0.8 * u; ctx.strokeRect(X(MX), Y(MY), 8 * CS * u, 7 * CS * u);
    // strati del campione (rappresentativita')
    var GC = [NAVY, BLUE, RUSTM, [201, 162, 74]];
    st.pts.forEach(function (q, ix) {
      var x = X(MX + q.gx * CS), y = Y(MY + q.gy * CS), on = rule === 0 ? (f * 4 > q.g) : rule === 1 ? (q.w === (f > 0.5 ? 1 : 0) || true) : 1;
      var a = rule === 1 ? (q.w === (f > 0.5 ? 1 : 0) ? 1 : 0.25) : on ? 1 : 0.15;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 4 * u, 0, 6.283); ctx.fill();
      ctx.fillStyle = c(GC[q.g], a); ctx.beginPath(); ctx.arc(x, y, 2.8 * u, 0, 6.283); ctx.fill();
    });
    // granularita': lente su un'area
    if (rule === 2) { var lx = X(MX + 4.3 * CS + Math.sin(t * 0.9) * 40), ly = Y(MY + 3.4 * CS + Math.cos(t * 0.7) * 30); ctx.strokeStyle = c(RUST); ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(lx, ly, 22 * u, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.moveTo(lx + 16 * u, ly + 16 * u); ctx.lineTo(lx + 26 * u, ly + 26 * u); ctx.stroke(); }
    // timeline delle rilevazioni
    var TY = Y(MY + 7 * CS + 14);
    ctx.strokeStyle = c(SOFT, 0.5); ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.moveTo(X(MX), TY); ctx.lineTo(X(MX + 8 * CS), TY); ctx.stroke();
    [[0.2, it ? "Rilevazione 1" : "Survey 1"], [0.75, it ? "Rilevazione 2" : "Survey 2"]].forEach(function (m, mi) { var mx = X(MX + m[0] * 8 * CS), on = rule === 1 ? (mi === 0 ? f <= 0.5 : f > 0.5) : false; ctx.fillStyle = c(on ? RUST : SOFT); ctx.beginPath(); ctx.arc(mx, TY, (on ? 4 : 3) * u, 0, 6.283); ctx.fill(); label(ctx, m[1], mx, TY + 10 * u, 6.4 * u, c(on ? RUST : SOFT), on ? 600 : 500, "center"); });
    // le tre regole
    var rules = it ? [["Rappresentatività", "campione stratificato per dare voce a chi non si sente"], ["Ripetibilità", "almeno due rilevazioni per seguire l'evoluzione"], ["Granularità territoriale", "dati locali mirati, non soluzioni uguali per tutti"]] : [["Representativeness", "stratified sample to amplify unheard voices"], ["Repeatability", "at least two surveys to track change"], ["Territorial granularity", "targeted local data, no one-size-fits-all"]];
    var PX = 236, PW = 152;
    label(ctx, it ? "3 REGOLE DI METODO" : "3 RULES OF METHOD", X(PX), Y(14), 6.8 * u, c(RUST), 600, "left", 1 * u);
    for (k = 0; k < 3; k++) {
      var y0 = Y(26 + k * 72), on2 = k === rule;
      ctx.fillStyle = on2 ? c(NAVY) : "#fff"; ctx.strokeStyle = c(on2 ? NAVY : LINE); ctx.lineWidth = 1 * u; rr(ctx, X(PX), y0, PW * u, 64 * u, 5 * u); ctx.fill(); ctx.stroke();
      label(ctx, "0" + (k + 1), X(PX + 9), y0 + 14 * u, 7 * u, on2 ? c(RUSTL) : c(RUST), 600, "left");
      label(ctx, rules[k][0], X(PX + 24), y0 + 14 * u, 7.6 * u, on2 ? "#fff" : c(NAVY), 600, "left");
      var ws = rules[k][1].split(" "), line = "", ly2 = y0 + 31 * u; ctx.font = "500 " + (7.2 * u) + "px " + FONT;
      ws.forEach(function (w) { var tst = line ? line + " " + w : w; if (ctx.measureText(tst).width > (PW - 20) * u) { label(ctx, line, X(PX + 9), ly2, 7.2 * u, on2 ? "rgba(255,255,255,.82)" : c(SOFT), 500, "left"); line = w; ly2 += 10.5 * u; } else line = tst; });
      if (line) label(ctx, line, X(PX + 9), ly2, 7.2 * u, on2 ? "rgba(255,255,255,.82)" : c(SOFT), 500, "left");
      if (on2) { ctx.fillStyle = c(RUSTL); ctx.fillRect(X(PX + 9), y0 + 58 * u, (PW - 18) * u * f, 1.6 * u); }
    }
  }
  // dal cittadino-utente al cittadino co-produttore
  function drawCLAD(ctx, W, H, t, st, it) {
    var B = box(W, H), u = B.u, ox = B.ox, oy = B.oy, k;
    function X(v) { return ox + v * u; } function Y(v) { return oy + v * u; }
    var lev = it ? [["Passivo", "riceve un servizio"], ["Consultivo", "partecipazione e feedback"], ["Co-produzione", "progettazione e gestione condivise"]] : [["Passive", "receiving a service"], ["Consultative", "participation and feedback"], ["Co-production", "joint design and delivery"]];
    var COL = [NAVY, BLUE, RUST], cyc = (t % 9) / 9, act = Math.min(2, Math.floor(cyc * 3.4));
    label(ctx, it ? "DAL CITTADINO-UTENTE AL CITTADINO CO-PRODUTTORE" : "FROM CITIZEN-USER TO CITIZEN CO-PRODUCER", X(200), Y(16), 7 * u, c(RUST), 600, "center", 1 * u);
    var cx = 128, base = 236, hgt = 182, wid = 188;
    for (k = 0; k < 3; k++) {
      var y1 = base - k * hgt / 3, y2 = base - (k + 1) * hgt / 3, w1 = wid * (1 - k / 3), w2 = wid * (1 - (k + 1) / 3), on = k <= act;
      ctx.fillStyle = c(COL[k], on ? 1 : 0.18); ctx.beginPath(); ctx.moveTo(X(cx - w1 / 2 + 2), Y(y1 - 2)); ctx.lineTo(X(cx + w1 / 2 - 2), Y(y1 - 2)); ctx.lineTo(X(cx + w2 / 2 + (k === 2 ? 0 : -2)), Y(y2 + 2)); ctx.lineTo(X(cx - w2 / 2 - (k === 2 ? 0 : -2)), Y(y2 + 2)); ctx.closePath(); ctx.fill();
      var ly = (y1 + y2) / 2, gn = k === 2 ? 1 : k === 1 ? 3 : 5;
      for (var p = 0; p < gn; p++) { var px = cx + (p - (gn - 1) / 2) * 13; ctx.fillStyle = on ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.5)"; ctx.beginPath(); ctx.arc(X(px), Y(ly - 6), 2.6 * u, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(X(px), Y(ly + 4), 4.2 * u, Math.PI, 0); ctx.fill(); }
      // etichette a destra
      var lx = 248, on2 = k === act;
      ctx.strokeStyle = c(COL[k], on ? 0.5 : 0.2); ctx.lineWidth = 0.8 * u; ctx.setLineDash([2.5 * u, 2.5 * u]); ctx.beginPath(); ctx.moveTo(X(cx + (w1 + w2) / 4 + 4), Y(ly)); ctx.lineTo(X(lx - 6), Y(ly)); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, lev[k][0], X(lx), Y(ly - 6), (on2 ? 8.4 : 7.6) * u, c(on ? COL[k] : SOFT), on2 ? 700 : 600, "left");
      label(ctx, lev[k][1], X(lx), Y(ly + 7), 6.6 * u, c(SOFT), 500, "left");
    }
    // freccia di crescita
    var ay = Y(base) - (Y(base) - Y(base - hgt)) * Math.min(1, cyc * 1.15);
    ctx.strokeStyle = c(RUST); ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.moveTo(X(22), Y(base)); ctx.lineTo(X(22), ay); ctx.stroke();
    ctx.fillStyle = c(RUST); ctx.beginPath(); ctx.moveTo(X(22), ay - 6 * u); ctx.lineTo(X(17), ay + 2 * u); ctx.lineTo(X(27), ay + 2 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c(LINE); ctx.lineWidth = 1 * u; ctx.beginPath(); ctx.moveTo(X(20), Y(base + 10)); ctx.lineTo(X(392), Y(base + 10)); ctx.stroke();
    label(ctx, it ? "Sussidiarietà = quadro giuridico · Co-produzione = metodo operativo" : "Subsidiarity = legal framework · Co-production = operational method", X(200), Y(base + 24), 6.8 * u, c(NAVY), 600, "center");
  }
  // la stella della co-produzione
  function drawCSTAR(ctx, W, H, t, st, it) {
    var B = box(W, H), u = B.u, ox = B.ox, oy = B.oy, k;
    function X(v) { return ox + v * u; } function Y(v) { return oy + v * u; }
    var cx = 200, cy = 150, R1 = 82, R2 = 34;
    var steps = it ? ["Mappare le opportunità di collaborazione", "Mettere a fuoco le priorità", "Coinvolgere le persone giuste", "Promuovere il cambiamento dei comportamenti", "Far crescere le iniziative efficaci e sostenibili"] : ["Map opportunities for collaboration", "Focus on priorities", "Engage the right people", "Promote behaviour change", "Grow initiatives that prove effective and sustainable"];
    var pts = []; for (k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R2 : R1; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    var prog = (t % 10) / 10 * 10; // lungo i 10 segmenti
    ctx.strokeStyle = c(LINE); ctx.lineWidth = 3 * u; ctx.lineJoin = "round"; ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); }); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = c(RUST); ctx.lineWidth = 3.4 * u; ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
    for (k = 1; k <= Math.floor(prog); k++) { var q = pts[k % 10]; ctx.lineTo(X(q[0]), Y(q[1])); }
    var fr = prog % 1, a0 = pts[Math.floor(prog) % 10], b0 = pts[(Math.floor(prog) + 1) % 10], hx = a0[0] + (b0[0] - a0[0]) * fr, hy = a0[1] + (b0[1] - a0[1]) * fr; ctx.lineTo(X(hx), Y(hy)); ctx.stroke(); ctx.lineJoin = "miter";
    ctx.fillStyle = c(RUST); ctx.beginPath(); ctx.arc(X(hx), Y(hy), 4 * u, 0, 6.283); ctx.fill();
    // centro
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(X(cx), Y(cy), 30 * u, 0, 6.283); ctx.fill();
    var cl = it ? ["Dall'intenzione", "collaborativa a un", "processo gestibile"] : ["From collaborative", "intent to a", "manageable process"];
    cl.forEach(function (l, i) { label(ctx, l, X(cx), Y(cy - 10 + i * 10), 7 * u, c(NAVY), 600, "center"); });
    // etichette delle 5 punte
    var LP = [[cx, cy - R1 - 14, "center"], [cx + R1 + 6, cy - 26, "left"], [cx + 52, cy + R1 + 6, "left"], [cx - 52, cy + R1 + 6, "right"], [cx - R1 - 6, cy - 26, "right"]];
    for (k = 0; k < 5; k++) {
      var reached = Math.floor(prog) >= k * 2 || (k === 0), on = Math.floor(prog / 2) === k, p0 = pts[k * 2];
      ctx.fillStyle = c(on ? RUST : reached ? NAVY : LINE); ctx.beginPath(); ctx.arc(X(p0[0]), Y(p0[1]), (on ? 6 : 4.5) * u, 0, 6.283); ctx.fill();
      var ws = steps[k].split(" "), lines = [], line = ""; ctx.font = "600 " + (8 * u) + "px " + FONT;
      ws.forEach(function (w) { var tst = line ? line + " " + w : w; if (ctx.measureText(tst).width > 104 * u) { lines.push(line); line = w; } else line = tst; }); if (line) lines.push(line);
      var lx = LP[k][0], ly = LP[k][1] - (k === 0 ? (lines.length - 1) * 10.5 : 0);
      lines.forEach(function (l, i) { label(ctx, l, X(lx), Y(ly + i * 10.5), 8 * u, c(on ? RUST : reached ? NAVY : SOFT), on ? 700 : 600, LP[k][2]); });
    }
    label(ctx, it ? "Tavolo di coordinamento multi-stakeholder: un vero partenariato pubblico-privato" : "Multi-stakeholder coordination table: a genuine public-private partnership", X(cx), Y(290), 7.2 * u, c(SOFT), 600, "center");
  }

  var DRAW = { qm: drawQM, cs: drawCS, mt: drawMT, pa: drawPA, ci: drawCI, md: drawMD, cmap: drawCMAP, clad: drawCLAD, cstar: drawCSTAR };
})();
