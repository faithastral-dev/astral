// Testes do cálculo astronômico. Rode com: node tests/astro.test.mjs
import {
  posicoes, julianDay, casas, casaDe, signo, sep, norm, obliquidade, tempoSideralLocal,
} from "../js/astro.js";

let falhas = 0;
const ok = (cond, msg) => {
  if (!cond) falhas++;
  console.log((cond ? "  ok   " : "  FALHA") + "  " + msg);
};

// 1) Posições em 2000-01-01 12:00 UT comparadas com efemérides de referência
//    (longitude eclíptica geocêntrica, equinócio da data).
console.log("Posições em J2000.0:");
const ref = {
  sol: 280.37, lua: 223.32, mercurio: 271.89, venus: 241.57, marte: 327.96,
  jupiter: 25.25, saturno: 40.4, urano: 314.81, netuno: 303.19, plutao: 251.45,
};
const jd0 = julianDay(Date.UTC(2000, 0, 1, 12, 0));
ok(Math.abs(jd0 - 2451545.0) < 1e-9, `dia juliano = ${jd0}`);
for (const p of posicoes(jd0)) {
  if (!(p.id in ref)) continue;
  const erro = sep(p.lon, ref[p.id]);
  const tol = p.id === "lua" ? 0.3 : 0.1;
  ok(erro < tol, `${p.id.padEnd(9)} ${p.lon.toFixed(2).padStart(7)}°  ref ${ref[p.id]}°  erro ${(erro * 60).toFixed(1)}'`);
}

// 2) Retrogradação conhecida: Mercúrio retrógrado em 2023-04-25, direto em 2023-06-01.
console.log("Retrogradação:");
const merc = (y, m, d) => posicoes(julianDay(Date.UTC(y, m - 1, d, 12)), ["mercurio"])[0];
ok(merc(2023, 4, 25).retro === true, "Mercúrio retrógrado em 25/04/2023");
ok(merc(2023, 6, 1).retro === false, "Mercúrio direto em 01/06/2023");

// 3) Ascendente: o ponto precisa estar no horizonte leste.
console.log("Casas (consistência geométrica):");
const RAD = Math.PI / 180;
function equatoriais(lon, eps) {
  const ra = norm(Math.atan2(Math.sin(lon * RAD) * Math.cos(eps * RAD), Math.cos(lon * RAD)) / RAD);
  const dec = Math.asin(Math.sin(eps * RAD) * Math.sin(lon * RAD)) / RAD;
  return { ra, dec };
}
const lugares = [
  ["Rio de Janeiro", -22.91, -43.17],
  ["São Paulo", -23.55, -46.63],
  ["Londres", 51.51, -0.13],
  ["Equador", 0, 0],
];
for (const [nome, lat, lon] of lugares) {
  for (const hora of [0, 7, 13, 19]) {
    const jd = julianDay(Date.UTC(1990, 5, 15, hora, 30));
    const c = casas(jd, lat, lon);
    const eps = obliquidade(jd);
    const lst = tempoSideralLocal(jd, lon);
    const { ra, dec } = equatoriais(c.asc, eps);
    const H = (lst - ra) * RAD;
    const alt = Math.asin(Math.sin(lat * RAD) * Math.sin(dec * RAD) + Math.cos(lat * RAD) * Math.cos(dec * RAD) * Math.cos(H)) / RAD;
    const leste = Math.sin(H) < 0;
    // Cúspide 11 de Placidus: distância ao meridiano = 1/3 do semiarco diurno.
    const p11 = equatoriais(c.cusps[10], eps);
    const dsa = 90 + Math.asin(Math.tan(lat * RAD) * Math.tan(p11.dec * RAD)) / RAD;
    const md = norm(p11.ra - lst);
    const okPlac = Math.abs(md - dsa / 3) < 0.01;
    // Cúspides em ordem crescente (cada casa com largura positiva, soma 360).
    let soma = 0;
    for (let i = 0; i < 12; i++) soma += norm(c.cusps[(i + 1) % 12] - c.cusps[i]);
    ok(Math.abs(alt) < 0.01 && leste && okPlac && Math.abs(soma - 360) < 1e-6,
      `${nome.padEnd(15)} ${String(hora).padStart(2)}h30  ASC ${c.asc.toFixed(2)}°  MC ${c.mc.toFixed(2)}°  (${c.sistema})`);
  }
}

// 4) casaDe e signo
console.log("Utilitários:");
const cs = [10, 40, 70, 100, 130, 160, 190, 220, 250, 280, 310, 340];
ok(casaDe(15, cs) === 1 && casaDe(5, cs) === 12 && casaDe(345, cs) === 12, "casaDe");
const s = signo(95.5);
ok(s.signo === 3 && s.graus === 5 && s.minutos === 30, "signo(95.5) = 5°30' de Câncer");

// 5) Latitude extrema cai para Porphyry
ok(casas(jd0, 70, 20).sistema === "Porphyry", "latitude 70° usa Porphyry");

console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
