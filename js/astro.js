// Cálculo astronômico sem dependências.
// Posições planetárias pelo método de Paul Schlyter ("How to compute planetary
// positions"), com perturbações de Júpiter, Saturno, Urano e da Lua.
// Precisão típica: 1 a 2 minutos de arco para os planetas, alguns minutos para a Lua,
// o que é mais que suficiente para astrologia (graus inteiros). Zodíaco tropical.
// Casas: Placidus, com Porphyry como reserva em latitudes extremas.

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export const norm = (x) => ((x % 360) + 360) % 360;
const sind = (x) => Math.sin(x * RAD);
const cosd = (x) => Math.cos(x * RAD);
const tand = (x) => Math.tan(x * RAD);
const atan2d = (y, x) => Math.atan2(y, x) * DEG;
const asind = (x) => Math.asin(Math.max(-1, Math.min(1, x))) * DEG;

/** Diferença angular com sinal, em (-180, 180]. */
export const diff = (a, b) => {
  let d = norm(a - b);
  return d > 180 ? d - 360 : d;
};

/** Distância angular sem sinal, em [0, 180]. */
export const sep = (a, b) => Math.abs(diff(a, b));

/** Dia juliano a partir de um instante (milissegundos UTC ou Date). */
export function julianDay(t) {
  const ms = t instanceof Date ? t.getTime() : t;
  return ms / 86400000 + 2440587.5;
}

export const PLANETAS_IDS = [
  "sol", "lua", "mercurio", "venus", "marte",
  "jupiter", "saturno", "urano", "netuno", "plutao", "nodo",
];

function elementos(id, d) {
  switch (id) {
    case "sol":
      return { N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.047 + 0.9856002585 * d };
    case "lua":
      return { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d };
    case "mercurio":
      return { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.0e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d };
    case "venus":
      return { N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d };
    case "marte":
      return { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d };
    case "jupiter":
      return { N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d };
    case "saturno":
      return { N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d };
    case "urano":
      return { N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d };
    case "netuno":
      return { N: 131.7806 + 3.0173e-5 * d, i: 1.77 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d };
    default:
      throw new Error("planeta desconhecido: " + id);
  }
}

function anomaliaExcentrica(M, e) {
  M = norm(M);
  let E = M + e * DEG * sind(M) * (1 + e * cosd(M));
  for (let k = 0; k < 30; k++) {
    const dE = (E - e * DEG * sind(E) - M) / (1 - e * cosd(E));
    E -= dE;
    if (Math.abs(dE) < 1e-7) break;
  }
  return E;
}

/** Posição na órbita: coordenadas eclípticas retangulares em relação ao corpo central. */
function orbita(el) {
  const E = anomaliaExcentrica(el.M, el.e);
  const xv = el.a * (cosd(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * sind(E);
  const v = atan2d(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);
  const vw = v + el.w;
  const x = r * (cosd(el.N) * cosd(vw) - sind(el.N) * sind(vw) * cosd(el.i));
  const y = r * (sind(el.N) * cosd(vw) + cosd(el.N) * sind(vw) * cosd(el.i));
  const z = r * (sind(vw) * sind(el.i));
  return { x, y, z, r, v };
}

const esfericas = (x, y, z) => ({
  lon: norm(atan2d(y, x)),
  lat: atan2d(z, Math.sqrt(x * x + y * y)),
  r: Math.sqrt(x * x + y * y + z * z),
});
const retangulares = (lon, lat, r) => ({
  x: r * cosd(lon) * cosd(lat),
  y: r * sind(lon) * cosd(lat),
  z: r * sind(lat),
});

function sol(d) {
  const el = elementos("sol", d);
  const E = anomaliaExcentrica(el.M, el.e);
  const xv = cosd(E) - el.e;
  const yv = Math.sqrt(1 - el.e * el.e) * sind(E);
  const v = atan2d(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);
  const lon = norm(v + el.w);
  return { lon, lat: 0, r, x: r * cosd(lon), y: r * sind(lon), M: el.M, w: el.w };
}

function lua(d, s) {
  const el = elementos("lua", d);
  const o = orbita(el);
  let { lon, lat } = esfericas(o.x, o.y, o.z);
  const Ms = s.M, Mm = el.M;
  const Ls = Ms + s.w;
  const Lm = Mm + el.w + el.N;
  const D = Lm - Ls;
  const F = Lm - el.N;
  lon +=
    -1.274 * sind(Mm - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Ms) -
    0.059 * sind(2 * Mm - 2 * D) - 0.057 * sind(Mm - 2 * D + Ms) + 0.053 * sind(Mm + 2 * D) +
    0.046 * sind(2 * D - Ms) + 0.041 * sind(Mm - Ms) - 0.035 * sind(D) -
    0.031 * sind(Mm + Ms) - 0.015 * sind(2 * F - 2 * D) + 0.011 * sind(Mm - 4 * D);
  lat +=
    -0.173 * sind(F - 2 * D) - 0.055 * sind(Mm - F - 2 * D) - 0.046 * sind(Mm + F - 2 * D) +
    0.033 * sind(F + 2 * D) + 0.017 * sind(2 * Mm + F);
  return { lon: norm(lon), lat };
}

function plutaoHelio(d) {
  const S = 50.03 + 0.033459652 * d;
  const P = 238.95 + 0.003968789 * d;
  const lon =
    238.9508 + 0.00400703 * d -
    19.799 * sind(P) + 19.848 * cosd(P) + 0.897 * sind(2 * P) - 4.956 * cosd(2 * P) +
    0.61 * sind(3 * P) + 1.211 * cosd(3 * P) - 0.341 * sind(4 * P) - 0.19 * cosd(4 * P) +
    0.128 * sind(5 * P) - 0.034 * cosd(5 * P) - 0.038 * sind(6 * P) + 0.031 * cosd(6 * P) +
    0.02 * sind(S - P) - 0.01 * cosd(S - P);
  const lat =
    -3.9082 - 5.453 * sind(P) - 14.975 * cosd(P) + 3.527 * sind(2 * P) + 1.673 * cosd(2 * P) -
    1.051 * sind(3 * P) + 0.328 * cosd(3 * P) + 0.179 * sind(4 * P) - 0.292 * cosd(4 * P) +
    0.019 * sind(5 * P) + 0.1 * cosd(5 * P) - 0.031 * sind(6 * P) - 0.026 * cosd(6 * P) +
    0.011 * cosd(S - P);
  const r =
    40.72 + 6.68 * sind(P) + 6.9 * cosd(P) - 1.18 * sind(2 * P) - 0.03 * cosd(2 * P) +
    0.15 * sind(3 * P) - 0.14 * cosd(3 * P);
  // Os valores acima são para o equinócio J2000; leva para o equinócio da data.
  return { lon: norm(lon + 3.82394e-5 * d), lat, r };
}

function planetaHelio(id, d) {
  const el = elementos(id, d);
  const o = orbita(el);
  let { lon, lat, r } = esfericas(o.x, o.y, o.z);
  if (id === "jupiter" || id === "saturno" || id === "urano") {
    const Mj = elementos("jupiter", d).M;
    const Ms = elementos("saturno", d).M;
    const Mu = elementos("urano", d).M;
    if (id === "jupiter") {
      lon +=
        -0.332 * sind(2 * Mj - 5 * Ms - 67.6) - 0.056 * sind(2 * Mj - 2 * Ms + 21) +
        0.042 * sind(3 * Mj - 5 * Ms + 21) - 0.036 * sind(Mj - 2 * Ms) +
        0.022 * cosd(Mj - Ms) + 0.023 * sind(2 * Mj - 3 * Ms + 52) - 0.016 * sind(Mj - 5 * Ms - 69);
    } else if (id === "saturno") {
      lon +=
        0.812 * sind(2 * Mj - 5 * Ms - 67.6) - 0.229 * cosd(2 * Mj - 4 * Ms - 2) +
        0.119 * sind(Mj - 2 * Ms - 3) + 0.046 * sind(2 * Mj - 6 * Ms - 69) +
        0.014 * sind(Mj - 3 * Ms + 32);
      lat += -0.02 * cosd(2 * Mj - 4 * Ms - 2) + 0.018 * sind(2 * Mj - 6 * Ms - 49);
    } else {
      lon += 0.04 * sind(Ms - 2 * Mu + 6) + 0.035 * sind(Ms - 3 * Mu + 33) - 0.015 * sind(Mj - Mu + 20);
    }
  }
  return { lon: norm(lon), lat, r };
}

/** Longitude e latitude geocêntricas (eclípticas, equinócio da data) de um corpo. */
function geocentrica(id, d) {
  const s = sol(d);
  if (id === "sol") return { lon: s.lon, lat: 0 };
  if (id === "lua") return lua(d, s);
  if (id === "nodo") return { lon: norm(elementos("lua", d).N), lat: 0 };
  const h = id === "plutao" ? plutaoHelio(d) : planetaHelio(id, d);
  const p = retangulares(h.lon, h.lat, h.r);
  const g = esfericas(p.x + s.x, p.y + s.y, p.z);
  return { lon: g.lon, lat: g.lat };
}

/**
 * Posições de todos os corpos para um dia juliano (UT).
 * Cada item: { id, lon, lat, vel (graus/dia), retro }.
 */
export function posicoes(jd, ids = PLANETAS_IDS) {
  const d = jd - 2451543.5;
  return ids.map((id) => {
    const p = geocentrica(id, d);
    const antes = geocentrica(id, d - 0.5).lon;
    const depois = geocentrica(id, d + 0.5).lon;
    const vel = diff(depois, antes);
    // O nodo médio é sempre retrógrado; não vale a pena destacar.
    return { id, lon: p.lon, lat: p.lat, vel, retro: id !== "nodo" && vel < 0 };
  });
}

/** Só as longitudes (mais rápido que posicoes, sem velocidade). Devolve { id: lon }. */
export function longitudes(jd, ids = PLANETAS_IDS) {
  const d = jd - 2451543.5;
  const r = {};
  for (const id of ids) r[id] = geocentrica(id, d).lon;
  return r;
}

/** Lilith (Lua Negra média): apogeu médio da órbita lunar (Meeus, perigeu médio + 180°). */
export function lilith(jd) {
  const T = (jd - 2451545) / 36525;
  const perigeu = 83.3532465 + 4069.0137287 * T - 0.01032 * T * T - (T * T * T) / 80053 + (T ** 4) / 18999000;
  return norm(perigeu + 180);
}

/** Obliquidade média da eclíptica. */
export function obliquidade(jd) {
  const T = (jd - 2451545) / 36525;
  return 23.4392911 - 0.0130042 * T - 1.64e-7 * T * T + 5.04e-7 * T * T * T;
}

/** Tempo sideral local, em graus. lonLeste: longitude geográfica, positiva a leste. */
export function tempoSideralLocal(jd, lonLeste) {
  const T = (jd - 2451545) / 36525;
  const gmst =
    280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T - (T * T * T) / 38710000;
  return norm(gmst + lonLeste);
}

const arParaLon = (ra, eps) => norm(atan2d(sind(ra), cosd(ra) * cosd(eps)));

/**
 * Ascendente, Meio do Céu e cúspides das 12 casas.
 * lat: latitude (positiva ao norte); lonLeste: longitude (positiva a leste).
 */
export function casas(jd, lat, lonLeste) {
  const eps = obliquidade(jd);
  const ramc = tempoSideralLocal(jd, lonLeste);
  const mc = arParaLon(ramc, eps);
  const asc = norm(atan2d(cosd(ramc), -(sind(ramc) * cosd(eps) + tand(lat) * sind(eps))));

  let sistema = "Placidus";
  let cusps = placidus(ramc, lat, eps, asc, mc);
  if (!cusps) {
    sistema = "Porphyry";
    cusps = porphyry(asc, mc);
  }
  return { asc, mc, cusps, sistema };
}

function placidus(ramc, lat, eps, asc, mc) {
  if (Math.abs(lat) >= 66) return null;
  const cusp = (acima, f) => {
    let lon = arParaLon(ramc + (acima ? 90 * f : 180 - 90 * f), eps);
    for (let k = 0; k < 50; k++) {
      const dec = asind(sind(eps) * sind(lon));
      const arg = tand(lat) * tand(dec);
      if (Math.abs(arg) >= 1) return null;
      const ad = asind(arg); // diferença ascensional
      const ra = acima ? ramc + f * (90 + ad) : ramc + 180 - f * (90 - ad);
      const novo = arParaLon(ra, eps);
      if (Math.abs(diff(novo, lon)) < 1e-6) { lon = novo; break; }
      lon = novo;
    }
    return lon;
  };
  const c11 = cusp(true, 1 / 3);
  const c12 = cusp(true, 2 / 3);
  const c2 = cusp(false, 2 / 3);
  const c3 = cusp(false, 1 / 3);
  if ([c11, c12, c2, c3].some((c) => c === null)) return null;
  const c = [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180),
    norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
  return c;
}

function porphyry(asc, mc) {
  const ic = norm(mc + 180);
  const q1 = norm(ic - asc) / 3; // de ASC até IC
  const q2 = norm(norm(asc + 180) - ic) / 3; // de IC até DSC
  const c = [asc, asc + q1, asc + 2 * q1, ic, ic + q2, ic + 2 * q2];
  return [...c, ...c.map((x) => x + 180)].map(norm);
}

/** Em que casa (1 a 12) cai uma longitude, dadas as cúspides. */
export function casaDe(lon, cusps) {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i];
    const b = cusps[(i + 1) % 12];
    const larg = norm(b - a);
    if (norm(lon - a) < larg) return i + 1;
  }
  return 1;
}

/** Signo (0 = Áries … 11 = Peixes) e grau dentro do signo. */
export function signo(lon) {
  const l = norm(lon);
  const s = Math.floor(l / 30);
  const g = l - s * 30;
  return { signo: s, grau: g, graus: Math.floor(g), minutos: Math.floor((g % 1) * 60) };
}

export const ASPECTOS = [
  { id: "conjuncao", nome: "conjunção", angulo: 0, glifo: "☌", natureza: "fusao" },
  { id: "sextil", nome: "sextil", angulo: 60, glifo: "⚹", natureza: "harmonia" },
  { id: "quadratura", nome: "quadratura", angulo: 90, glifo: "□", natureza: "tensao" },
  { id: "trigono", nome: "trígono", angulo: 120, glifo: "△", natureza: "harmonia" },
  { id: "oposicao", nome: "oposição", angulo: 180, glifo: "☍", natureza: "tensao" },
];

/** Orbe máximo para um par de corpos e um aspecto. */
export function orbe(a, b, aspecto, fator = 1) {
  const base = (id) => (id === "sol" || id === "lua" ? 8 : ["mercurio", "venus", "marte"].includes(id) ? 6 : id === "asc" || id === "mc" ? 5 : 5);
  let o = Math.max(base(a), base(b));
  if (aspecto.id === "sextil") o *= 0.65;
  return o * fator;
}

/**
 * Aspectos entre duas listas de pontos ({id, lon}). Se as listas forem a mesma,
 * cada par só aparece uma vez.
 */
export function aspectos(lista1, lista2 = null, { fator = 1, ignorar = [] } = {}) {
  const mesma = lista2 === null;
  const l2 = mesma ? lista1 : lista2;
  const res = [];
  lista1.forEach((p, i) => {
    l2.forEach((q, j) => {
      if (mesma && j <= i) return;
      if (ignorar.includes(p.id) || ignorar.includes(q.id)) return;
      const s = sep(p.lon, q.lon);
      for (const asp of ASPECTOS) {
        const o = Math.abs(s - asp.angulo);
        const max = orbe(p.id, q.id, asp, fator);
        if (o <= max) {
          res.push({ a: p.id, b: q.id, aspecto: asp, orbe: o, max, forca: 1 - o / max });
          break;
        }
      }
    });
  });
  return res.sort((x, y) => y.forca - x.forca);
}

/** Fase da Lua: ângulo Sol–Lua (0 = nova, 180 = cheia) e fração iluminada. */
export function faseLua(jd) {
  const [s, l] = posicoes(jd, ["sol", "lua"]);
  const ang = norm(l.lon - s.lon);
  const iluminada = (1 - cosd(ang)) / 2;
  return { angulo: ang, iluminada };
}

/**
 * Mapa natal completo.
 * nasc: { utc (ms), lat, lon (leste +) , horaConhecida (bool) }
 */
export function mapaNatal({ utc, lat, lon, horaConhecida = true }) {
  const jd = julianDay(utc);
  const planetas = posicoes(jd);
  let ang = null;
  if (horaConhecida && lat != null && lon != null) {
    ang = casas(jd, lat, lon);
    for (const p of planetas) p.casa = casaDe(p.lon, ang.cusps);
  }
  return { jd, planetas, casas: ang, horaConhecida };
}
