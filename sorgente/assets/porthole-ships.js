/* EMI · mare animato: in home la tempesta con navi e droni; nelle pagine Consulenza strategica,
   Digital Public Policy e Academy una scena di mare dedicata dentro il logo.
   Prima versione: navi all'orizzonte e drone nel cielo dell'oblò.
   Aggiunge al disegno del mare (shader WebGL) due navi lontane, una portacontainer
   e una metaniera, e un drone che attraversa il cielo. Rollano con il mare. */
(function () {
  var MARK = "the ship rolls and pitches";
  var DEFS = [
    "// EMI_SHIPS",
    "float eBox(vec2 p, vec2 c, vec2 h){ vec2 d = abs(p - c) - h; return max(d.x, d.y); }",
    "float eFill(float d, float w){ return 1.0 - smoothstep(-w, w, d); }",
    "float eContainer(vec2 s){",
    "  float hull = eBox(s, vec2(0.0, 0.0055), vec2(0.15, 0.0055));",
    "  hull = max(hull, (s.x - 0.125) - (0.011 - s.y) * 2.2);",          // prua inclinata
    "  float d = hull;",
    "  d = min(d, eBox(s, vec2(-0.075, 0.0165), vec2(0.045, 0.0055)));",
    "  d = min(d, eBox(s, vec2(0.025, 0.0150), vec2(0.050, 0.0040)));",
    "  d = min(d, eBox(s, vec2(0.090, 0.0135), vec2(0.022, 0.0025)));",
    "  d = min(d, eBox(s, vec2(-0.132, 0.0230), vec2(0.010, 0.0120)));", // ponte di comando a poppa
    "  d = min(d, eBox(s, vec2(-0.137, 0.0380), vec2(0.0035, 0.0040)));",
    "  return d;",
    "}",
    // metaniera tipo Moss: scafo lungo con cavallino, quattro sfere con collare, cassero e fumaiolo a poppa
    "vec4 eTanker(vec2 s){",
    "  float deck = 0.0125 + max(s.x - 0.08, 0.0) * 0.06;",                       // cavallino verso prua
    "  float hull = max(abs(s.x) - 0.145, max(-s.y, s.y - deck));",
    "  hull = max(hull, (s.x - 0.128) - (0.0135 - s.y) * 1.6);",                  // prua slanciata
    "  hull = max(hull, (-s.x - 0.140) - (s.y - 0.004) * 0.5);",                  // poppa a specchio
    "  float fore = eBox(s, vec2(0.122, 0.0150), vec2(0.016, 0.0028));",           // castello di prua
    "  fore = max(fore, (s.x - 0.128) - (0.0175 - s.y) * 1.6);",
    "  hull = min(hull, fore);",
    "  float boot = max(hull, s.y - 0.0032);",                                     // fascia rossa al galleggiamento
    "  float dom = 1e5;",
    "  for (int i = 0; i < 4; i++) {",
    "    float cx = -0.071 + float(i) * 0.049;",
    "    vec2 c = vec2(cx, 0.0150);",
    "    float sph = max(length(s - c) - 0.0205, -(s.y - 0.0125));",
    "    float collar = eBox(s, vec2(cx, 0.0152), vec2(0.0215, 0.0027));",       // collare/skirt della sfera
    "    float hatch = eBox(s, vec2(cx, 0.0368), vec2(0.0032, 0.0016));",         // cupola di servizio in cima
    "    dom = min(dom, min(min(sph, collar), hatch));",
    "  }",
    "  float trunk = eBox(s, vec2(-0.008, 0.0145), vec2(0.088, 0.0012));",        // passerella e tubazioni sul ponte
    "  float sup = eBox(s, vec2(-0.124, 0.0260), vec2(0.0145, 0.0140));",         // cassero
    "  sup = min(sup, eBox(s, vec2(-0.121, 0.0410), vec2(0.0175, 0.0013)));",    // ali di plancia
    "  float fun = eBox(s, vec2(-0.1385, 0.0445), vec2(0.0045, 0.0060));",        // fumaiolo
    "  fun = max(fun, (-s.x - 0.143) + (s.y - 0.039) * 0.35);",
    "  float mast = min(eBox(s, vec2(-0.124, 0.0475), vec2(0.0006, 0.0050)), eBox(s, vec2(0.130, 0.0235), vec2(0.0006, 0.0060)));",
    "  float dark = min(min(hull, trunk), min(fun, mast));",
    "  return vec4(dark, boot, dom, sup);",
    "}",
    "float eDrone(vec2 s, float t){",
    "  float d = eBox(s, vec2(0.0, 0.0), vec2(0.0075, 0.0028));",
    "  d = min(d, eBox(s, vec2(0.0, 0.0034), vec2(0.022, 0.0009)));",
    "  float blur = 0.0028 + 0.0012 * sin(t * 40.0);",
    "  d = min(d, eBox(s, vec2(-0.022, 0.0048), vec2(0.0085, 0.0006 + blur * 0.15)));",
    "  d = min(d, eBox(s, vec2(0.022, 0.0048), vec2(0.0085, 0.0006 + blur * 0.15)));",
    "  d = min(d, eBox(s, vec2(-0.006, -0.0042), vec2(0.0007, 0.0016)));",
    "  d = min(d, eBox(s, vec2(0.006, -0.0042), vec2(0.0007, 0.0016)));",
    "  return d;",
    "}",
    "float eEll(vec2 p, vec2 r){ float k = length(p / r); return (k - 1.0) * min(r.x, r.y); }",
    // drone a elicottero (rotore singolo, tipo Camcopter): restituisce parti solide e dischi dei rotori
    "vec2 eHeli(vec2 s){",
    "  float d = eEll(s - vec2(0.002, 0.0), vec2(0.0165, 0.0058));",               // fusoliera affusolata
    "  d = min(d, eEll(s - vec2(0.004, 0.0040), vec2(0.0080, 0.0030)));",         // carenatura motore
    "  float boom = eBox(s, vec2(-0.025, 0.0016 + (s.x + 0.012) * -0.06), vec2(0.014, 0.0010 + (s.x + 0.039) * 0.025));",
    "  d = min(d, boom);",
    "  float fin = eBox(s, vec2(-0.0385 + (s.y - 0.002) * 0.45, 0.0035), vec2(0.0018, 0.0048));", // deriva inclinata
    "  d = min(d, fin);",
    "  d = min(d, eBox(s, vec2(-0.0365 + (s.y + 0.002) * 0.45, -0.0020), vec2(0.0013, 0.0022)));", // pinna ventrale
    "  d = min(d, eBox(s, vec2(0.003, 0.0080), vec2(0.0008, 0.0017)));",           // albero rotore
    "  d = min(d, length(s - vec2(0.0125, -0.0060)) - 0.0024);",                   // sensore ottico sotto il muso
    "  d = min(d, eBox(s, vec2(0.0015, -0.0095), vec2(0.0115, 0.00055)));",        // pattini
    "  d = min(d, eBox(s, vec2(-0.0045 - (s.y + 0.007) * 0.5, -0.0070), vec2(0.0005, 0.0026)));",
    "  d = min(d, eBox(s, vec2(0.0075 + (s.y + 0.007) * 0.5, -0.0070), vec2(0.0005, 0.0026)));",
    "  float rot = eEll(s - vec2(0.003, 0.0100), vec2(0.034, 0.0010));",          // disco del rotore principale
    "  rot = min(rot, length(s - vec2(-0.0395, 0.0065)) - 0.0042);",               // rotore di coda
    "  return vec2(d, rot);",
    "}",
    "float eSeg(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }",
    "float eTri(vec2 p, vec2 p0, vec2 p1, vec2 p2){",
    "  vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2;",
    "  vec2 v0 = p - p0, v1 = p - p1, v2 = p - p2;",
    "  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);",
    "  vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);",
    "  vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);",
    "  float sg = sign(e0.x * e2.y - e0.y * e2.x);",
    "  vec2 d = min(min(vec2(dot(pq0, pq0), sg * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(pq1, pq1), sg * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(pq2, pq2), sg * (v2.x * e2.y - v2.y * e2.x)));",
    "  return -sqrt(d.x) * sign(d.y);",
    "}",
    // veliero scuola: scafo, alberi e manovre, vele quadre e fiocchi
    "vec3 eTall(vec2 s){",
    "  float hull = eBox(s, vec2(0.0, 0.0065), vec2(0.100, 0.0065));",
    "  hull = max(hull, (s.x - 0.084) - (0.013 - s.y) * 1.3);",
    "  hull = max(hull, (-s.x - 0.094) + s.y * 0.5);",
    "  hull = min(hull, eBox(s, vec2(-0.082, 0.0150), vec2(0.016, 0.0025)));",
    "  float rig = eSeg(s, vec2(0.090, 0.012), vec2(0.150, 0.022), 0.0008);",
    "  rig = min(rig, eBox(s, vec2(-0.052, 0.068), vec2(0.0009, 0.056)));",
    "  rig = min(rig, eBox(s, vec2(0.000, 0.076), vec2(0.0010, 0.064)));",
    "  rig = min(rig, eBox(s, vec2(0.050, 0.066), vec2(0.0009, 0.054)));",
    "  rig = min(rig, eSeg(s, vec2(0.000, 0.138), vec2(0.150, 0.022), 0.0004));",
    "  rig = min(rig, eSeg(s, vec2(0.000, 0.138), vec2(-0.052, 0.122), 0.0004));",
    "  rig = min(rig, eSeg(s, vec2(-0.052, 0.122), vec2(-0.098, 0.016), 0.0004));",
    "  float sail = 1e5;",
    "  for (int m = 0; m < 3; m++) {",
    "    float mx = -0.052 + float(m) * 0.051;",
    "    float hm = m == 1 ? 1.12 : (m == 0 ? 0.98 : 0.95);",
    "    for (int k = 0; k < 3; k++) {",
    "      float y0 = (0.026 + float(k) * 0.031) * hm, hh = 0.0125 * hm;",
    "      float w = (0.025 - float(k) * 0.0045) * hm;",
    "      vec2 c = vec2(mx + 0.002, y0 + hh);",
    "      float b = eBox(s, c, vec2(w - (s.y - c.y) * 0.12, hh));",
    "      sail = min(sail, b);",
    "    }",
    "  }",
    "  sail = min(sail, eTri(s, vec2(0.056, 0.098), vec2(0.056, 0.030), vec2(0.128, 0.026)));",
    "  sail = min(sail, eTri(s, vec2(0.060, 0.112), vec2(0.064, 0.040), vec2(0.142, 0.030)));",
    "  return vec3(hull, sail, rig);",
    "}",
    // piccola deriva a vela (allievi)
    "vec2 eDinghy(vec2 s, float heel){",
    "  float hull = eBox(s, vec2(0.0, 0.0014), vec2(0.0105, 0.0014));",
    "  hull = max(hull, (s.x - 0.008) - (0.0028 - s.y) * 1.5);",
    "  float c = cos(heel), sn = sin(heel);",
    "  vec2 r = vec2(c * s.x - sn * s.y, sn * s.x + c * s.y);",
    "  float sail = eTri(r, vec2(0.0015, 0.0035), vec2(0.0015, 0.030), vec2(-0.0105, 0.0042));",
    "  sail = min(sail, eTri(r, vec2(0.0025, 0.0045), vec2(0.0025, 0.026), vec2(0.0100, 0.0040)));",
    "  return vec2(hull, sail);",
    "}",
    ""
  ].join("\n");
  var DRAW = [
    "  if (ES == 0) {",
    "    // EMI: navi lontane sull'orizzonte e un drone nel cielo",
    "    vec2 ang = rd.xy / rd.z;",
    "    float aa = 0.0016;",
    "    float hz = -ro.y / 300.0 - 0.0015;",
    "    vec3 haze = sky(vec3(rd.x, 0.02, rd.z), strike) * 0.85;",
    "    vec3 shipCol = mix(vec3(0.07, 0.09, 0.13), haze, 0.38);",
    "    float bob = sin(T * 0.9) * 0.0012;",
    "    vec2 s1 = (ang - vec2(-0.40 + sin(T * 0.021) * 0.06, hz + bob)) * 0.78;",
    "    float k1 = eFill(eContainer(s1), aa);",
    "    col = mix(col, shipCol, k1 * 0.9);",
    "    vec2 s2 = (ang - vec2(0.38 - sin(T * 0.017 + 1.0) * 0.05, hz - bob * 0.8)) * 0.78;",
    "    s2.x = -s2.x;",
    "    vec4 tk = eTanker(s2);",
    "    float lit = 0.42 + 0.58 * smoothstep(0.011, 0.034, s2.y);",               // luce dall'alto sulle sfere
    "    vec3 domeCol = mix(vec3(0.90, 0.89, 0.85) * lit, haze, 0.28);",
    "    vec3 supCol = mix(vec3(0.86, 0.86, 0.83) * (0.75 + 0.25 * smoothstep(0.014, 0.04, s2.y)), haze, 0.28);",
    "    vec3 bootCol = mix(vec3(0.42, 0.10, 0.08), haze, 0.30);",
    "    col = mix(col, shipCol, eFill(tk.x, aa) * 0.92);",
    "    col = mix(col, bootCol, eFill(tk.y, aa) * 0.9);",
    "    col = mix(col, domeCol, eFill(tk.z, aa) * 0.96);",
    "    col = mix(col, supCol, eFill(tk.w, aa) * 0.96);",
    "    float win = eFill(tk.w + 0.0011, aa) * step(0.5, fract((s2.y - 0.0145) / 0.0062)) * step(fract((s2.x + 0.2) / 0.0042), 0.55);",
    "    col = mix(col, mix(vec3(1.0, 0.78, 0.48), haze, 0.3), win * step(0.016, s2.y) * step(s2.y, 0.038) * 0.55);",
    "    col += vec3(1.0, 0.95, 0.85) * exp(-dot(s2 - vec2(-0.124, 0.0525), s2 - vec2(-0.124, 0.0525)) / 0.000003) * 0.5;",
    "    // luci di navigazione",
    "    float lamp = step(0.5, fract(T * 0.5));",
    "    col += vec3(1.0, 0.85, 0.6) * exp(-dot(s1 - vec2(-0.137, 0.044), s1 - vec2(-0.137, 0.044)) / 0.0000035) * 0.6;",
    "    col += vec3(1.0, 0.3, 0.25) * exp(-dot(s2 - vec2(0.130, 0.0300), s2 - vec2(0.130, 0.0300)) / 0.0000035) * 0.6 * lamp;",
    "    // drone",
    "    vec2 dp = vec2(sin(T * 0.11) * 0.42 - 0.05, 0.19 + sin(T * 0.23) * 0.045 + sin(T * 1.7) * 0.004);",
    "    vec2 sd = (ang - dp) * 0.8;",
    "    float tilt = cos(T * 0.11) * 0.18;",
    "    sd = vec2(cos(tilt) * sd.x - sin(tilt) * sd.y, sin(tilt) * sd.x + cos(tilt) * sd.y);",
    "    float kd = eFill(eDrone(sd, T), aa * 0.8);",
    "    col = mix(col, vec3(0.06, 0.08, 0.11), kd * 0.85);",
    "    float blink = step(0.85, fract(T * 1.1));",
    "    col += vec3(1.0, 0.18, 0.12) * exp(-dot(sd, sd) / 0.000008) * (0.35 + 0.9 * blink);",
    "    // drone a elicottero: va e viene lentamente più in basso, col muso nella direzione di volo",
    "    float hph = T * 0.065 + 2.2;",
    "    float hdir = cos(hph) >= 0.0 ? 1.0 : -1.0;",
    "    vec2 hp = vec2(sin(hph) * 0.46 + 0.02, 0.105 + sin(T * 0.19 + 1.0) * 0.025 + sin(T * 1.3) * 0.003);",
    "    vec2 sh = (ang - hp) * 0.95;",
    "    sh.x *= hdir;",
    "    float hp2 = -0.07 - abs(cos(hph)) * 0.06;",                                     // muso leggermente in giù in avanzamento
    "    sh = vec2(cos(hp2) * sh.x - sin(hp2) * sh.y, sin(hp2) * sh.x + cos(hp2) * sh.y);",
    "    vec2 hk = eHeli(sh);",
    "    vec3 heliCol = mix(vec3(0.08, 0.10, 0.12), haze, 0.18);",
    "    col = mix(col, heliCol, eFill(hk.y, aa * 0.7) * (0.30 + 0.06 * sin(T * 53.0)));",
    "    col = mix(col, heliCol, eFill(hk.x, aa * 0.7) * 0.92);",
    "    float strobe = step(0.92, fract(T * 0.9 + 0.3));",
    "    col += vec3(1.0) * exp(-dot(sh - vec2(-0.040, 0.0085), sh - vec2(-0.040, 0.0085)) / 0.000004) * 1.2 * strobe;",
    "    col += vec3(0.25, 1.0, 0.45) * exp(-dot(sh - vec2(0.0, -0.0062), sh - vec2(0.0, -0.0062)) / 0.000003) * (0.25 + 0.5 * step(0.5, fract(T * 0.7)));",
    "  } else {",
    "    vec2 ang = rd.xy / rd.z;",
    "    float aa = 0.0016;",
    "    float hz = -ro.y / 300.0 - 0.0015;",
    "    vec3 haze = sky(vec3(rd.x, 0.02, rd.z), strike) * 0.85;",
    "    float bob = sin(T * 0.9) * 0.0010;",
    "    if (ES == 1) {",
    // CONSULENZA: tramonto dopo la tempesta, promontorio con faro che guida un convoglio
    "      float bump = smoothstep(0.30, 0.47, ang.x) * (1.0 - smoothstep(0.80, 0.97, ang.x));",
    "      float hgt = (0.030 + 0.008 * sin(ang.x * 41.0) + 0.020 * exp(-pow((ang.x - 0.50) / 0.07, 2.0))) * bump;",
    "      float top = hz + hgt;",
    "      float km = step(hz - 0.003, ang.y) * (1.0 - smoothstep(top - aa, top + aa, ang.y)) * step(0.0008, hgt);",
    "      col = mix(col, mix(vec3(0.05, 0.045, 0.06), haze, 0.30), km);",
    "      vec2 B = vec2(0.50, hz + (0.030 + 0.008 * sin(0.50 * 41.0) + 0.020) - 0.002);",
    "      vec2 t = (ang - B) / 1.7;",
    "      float tw = 0.0058 - t.y * 0.028;",
    "      float tower = max(abs(t.x) - tw, max(-t.y, t.y - 0.068));",
    "      float gal = eBox(t, vec2(0.0, 0.0690), vec2(0.0062, 0.0010));",
    "      float lan = eBox(t, vec2(0.0, 0.0745), vec2(0.0034, 0.0045));",
    "      float roof = eTri(t, vec2(-0.0045, 0.0790), vec2(0.0045, 0.0790), vec2(0.0, 0.0870));",
    "      float band = step(0.5, fract(t.y / 0.017));",
    "      vec3 towerCol = mix(mix(vec3(0.82, 0.80, 0.76), vec3(0.52, 0.12, 0.10), band), haze, 0.22) * (0.75 + 0.35 * smoothstep(0.004, -0.004, t.x));",
    "      col = mix(col, towerCol, eFill(tower, aa * 0.6));",
    "      col = mix(col, mix(vec3(0.06, 0.06, 0.08), haze, 0.2), eFill(min(gal, roof), aa * 0.6));",
    "      float phi = T * 0.55;",
    "      float cph = cos(phi), sph = sin(phi);",
    "      col = mix(col, vec3(1.0, 0.88, 0.62) * (1.2 + 1.5 * pow(max(sph, 0.0), 10.0)), eFill(lan, aa * 0.6));",
    "      vec2 L = B + vec2(0.0, 0.0745 * 1.7);",
    "      vec2 v = ang - L;",
    "      float along = v.x * (cph >= 0.0 ? 1.0 : -1.0);",
    "      float reach = 0.95 * abs(cph) + 0.03;",
    "      float wdt = 0.0025 + max(along, 0.0) * 0.055;",
    "      float perp = v.y - along * 0.012;",
    "      float beam = step(0.0, along) * exp(-perp * perp / (wdt * wdt)) * exp(-along / (reach * 0.55)) * (0.45 + 0.55 * max(sph, 0.0));",
    "      col += vec3(1.0, 0.88, 0.66) * beam * 0.30;",
    "      col += vec3(1.0, 0.9, 0.7) * exp(-dot(v, v) / 0.000015) * (0.35 + 2.2 * pow(max(sph, 0.0), 12.0));",
    "      // convoglio di tre navi che segue la stessa rotta verso la luce",
    "      vec3 shipCol = mix(vec3(0.05, 0.05, 0.07), haze, 0.32);",
    "      for (int k = 0; k < 3; k++) {",
    "        float fk = float(k);",
    "        float sc = (1.30 - fk * 0.20) / 1.6;",
    "        vec2 P = vec2(-0.60 + fk * 0.26 + sin(T * 0.02 + fk) * 0.015, hz - fk * 0.006 + bob * (1.0 + fk * 0.3));",
    "        vec2 sk = (ang - P) * 0.78 * sc;",
    "        col = mix(col, shipCol, eFill(eContainer(sk), aa * 0.78 * sc) * 0.92);",
    "        col += vec3(1.0, 0.85, 0.6) * exp(-dot(sk - vec2(-0.137, 0.044), sk - vec2(-0.137, 0.044)) / 0.0000035) * 0.55;",
    "      }",
    "    } else if (ES == 2) {",
    // DIGITAL PUBLIC POLICY: notte limpida, costa con le luci dei paesi, boa che ascolta
    "      if (ang.y > hz + 0.02) {",
    "        vec2 sgr = ang * 150.0; vec2 si = floor(sgr); vec2 sf = fract(sgr) - 0.5;",
    "        vec3 h3 = hash3(si + 3.7);",
    "        vec2 so = sf - (h3.yz - 0.5) * 0.6;",
    "        float st = step(0.972, h3.x) * exp(-dot(so, so) / 0.010);",
    "        float darkSky = 1.0 - smoothstep(0.10, 0.24, dot(col, vec3(0.333)));",
    "        col += vec3(0.85, 0.9, 1.0) * st * darkSky * (0.55 + 0.45 * sin(T * 2.0 + h3.y * 30.0));",
    "      }",
    "      float coastOn = smoothstep(-0.98, -0.88, ang.x) * (1.0 - smoothstep(0.50, 0.66, ang.x));",
    "      float hh = (0.014 + 0.016 * fbm(vec2(ang.x * 6.0, 1.3)) + 0.020 * exp(-pow((ang.x + 0.22) / 0.13, 2.0))) * coastOn;",
    "      float top = hz + hh;",
    "      float km = step(hz - 0.003, ang.y) * (1.0 - smoothstep(top - aa, top + aa, ang.y)) * step(0.0008, hh);",
    "      col = mix(col, mix(vec3(0.012, 0.018, 0.032), haze, 0.22), km);",
    "      vec2 g = vec2(ang.x / 0.0050, (ang.y - hz) / 0.0040);",
    "      vec2 gi = floor(g); vec2 gf = fract(g) - 0.5;",
    "      vec3 hr = hash3(gi + 17.0);",
    "      float cxl = (gi.x + 0.5) * 0.0050;",
    "      float dens = smoothstep(0.38, 0.72, fbm(vec2(cxl * 9.0, 3.0)));",
    "      float cy = hz + (gi.y + 0.5) * 0.0040;",
    "      float ctop = hz + (0.014 + 0.016 * fbm(vec2(cxl * 6.0, 1.3)) + 0.020 * exp(-pow((cxl + 0.22) / 0.13, 2.0))) * coastOn;",
    "      float on = step(1.0 - 0.6 * dens, hr.x) * step(hz - 0.0005, cy) * step(cy, ctop - 0.0012) * coastOn;",
    "      float twk = 0.75 + 0.25 * sin(T * (1.0 + hr.y * 3.0) + hr.z * 6.28);",
    "      vec3 lc = mix(vec3(1.0, 0.70, 0.38), vec3(0.85, 0.9, 1.0), step(0.82, hr.y));",
    "      col += lc * exp(-dot(gf, gf) / 0.035) * on * twk * 0.95;",
    "      float under = step(ang.y, hz) * exp(-(hz - ang.y) / 0.025);",
    "      col += vec3(1.0, 0.68, 0.38) * 0.10 * dens * coastOn * under * (0.5 + 0.5 * noise(vec2(ang.x * 220.0, ang.y * 900.0 - T * 2.0)));",
    "      // antenna sulla collina con luce rossa",
    "      float mx = -0.22;",
    "      float mtop = hz + 0.014 + 0.016 * fbm(vec2(mx * 6.0, 1.3)) + 0.020 - 0.002;",
    "      float mast = eBox(ang, vec2(mx, mtop + 0.033), vec2(0.0009 + (mtop + 0.066 - ang.y) * 0.014, 0.033));",
    "      col = mix(col, vec3(0.02, 0.025, 0.04), eFill(mast, aa * 0.5) * 0.9);",
    "      col += vec3(1.0, 0.15, 0.1) * exp(-dot(ang - vec2(mx, mtop + 0.067), ang - vec2(mx, mtop + 0.067)) / 0.000010) * step(0.5, fract(T * 0.6)) * 1.2;",
    "      // boa di ascolto più vicina, con onde di segnale",
    "      vec2 BB = vec2(0.34, hz - 0.060 + sin(T * 1.3) * 0.005);",
    "      vec2 u = (ang - BB) / 1.7;",
    "      float tl = sin(T * 1.1) * 0.08;",
    "      u = vec2(cos(tl) * u.x - sin(tl) * u.y, sin(tl) * u.x + cos(tl) * u.y);",
    "      float buoy = eBox(u, vec2(0.0, 0.004), vec2(0.011, 0.005));",
    "      buoy = min(buoy, eTri(u, vec2(-0.008, 0.008), vec2(0.008, 0.008), vec2(0.0, 0.030)) + 0.0002);",
    "      float cage = abs(eTri(u, vec2(-0.008, 0.008), vec2(0.008, 0.008), vec2(0.0, 0.030))) - 0.0007;",
    "      col = mix(col, vec3(0.30, 0.24, 0.08), eFill(eBox(u, vec2(0.0, 0.004), vec2(0.011, 0.005)), aa * 0.6) * 0.9);",
    "      col = mix(col, vec3(0.05, 0.05, 0.06), eFill(cage, aa * 0.5) * 0.9);",
    "      vec2 LL = u - vec2(0.0, 0.032);",
    "      col += vec3(0.95, 0.85, 0.5) * exp(-dot(LL, LL) / 0.000012) * (0.5 + 0.5 * step(0.5, fract(T * 0.5)));",
    "      for (int k = 0; k < 3; k++) {",
    "        float rr = fract(T * 0.28 + float(k) / 3.0);",
    "        float dd = abs(length(LL) - rr * 0.16);",
    "        col += vec3(0.45, 0.80, 1.0) * exp(-dd * dd / 0.0000045) * (1.0 - rr) * smoothstep(-0.004, 0.01, LL.y) * 0.30;",
    "      }",
    "    } else {",
    // ACADEMY: alba, nave scuola e una flottiglia di derive di allievi, gabbiani
    "      vec2 P = vec2(-0.34 + sin(T * 0.03) * 0.02, hz - 0.010 + bob);",
    "      vec2 sv = (ang - P) * 0.62 / 1.6;",
    "      float tl = sin(T * 0.6) * 0.02;",
    "      sv = vec2(cos(tl) * sv.x - sin(tl) * sv.y, sin(tl) * sv.x + cos(tl) * sv.y);",
    "      vec3 ts = eTall(sv);",
    "      vec3 hullC = mix(vec3(0.06, 0.07, 0.10), haze, 0.25);",
    "      col = mix(col, hullC, eFill(ts.x, aa * 0.40));",
    "      col = mix(col, mix(vec3(0.85, 0.83, 0.78), haze, 0.25), eFill(eBox(sv, vec2(-0.005, 0.0085), vec2(0.088, 0.0008)), aa * 0.5) * eFill(ts.x, aa * 0.62));",
    "      float lt = 0.78 + 0.22 * smoothstep(0.0, 0.14, sv.y) + 0.10 * sin(sv.y * 200.0);",
    "      col = mix(col, mix(vec3(1.0, 0.90, 0.78) * lt, haze, 0.18), eFill(ts.y, aa * 0.62) * 0.96);",
    "      col = mix(col, hullC, eFill(ts.z, aa * 0.4) * 0.85);",
    "      for (int k = 0; k < 5; k++) {",
    "        float fk = float(k);",
    "        float near = mod(fk, 2.0);",
    "        vec2 D = vec2(0.16 + fk * 0.11 + sin(T * 0.05 + fk * 1.7) * 0.02, hz - 0.006 - near * 0.022 + sin(T * 1.1 + fk) * 0.0015);",
    "        float sc = (1.0 - near * 0.25) / 1.7;",
    "        vec2 sd2 = (ang - D) * sc;",
    "        vec2 dg = eDinghy(sd2, 0.18 + 0.06 * sin(T * 0.7 + fk));",
    "        col = mix(col, hullC, eFill(dg.x, aa * sc * 0.7));",
    "        col = mix(col, mix(vec3(0.97, 0.95, 0.92), haze, 0.22), eFill(dg.y, aa * sc * 0.7) * 0.95);",
    "      }",
    "      for (int k = 0; k < 3; k++) {",
    "        float fk = float(k);",
    "        vec2 G = vec2(fract(T * 0.010 + fk * 0.31) * 2.0 - 1.0, 0.17 + fk * 0.045 + sin(T * 0.4 + fk * 2.0) * 0.012);",
    "        float fl = sin(T * 5.0 + fk * 1.3) * 0.004;",
    "        vec2 w = (ang - G) / 1.5;",
    "        float gull = min(eSeg(w, vec2(0.0), vec2(-0.012, 0.004 + fl), 0.0007), eSeg(w, vec2(0.0), vec2(0.012, 0.004 + fl), 0.0007));",
    "        col = mix(col, vec3(0.20, 0.18, 0.22), eFill(gull, aa * 0.5) * 0.85);",
    "      }",
    "    }",
    "  }",
    ""
  ].join("\n");

  // valori per scena: 0 home (tempesta), 1 consulenza (tramonto e faro), 2 public policy (notte con la costa), 3 academy (alba)
  var SUBS = [
    ["vec3 col = mix(vec3(0.46, 0.52, 0.6), vec3(0.2, 0.27, 0.38), pow(y, 0.55));",
     "vec3 col = mix(SEL(vec3(0.46, 0.52, 0.6), vec3(0.66, 0.52, 0.48), vec3(0.09, 0.12, 0.20), vec3(0.90, 0.66, 0.58)), SEL(vec3(0.2, 0.27, 0.38), vec3(0.22, 0.27, 0.42), vec3(0.015, 0.03, 0.08), vec3(0.36, 0.47, 0.68)), pow(y, 0.55));"],
    ["float cl = smoothstep(0.3, 0.78, c1 * 0.8 + c2 * 0.45);",
     "float cl = smoothstep(SELF(0.3, 0.44, 0.60, 0.50), SELF(0.78, 0.86, 0.95, 0.90), c1 * 0.8 + c2 * 0.45);"],
    ["vec3 cloudLo = vec3(0.24, 0.28, 0.35), cloudHi = vec3(0.7, 0.74, 0.8);",
     "vec3 cloudLo = SEL(vec3(0.24, 0.28, 0.35), vec3(0.30, 0.25, 0.30), vec3(0.05, 0.07, 0.12), vec3(0.62, 0.50, 0.55)), cloudHi = SEL(vec3(0.7, 0.74, 0.8), vec3(1.0, 0.78, 0.58), vec3(0.32, 0.36, 0.46), vec3(1.0, 0.88, 0.80));"],
    ["vec3 moonDir(){ return normalize(vec3(0.45, 0.22, 1.0)); }",
     "vec3 moonDir(){ return normalize(SEL(vec3(0.45, 0.22, 1.0), vec3(-0.40, 0.060, 1.0), vec3(0.42, 0.28, 1.0), vec3(0.08, 0.030, 1.0))); }"],
    ["col += vec3(0.78, 0.82, 0.9) * pow(md, 900.0) * (1.0 - cl) * 1.4;",
     "col += SEL(vec3(0.78, 0.82, 0.9), vec3(1.0, 0.80, 0.52), vec3(0.85, 0.88, 0.95), vec3(1.0, 0.86, 0.60)) * pow(md, SELF(900.0, 520.0, 1500.0, 420.0)) * (1.0 - cl * SELF(1.0, 0.6, 1.0, 0.5)) * SELF(1.4, 2.4, 1.3, 2.6);"],
    ["col += vec3(0.45, 0.5, 0.62) * halo * 0.35 * (1.0 - cl * 0.5);",
     "col += SEL(vec3(0.45, 0.5, 0.62), vec3(1.0, 0.58, 0.32), vec3(0.35, 0.42, 0.58), vec3(1.0, 0.68, 0.45)) * halo * SELF(0.35, 0.9, 0.25, 1.0) * (1.0 - cl * 0.5);"],
    ["col += vec3(0.85, 0.48, 0.34) * exp(-y * 12.0) * 0.5;",
     "col += SEL(vec3(0.85, 0.48, 0.34), vec3(1.0, 0.52, 0.28), vec3(0.45, 0.32, 0.26), vec3(1.0, 0.62, 0.45)) * exp(-y * 12.0) * SELF(0.5, 0.8, 0.22, 0.75);"],
    ["T = uTime;", "T = uTime;\n  ES = int(uEmiScene + 0.5);"],
    ["AMP = 2.4 + 0.6 * uHot;", "AMP = SELF(2.4, 1.4, 1.0, 0.85) + 0.6 * uHot;"],
    ["float cr = cos(roll)", "if (ES != 0) { roll *= 0.45; pitch *= 0.5; }\n  float cr = cos(roll)"],
    ["vec3 col;\n  if (rd.y > 0.0", "if (ES != 0) strike = 0.0;\n  vec3 col;\n  if (rd.y > 0.0"],
    ["vec3 base = vec3(0.07, 0.16, 0.21);", "vec3 base = SEL(vec3(0.07, 0.16, 0.21), vec3(0.07, 0.11, 0.16), vec3(0.015, 0.04, 0.08), vec3(0.09, 0.15, 0.22));"],
    ["vec3 water = vec3(0.3, 0.5, 0.54);", "vec3 water = SEL(vec3(0.3, 0.5, 0.54), vec3(0.40, 0.42, 0.44), vec3(0.12, 0.22, 0.30), vec3(0.42, 0.50, 0.56));"],
    ["clamp(foam, 0.0, 1.0) * 0.72);", "clamp(foam, 0.0, 1.0) * 0.72 * SELF(1.0, 0.45, 0.3, 0.3));"],
    ["col += vec3(0.75, 0.8, 0.9) * (pow(glint, 40.0) * 0.45 + pow(glint, 220.0) * 0.7)",
     "col += SEL(vec3(0.75, 0.8, 0.9), vec3(1.0, 0.75, 0.48), vec3(0.75, 0.8, 0.9), vec3(1.0, 0.82, 0.58)) * SELF(1.0, 1.7, 0.8, 1.8) * (pow(glint, 40.0) * 0.45 + pow(glint, 220.0) * 0.7)"],
    // orizzonte: in home nello spazio tra titolo e frase; nelle pagine più in basso, sotto la freccia del logo
    ["q.y * 0.82 - 0.04 + pitch * 1.6", "q.y * 0.82 + (ES == 0 ? mix(-0.27, 0.075, smoothstep(0.75, 1.2, uAspect)) : 0.27) + pitch * 1.6"]
  ];
  var HEAD = "uniform float uEmiScene;\nint ES;\nvec3 SEL(vec3 a, vec3 b, vec3 c, vec3 d){ return ES == 0 ? a : (ES == 1 ? b : (ES == 2 ? c : d)); }\nfloat SELF(float a, float b, float c, float d){ return ES == 0 ? a : (ES == 1 ? b : (ES == 2 ? c : d)); }\n";

  function patch(src) {
    if (src.indexOf(MARK) < 0 || src.indexOf("EMI_SHIPS") >= 0) return src;
    var at = src.lastIndexOf("void main(){");
    var end = src.indexOf("// gentle filmic curve");
    if (at < 0 || end < 0) return src;
    var out = src.slice(0, at) + DEFS + src.slice(at, end) + DRAW + "  " + src.slice(end);
    out = out.replace("float AMP;", "float AMP;\n" + HEAD);
    for (var i = 0; i < SUBS.length; i++) out = out.replace(SUBS[i][0], SUBS[i][1]);
    return out;
  }
  function sceneNow() {
    var h = (location.hash || "").toLowerCase();
    if (window.__EMI_PATHS__) { var q = location.pathname.toLowerCase(); return /consulenza-strategica|strategic-consulting/.test(q) ? 1 : /digital-(for-)?public-policy/.test(q) ? 2 : 0; }
    if (h.indexOf("/consulenza-strategica") === 1) return 1;
    if (h.indexOf("/digital-public-policy") === 1) return 2;
    if (h.indexOf("/academy") === 1) return 3;
    return 0;
  }
  var LOCS = typeof WeakMap === "function" ? new WeakMap() : null;
  function wrap(proto) {
    if (!proto || proto.__emiShips) return;
    var orig = proto.shaderSource, link = proto.linkProgram, use = proto.useProgram;
    proto.shaderSource = function (sh, src) {
      return orig.call(this, sh, typeof src === "string" ? patch(src) : src);
    };
    // la scena (home o pagina) si sceglie a ogni fotogramma, così cambia anche passando da una pagina all'altra
    proto.linkProgram = function (p) {
      link.call(this, p);
      try { var l = this.getUniformLocation(p, "uEmiScene"); if (l && LOCS) LOCS.set(p, l); } catch (e) {}
    };
    proto.useProgram = function (p) {
      use.call(this, p);
      if (p && LOCS) { var l = LOCS.get(p); if (l) this.uniform1f(l, sceneNow()); }
    };
    proto.__emiShips = true;
  }
  try { wrap(window.WebGL2RenderingContext && WebGL2RenderingContext.prototype); } catch (e) {}
  try { wrap(window.WebGLRenderingContext && WebGLRenderingContext.prototype); } catch (e) {}
})();
