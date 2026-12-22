/* EMI · navi all'orizzonte e drone nel cielo dell'oblò.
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
    ""
  ].join("\n");
  var DRAW = [
    "  {",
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
    "  }",
    ""
  ].join("\n");

  function patch(src) {
    if (src.indexOf(MARK) < 0 || src.indexOf("EMI_SHIPS") >= 0) return src;
    var at = src.lastIndexOf("void main(){");
    var end = src.indexOf("// gentle filmic curve");
    if (at < 0 || end < 0) return src;
    var out = src.slice(0, at) + DEFS + src.slice(at, end) + DRAW + "  " + src.slice(end);
    // orizzonte nello spazio libero tra titolo e frase: un po' più in basso al computer, più in alto sul telefono
    out = out.replace("q.y * 0.82 - 0.04 + pitch * 1.6", "q.y * 0.82 + mix(-0.27, 0.075, smoothstep(0.75, 1.2, uAspect)) + pitch * 1.6");
    return out;
  }
  function wrap(proto) {
    if (!proto || proto.__emiShips) return;
    var orig = proto.shaderSource;
    proto.shaderSource = function (sh, src) {
      return orig.call(this, sh, typeof src === "string" ? patch(src) : src);
    };
    proto.__emiShips = true;
  }
  try { wrap(window.WebGL2RenderingContext && WebGL2RenderingContext.prototype); } catch (e) {}
  try { wrap(window.WebGLRenderingContext && WebGLRenderingContext.prototype); } catch (e) {}
})();
