// Retrato a lápis em SVG. Tudo é traço calculado: não há imagem pronta nem servidor.
// Os traços do rosto chegam de alma.js, que os tira do mapa da pessoa.

const TINTA = "#2b151f";
const CX = 200;
const CABELO = {
  preto: ["#1b1015", "#3d2a31", "#6d555c"],
  castanho: ["#3a2019", "#5f3a2b", "#9a6d52"],
  mel: ["#6b4226", "#94633a", "#d0a06a"],
  ruivo: ["#6a2815", "#9a4526", "#d58455"],
};

// Tons de pele: luz, meio e sombra.
const PELE = [["#fbf1e6", "#f5e4d6", "#e3c3b4"], ["#f3dcc6", "#ebccb2", "#d2a68c"], ["#dfb896", "#d1a27d", "#ae7d59"], ["#bf8a61", "#ad774f", "#855637"], ["#98664a", "#85543b", "#5f3a28"]];

/** Gerador de números repetível: o mesmo mapa dá sempre o mesmo rosto. */
export function sorteio(semente) {
  let s = (Math.abs(Math.trunc(semente)) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const f1 = (n) => n.toFixed(1);
const mix = (a, b, t) => a + (b - a) * t;

/** Curva suave que passa por todos os pontos, amostrada em n pedaços. */
function curva(p, n = 22) {
  const out = [];
  const g = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  const total = p.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * total, i = Math.min(total - 1, Math.floor(u)), t = u - i;
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)));
  }
  return out;
}
const area = (p) => "M" + p.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L") + "Z";

/** Traço de lápis: fino nas pontas e mais cheio no meio. */
function traco(pontos, larg, { n = 22, ini = 0.15, fim = 0.15, r = null, treme = 0 } = {}) {
  const c = curva(pontos, n);
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy) || 1;
    const t = i / n;
    const w = (larg / 2) * mix(t < 0.5 ? ini : fim, 1, Math.sin(Math.PI * t) ** 0.7);
    const j = r && treme ? (r() - 0.5) * treme : 0;
    const [x, y] = [c[i][0] + (-dy / h) * j, c[i][1] + (dx / h) * j];
    L.push([x - (dy / h) * w, y + (dx / h) * w]);
    R.unshift([x + (dy / h) * w, y - (dx / h) * w]);
  }
  return area([...L, ...R]);
}
const esp = (p) => p.map(([x, y]) => [2 * CX - x, y]); // espelha
const d = (x) => CX + x; // direita do centro
const P = (caminho, cor = TINTA, op = 1) => `<path d="${caminho}" fill="${cor}"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}/>`;

/** Mechas entre duas curvas-guia, com o mesmo número de pontos. */
function mechas(A, B, n, larg, cores, r, { op = 0.75, solto = 4, ini = 0.2, fim = 0.05, junto = false } = {}) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const t = (i + r() * 0.8) / n;
    const corta = junto ? 0 : r() * 0.22;
    let pts = A.map((p, k) => [mix(p[0], B[k][0], t) + (r() - 0.5) * solto, mix(p[1], B[k][1], t) + (r() - 0.5) * solto]);
    if (corta > 0.04) { const c = curva(pts, 12); pts = c.slice(Math.floor(corta * 12), 13 - Math.floor(r() * 3)).filter((_, k) => k % 2 === 0); }
    if (pts.length < 2) continue;
    s += P(traco(pts, larg * (0.5 + r()), { n: 16, ini, fim }), cores[Math.floor(r() * cores.length)], op * (0.55 + r() * 0.45));
  }
  return s;
}
/** Hachura: sombra feita de riscos paralelos. */
function hachura(x0, y0, x1, y1, comp, ang, n, r, op = 0.16, larg = 1.5) {
  let s = "";
  const [dx, dy] = [Math.cos(ang) * comp, Math.sin(ang) * comp];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1 || 1), k = 0.6 + r() * 0.5;
    const x = mix(x0, x1, t) + (r() - 0.5) * 2, y = mix(y0, y1, t) + (r() - 0.5) * 2;
    s += P(traco([[x, y], [x + dx * k * 0.5 + 1, y + dy * k * 0.5], [x + dx * k, y + dy * k]], larg, { n: 8 }), TINTA, op * (0.6 + r() * 0.6));
  }
  return s;
}
/** Contorno em nuvem (cachos e crespos) em volta de um arco. */
function nuvem(pts, raio, r) {
  const c = curva(pts, Math.round(pts.length * 5));
  return c.map(([x, y]) => `<circle cx="${f1(x + (r() - 0.5) * raio * 0.5)}" cy="${f1(y + (r() - 0.5) * raio * 0.5)}" r="${f1(raio * (0.75 + r() * 0.5))}"/>`).join("");
}
/** Cachinhos: arcos soltos espalhados dentro de uma região. */
function cachos(dentro, caixa, n, tam, cores, r, op = 0.8) {
  let s = "", feitos = 0;
  for (let i = 0; i < n * 6 && feitos < n; i++) {
    const x = mix(caixa[0], caixa[2], r()), y = mix(caixa[1], caixa[3], r());
    if (!dentro(x, y)) continue;
    feitos++;
    const a = r() * 6.28, R = tam * (0.6 + r() * 0.7), giro = 3.2 + r() * 2.2, pts = [];
    for (let k = 0; k <= 7; k++) { const q = a + (giro * k) / 7, rr = R * (1 - k * 0.075); pts.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr]); }
    s += P(traco(pts, 1.1 + r() * 1.5, { n: 16, fim: 0.05 }), cores[Math.floor(r() * cores.length)], op * (0.5 + r() * 0.5));
  }
  return s;
}

const ROSTOS = {
  marcado: { bochecha: 80, queixo: 66, ponta: 27, y: 358 },
  fino: { bochecha: 75, queixo: 54, ponta: 18, y: 361 },
  suave: { bochecha: 78, queixo: 59, ponta: 22, y: 354 },
  redondo: { bochecha: 83, queixo: 66, ponta: 26, y: 349 },
};
const OLHOS = {
  amendoado: { alto: 10, baixo: 5.5, canto: 3 },
  grande: { alto: 12.5, baixo: 7, canto: 1.5 },
  puxado: { alto: 8.5, baixo: 4.5, canto: 5.5 },
  doce: { alto: 11, baixo: 6, canto: -2 },
};

/**
 * t: { sexo: "m"|"f", rosto, olhos, cabelo, cor, labios (0-1), nariz (0-1), sobrancelha (0-1),
 *      sorriso (0-1), barba (0-2), pele (0-4), oculos, sardas, brinco, semente }
 */
export function retratoSVG(t, { animado = false, esboco = false, id = "r" } = {}) {
  const r = sorteio(t.semente || 7);
  const m = t.sexo === "m";
  const base = ROSTOS[t.rosto] || ROSTOS.suave;
  const F = { ...base, queixo: base.queixo + (m ? 5 : -3), ponta: base.ponta + (m ? 5 : -2), y: base.y + (m ? 6 : 0) };
  const pele = PELE[t.pele ?? 0];
  const cor = CABELO[t.cor] || CABELO.castanho;
  const camadas = []; // cada camada guarda em que segundo aparece: primeiro o olhar, por último o cabelo
  // no esboço entram só o contorno, os olhos, as sobrancelhas e o nariz
  const poe = (html, seg, noEsboco = false) => { if (!esboco || noEsboco) camadas.push({ html, seg }); };

  // ---- rosto ----
  const lado = [[d(0), F.y], [d(F.ponta * 0.62), F.y - 1.6], [d(F.ponta + 5), F.y - 9], [d(mix(F.ponta, F.queixo, 0.68)), F.y - 27], [d(F.queixo + 1), F.y - 52], [d(F.bochecha - 3), 270], [d(F.bochecha), 236], [d(F.bochecha), 200], [d(76), 160], [d(58), 125], [d(28), 106], [d(0), 101]];
  const contorno = [...curva(lado, 60), ...curva(esp(lado), 60).reverse()];
  const pesc = m ? 47 : 31;
  const ombro = m ? 178 : 142;
  const corpo = [[d(-pesc), 310], [d(-pesc), 356], [d(-pesc - 6), 378], [d(-pesc - 34), 396], [d(-ombro * 0.72), 412], [d(-ombro), 440], [d(-ombro - 8), 520]];
  const corpoC = curva(corpo, 40);
  const silhueta = [...corpoC, ...esp(corpoC).reverse()];

  const rg = sorteio(5);
  const guia = () => `<g opacity=".5">${P(traco(lado, 2.2, { n: 60, ini: 0.7, r: rg, treme: 1.6 }), TINTA, 0.55)}${P(traco(esp(lado), 2.2, { n: 60, ini: 0.7, r: rg, treme: 1.6 }), TINTA, 0.5)}${P(traco([[d(0), 92], [d(1), 230], [d(0), 372]], 1.1), TINTA, 0.35)}${P(traco([[d(-92), 229], [d(0), 231], [d(92), 229]], 1.1), TINTA, 0.35)}${P(traco([[d(-60), 316], [d(0), 318], [d(60), 316]], 1.1), TINTA, 0.3)}</g>`;

  // ---- cabelo de trás ----
  const tras = [];
  const longo = ["liso", "ondulado", "cacheado"].includes(t.cabelo) && !m;
  const massa = (pts, op = 1) => P(area([...curva(pts, 50), ...curva(esp(pts), 50).reverse()]), cor[0], op);
  const onda = t.cabelo === "ondulado" ? 13 : t.cabelo === "cacheado" ? 0 : t.cabelo === "medio" ? 9 : 3;
  const ondula = (pts) => pts.map(([x, y], i) => [x + (i > 2 ? Math.sin(i * 1.9) * onda : 0), y]);
  if (longo && t.cabelo !== "cacheado") {
    const fora = ondula([[d(0), 68], [d(50), 78], [d(90), 116], [d(110), 190], [d(112), 260], [d(118), 330], [d(110), 400], [d(116), 462]]);
    tras.push(massa([...fora, [d(60), 470], [d(0), 440]]));
    const dentro = ondula([[d(4), 84], [d(46), 98], [d(78), 140], [d(84), 200], [d(80), 262], [d(72), 330], [d(56), 400], [d(50), 460]]);
    tras.push(mechas(fora, dentro, 34, 3, [cor[1], cor[2], cor[1], TINTA], r, { op: 0.7, solto: 5 }), mechas(esp(fora), esp(dentro), 34, 3, [cor[1], cor[2], cor[1], TINTA], r, { op: 0.7, solto: 5 }));
  }
  const nuv = { cacheado: m ? null : { rx: 116, ry: 138, cy: 236, raio: 22 }, crespo: m ? { rx: 92, ry: 88, cy: 158, raio: 10 } : { rx: 126, ry: 122, cy: 188, raio: 13 } }[t.cabelo];
  if (nuv) {
    const arco = Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (0.94 + (i / 24) * 1.12) - (t.cabelo === "cacheado" ? 0.5 - i / 24 : 0) * 0.9; return [CX + Math.cos(a) * (nuv.rx - nuv.raio), nuv.cy + Math.sin(a) * (nuv.ry - nuv.raio)]; });
    const baixo = nuv.cy + (t.cabelo === "cacheado" ? 150 : m ? 10 : 78);
    tras.push(`<g fill="${cor[0]}">${nuvem(arco, nuv.raio, r)}<ellipse cx="${CX}" cy="${nuv.cy}" rx="${nuv.rx - nuv.raio}" ry="${nuv.ry - nuv.raio}"/>`);
    if (t.cabelo === "cacheado") {
      const l = [[d(98), 230], [d(108), 280], [d(104), 330], [d(92), 376], [d(70), 398]];
      tras.push(nuvem(l, 23, r), nuvem(esp(l), 23, r), `<path d="M${d(-100)} 220H${d(100)}V330L${d(76)} 392H${d(-76)}L${d(-100)} 330Z"/>`);
    }
    tras.push("</g>");
    const dentro = (x, y) => (((x - CX) / (nuv.rx - 3)) ** 2 + ((y - nuv.cy) / (nuv.ry - 3)) ** 2 < 1 || (t.cabelo === "cacheado" && y > 220 && Math.abs(x - CX) < 126 - Math.max(0, y - 330) * 0.5)) && y < baixo + (t.cabelo === "cacheado" ? 12 : -4);
    tras.push(cachos(dentro, [d(-134), nuv.cy - nuv.ry - 6, d(134), baixo + 20], t.cabelo === "cacheado" ? 230 : m ? 210 : 330, t.cabelo === "cacheado" ? 13 : m ? 5 : 6, [cor[1], cor[2], cor[1], TINTA], r, 0.85));
  }
  if (t.cabelo === "preso") {
    tras.push(`<ellipse cx="${CX + 6}" cy="60" rx="38" ry="31" fill="${cor[0]}"/>`);
    tras.push(mechas([[d(-30), 70], [d(-18), 36], [d(20), 32], [d(42), 58]], [[d(-24), 82], [d(-6), 62], [d(18), 60], [d(36), 76]], 18, 2.6, [cor[1], cor[2], TINTA], r, { solto: 5 }));
  }
  if (t.cabelo === "chanel") {
    const fora = [[d(0), 72], [d(50), 82], [d(88), 118], [d(108), 190], [d(112), 252], [d(106), 304], [d(92), 326]];
    tras.push(massa([...fora, [d(52), 330], [d(0), 320]]));
    tras.push(mechas(fora, [[d(4), 86], [d(44), 100], [d(76), 140], [d(84), 200], [d(82), 256], [d(72), 306], [d(58), 324]], 30, 3, [cor[1], cor[2], TINTA], r), mechas(esp(fora), esp([[d(4), 86], [d(44), 100], [d(76), 140], [d(84), 200], [d(82), 256], [d(72), 306], [d(58), 324]]), 30, 3, [cor[1], cor[2], TINTA], r));
  }
  if (t.cabelo === "medio") { // homem, até a nuca
    const fora = ondula([[d(0), 76], [d(48), 86], [d(84), 120], [d(98), 190], [d(102), 250], [d(100), 306], [d(86), 352]]);
    tras.push(massa([...fora, [d(48), 350], [d(0), 320]]));
    const dentro = [[d(4), 90], [d(44), 104], [d(76), 140], [d(80), 200], [d(76), 256], [d(66), 310], [d(54), 346]];
    tras.push(mechas(fora, dentro, 26, 3, [cor[1], cor[2], TINTA], r, { solto: 6 }), mechas(esp(fora), esp(dentro), 26, 3, [cor[1], cor[2], TINTA], r, { solto: 6 }));
  }
  // guia de construção: aparece no esboço e no começo do desenho animado
  if (esboco || animado) poe(guia(), 0, true);
  if (tras.length) poe(tras.join(""), 4.9);

  // ---- pele, pescoço e ombros ----
  poe(`<path d="${area(silhueta)}" fill="url(#${id}p)"/>`
    + P(traco(corpo, 3, { n: 40, r, treme: 0.8 }), TINTA, 0.8) + P(traco(esp(corpo), 2.6, { n: 40, r, treme: 0.8 }), TINTA, 0.7)
    + hachura(d(-pesc + 3), 338, d(pesc - 12), 352, 34, 1.15, 26, r, 0.3, 2) + hachura(d(-pesc + 3), 352, d(pesc - 20), 362, 30, 0.7, 18, r, 0.2, 2)
    + P(traco([[d(-12), 407], [d(-44), 411], [d(-84), 404]], 2.2), TINTA, 0.35) + P(traco([[d(12), 407], [d(44), 411], [d(84), 404]], 2.2), TINTA, 0.35)
    + (m ? P(traco([[d(-9), 378], [d(-3), 385], [d(4), 379]], 2), TINTA, 0.35) : ""), 4);
  // gola
  const gola = t.gola === "v" ? [[d(-pesc - 26), 392], [d(-34), 420], [d(0), 462], [d(34), 420], [d(pesc + 26), 392]] : [[d(-pesc - 32), 395], [d(-46), 421], [d(0), 434], [d(46), 421], [d(pesc + 32), 395]];
  const golaC = curva(gola, 34);
  poe(`<path d="${area([...golaC, [d(ombro * 0.72), 412], [d(ombro), 440], [d(ombro + 8), 520], [d(-ombro - 8), 520], [d(-ombro), 440], [d(-ombro * 0.72), 412]])}" fill="${t.roupa || "#5a2740"}" opacity=".32"/>`
    + P(traco(gola, 3.4, { n: 34 }), TINTA, 0.75) + P(traco(gola.map(([x, y]) => [x, y + 7]), 1.4, { n: 34 }), TINTA, 0.4)
    + hachura(d(-ombro + 10), 430, d(-40), 428, 60, 1.25, 40, r, 0.3, 2.4) + hachura(d(44), 428, d(ombro - 12), 428, 60, 1.25, 40, r, 0.36, 2.4), 4.4);

  // orelhas (só quando o cabelo deixa ver)
  const orelha = ["curto", "raspado", "crespo", "preso", "topete"].includes(t.cabelo);
  if (orelha) {
    const o = [[d(F.bochecha - 2), 214], [d(F.bochecha + 9), 206], [d(F.bochecha + 15), 218], [d(F.bochecha + 12), 240], [d(F.bochecha + 5), 262], [d(F.bochecha - 4), 266]];
    const oc = curva(o, 24);
    poe([oc, esp(oc)].map((x) => `<path d="${area(x)}" fill="url(#${id}p)"/>`).join("") + P(traco(o, 2.6), TINTA, 0.8) + P(traco(esp(o), 2.6), TINTA, 0.8)
      + [0, 1].map((k) => { const q = [[d(F.bochecha + 1), 222], [d(F.bochecha + 8), 218], [d(F.bochecha + 7), 236], [d(F.bochecha + 1), 248]]; return P(traco(k ? esp(q) : q, 1.6), TINTA, 0.45); }).join("")
      + (t.brinco ? [1, -1].map((s) => `<circle cx="${CX + s * (F.bochecha + 1)}" cy="${m ? 268 : 274}" r="${m ? 2.6 : 3.4}" fill="#fff6e6" stroke="${TINTA}" stroke-width=".9"/>`).join("") : ""), 3.8);
  }
  poe(`<path d="${area(contorno)}" fill="url(#${id}p)"/>`
    + P(traco(lado.slice(0, 8), 3.6, { n: 44, ini: 0.7, r, treme: 0.7 }), TINTA, 0.9) + P(traco(esp(lado.slice(0, 8)), 3, { n: 44, ini: 0.7, r, treme: 0.7 }), TINTA, 0.82), 3.2);

  // sombras do rosto
  poe(`<path d="${area(contorno)}" fill="url(#${id}s)"/>` + hachura(d(F.bochecha - 4), 244, d(F.queixo - 8), 322, 30, 2.5, 30, r, 0.2, 1.9) + hachura(d(F.queixo - 8), 312, d(16), F.y - 6, 20, 2.7, 16, r, 0.16, 1.7) + hachura(d(-F.bochecha + 24), 266, d(-F.queixo + 26), 312, 18, 2.5, 11, r, 0.12, 1.7)
    + hachura(d(F.bochecha - 4), 190, d(F.bochecha - 4), 234, 15, 2.6, 9, r, 0.13, 1.7)
    + `<ellipse cx="${d(-47)}" cy="270" rx="32" ry="22" fill="url(#${id}c)" opacity="${m ? 0.45 : 1}"/><ellipse cx="${d(47)}" cy="270" rx="32" ry="22" fill="url(#${id}c)" opacity="${m ? 0.45 : 1}"/>`, 3.7);

  // ---- olhos ----
  const O = OLHOS[t.olhos] || OLHOS.amendoado;
  const ew = m ? 20 : 23.5, ha = O.alto * (m ? 1 : 1.24), hb = O.baixo * (m ? 1.05 : 1.15);
  const olho = (s) => {
    const X = (x) => CX + s * (39 + x), y0 = 228;
    const cima = [[X(-ew), y0 + 2.5], [X(-ew * 0.55), y0 - ha * 0.72], [X(0), y0 - ha], [X(ew * 0.6), y0 - ha * 0.62 - O.canto * 0.35], [X(ew + 1), y0 - O.canto]];
    const baixo = [[X(-ew), y0 + 2.5], [X(-ew * 0.4), y0 + hb * 0.8], [X(ew * 0.15), y0 + hb], [X(ew * 0.65), y0 + hb * 0.6 - O.canto * 0.3], [X(ew + 1), y0 - O.canto]];
    const globo = area([...curva(cima, 20), ...curva(baixo, 20).reverse()]);
    const k = `${id}o${s > 0 ? "d" : "e"}`, ix = X(-0.5) + 0.8, iy = y0 - ha * 0.24, R = m ? 9.6 : 11.2;
    let h = `<clipPath id="${k}"><path d="${globo}"/></clipPath><path d="${globo}" fill="#fff8f0" opacity=".85"/>
      <g clip-path="url(#${k})"><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${R}" fill="${t.iris || "#5a3626"}"/><circle cx="${f1(ix)}" cy="${f1(iy + 2.6)}" r="${f1(R * 0.62)}" fill="#fff" opacity=".2"/>
      <circle cx="${f1(ix)}" cy="${f1(iy)}" r="${R}" fill="none" stroke="${TINTA}" stroke-width="1.7"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(R * 0.43)}" fill="#12070c"/>
      <path d="${traco(cima.map(([x, y]) => [x, y + 2.6]), 6, { n: 20 })}" fill="${TINTA}" opacity=".28"/></g>
      <circle cx="${f1(ix - 2.8)}" cy="${f1(iy - 3)}" r="2.9" fill="#fff"/><circle cx="${f1(ix + 3)}" cy="${f1(iy + 3.2)}" r="1" fill="#fff" opacity=".8"/>`;
    h += P(traco(cima, m ? 3.4 : 4.6, { n: 26, ini: 0.25, fim: 0.45 }), TINTA) + P(traco(baixo.slice(1), 1.5, { n: 20 }), TINTA, 0.55);
    h += P(traco(cima.map(([x, y], i) => [x + s * 1.2, y - (i === 0 ? 4 : i === 4 ? 5 : 6.2)]), 1.5, { n: 20 }), TINTA, 0.5);
    h += P(traco([[X(-ew * 0.7), y0 + hb + 6], [X(0), y0 + hb + 9], [X(ew * 0.7), y0 + hb + 5]], 1.3), TINTA, 0.2);
    if (!m) for (let i = 0; i < 8; i++) {
      const q = 0.42 + i * 0.075, c = curva(cima, 40)[Math.round(q * 40)], l = 4 + i * 0.85;
      h += P(traco([[c[0], c[1]], [c[0] + s * l * 0.3, c[1] - l * 0.62], [c[0] + s * l * (0.4 + i * 0.08), c[1] - l * 0.95 + i * 0.25]], 1.7, { n: 8, ini: 0.9, fim: 0.05 }), TINTA, 0.9);
    }
    return h;
  };
  poe(olho(-1) + olho(1), 0.4, true);

  // ---- sobrancelhas ----
  const sb = t.sobrancelha ?? 0.5, sy = m ? 203 : 199;
  const sobr = (s) => {
    const X = (x) => CX + s * x, arcoS = m ? 5 + sb * 4 : 9 + sb * 5;
    const pts = [[X(m ? 15 : 18), sy + 3], [X(33), sy - arcoS * 0.55], [X(52), sy - arcoS], [X(m ? 71 : 70), sy + 1]];
    let h = P(traco(pts, (m ? 7 : 4.4) + sb * 3, { n: 20, ini: 0.55, fim: 0.08 }), t.cor === "preto" ? cor[0] : TINTA, 0.72);
    const c = curva(pts, 22);
    for (let i = 0; i < 19; i++) { const [x, y] = c[i]; const l = (m ? 8 : 6) * (1 - i / 34); h += P(traco([[x - s * 1.5, y + 3], [x + s * 1.4, y - 1], [x + s * (2.5 + i * 0.2), y + 2.6 - l]], 1.4, { n: 8, fim: 0.05 }), cor[0], 0.75); }
    return h;
  };
  poe(sobr(-1) + sobr(1), 1.2, true);

  // ---- nariz ----
  const nz = 11 + (t.nariz ?? 0.5) * 7 + (m ? 2 : 0), ny = 284;
  poe(P(traco([[d(11), 214], [d(8), 236], [d(10), 262], [d(nz * 0.75), ny - 10]], 1.9, { ini: 0.1 }), TINTA, 0.38) + hachura(d(7), 238, d(9), 268, 7, 2.4, 9, r, 0.14, 1.4)
    + [1, -1].map((s) => P(traco([[CX + s * (nz + 1), ny - 12], [CX + s * (nz + 4), ny - 3], [CX + s * nz, ny + 2]], 2.2), TINTA, s > 0 ? 0.75 : 0.55)
      + P(traco([[CX + s * (nz - 3), ny + 1], [CX + s * (nz * 0.5), ny - 2.5], [CX + s * 3.6, ny + 2.5]], 3.6, { ini: 0.3, fim: 0.1 }), TINTA, 0.85)).join("")
    + P(traco([[d(-5), ny + 3], [d(0), ny + 5], [d(5), ny + 3]], 1.9), TINTA, 0.5)
    + `<ellipse cx="${d(-2)}" cy="${ny - 13}" rx="4" ry="5.5" fill="#fff" opacity=".34"/>` + P(traco([[d(-3), 222], [d(-3), 244], [d(-3), 264]], 3.6), "#fff", 0.2), 1.8, true);

  // ---- boca ----
  const lb = t.labios ?? 0.5, by = m ? 317 : 315, bw = (m ? 27 : 25.5) + lb * 3, sr = 3.4 + (t.sorriso ?? 0.5) * 4.6;
  const ls = (m ? 4.5 : 6.5) + lb * 4, li = (m ? 7 : 9.5) + lb * 5;
  const meio = [[d(-bw), by - sr], [d(-bw * 0.5), by - 0.5], [d(-4), by - 1.8], [d(0), by + 0.4], [d(4), by - 1.8], [d(bw * 0.5), by - 0.5], [d(bw), by - sr]];
  const arcoL = [[d(-bw), by - sr], [d(-bw * 0.52), by - ls * 0.78], [d(-5.5), by - ls], [d(0), by - ls + 2.6], [d(5.5), by - ls], [d(bw * 0.52), by - ls * 0.78], [d(bw), by - sr]];
  const labI = [[d(-bw + 3), by - sr + 2], [d(-bw * 0.55), by + li * 0.72], [d(0), by + li], [d(bw * 0.55), by + li * 0.72], [d(bw - 3), by - sr + 2]];
  const lc = m ? "#96454c" : "#a82f4c";
  poe(P(area([...curva(arcoL, 30), ...curva(meio, 30).reverse()]), lc, m ? 0.4 : 0.7) + P(area([...curva(meio, 30), ...curva(labI, 30).reverse()]), lc, m ? 0.3 : 0.55)
    + P(traco(meio, 3.2, { n: 34, ini: 0.6, fim: 0.6 }), TINTA, 0.95) + P(traco(arcoL.slice(1, 6), 1.3, { n: 26 }), TINTA, 0.45) + P(traco(labI.slice(1, 4), 2, { n: 20 }), TINTA, 0.5)
    + `<ellipse cx="${d(-3)}" cy="${f1(by + li * 0.55)}" rx="8" ry="2.4" fill="#fff" opacity=".42"/>` + hachura(d(-12), by + li + 4, d(8), by + li + 4, 8, 0.5, 7, r, 0.17, 1.6)
    + P(traco([[d(-3.5), ny + 9], [d(-4), by - ls - 5]], 1.2), TINTA, 0.16) + P(traco([[d(3.5), ny + 9], [d(4), by - ls - 5]], 1.2), TINTA, 0.22)
    + [1, -1].map((s) => P(traco([[CX + s * (bw + 3), by - sr - 4], [CX + s * (bw + 5), by - sr], [CX + s * (bw + 2), by - sr + 4]], 1.7), TINTA, 0.4)).join(""), 2.4);

  // ---- barba ----
  if (m && t.barba) {
    const cheia = t.barba > 1;
    let h = "";
    const den = cheia ? 620 : 300;
    for (let i = 0, k = 0; i < den * 8 && k < den; i++) {
      const x = (r() - 0.5) * 2 * (F.bochecha - 1), y = mix(262, F.y + 3, r()), ax = Math.abs(x);
      const borda = y > F.y - 47 ? mix(F.queixo, F.ponta * 0.75, ((y - (F.y - 47)) / 50) ** 1.35) : mix(F.bochecha, F.queixo, Math.max(0, (y - 236) / (F.y - 283)));
      if (ax > borda + 1) continue;
      const bigode = y > ny + 7 && y < by - ls + 1 && ax < bw + 7;
      const rosto = y > 268 + (borda - ax) * 1.5 && !(ax < bw + 2 && y < by + li + 5 && y > ny + 6);
      if (!bigode && !rosto) continue;
      k++;
      const l = cheia ? 7 + r() * 5 : 3 + r() * 2.5, s = Math.sign(x) || 1;
      h += P(traco([[x + CX, y], [x + CX + s * (bigode ? l * 0.5 : 0.8), y + l * 0.5], [x + CX + s * (bigode ? l * 0.9 : -0.8), y + l * (bigode ? 0.7 : 1)]], cheia ? 1.7 : 1.2, { n: 5, fim: 0.05 }), [cor[0], cor[1], TINTA][Math.floor(r() * 3)], cheia ? 0.75 : 0.5);
    }
    poe(h, 5.8);
  }
  if (t.sardas) {
    let h = "";
    for (let i = 0; i < 34; i++) { const s = r() < 0.5 ? -1 : 1; h += `<circle cx="${f1(CX + s * (8 + r() * 46))}" cy="${f1(256 + r() * 24)}" r="${f1(0.6 + r() * 0.8)}" fill="#7a3a26" opacity=".45"/>`; }
    poe(h, 4.2);
  }

  // ---- cabelo da frente ----
  const fr = [], cs = [cor[1], cor[2], cor[1], TINTA];
  const laterais = () => {
    for (const s of [1, -1]) {
      const X = (x) => CX + s * x;
      const A = [[X(58), 104], [X(80), 134], [X(87), 172], [X(83), 212]], B = [[X(50), 128], [X(66), 146], [X(74), 176], [X(77), 210]];
      fr.push(P(area([...curva(A, 20), ...curva(B, 20).reverse()]), cor[0], 0.88), mechas(A, B, 22, 2, cs, r, { solto: 2, op: 0.7 }));
    }
  };
  if (["liso", "ondulado", "chanel", "medio"].includes(t.cabelo)) {
    // risca um pouco para o lado, com duas cortinas de cabelo
    const px = -16, fim = t.cabelo === "chanel" ? 316 : t.cabelo === "medio" ? 330 : 440;
    const lad = (s) => {
      const X = (x) => CX + px + s * x, o = -s * px;
      const fora = [[X(0), 68], [X(38 - o * 0.4), 72], [X(74 + o * 0.6), 94], [X(97 + o), 138], [X(104 + o), 196], [X(103 + o), 250], [X(104 + o), mix(250, fim, 0.5)], [X(98 + o), fim]];
      const den = [[X(0), 112], [X(18), 124], [X(42 + o * 0.4), 148], [X(61 + o * 0.8), 184], [X(71 + o), 220], [X(75 + o), 258], [X(78 + o), mix(256, fim, 0.5)], [X(88 + o), fim + 4]];
      const w = (p) => p.map(([x, y], i) => [x + (i > 4 ? Math.sin(i * 2.1 + s) * onda * 0.8 : 0), y]);
      const [A, B] = [w(fora), w(den)];
      return P(area([...curva(A, 40), ...curva(B, 40).reverse()]), cor[0]) + mechas(A, B, 40, 3.2, cs, r, { solto: 3, op: 0.85 }) + P(traco(B, 2.6, { n: 40 }), TINTA, 0.7);
    };
    fr.push(lad(1), lad(-1));
  } else if (t.cabelo === "preso") {
    for (const s of [1, -1]) {
      const X = (x) => CX + s * x;
      const A = [[X(-4), 72], [X(46), 78], [X(80), 112], [X(88), 166], [X(84), 206]], B = [[X(-4), 126], [X(30), 133], [X(56), 152], [X(70), 178], [X(77), 208]];
      fr.push(P(area([...curva(A, 30), ...curva(B, 30).reverse()]), cor[0]), mechas(A, B, 30, 2.8, cs, r, { solto: 2.5, op: 0.85 }));
      fr.push(mechas([[X(66), 160], [X(84), 210], [X(82), 260], [X(90), 312]], [[X(70), 164], [X(90), 212], [X(90), 262], [X(98), 304]], 6, 2.6, cs, r, { solto: 5 }));
    }
  } else if (t.cabelo === "cacheado" || t.cabelo === "crespo") {
    const c = t.cabelo === "cacheado", y0 = m ? 132 : 138;
    const borda = m ? [[d(-80), 196], [d(-76), 152], [d(-48), y0 + 6], [d(0), y0], [d(48), y0 + 6], [d(76), 152], [d(80), 196]]
      : [[d(-86), 236], [d(-80), 168], [d(-50), y0 + 10], [d(0), y0], [d(50), y0 + 10], [d(80), 168], [d(86), 236]];
    const topo = [[d(-86), 180], [d(-70), 118], [d(-36), 88], [d(0), 80], [d(36), 88], [d(70), 118], [d(86), 180]];
    if (m) laterais();
    if (c && m) {
      const alto = [[d(-80), 196], [d(-82), 150], [d(-70), 104], [d(-38), 74], [d(0), 64], [d(40), 72], [d(72), 104], [d(83), 150], [d(80), 196]];
      fr.push(`<g fill="${cor[0]}">${nuvem(alto.slice(1, 8), 11, r)}${P(area([...curva(alto, 30), ...curva(borda, 30).reverse()]), cor[0])}${nuvem(borda.slice(1, 6), 12, r)}</g>`);
      fr.push(cachos((x, y) => y < 142 + (Math.abs(x - CX) / 84) ** 3 * 50 && ((x - CX) / 92) ** 2 + ((y - 156) / 100) ** 2 < 1, [d(-100), 48, d(100), 160], 150, 11, cs, r, 0.95));
    } else {
      fr.push(`<g fill="${cor[0]}">${P(area([...curva(topo, 30), ...curva(borda, 30).reverse()]), cor[0])}${nuvem(borda, c ? 12 : 6, r)}</g>`);
      const dentroF = (x, y) => { const q = Math.min(1, Math.abs(x - CX) / 86); return y < y0 + 5 + q ** 6 * (m ? 56 : 84) && ((x - CX) / 92) ** 2 + ((y - 176) / 98) ** 2 < 1; };
      fr.push(cachos(dentroF, [d(-92), 76, d(92), m ? 196 : 236], c ? 110 : m ? 150 : 190, c ? 11 : 5, cs, r, 0.9));
    }
  } else if (t.cabelo === "raspado") {
    const topo = [[d(-83), 200], [d(-82), 150], [d(-62), 112], [d(-30), 95], [d(0), 91], [d(30), 95], [d(62), 112], [d(82), 150], [d(83), 200]];
    const bd = [[d(-77), 200], [d(-72), 170], [d(-58), 150], [d(-30), 141], [d(0), 139], [d(30), 141], [d(58), 150], [d(72), 170], [d(77), 200]];
    fr.push(P(area([...curva(topo, 40), ...curva(bd, 40).reverse()]), cor[0], 0.72));
    const [a, b] = [curva(topo, 90), curva(bd, 90)];
    for (let i = 0; i < 520; i++) { const k = Math.floor(r() * 90), q = r(); const x = mix(a[k][0], b[k][0], q), y = mix(a[k][1], b[k][1], q); fr.push(P(traco([[x, y], [x + (x - CX) * 0.012, y + 1.6], [x + (x - CX) * 0.02, y + 3.2]], 1.2, { n: 4 }), cs[Math.floor(r() * 4)], 0.6)); }
  } else {
    // curto e topete: laterais baixas e volume penteado para o lado
    const alto = t.cabelo === "topete" ? 20 : 0;
    laterais();
    const A = [[d(-64), 138], [d(-74), 104 - alto * 0.3], [d(-46), 74 - alto], [d(6), 62 - alto], [d(56), 76 - alto * 0.6], [d(82), 122]];
    const B = [[d(-62), 152], [d(-46), 144], [d(-20), 139], [d(14), 139], [d(48), 142], [d(73), 154]];
    fr.push(P(area([...curva(A, 40), ...curva(B, 40).reverse()]), cor[0]));
    fr.push(mechas([[d(-62), 136], [d(-66), 108 - alto * 0.3], [d(-38), 80 - alto], [d(10), 68 - alto], [d(58), 82 - alto * 0.6], [d(80), 122]], [[d(-58), 150], [d(-40), 142], [d(-14), 135], [d(20), 134], [d(52), 139], [d(72), 152]], 46, 3.4, cs, r, { solto: 5, op: 0.9 }));
    fr.push(mechas([[d(-50), 130], [d(-30), 130], [d(0), 138], [d(24), 150]], [[d(-20), 112], [d(8), 114], [d(38), 128], [d(62), 150]], 12, 3, cs, r, { solto: 5, op: 0.9 }));
  }
  poe(fr.join(""), 5.2);

  if (t.oculos) {
    const aro = (s) => `<rect x="${CX + s * 39 - 27}" y="205" width="54" height="44" rx="19" fill="#fff" fill-opacity=".1" stroke="${TINTA}" stroke-width="2.8"/>`;
    poe(aro(-1) + aro(1) + P(traco([[d(-13), 222], [d(0), 217], [d(13), 222]], 3), TINTA) + [1, -1].map((s) => P(traco([[CX + s * 66, 218], [CX + s * 74, 216], [CX + s * 82, 219]], 2.8), TINTA)).join(""), 6.2);
  }

  const corpoSVG = camadas.map(({ html, seg }) => animado ? `<g class="passo" style="--s:${seg}s">${html}</g>` : `<g>${html}</g>`).join("");
  const grao = Array.from({ length: 90 }, () => `<circle cx="${f1(r() * 400)}" cy="${f1(r() * 500)}" r="${f1(0.4 + r() * 0.8)}"/>`).join("");
  return `<svg class="retrato" xmlns="http://www.w3.org/2000/svg" viewBox="36 26 328 410" role="img" aria-label="Retrato a lápis">
    <defs>
      <radialGradient id="${id}f" cx="50%" cy="44%" r="75%"><stop offset="0" stop-color="#fbf3e8"/><stop offset=".6" stop-color="#f1dfd0"/><stop offset="1" stop-color="#d3aaa6"/></radialGradient>
      <linearGradient id="${id}p" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="${pele[0]}"/><stop offset=".55" stop-color="${pele[1]}"/><stop offset="1" stop-color="${pele[2]}"/></linearGradient>
      <radialGradient id="${id}s" cx="38%" cy="48%" r="68%"><stop offset=".5" stop-color="#8a4a4a" stop-opacity="0"/><stop offset="1" stop-color="#8a4a4a" stop-opacity=".34"/></radialGradient>
      <radialGradient id="${id}c"><stop offset="0" stop-color="#d9536f" stop-opacity=".34"/><stop offset="1" stop-color="#d9536f" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfd0" stop-opacity="0"/><stop offset="1" stop-color="#e2c3b8"/></linearGradient>
    </defs>
    <rect width="400" height="500" fill="url(#${id}f)"/>
    <g fill="${TINTA}" opacity=".13">${grao}</g>
    <g transform="rotate(${t.giro ?? -3} 200 340)">${corpoSVG}</g>
    <rect y="396" width="400" height="44" fill="url(#${id}b)"/>
  </svg>`;
}
