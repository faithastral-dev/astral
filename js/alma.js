// Alma gêmea: tira do mapa os traços do retrato e a leitura de quem a pessoa procura.
// O mesmo mapa dá sempre o mesmo retrato. É um símbolo, não a previsão de um rosto real.
import { signo, norm } from "./astro.js";
import { SIGNOS } from "./textos.js";
import { casaPara } from "./previsoes.js";
import { sorteio } from "./retrato.js";
import { ALMA_TITULO, ALMA_PRESENCA, ALMA_SINAIS, ALMA_ONDE, OLHAR_VENUS, ROSTO_LUA, FORCA_MARTE } from "./textos-alma.js";

export const BUSCAS = { m: "Um homem", f: "Uma mulher", x: "Tanto faz" };

// Por signo da casa 7: dois ou três cabelos possíveis, e o mapa decide entre eles.
const CABELO_F = [
  ["preso", "chanel"], ["ondulado", "crespo"], ["chanel", "cacheado"], ["ondulado", "liso"], ["cacheado", "crespo"], ["preso", "liso"],
  ["ondulado", "liso", "crespo"], ["liso", "ondulado"], ["cacheado", "preso"], ["chanel", "preso", "crespo"], ["crespo", "chanel"], ["ondulado", "cacheado"],
];
const CABELO_M = [
  ["raspado", "curto"], ["cacheado", "curto"], ["topete", "crespo"], ["curto", "cacheado"], ["topete", "crespo"], ["curto", "raspado"],
  ["topete", "curto"], ["medio", "raspado"], ["medio", "cacheado"], ["curto", "crespo"], ["crespo", "medio"], ["cacheado", "medio"],
];
const COR = { fogo: ["ruivo", "castanho", "preto"], terra: ["castanho", "preto"], ar: ["mel", "castanho", "preto"], água: ["preto", "castanho"] };
const ROSTO = { fogo: "marcado", terra: "redondo", ar: "fino", água: "suave" };
const OLHOS = ["amendoado", "doce", "grande", "grande", "amendoado", "doce", "amendoado", "puxado", "grande", "puxado", "puxado", "doce"];
const IRIS = { fogo: "#6e4322", terra: "#4a2c1d", ar: "#5b6450", água: "#46525c" };
const SORRISO = { fogo: 0.95, terra: 0.55, ar: 0.8, água: 0.4 };
const SOBRANCELHA = { fogo: 0.95, terra: 0.65, ar: 0.3, água: 0.5 };
const ROUPA = { fogo: "#8a2f3c", terra: "#5b5136", ar: "#4d5a86", água: "#3f4f74" };

/** Lê o mapa e devolve o retrato e a leitura. busca: "m", "f" ou "x" (o mapa escolhe). */
export function almaGemea(mapa, busca = "x") {
  const pl = Object.fromEntries(mapa.planetas.map((p) => [p.id, p]));
  const sg = (lon) => signo(lon).signo;
  const sig = sg(pl.sol.lon), sV = sg(pl.venus.lon), sM = sg(pl.marte.lon), sL = sg(pl.lua.lon);
  // Com a hora, a casa 7 verdadeira; sem ela, a casa 7 solar (o signo oposto ao Sol).
  const s7 = mapa.casas ? sg(mapa.casas.cusps[6]) : (sig + 6) % 12;
  const el = (s) => SIGNOS[s].elemento;

  const semente = Math.round(norm(pl.venus.lon) * 1e4 + norm(pl.marte.lon) * 7e3 + norm(pl.lua.lon) * 300 + (mapa.casas ? norm(mapa.casas.asc) * 90 : 0));
  const r = sorteio(semente);
  for (let i = 0; i < 5; i++) r();
  const de = (l) => l[Math.floor(r() * l.length)];
  const sorteado = r() < 0.5 ? "m" : "f";
  const sexo = busca === "m" || busca === "f" ? busca : sorteado;
  const cabelo = de((sexo === "m" ? CABELO_M : CABELO_F)[s7]);
  let cor = de(COR[el(sL)]);
  if (cabelo === "crespo" && cor !== "preto") cor = "castanho";
  if (cabelo === "raspado") cor = "preto";
  const varia = (v, q = 0.2) => Math.max(0, Math.min(1, v + (r() - 0.5) * q));
  const barba = { terra: [1, 2, 2], fogo: [0, 1, 2], ar: [0, 0, 1], água: [0, 1, 2] }[el(sM)];

  const tracos = {
    sexo, cabelo, cor, semente, rosto: ROSTO[el(sL)], olhos: OLHOS[sV], iris: IRIS[el(sV)],
    sorriso: varia(SORRISO[el(sV)]), labios: r(), nariz: r(), sobrancelha: varia(SOBRANCELHA[el(sM)]),
    barba: sexo === "m" ? de(barba) : 0,
    oculos: [2, 5, 10].includes(s7) && r() < 0.5, sardas: [0, 4, 8].includes(s7) && r() < 0.45, brinco: r() < (sexo === "m" ? 0.2 : 0.7),
    gola: r() < 0.4 ? "v" : "o", roupa: ROUPA[el(s7)],
  };
  tracos.pele = de(cabelo === "crespo" ? [2, 3, 3, 4, 4] : cor === "ruivo" ? [0, 0, 1] : cor === "mel" ? [0, 1, 2] : [0, 1, 1, 2, 2, 3]);
  if (tracos.pele > 1) tracos.iris = ["#5a3820", "#3f2518", "#6b4a26"][semente % 3];
  const casaV = casaPara(pl.venus.lon, { sig, mapa: mapa.casas ? mapa : null });
  const onde7 = mapa.casas ? "Casa 7" : "Casa 7 solar";
  return {
    tracos, signo: s7, comHora: !!mapa.casas,
    titulo: ALMA_TITULO[s7], presenca: ALMA_PRESENCA[s7], sinais: ALMA_SINAIS[s7], onde: ALMA_ONDE[casaV - 1], casaOnde: casaV,
    motivos: [
      { ic: "olho", parte: "O olhar", fonte: `Vênus em ${SIGNOS[sV].nome}`, texto: OLHAR_VENUS[sV] },
      { ic: "brilho", parte: "O jeito de chegar", fonte: `${onde7} em ${SIGNOS[s7].nome}`, texto: `O cabelo e a presença seguem o signo de quem completa você: gente que vive ${SIGNOS[s7].estilo}.` },
      { ic: "lua", parte: "O rosto", fonte: `Lua em ${SIGNOS[sL].nome}`, texto: ROSTO_LUA[el(sL)] },
      { ic: "raio", parte: "A força do traço", fonte: `Marte em ${SIGNOS[sM].nome}`, texto: FORCA_MARTE[el(sM)] },
    ],
  };
}
