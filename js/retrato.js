// Retrato em lápis de cor. O rosto é um relevo (um mapa de alturas) iluminado ponto a ponto, com luz macia;
// olhos, cabelo e barba são riscos por cima. Tudo é calculado no aparelho, sem imagem pronta.
// Os traços chegam de alma.js, que os tira do mapa da pessoa.

export const LARG = 656, ALT = 820; // 304 x 380 unidades
const S = 2.16, OX = 48, OY = 40, CX = 200;
// Pele: luz, meio-tom e sombra. Sempre quente, para o rosto ter vida.
const PELES = [
  [[254, 232, 218], [240, 192, 168], [186, 116, 96]], [[250, 219, 196], [230, 176, 145], [166, 100, 78]], [[238, 197, 162], [210, 152, 114], [142, 86, 60]],
  [[212, 158, 118], [178, 120, 82], [112, 66, 44]], [[174, 120, 86], [138, 88, 60], [80, 46, 34]],
];
const RUBOR = [[238, 134, 126], [232, 122, 110], [214, 104, 86], [184, 84, 64], [150, 66, 54]];
const LABIO = [[206, 92, 98], [200, 86, 90], [184, 76, 78], [158, 64, 64], [132, 54, 56]];
const ROUPAS = [[150, 58, 82], [70, 90, 128], [122, 134, 108], [238, 226, 210], [62, 58, 74], [74, 122, 122]];
const IRIS_CLARA = [[126, 146, 104], [112, 146, 168], [172, 128, 70]], IRIS_ESCURA = [[112, 66, 36], [88, 50, 30], [130, 80, 42]];
// Cabelo: fio, brilho, cobertura e quanto de brilho.
const CABELOS = { preto: [[44, 30, 32], [140, 108, 100], 0.95, 0.08], castanho: [[80, 47, 31], [188, 132, 90], 0.92, 0.3], ruivo: [[134, 58, 30], [230, 146, 88], 0.88, 0.45], mel: [[136, 90, 48], [240, 200, 138], 0.85, 0.6] };
const ESCURO = [58, 34, 32];
let TI = ESCURO, LZ = [255, 250, 240]; // cor do risco e cor do brilho em uso

/** Gerador de números repetível: o mesmo mapa dá sempre o mesmo rosto. */
export function sorteio(semente) {
  let s = (Math.abs(Math.trunc(semente)) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const mix = (a, b, t) => a + (b - a) * t;
const lim = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (x, y, cx, cy, sx, sy) => { const a = (x - cx) / sx, b = (y - cy) / sy, q = a * a + b * b; return q > 12 ? 0 : Math.exp(-q / 2); };

/** Curva suave que passa pelos pontos. */
function curva(p, n = 24) {
  const out = [], g = (i) => p[lim(i, 0, p.length - 1)], total = p.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * total, i = Math.min(total - 1, Math.floor(u)), t = u - i;
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)));
  }
  return out;
}

/** Medidas do rosto a partir dos traços. */
function medidas(t) {
  const m = t.sexo === "m", v = Math.max(0, Math.min(1, ((t.idade || 30) - 24) / 42)); // 0 aos 24, 1 aos 66
  const F = { marcado: [2, 0.5, 2], fino: [-4, -0.45, 3], suave: [0, 0, 0], redondo: [3, 0.25, -4] }[t.rosto] || [0, 0, 0];
  return {
    m, v, meia: (m ? 80 : 78.5) + F[0], quad: (m ? 3.9 : 2.85) + F[1] + v * 0.3, queixo: (m ? 355 : 347) + F[2],
    giro: (t.semente || 1) % 2 ? 1 : -1, nariz: 0.8 + (t.nariz ?? 0.5) * 0.34 + (m ? 0.14 : 0), labio: (t.labios ?? 0.5) - v * 0.45,
    boca: (m ? 28.5 : 27.5) + (t.labios ?? 0.5) * 2.5, sorriso: t.sorriso ?? 0.5, ex: m ? 34.5 : 35.5, hw: m ? 17.6 : 19.6, ey: 224,
  };
}
/** Meia largura do rosto na altura y. */
function meiaLargura(M, y) {
  if (y < 190) { const q = (190 - y) / 103; return q >= 1 ? 0 : M.meia * Math.sqrt(1 - q ** 2.3); }
  const q = (y - 190) / (M.queixo - 190);
  return q >= 1 ? 0 : M.meia * (1 - q ** M.quad) ** 0.53;
}
const linhaBoca = (M, x) => { const q = Math.abs(x) / M.boca; return 310.5 - q ** 2.4 * (4.4 + M.sorriso * 3.4) + (q < 0.22 ? 0.9 * (1 - q / 0.22) : 0) + 0.5; };
const labioCima = (M, x) => { const q = Math.min(1, Math.abs(x) / M.boca), h = (M.m ? 5 : 7.2) + M.labio * 3.4; return linhaBoca(M, x) - h * (1 - q ** 1.7) + (1 - Math.min(1, Math.abs(x) / 5)) * 1.7; };
const labioBaixo = (M, x) => { const q = Math.min(1, Math.abs(x) / (M.boca - 2)), h = (M.m ? 7 : 9.4) + M.labio * 4; return linhaBoca(M, x) + h * (1 - q ** 2.1) ** 0.85; };

/** Relevo do rosto: altura de cada ponto, com nariz, órbitas, boca, queixo e marcas da idade. */
export function relevo(t) {
  const M = medidas(t), { m, v } = M;
  const z = new Float32Array(LARG * ALT), dentro = new Float32Array(LARG * ALT);
  const gx = M.giro * 2.6, gn = M.giro * 4.6, alto = (M.queixo - 87) / 2, meio = (M.queixo + 87) / 2;
  const magro = t.rosto === "fino" || t.rosto === "marcado" ? 1 : 0.35;
  for (let j = 0; j < ALT; j++) {
    const y = j / S + OY;
    const w = meiaLargura(M, y);
    if (!w) continue;
    const vy = Math.abs((y - meio) / alto) ** 5;
    for (let i = Math.max(0, Math.floor((CX - w - 1 - OX) * S)); i <= Math.min(LARG - 1, (CX + w + 1 - OX) * S); i++) {
      const x0 = i / S + OX - CX, u = Math.abs(x0) / w;
      if (u >= 1) continue;
      const k = j * LARG + i, x = x0 - gx, a = Math.abs(x), xn = x0 - gn, an = Math.abs(xn);
      let h = 72 * (w / M.meia) ** 0.62 * Math.sqrt(1 - u ** 2.3) - vy * 9;
      h += gauss(x, y, 0, 158, 40, 26) * 3; // testa
      h -= gauss(a, y, M.ex, 220, 18, 11) * (m ? 7.4 : 5.6); // órbita
      h -= gauss(a, y, 17, 217, 6, 10) * 4;
      h += gauss(a, y, 36, m ? 203 : 201, 20, 6.5) * (m ? 3.8 : 1.8); // arco da sobrancelha
      h += gauss(a, y, M.ex, 224.5, 14, 8.4) * 6.6; // globo do olho
      h += gauss(a, y, 48, 250, 17, 12) * (4.4 + magro * 1.4); // maçã do rosto
      h -= gauss(a, y, 47, 289, 13, 20) * (0.6 + magro * 1.3 + v * 0.7); // face
      h += gauss(a, y, 27, 268, 15, 12) * (2.2 + v * 0.8);
      // nariz
      const q = lim((y - 204) / 68), corpo = suave(196, 212, y) * (1 - suave(275, 284, y));
      h += corpo * mix(3, m ? 9.5 : 7.8, q ** 1.5) * Math.exp(-((xn / (mix(6.6, 10.4, q) * M.nariz)) ** 2) / 2);
      h += gauss(xn, y, 0, 270, 8.6 * M.nariz, 7.6) * (m ? 7.4 : 6.6);
      h += gauss(an, y, 12.2 * M.nariz, 274, 5, 5.6) * 6;
      h -= gauss(an, y, 18 * M.nariz, 269, 3, 6) * 1.2;
      // boca e queixo
      h += gauss(x, y, 0, 308, 30, 20) * 5;
      const yb = linhaBoca(M, x);
      h += gauss(a, y, 6.5, yb - 4, 9, 2.8) * (2.4 + M.labio * 1.6);
      h += gauss(x, y, 0, yb + 6, 13.5, 3.9) * (4.2 + M.labio * 2.6);
      if (a < M.boca + 1) h -= 3.6 * Math.exp(-(((y - yb) / 1.25) ** 2)) * (1 - (a / (M.boca + 1)) ** 4);
      h -= gauss(a, y, M.boca + 1.5, yb - 0.5, 3.4, 3.6) * 3.2;
      h -= gauss(x, y, 0, yb + 16.5 + M.labio * 2, 15, 3.4) * 4.2;
      h += gauss(x, y, 0, M.queixo - 13, m ? 17 : 12.5, 9) * (m ? 6.8 : 4.6);
      h += gauss(a, y, 38, M.queixo - 32, 12, 12) * v * 3.4; // papada lateral
      z[k] = h; dentro[k] = Math.min(1, (1 - u) * w * 0.9);
    }
  }
  // sulcos: linhas finas cavadas no relevo
  const g = new Float32Array(LARG * ALT);
  const sulco = (pts, fundo, larg, x0 = gx) => {
    if (fundo < 0.05) return;
    const c = curva(pts, 60), R = Math.ceil(larg * S * 2.6);
    c.forEach(([x, y], n) => {
      const f = fundo * Math.sin(Math.PI * (0.06 + (0.88 * n) / 60)) ** 0.6, px = (CX + x + x0 - OX) * S, py = (y - OY) * S;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const X = Math.round(px) + i, Y = Math.round(py) + j;
        if (X < 0 || Y < 0 || X >= LARG || Y >= ALT) continue;
        const d2 = ((X - px) ** 2 + (Y - py) ** 2) / (larg * S) ** 2, val = f * Math.exp(-d2 / 1.4), k = Y * LARG + X;
        if (val > g[k]) g[k] = val;
      }
    });
  };
  const r = sorteio((t.semente || 1) + 31), j = () => (r() - 0.5) * 2;
  sulco([[0, 287], [0, 294], [0, 301]], 1.1, 2.8);
  for (const s of [1, -1]) {
    sulco([[s * 19, 268], [s * 29, 281], [s * (M.boca + 9), 303]], 0.3 + M.sorriso * 0.5 + v * 1.3, 3.8);
    sulco([[s * (M.boca + 2), 314], [s * (M.boca + 5), 324], [s * (M.boca + 4), 336]], v * 0.35, 3.4);
    sulco([[s * 21, 233], [s * 30, 240], [s * 44, 237]], 0.2 + v * 0.95, 3); // sob os olhos
    sulco([[s * 19, 230], [s * 24, 241], [s * 35, 249]], v * 0.6, 3.6);
    for (let i = 0; i < 3; i++) sulco([[s * 53, 222 + i * 3.4], [s * 58, 221 + i * 5 + j()], [s * 64, 219 + i * 7.5 + j() * 2]], Math.max(0, v - 0.25) * 1.3, 1.1);
    sulco([[s * 5, 197], [s * 4.6, 205], [s * 6, 211]], 0, 1.8);
  }
  for (let i = 0; i < 4; i++) { const y = 153 + i * 11; sulco([[-40 + j() * 5, y + 2 + j()], [-14, y - 1.5 + j()], [12, y - 1 + j()], [38 + j() * 5, y + 2 + j()]], Math.max(0, v - 0.35) * 0.7 * (i === 3 ? 0.6 : 1), 1.8); }
  for (let k = 0; k < z.length; k++) if (dentro[k]) z[k] -= g[k];
  // amacia o relevo sem comer a borda
  const b = borra(z, 2), p = borra(dentro.map((d) => (d ? 1 : 0)), 2);
  for (let k = 0; k < z.length; k++) if (dentro[k] >= 1) z[k] = b[k] / p[k];
  return { z, dentro, M };
}

function borra(a, raio, LG = LARG, AL = ALT) { // média móvel nas duas direções
  let src = a;
  for (const [passo, n, outro, m] of [[1, LG, LG, AL], [LG, AL, 1, LG]]) {
    const d = new Float32Array(a.length);
    for (let l = 0; l < m; l++) {
      let soma = 0; const b = l * outro;
      for (let i = -raio; i < n; i++) {
        if (i + raio < n) soma += src[b + (i + raio) * passo];
        if (i - raio - 1 >= 0) soma -= src[b + (i - raio - 1) * passo];
        if (i >= 0) d[b + i * passo] = soma / (2 * raio + 1);
      }
    }
    src = d;
  }
  return src;
}

const tela = () => Object.assign(document.createElement("canvas"), { width: LARG, height: ALT });
function pincel(cv) { const c = cv.getContext("2d"); c.setTransform(S, 0, 0, S, -OX * S, -OY * S); c.lineCap = c.lineJoin = "round"; return c; }
const cinza = (a, cor = TI) => `rgba(${cor},${lim(a).toFixed(3)})`;
/** Cores do cabelo, já com os fios brancos da idade. */
function corCabelo(t) {
  const [f, l, tom, claro] = CABELOS[t.cor] || CABELOS.castanho, g = t.grisalho || 0, m = (a, b, q) => a.map((v, i) => Math.round(mix(v, b[i], q)));
  return { fio: m(f, [132, 122, 118], g * 0.75), brilho: m(l, [236, 230, 224], g), tom, claro: claro + g * 0.45 };
}

/** Ruído de papel e de riscos diagonais. */
function texturas(r) {
  const N = 256, a = new Float32Array(N * N);
  for (let i = 0; i < a.length; i++) a[i] = r();
  const le = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, p = (i, j) => a[((yi + j) & 255) * N + ((xi + i) & 255)];
    return mix(mix(p(0, 0), p(1, 0), fx), mix(p(0, 1), p(1, 1), fx), fy);
  };
  return { grao: (i, j) => 0.6 * le(i * 0.62, j * 0.62) + 0.4 * le(i * 0.21 + 40, j * 0.21), risco: (i, j) => 0.65 * le((i * 0.8 + j * 0.6) * 0.42, (j * 0.8 - i * 0.6) * 0.045) + 0.35 * le((i * 0.8 + j * 0.6) * 0.95 + 9, (j * 0.8 - i * 0.6) * 0.07) };
}

/** Camada de tom: luz e sombra do rosto, do pescoço, da roupa e do fundo. */
function camadaTom(t, R, tex) {
  const { z, dentro, M } = R, { m, v } = M;
  const cv = tela(), ctx = cv.getContext("2d"), img = ctx.createImageData(LARG, ALT), px = img.data;
  const zb = borra(z, 15), zb2 = borra(z, 5);
  const L = [-0.34, -0.44, 0.83], pele = t.pele ?? 0, P = PELES[pele], gx = M.giro * 2.6, gn = M.giro * 4.6;
  // sombra projetada (nariz, testa, lábio), em meia resolução
  const HL = LARG / 2, HA = ALT / 2, som = new Float32Array(HL * HA);
  for (let j = 0; j < HA; j++) for (let i = 0; i < HL; i++) {
    const k = j * 2 * LARG + i * 2;
    if (!dentro[k]) continue;
    let mx = 0;
    for (let n = 2; n < 26; n++) {
      const X = Math.round(i * 2 + L[0] * n * 2.4), Y = Math.round(j * 2 + L[1] * n * 2.4);
      if (X < 0 || Y < 0) break;
      const kk = Y * LARG + X;
      if (!dentro[kk]) break;
      const d = z[kk] - (z[k] + (L[2] / 1.0) * n * 1.2 * 1.05);
      if (d > mx) mx = d;
    }
    som[j * HL + i] = Math.min(1, mx / 3.2);
  }
  const sg = borra(borra(som, 3, HL, HA), 2, HL, HA);
  const somb = (i, j) => sg[Math.min(HA - 1, j >> 1) * HL + Math.min(HL - 1, i >> 1)];

  const pesc = m ? 47 : 33.5, omb = m ? 172 : 140, topoRoupa = t.gola === "v" ? 62 : 34, roupa = ROUPAS[(t.semente || 1) % 6], fio = corCabelo(t).fio;
  const cor = [0, 0, 0], sob = [0, 0, 0];
  const carne = (o, s) => { for (let q = 0; q < 3; q++) o[q] = s < 0 ? mix(P[0][q], 255, Math.min(0.6, -s * 1.7)) : s < 0.4 ? mix(P[0][q], P[1][q], s / 0.4) : mix(P[1][q], P[2][q], Math.min(1.12, (s - 0.4) / 0.5)); };
  const tinge = (o, c, q) => { q = lim(q); for (let n = 0; n < 3; n++) o[n] = mix(o[n], c[n], q); };
  for (let j = 0; j < ALT; j++) for (let i = 0; i < LARG; i++) {
    const k = j * LARG + i, x0 = i / S + OX - CX, y = j / S + OY, a0 = Math.abs(x0), D = dentro[k], A = lim(D * 1.4);
    const lapis = 1 - (tex.grao(i, j) - 0.5) * 0.05 - (tex.risco(i, j) - 0.5) * 0.09;
    let sa = 0;
    if (D > 0) {
      const dx = (z[Math.min(k + 1, z.length - 1)] - z[k - 1]) * 0.5 * S, dy = (z[Math.min(k + LARG, z.length - 1)] - z[Math.max(0, k - LARG)]) * 0.5 * S;
      const n = 1 / Math.sqrt(dx * dx + dy * dy + 1), luz = Math.max(0, (-dx * L[0] - dy * L[1] + L[2]) * n);
      const oc = lim((zb[k] - z[k]) * 0.03, -0.05, 0.22) + lim((zb2[k] - z[k]) * 0.07, -0.06, 0.3);
      let e = (1 - luz ** 0.9) * 0.74 + oc * 0.62 + somb(i, j) * 0.09 - Math.max(0, luz - 0.965) * (pele > 2 ? 5 : 3);
      const x = x0 - gx, a = Math.abs(x), xn = x0 - gn, an = Math.abs(xn), cs = labioCima(M, x), cb = labioBaixo(M, x), yb = linhaBoca(M, x);
      e += (1 - D) * (x0 > 0 ? 0.2 : 0.1);
      carne(cor, e);
      tinge(cor, RUBOR[pele], gauss(a, y, 47, 254, 18, 12) * (m ? 0.2 : 0.29) + gauss(xn, y, 0, 270, 9, 8) * 0.16 + gauss(x, y, 0, M.queixo - 12, 14, 8) * 0.1);
      // lábios
      if (a < M.boca && y > cs - 1.6 && y < cb + 1.6) {
        const q = suave(cs - 1.5, cs + 1.2, y) * (1 - suave(cb - 1.6, cb + 1.5, y)) * (1 - (a / M.boca) ** 7), cima = y < yb;
        tinge(cor, LABIO[pele], q * (m ? 0.4 : 0.64));
        tinge(cor, ESCURO, q * (cima ? 0.13 : 0.02));
        if (!cima) tinge(cor, [255, 236, 228], q * gauss(x, y, -5, yb + 4.8 + M.labio, 8, 2) * (m ? 0.22 : 0.42));
      }
      if (a < M.boca + 1.5) tinge(cor, [112, 44, 46], 0.62 * Math.exp(-(((y - yb) / 0.95) ** 2)) * (1 - (a / (M.boca + 1.6)) ** 5));
      // narinas
      tinge(cor, [112, 58, 50], gauss(an, y, 7 * M.nariz, 279.6 - (an - 7) * 0.12, 3.5 * M.nariz, 1.4) * 0.6 + gauss(an, y, 15.8 * M.nariz, 277, 1.7, 4) * 0.12);
      // barba por fazer
      if (m && t.barba) {
        const w = meiaLargura(M, y), jaw = suave(0, 1, (y - 262 - (w - a0) * 0.55) / 26), big = gauss(a, y, 11, 299, 15, 6.5) * 1.2;
        const boca = a < M.boca + 2 && y > cs - 2 && y < cb + 2 ? 0 : 1;
        tinge(cor, fio, Math.min(1, jaw * suave(250, 285, y) + big) * boca * (t.barba > 1 ? 0.42 : 0.2) * (0.7 + tex.grao(i * 1.7, j * 1.7) * 0.6));
      }
    }
    if (A < 1) {
      const jaw = meiaLargura(M, y) - 1.6 >= a0 && y < M.queixo - 1.6;
      const abre = y > 356 ? ((y - 356) / 34) ** 2.4 * 30 : 0, wp = pesc + abre + (y < 345 ? (345 - y) * 0.05 : 0);
      const linhaO = 386 + 46 * lim((a0 - pesc) / (omb - pesc)) ** 0.75 - (m ? 5 : 0);
      const noPesc = a0 < wp && y < linhaO + 6, noTronco = y > linhaO && a0 < omb + 10;
      if (!jaw && y > 300 && (noPesc || noTronco)) {
        const u = lim(a0 / wp), nx = (x0 / wp) * 0.98, chato = suave(362, 392, y);
        const luz = noPesc ? mix(Math.max(0, -nx * L[0] + Math.sqrt(Math.max(0, 1 - nx * nx)) * L[2] + 0.12), 0.92, chato) : 0.92;
        const abaixo = y - (a0 < M.meia ? Math.min(M.queixo, 190 + (M.queixo - 190) * (1 - (a0 / M.meia) ** (1 / 0.53)) ** (1 / M.quad)) : 320);
        let c = (1 - luz) * 0.6 + 0.46 * Math.exp(-Math.max(0, abaixo - 2) / (17 + x0 * 0.07 * M.giro));
        if (noPesc) c += (1 - suave(0, 0.08, 1 - u)) * 0.12 * (1 - suave(362, 382, y));
        c += gauss(x0, y, 0, 397, 5, 5) * 0.1 + Math.exp(-(((y - (404 - a0 * 0.05)) / 2.6) ** 2)) * 0.07 * suave(8, 20, a0) * (1 - suave(70, 100, a0));
        carne(sob, c);
        const gola = t.gola === "v" ? 400 + (topoRoupa - a0) * 0.9 : 398 + Math.sqrt(Math.max(0, 1 - (a0 / (pesc + 32)) ** 2)) * 26;
        if (y > gola && (a0 > pesc * 0.2 || y > 420)) {
          const s = 1 - 0.16 * tex.risco(i * 0.5 + 60, j * 0.5) - (x0 > 0 ? 0.14 : 0) * suave(20, 90, a0) - 0.28 * Math.exp(-(y - gola) / 2.6);
          for (let q = 0; q < 3; q++) sob[q] = roupa[q] * s;
        }
        sa = noPesc ? 1 : lim((y - linhaO) * 0.8);
        sa *= (1 - suave(omb * 0.6, omb, a0) * 0.7) * (1 - suave(412, 438, y) * 0.45);
      } else { // fundo: um halo rosado e quente
        const d = Math.hypot((x0 + 10) / 142, (y - 232) / 182);
        sa = 0.5 * (1 - suave(0.45, 1.15, d)) * (0.72 + tex.risco(i * 0.7 + 30, j * 0.7) * 0.5);
        sob[0] = 244; sob[1] = mix(186, 172, lim((y - 60) / 340)); sob[2] = mix(152, 168, lim((y - 60) / 340));
      }
    }
    const al = A + sa * (1 - A), o = k * 4;
    if (al > 0) for (let q = 0; q < 3; q++) px[o + q] = ((cor[q] * A + sob[q] * sa * (1 - A)) / al) * lapis;
    px[o + 3] = al * 255;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

/** Risco com pressão variável: fino nas pontas. */
function risco(c, pts, larg, alfa, { n = 10, ini = 0.3, fim = 0.1 } = {}) {
  const p = curva(pts, n);
  c.strokeStyle = cinza(alfa, c.globalCompositeOperation === "source-atop" ? LZ : TI); // source-atop: brilho sobre o que já existe
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n;
    c.lineWidth = Math.max(0.12, larg * mix(q < 0.5 ? ini : fim, 1, Math.sin(Math.PI * q) ** 0.7));
    c.beginPath(); c.moveTo(p[i][0], p[i][1]); c.lineTo(p[i + 1][0], p[i + 1][1]); c.stroke();
  }
}
const caminho = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };

const PALPEBRA = { amendoado: [8.6, 4.3, 1.8], grande: [9.5, 4.8, 0.8], puxado: [7.8, 3.8, 3], doce: [8.9, 4.5, -0.4] };
function formaOlho(t, M, s) {
  const [a, b, canto] = PALPEBRA[t.olhos] || PALPEBRA.amendoado, cai = M.v * 1.5, hw = M.hw, x = (q) => CX + M.giro * 2.6 + s * (M.ex + q), y = M.ey + (s === M.giro ? 0.4 : 0);
  const k = M.m ? 0.9 : 1.06;
  return {
    x, y,
    cima: [[x(-hw), y + 1.8], [x(-hw * 0.62), y - a * 0.62 * k], [x(-1), y - a * k + cai * 0.4], [x(hw * 0.55), y - a * 0.72 * k + cai - canto * 0.2], [x(hw), y - canto + 0.6]],
    baixo: [[x(-hw), y + 1.8], [x(-hw * 0.5), y + b * 0.75], [x(hw * 0.1), y + b], [x(hw * 0.62), y + b * 0.66 - canto * 0.25], [x(hw), y - canto + 0.6]],
  };
}

/** Olhos e sobrancelhas. */
function camadaOlhos(t, M, r) {
  const cv = tela(), c = pincel(cv), { m, v } = M, iris = (t.irisClara ? IRIS_CLARA : IRIS_ESCURA)[(t.semente || 1) % 3], cab = corCabelo(t);
  TI = ESCURO;
  for (const s of [-1, 1]) {
    TI = ESCURO;
    const O = formaOlho(t, M, s), cima = curva(O.cima, 40), baixo = curva(O.baixo, 40), globo = [...cima, ...baixo.slice().reverse()];
    const ix = O.x(0) + M.giro * 0.9, iy = O.y - 1.1, R = m ? 8.2 : 9.1;
    c.save(); caminho(c, globo); c.clip();
    c.fillStyle = "#fdf8f3"; c.fillRect(ix - 30, iy - 20, 60, 40); // branco do olho
    let g = c.createRadialGradient(ix - 1, iy, 4, ix, iy, M.hw + 1);
    g.addColorStop(0, cinza(0)); g.addColorStop(1, cinza(0.22)); c.fillStyle = g; c.fillRect(ix - 30, iy - 20, 60, 40);
    // íris: fundo, raios e anel
    g = c.createRadialGradient(ix + 1.3, iy + 2, 0.5, ix, iy, R);
    g.addColorStop(0, cinza(0.02)); g.addColorStop(0.72, cinza(0.16)); g.addColorStop(1, cinza(0.8));
    c.fillStyle = `rgb(${iris})`; c.beginPath(); c.arc(ix, iy, R, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(ix, iy, R, 0, 7); c.fill();
    g = c.createRadialGradient(ix, iy + R * 0.55, 0, ix, iy + R * 0.55, R * 0.7); g.addColorStop(0, "rgba(255,226,170,.42)"); g.addColorStop(1, "rgba(255,226,170,0)"); c.fillStyle = g; c.beginPath(); c.arc(ix, iy, R * 0.94, 0, 7); c.fill();
    for (let i = 0; i < 54; i++) { const a = r() * 6.28, q = 0.42 + r() * 0.2; c.strokeStyle = r() < 0.45 ? `rgba(247,239,230,${(0.1 + r() * 0.24).toFixed(2)})` : cinza(0.15 + r() * 0.3); c.lineWidth = 0.28; c.beginPath(); c.moveTo(ix + Math.cos(a) * R * q, iy + Math.sin(a) * R * q); c.lineTo(ix + Math.cos(a) * R * 0.93, iy + Math.sin(a) * R * 0.93); c.stroke(); }
    c.fillStyle = "rgba(34,18,18,.97)"; c.beginPath(); c.arc(ix, iy, R * 0.47, 0, 7); c.fill();
    // sombra da pálpebra
    for (let i = 0; i < 7; i++) { c.strokeStyle = cinza(0.075); c.lineWidth = 1.2 + i * 1.05; c.beginPath(); cima.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    c.fillStyle = "#fffdf8"; c.beginPath(); c.ellipse(ix - 2.6, iy - 2.3, 2.05, 1.75, -0.4, 0, 7); c.fill();
    c.globalAlpha = 0.5; c.beginPath(); c.arc(ix + 2.4, iy + 2.8, 0.75, 0, 7); c.fill(); c.globalAlpha = 1;
    c.restore();
    // canto interno, linha de cílios, dobra e pálpebra de baixo
    c.fillStyle = "rgba(226,140,130,.55)"; c.beginPath(); c.ellipse(O.x(-M.hw + 1.6), O.y + 1.3, 1.7, 1, 0, 0, 7); c.fill();
    risco(c, O.cima, m ? 1.9 : 2.6, 0.93, { n: 26, ini: 0.35, fim: 0.7 });
    risco(c, O.cima.map(([x, y], i) => [x, y - 0.9 - (i === 2 ? 0.3 : 0)]), 1.4, 0.35, { n: 20 });
    risco(c, O.baixo, 0.7, 0.34, { n: 20, ini: 0.6, fim: 0.7 });
    risco(c, O.baixo.map(([x, y]) => [x, y + 1.5]), 0.8, 0.07, { n: 16 });
    const dobra = O.cima.map(([x, y], i) => [x + s * 0.6, y - [1.6, 3.2, 3.7, 3.4, 2.4][i] * (1 - v * 0.35)]);
    risco(c, dobra, 1, 0.4, { n: 22 }); for (let i = 1; i < 5; i++) risco(c, dobra.map(([x, y]) => [x, y - i * 0.5]), 1.8, 0.05, { n: 14 });
    // cílios
    const nc = m ? 24 : 40;
    for (let i = 0; i < nc; i++) {
      const q = 0.1 + (i / nc) * 0.9, [x, y] = cima[Math.round(q * 40)], l = (m ? 2.3 : 3.7) * (0.55 + q * 0.75) * (0.8 + r() * 0.4), inc = (q - 0.42) * 1.5;
      risco(c, [[x, y + 0.2], [x + s * l * inc * 0.45, y - l * 0.5], [x + s * l * (inc + 0.15), y - l * 0.86]], 0.62, 0.85, { n: 5, ini: 1, fim: 0.1 });
    }
    for (let i = 0; i < 16; i++) { const q = 0.25 + (i / 16) * 0.72, [x, y] = baixo[Math.round(q * 40)], l = (m ? 1.1 : 1.7) * (0.7 + r() * 0.6); risco(c, [[x, y + 0.5], [x + s * l * (q - 0.35) * 0.8, y + 0.5 + l]], 0.35, 0.5, { n: 3 }); }

    // sobrancelha: fio a fio, cada um na direção do crescimento
    const f = t.sobrancelha ?? 0.5, y0 = (m ? 205 : 203) + v * 1.2, arco = m ? 3.4 + f * 1.6 : 4.2 + f * 1.8, X = (q) => CX + M.giro * 2.6 + s * q;
    const eixo = curva([[X(14.5), y0 + 1.8], [X(27), y0 - arco * 0.35], [X(43), y0 - arco], [X(61), y0 + 2.4]], 60), esp = (m ? 3.2 : 2.3) + f * 1.6;
    const nf = Math.round((m ? 300 : 270) * (0.75 + f * 0.6));
    const cb = 0.8; TI = t.cor === "preto" ? cab.fio : cab.fio.map((q) => q * 0.86);
    for (let i = 0; i < nf; i++) {
      const q = r() ** 0.92, [x, y] = eixo[Math.round(q * 60)], e = esp * (q < 0.2 ? 0.62 + q * 1.9 : 1 - Math.max(0, q - 0.4) * 1.3), o = (r() - 0.5) * 2 * e;
      const ang = mix(0.95, -0.24, Math.min(1, q * 1.7)) + (o > 0 ? 0.3 : -0.25), l = mix(4.6, 5.6, r()) * (q > 0.8 ? 0.7 : 1);
      risco(c, [[x, y + o], [x + s * Math.cos(ang) * l * 0.5, y + o - Math.sin(ang) * l * 0.5], [x + s * Math.cos(ang - 0.35) * l, y + o - Math.sin(ang - 0.2) * l]], 0.58, cb * (0.3 + r() * 0.45) * (q < 0.1 ? 0.6 : 1), { n: 5, ini: 0.8, fim: 0.1 });
    }
  }
  return cv;
}

/** Mechas entre duas guias. onda: [altura, comprimento, por mecha]. */
function mechas(c, A, B, n, r, { larg = 0.8, alfa = [0.2, 0.6], solto = 2.5, onda = 0, freq = 3, de = 0, ate = 1, apaga = false } = {}) {
  c.save(); if (apaga) c.globalCompositeOperation = "source-atop";
  for (let i = 0; i < n; i++) {
    const t = r(), fase = t * 7 + Math.sin(t * 23) * 0.8 + r() * 0.35, j = (r() - 0.5) * solto, k = (r() - 0.5) * solto;
    let pts = A.map((p, q) => [mix(p[0], B[q][0], t) + j + (r() - 0.5) * solto * 0.4, mix(p[1], B[q][1], t) + k]);
    pts = curva(pts, 26);
    if (onda) pts = pts.map(([x, y], q) => { const u = q / 26; return [x + Math.sin(fase + u * freq * 6.28) * onda * suave(0.08, 0.4, u), y + Math.cos(fase + u * freq * 6.28) * onda * 0.25 * suave(0.08, 0.4, u)]; });
    const a = Math.floor(lim(de + r() * 0.16 * (de ? 1 : 0.6)) * 26), b = Math.ceil(lim(ate - r() * 0.2 * (ate < 1 ? 1 : 0.5)) * 26);
    if (b - a < 3) continue;
    risco(c, pts.slice(a, b + 1), larg * (0.5 + r()), mix(alfa[0], alfa[1], r()), { n: Math.min(24, (b - a)), ini: 0.4, fim: 0.12 });
  }
  c.restore();
}
/** Massa de cabelo: enche a forma e amacia a borda com riscos. */
function massa(c, pts, alfa) { c.fillStyle = cinza(alfa); caminho(c, pts); c.fill(); }
const entre = (A, B) => [...curva(A, 40), ...curva(B, 40).reverse()];
/** Sombra macia ao longo de uma linha. */
function esfuma(c, pts, larg, alfa, passos = 9) { const p = curva(pts, 40); for (let i = 1; i <= passos; i++) { c.strokeStyle = cinza(alfa / passos); c.lineWidth = (larg * i) / passos; c.beginPath(); p.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } }

/** Cachos: espirais pequenas, com luz em cima e sombra embaixo. */
function cachos(c, dentro, cx, n, tam, r, tom, luz) {
  for (let i = 0, f = 0; i < n * 8 && f < n; i++) {
    const x = mix(cx[0], cx[2], r()), y = mix(cx[1], cx[3], r());
    if (!dentro(x, y)) continue;
    f++;
    const R = tam * (0.6 + r() * 0.75), a0 = r() * 6.28, giro = (r() < 0.5 ? 1 : -1) * (4 + r() * 3), ach = 0.55 + r() * 0.4, cl = r() < luz * (x < CX ? 1.35 : 0.7) * (y < cx[1] + (cx[3] - cx[1]) * 0.55 ? 1.3 : 0.6);
    const pts = Array.from({ length: 9 }, (_, k) => { const q = a0 + (giro * k) / 8, e = R * (1 - k * 0.06); return [x + Math.cos(q) * e, y + Math.sin(q) * e * ach + k * tam * 0.05]; });
    c.save(); if (cl) c.globalCompositeOperation = "source-atop";
    for (let k = 0; k < (tam > 6 ? 3 : 1); k++) risco(c, pts.map(([X, Y]) => [X + k * 0.9, Y + k * 0.7]), (tam > 6 ? 1 : 0.75) * (0.6 + r() * 0.7), cl ? 0.22 + r() * 0.3 : tom * (0.5 + r() * 0.5), { n: 14, ini: 0.3, fim: 0.2 });
    c.restore();
  }
}

function camadaCabelo(t, M, r) {
  const cv = tela(), c = pincel(cv), { m } = M;
  const { fio, brilho, tom, claro } = corCabelo(t), W = M.meia, tipo = t.cabelo;
  TI = fio; LZ = brilho;
  const d = (x) => CX + x, esp = (p) => p.map(([x, y]) => [2 * CX - x, y]);
  const D = [tom * 0.35, tom * 0.85], P = Math.round;
  const luzes = (A, B, n, de, ate, o = {}) => mechas(c, A, B, P(n * (1 + claro)), r, { ...o, apaga: true, alfa: [0.12 + claro * 0.15, 0.45 + claro * 0.35], de, ate, larg: 0.8 });
  const recorta = () => { // tira o rosto e o pescoço de cima do cabelo de trás
    c.save(); c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000";
    const l = []; for (let y = 88; y <= M.queixo; y += 3) l.push([meiaLargura(M, y), y]);
    caminho(c, [...l.map(([w, y]) => [CX + w, y]), ...l.reverse().map(([w, y]) => [CX - w, y])]); c.fill();
    const p = m ? 47 : 33.5; caminho(c, [[d(-p), 300], [d(p), 300], [d(p), 372], [d(p + 30), 398], [d(p + 34), 440], [d(-p - 34), 440], [d(-p - 30), 398], [d(-p), 372]]); c.fill(); c.restore();
  };

  if (["liso", "ondulado", "chanel", "cacheado"].includes(tipo) && !(m && tipo === "cacheado")) {
    const fim = tipo === "chanel" ? 326 : 446, onda = tipo === "ondulado" ? 4.5 : tipo === "cacheado" ? 5.5 : 0.8, freq = tipo === "cacheado" ? 7 : 2.6;
    const vol = tipo === "cacheado" ? 17 : tipo === "ondulado" ? 8 : 0, o = { onda, freq, solto: 3 };
    // atrás do pescoço
    const T = [[d(-W - 8), 200], [d(-W - 10 - vol), 280], [d(-W - 6 - vol), Math.min(fim, 420)]];
    massa(c, [...curva(T, 20), ...curva(esp(T), 20).reverse()], tom * 0.86);
    mechas(c, [[d(-W - 8), 200], [d(-W - 10), 290], [d(-W - 6), fim]], [[d(W + 8), 200], [d(W + 10), 290], [d(W + 6), fim]], 260, r, { ...o, alfa: D, larg: 1 });
    recorta();
    if (tipo !== "chanel") { c.save(); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(0,0,0,${0.12})`; c.fillRect(0, 398 + i * 3.4, 400, 60); } c.restore(); }
    // duas cortinas a partir da risca
    const px = -13 * M.giro;
    for (const s of [1, -1]) {
      const fr = s === M.giro ? 1 : 0, X = (x) => CX + px + s * x, k = -s * px, aa = tipo === "chanel" ? 8 : 0;
      const A = [[X(0), 71], [X(30 + k * 0.3), 74], [X(62 + k * 0.7), 93], [X(W + 9 + k + vol * 0.5), 138], [X(W + 17 + k + vol), 204], [X(W + 18 + k + vol + aa), 268], [X(W + 15 + k + vol + aa), mix(268, fim, 0.55)], [X(W + 5 + k + vol), fim]];
      const B = [[X(0), 125], [X(17 + fr * 4), 134 + fr * 9], [X(40 + k * 0.4), 149 + fr * 15], [X(W - 20 + k * 0.8 + fr * 3), 176 + fr * 10], [X(W - 3 + k * 0.6), 212], [X(W - 5 + k * 0.6), 262], [X(W - 12 + k), mix(268, fim, 0.55)], [X(W - 26 + k), fim - 6]];
      esfuma(c, B.slice(0, 6), 15, 0.18);
      massa(c, entre(A, B), tom * 0.86);
      mechas(c, A, B, 620, r, { ...o, alfa: D, larg: 0.95 });
      luzes(A, B, 190, 0.2, 0.46, o); luzes(A, B, 90, 0.58, 0.86, o);
      mechas(c, A, B, 170, r, { ...o, alfa: [tom * 0.5, tom], larg: 0.7 });
      esfuma(c, B.map(([x, y]) => [x + s * 3, y]), 8, tom * 0.5, 5);
      mechas(c, A.map(([x, y]) => [x + s * 3, y - 1.5]), A, 26, r, { ...o, alfa: [0.15, 0.4], larg: 0.5, solto: 6 }); // fios soltos
      mechas(c, B.map(([x, y], i) => [x - s * [0, 3, 6, 9, 8, 3, 0, 0][i], y + 3]), B, 22, r, { ...o, onda: onda + 1.2, freq: 1.6, alfa: [0.3, tom * 0.8], larg: 0.7, solto: 4, de: 0.05 });
      mechas(c, B, B.map(([x, y]) => [x - s * 5, y + 2]), 12, r, { ...o, alfa: [0.2, 0.5], larg: 0.5, solto: 5, de: 0.2 });
    }
  } else if (tipo === "preso") {
    c.fillStyle = cinza(tom * 0.7); c.beginPath(); c.ellipse(d(4), 66, 30, 22, 0, 0, 7); c.fill();
    mechas(c, [[d(-24), 74], [d(-14), 48], [d(18), 44], [d(33), 66]], [[d(-22), 82], [d(-4), 70], [d(14), 72], [d(28), 78]], 170, r, { alfa: D }); luzes([[d(-24), 70], [d(-12), 48], [d(18), 46]], [[d(-18), 78], [d(-2), 62], [d(16), 60]], 50, 0.1, 0.7);
    for (const s of [1, -1]) {
      const X = (x) => CX + s * x, A = [[X(-6), 82], [X(34), 84], [X(63), 103], [X(W + 3), 145], [X(W + 1), 200]], B = [[X(-6), 128], [X(26), 131], [X(53), 145], [X(W - 9), 172], [X(W - 3), 206]];
      const A2 = [[X(66), 190], [X(60), 150], [X(40), 108], [X(4), 80]], B2 = [[X(W), 196], [X(W + 2), 140], [X(58), 98], [X(8), 78]];
      esfuma(c, B, 15, 0.18); massa(c, entre(A, B), tom * 0.82);
      const lb = curva(B, 200), penteia = (n, alfa, de, ate) => { for (let i = 0; i < n; i++) { const [bx, by] = lb[P(r() * 200)], q = Math.abs(bx - CX) / W, p = curva([[bx, by + (r() - 0.6) * 5], [mix(bx, X(q * (W + 6)), 0.5), mix(by, 108, 0.42)], [X(q * W * 0.72 + 4), mix(104, 92, 1 - q)], [X(r() * 12), 80]], 22), a = P(22 * lim(de + r() * 0.12)), b = P(22 * lim(ate - r() * 0.2)); if (b - a > 3) risco(c, p.slice(a, b + 1), 0.8 * (0.5 + r()), mix(alfa[0], alfa[1], r()), { n: b - a, ini: 0.15, fim: 0.3 }); } };
      penteia(560, D, 0, 1.1); c.save(); c.globalCompositeOperation = "source-atop"; penteia(P(170 * (1 + claro)), [0.08, 0.34 + claro * 0.3], 0.22, 0.75); c.restore(); mechas(c, A2, B2, 110, r, { alfa: D });
      mechas(c, [[X(64), 172], [X(W + 1), 226], [X(W - 1), 270], [X(W + 5), 312]], [[X(70), 176], [X(W + 5), 230], [X(W + 4), 272], [X(W + 9), 304]], 15, r, { alfa: [0.3, tom * 0.8], larg: 0.7, onda: 1.6, freq: 1.4 });
      mechas(c, B, B.map(([x, y]) => [x - s * 2, y + 4]), 16, r, { alfa: [0.12, 0.35], larg: 0.4, solto: 6 });
    }
  } else if (tipo === "crespo" || tipo === "cacheado") {
    const cac = tipo === "cacheado", rx = m ? W + (cac ? 7 : 4) : W + 38, ry = m ? (cac ? 78 : 70) : 112, cy = m ? 148 : 176, y0 = m ? 134 : 131, baixo = m ? 206 : 262, tam = cac ? 7.6 : m ? 2.7 : 3.6;
    const forma = (x, y, g = 0) => { const a = (x - CX) / (rx + g), b = (y - cy) / (ry + g), o = Math.atan2(b, a); return y < baixo && a * a + b * b < 1 + Math.sin(o * 11 + 1) * 0.02 + Math.sin(o * 23) * 0.015; };
    const testa = (x, y) => { const q = Math.min(1.1, Math.abs(x - CX) / W); return y > y0 + q ** 5 * (m ? 62 : 74) + Math.sin(x * 0.5) * 1.3 && q < 0.985; };
    const cabelo = (x, y) => forma(x, y) && !testa(x, y);
    // massa feita de pontos macios: a borda fica irregular, como cabelo
    for (let i = 0; i < (m ? 2600 : 5200); i++) { const x = mix(CX - rx, CX + rx, r()), y = mix(cy - ry, baixo, r()); if (!cabelo(x, y)) continue; c.fillStyle = cinza(0.3 * tom); c.beginPath(); c.arc(x, y, 2.4 + r() * 2.6, 0, 7); c.fill(); }
    esfuma(c, [[d(-W + 3), 190], [d(-W * 0.86), y0 + 26], [d(-40), y0 + 5], [d(0), y0 + 2], [d(40), y0 + 5], [d(W * 0.86), y0 + 26], [d(W - 3), 190]], 13, 0.26);
    const cx = [CX - rx - 3, cy - ry - 3, CX + rx + 3, baixo];
    cachos(c, cabelo, cx, cac ? 420 : m ? 1500 : 2300, tam, r, Math.min(1, tom * 1.05), 0.3 + claro * 0.45);
    cachos(c, (x, y) => forma(x, y, 4) && !forma(x, y, -3) && !testa(x, y), cx, m ? 130 : 260, tam * 0.9, r, tom * 0.8, 0);
    cachos(c, (x, y) => testa(x, y) && !testa(x, y - 5) && y < 190, cx, cac ? 34 : 110, tam * 0.8, r, tom * 0.7, 0);
  } else if (tipo === "raspado") {
    const recuo = M.v * 9;
    for (let i = 0; i < 6200; i++) {
      const y = mix(88, 212, r()), w = meiaLargura(M, y), x = (r() - 0.5) * 2 * (w + 0.8), q = Math.abs(x) / W, lh = 137 - recuo * (q > 0.4 && q < 0.8 ? 1.6 : 0.4) + q ** 6 * 84 + Math.sin(x * 0.7) * 1.2;
      const dens = 1 - suave(lh - 7, lh + 2, y);
      if (r() > dens) continue;
      const cl = r() < 0.16 + claro * 0.3;
      c.save(); if (cl) c.globalCompositeOperation = "source-atop";
      risco(c, [[CX + x, y], [CX + x + x * 0.012, y - 1.6], [CX + x + x * 0.02, y - 3]], 0.75, cl ? 0.3 : tom * (0.3 + r() * 0.4), { n: 3 }); c.restore();
    }
  } else { // curto e topete
    const h = tipo === "topete" ? 9 : -1, s = M.giro, X = (x) => CX + s * x, rec = M.v * 6;
    for (const l of [1, -1]) { // laterais baixas
      const Y = (x) => CX + l * x, A = [[Y(W * 0.72), 104], [Y(W + 1.5), 138], [Y(W + 4), 176], [Y(W + 2), 214]], B = [[Y(W * 0.58), 128], [Y(W * 0.83), 150], [Y(W * 0.93), 180], [Y(W - 1), 212]];
      const ca = curva(A, 400), cb = curva(B, 400);
      for (let i = 0; i < 1500; i++) {
        const u = r(), k = r(), a = ca[P(u * 400)], b = cb[P(u * 400)], x = mix(a[0], b[0], k ** 0.8), y = mix(a[1], b[1], k), f = 1 - k ** 3 * 0.8;
        risco(c, [[x, y], [x + l * 0.5, y + 2], [x + l * 0.4, y + 4.2]], 0.75, tom * (0.25 + r() * 0.45) * f * (u > 0.88 ? 0.6 : 1), { n: 3 });
      }
    }
    const A = [[X(-W * 0.8), 140 - rec], [X(-W * 0.93), 108], [X(-W * 0.56), 80 - h], [X(6), 70 - h], [X(W * 0.7), 82 - h * 0.5], [X(W * 0.98), 124]];
    const B = [[X(-W * 0.8), 150 - rec], [X(-W * 0.6), 141 - rec], [X(-18), 137 - rec], [X(18), 136 - rec], [X(W * 0.62), 141 - rec], [X(W * 0.93), 158 - rec]];
    esfuma(c, B, 14, 0.2); massa(c, entre(A, B), tom * 0.72);
    // fios saem da testa, sobem e caem para o lado
    const F1 = [[X(-W * 0.8), 149 - rec], [X(-W * 0.95), 112], [X(-W * 0.58), 80 - h], [X(6), 70 - h], [X(W * 0.72), 82 - h * 0.5]], F2 = [[X(W * 0.72), 147 - rec], [X(W * 0.66), 118], [X(W * 0.74), 100], [X(W * 0.88), 108], [X(W * 0.98), 132]];
    mechas(c, F1, F2, 620, r, { alfa: D, larg: 0.85, solto: 4 }); luzes(F1, F2, 340, 0.14, 0.62, { solto: 6 });
    mechas(c, F1, F2, 190, r, { alfa: [tom * 0.5, tom], larg: 0.65, solto: 5 });
    const ca = curva(A, 60), cb = curva(B, 60);
    if (h < 0) for (let i = 0; i < 520; i++) {
      const u = r(), k = 0.14 + 0.86 * r(), a = ca[P(u * 60)], b = cb[P(u * 60)], x = mix(a[0], b[0], k), y = mix(a[1], b[1], k), g = (x - CX) / W * 0.9 + s * 0.35 + (r() - 0.5) * 0.9, l = 6 + r() * 7, cl = r() < 0.3 + claro * 0.3;
      c.save(); if (cl) c.globalCompositeOperation = "source-atop";
      risco(c, [[x, y], [x + Math.sin(g) * l * 0.4, y - Math.cos(g) * l * 0.55], [x + Math.sin(g * 1.5) * l, y - Math.cos(g) * l * 0.8]], 0.95, cl ? 0.12 + r() * 0.25 : tom * (0.3 + r() * 0.6), { n: 7, ini: 0.5 }); c.restore();
    }
    mechas(c, A.map(([x, y]) => [x, y - 2]), A, 34, r, { alfa: [0.15, 0.45], larg: 0.5, solto: 6 });
    for (let i = 0; i < 120; i++) { const q = curva(B, 40)[Math.floor(r() * 40)]; risco(c, [[q[0], q[1] + r() * 3], [q[0] - s * 2, q[1] - 5], [q[0] + s * 1, q[1] - 12]], 0.55, tom * (0.3 + r() * 0.5), { n: 5, ini: 0.1 }); }
  }
  return cv;
}

/** Orelhas, barba, óculos, sardas e brincos. */
function camadaDetalhes(t, M, r) {
  const cv = tela(), c = pincel(cv), { m } = M, W = M.meia, P = PELES[t.pele ?? 0], { fio, brilho, tom } = corCabelo(t);
  TI = P[2]; LZ = brilho;
  if (["curto", "raspado", "crespo", "preso", "topete"].includes(t.cabelo) || (m && t.cabelo === "cacheado")) {
    if (!(t.cabelo === "crespo" && !m)) for (const s of [1, -1]) {
      const X = (x) => CX + s * (W + x), o = [[X(-2), 212], [X(5), 205], [X(12), 210], [X(12.5), 226], [X(9), 242], [X(5), 254], [X(-2), 257]], oc = curva(o, 30);
      c.fillStyle = `rgb(${P[1].map((q, n) => Math.round(mix(q, P[s > 0 ? 2 : 0][n], 0.2)))})`; caminho(c, oc); c.fill(); c.fillStyle = cinza(0.2, RUBOR[t.pele ?? 0]); c.fill();
      risco(c, o, 1.1, 0.7, { n: 26, ini: 0.4, fim: 0.4 });
      risco(c, [[X(1), 215], [X(6), 210.5], [X(9.5), 216], [X(9), 230], [X(5.5), 242]], 1.3, 0.4, { n: 16 });
      risco(c, [[X(1.5), 222], [X(5), 221], [X(6), 229], [X(2.5), 236], [X(0), 240]], 2, 0.42, { n: 14 });
      esfuma(c, [[X(0), 224], [X(2.5), 230], [X(1), 238]], 5, 0.4, 5);
      if (t.brinco) { c.fillStyle = "#fbf6ee"; c.beginPath(); c.arc(X(4), 256, m ? 1.5 : 2.1, 0, 7); c.fill(); c.strokeStyle = cinza(0.8); c.lineWidth = 0.6; c.stroke(); }
    }
  }
  const gx = M.giro * 2.6;
  TI = fio;
  if (m && t.barba) {
    const cheia = t.barba > 1, n = cheia ? 3400 : 1700;
    for (let i = 0, k = 0; i < n * 7 && k < n; i++) {
      const y = mix(258, M.queixo + (cheia ? 5 : 1), r()), w = meiaLargura(M, Math.min(y, M.queixo - 5)), x = (r() - 0.5) * 2 * w, a = Math.abs(x - gx), ax = Math.abs(x);
      const cs = labioCima(M, x - gx), cb = labioBaixo(M, x - gx), boca = a < M.boca + 1 && y > cs - 1 && y < cb + 1.6;
      const jaw = suave(0, 1, (y - 262 - (w - ax) * 0.62) / 24), big = y > 288 && y < cs && a < M.boca + 4 && a > 1.6 ? 1 : 0, mosca = gauss(x - gx, y, 0, cb + 6, 5, 4);
      if (boca || r() > Math.max(jaw, big, mosca * 0.9)) continue;
      k++;
      const s = Math.sign(x - gx) || 1, l = cheia ? 3.6 + r() * 3 : 1.2 + r() * 1.1, dx = big ? s * 0.85 : s * 0.16 - (x / w) * 0.2;
      const cl = (t.grisalho || 0) > 0.1 && r() < t.grisalho * 0.8;
      c.save(); if (cl) c.globalCompositeOperation = "source-atop";
      risco(c, [[CX + x, y], [CX + x + dx * l * 0.5, y + l * 0.5], [CX + x + dx * l * 1.05, y + l * (big ? 0.62 : 1)]], cheia ? 0.62 : 0.5, cl ? 0.5 : tom * (cheia ? 0.4 + r() * 0.5 : 0.3 + r() * 0.35), { n: 4, ini: 0.7 }); c.restore();
    }
  }
  TI = [150, 84, 52];
  if (t.sardas) for (let i = 0; i < 70; i++) { const s = r() < 0.5 ? -1 : 1, x = 6 + r() ** 0.8 * 46; c.fillStyle = cinza(0.12 + r() * 0.2); c.beginPath(); c.arc(CX + gx + s * x, 252 + r() * 20 - x * 0.08, 0.35 + r() * 0.55, 0, 7); c.fill(); }
  TI = ESCURO;
  if (t.oculos) {
    for (const s of [1, -1]) {
      const x = CX + gx + s * 34.5 - 23, forma = () => { c.beginPath(); c.roundRect(x, 208, 46, 35, 15); };
      c.save(); forma(); c.clip(); const g = c.createLinearGradient(x, 208, x + 40, 243); g.addColorStop(0, "rgba(255,253,248,.26)"); g.addColorStop(0.4, "rgba(255,253,248,.02)"); c.fillStyle = g; c.fillRect(x, 208, 46, 35); c.restore();
      c.strokeStyle = cinza(0.16); c.lineWidth = 3.4; c.save(); c.translate(1.2, 2); forma(); c.stroke(); c.restore();
      c.strokeStyle = cinza(0.9); c.lineWidth = 1.6; forma(); c.stroke();
      c.strokeStyle = "rgba(251,246,238,.55)"; c.lineWidth = 0.45; c.beginPath(); c.moveTo(x + 10, 208); c.lineTo(x + 28, 207.8); c.stroke();
      risco(c, [[CX + gx + s * 57, 217], [CX + s * (W - 5), 215], [CX + s * (W + 3), 217]], 2, 0.9, { n: 8, ini: 0.9, fim: 0.8 });
    }
    risco(c, [[CX + gx - 11.5, 220], [CX + gx, 216.5], [CX + gx + 11.5, 220]], 1.8, 0.93, { n: 10, ini: 0.9, fim: 0.9 });
  }
  return cv;
}

function camadaGuia(M) {
  const cv = tela(), c = pincel(cv), r = sorteio(5), l = [];
  TI = ESCURO;
  for (let y = 88; y <= M.queixo; y += 6) l.push([meiaLargura(M, y), y]);
  for (const s of [1, -1]) for (let i = 0; i < 2; i++) risco(c, l.map(([w, y]) => [CX + s * w + (r() - 0.5) * 2.4, y + (r() - 0.5)]), 0.8, 0.3, { n: 50, ini: 0.6, fim: 0.6 });
  risco(c, [[CX + 1, 74], [CX + M.giro * 4, 230], [CX, 372]], 0.6, 0.32); risco(c, [[104, 224], [200, 226], [296, 224]], 0.6, 0.32); risco(c, [[132, 281], [200, 283], [268, 281]], 0.6, 0.24); risco(c, [[146, 310], [200, 312], [254, 310]], 0.6, 0.24);
  return cv;
}

/** Tira o tom de cima dos olhos, para o branco ficar limpo. */
function abreOlhos(cv, t, M) {
  const c = pincel(cv); c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000";
  for (const s of [-1, 1]) { const O = formaOlho(t, M, s); caminho(c, [...curva(O.cima, 30), ...curva(O.baixo, 30).reverse()]); c.fill(); }
}

function papel(tex) {
  const cv = tela(), c = cv.getContext("2d"), img = c.createImageData(LARG, ALT), p = img.data;
  for (let j = 0; j < ALT; j++) for (let i = 0; i < LARG; i++) {
    const n = (tex.grao(i, j) - 0.5) * 9, d = Math.hypot(i / LARG - 0.5, j / ALT - 0.46), e = suave(0.42, 0.78, d) * 34, o = (j * LARG + i) * 4;
    p[o] = 250 + n - e; p[o + 1] = 243 + n - e * 1.15; p[o + 2] = 233 + n - e * 1.2; p[o + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return cv;
}

const guardados = new Map();
/** Camadas prontas do retrato: papel, guia, olhos, tom, detalhes e cabelo. */
export function camadas(t) {
  const chave = JSON.stringify(t);
  if (guardados.has(chave)) return guardados.get(chave);
  const R = relevo(t), semente = t.semente || 7, tex = texturas(sorteio(semente + 3));
  const tom = camadaTom(t, R, tex);
  abreOlhos(tom, t, R.M);
  const c = { papel: papel(tex), guia: camadaGuia(R.M), olhos: camadaOlhos(t, R.M, sorteio(semente + 11)), tom, detalhes: camadaDetalhes(t, R.M, sorteio(semente + 17)), cabelo: camadaCabelo(t, R.M, sorteio(semente + 23)) };
  guardados.set(chave, c);
  if (guardados.size > 3) guardados.delete(guardados.keys().next().value);
  return c;
}

/** Junta as camadas em um canvas só. esboco: guia e olhos, para o convite. */
export function pintar(t, { esboco = false } = {}) {
  const cv = tela(), c = cv.getContext("2d");
  if (esboco) {
    const R = { M: medidas(t) }, tex = texturas(sorteio(3));
    for (const k of [papel(tex), camadaGuia(R.M), camadaOlhos(t, R.M, sorteio(9))]) c.drawImage(k, 0, 0);
    return cv;
  }
  const k = camadas(t);
  for (const n of ["papel", "tom", "olhos", "detalhes", "cabelo"]) c.drawImage(k[n], 0, 0);
  return cv;
}
