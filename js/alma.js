// Alma gêmea: tira do mapa os traços do retrato e a leitura de quem a pessoa procura.
// O mesmo mapa dá sempre o mesmo retrato. É um símbolo, não a previsão de um rosto real.
import { signo, norm } from "./astro.js";
import { SIGNOS } from "./textos.js";
import { casaPara } from "./previsoes.js";
import { sorteio } from "./retrato.js";
import { TRACOS, PERSONA, LUZ, SOMBRA, COMO_AMA, COMO_CUIDA, QUIMICA, TRABALHO, JA_VIVEU, MANIAS, PRIMEIRA_CONVERSA, PORTE, VOZ, ESTILO, VE_EM_VOCE, FUTURO, DOMINGO, CONQUISTA } from "./textos-leitura.js";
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
const SORRISO = { fogo: 0.95, terra: 0.55, ar: 0.8, água: 0.4 };
const SOBRANCELHA = { fogo: 0.95, terra: 0.65, ar: 0.3, água: 0.5 };
// Diferença de idade em relação à pessoa, pelo signo da casa 7 (Capricórnio amadurece, Gêmeos rejuvenesce).
const IDADE = [-2, 2, -3, 1, 0, 1, 0, 2, -1, 5, -1, 1];
const NOME_CABELO = {
  preso: "preso, com mechas soltas", chanel: "curto, na altura do queixo", ondulado: "comprido e ondulado", liso: "comprido e liso", cacheado: "cacheado", crespo: "crespo",
  raspado: "bem curto", curto: "curto e um pouco bagunçado", topete: "curto dos lados, alto em cima", medio: "comprido, penteado para trás",
};
const NOME_COR = { preto: "preto", castanho: "castanho", mel: "claro, cor de mel", ruivo: "ruivo" };
const NOME_OLHOS = { amendoado: "amendoados", grande: "grandes", puxado: "puxados", doce: "de cantos suaves" };
const NOME_ROSTO = { marcado: "traços marcados", redondo: "rosto cheio", fino: "rosto fino", suave: "traços suaves" };

/** Lê o mapa e devolve o retrato e a leitura. busca: "m", "f" ou "x" (o mapa escolhe). idade: a de quem procura, hoje. */
export function almaGemea(mapa, busca = "x", idade = 30) {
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
    sexo, cabelo, cor, semente, rosto: ROSTO[el(sL)], olhos: OLHOS[sV],
    sorriso: varia(SORRISO[el(sV)]), labios: r(), nariz: r(), sobrancelha: varia(SOBRANCELHA[el(sM)]),
    barba: sexo === "m" ? de(barba) : 0,
    oculos: [2, 5, 10].includes(s7) && r() < 0.5, sardas: [0, 4, 8].includes(s7) && r() < 0.45, brinco: r() < (sexo === "m" ? 0.2 : 0.7),
    gola: r() < 0.4 ? "v" : "o",
  };
  tracos.pele = de(cabelo === "crespo" ? [2, 3, 3, 4, 4] : cor === "ruivo" ? [0, 0, 1] : cor === "mel" ? [0, 1, 2] : [0, 1, 1, 2, 2, 3]);
  tracos.irisClara = tracos.pele < 2 && ["ar", "água"].includes(el(sV)) && semente % 3 !== 0;
  // Faixa de dez anos em torno da idade provável. Nunca abaixo de 18.
  const meio = Math.max(23, Math.min(85, Math.round(idade) + IDADE[s7] + (semente % 5) - 2));
  tracos.idade = meio;
  tracos.grisalho = Math.max(0, Math.min(1, (meio - 42) / 30)) * (0.6 + (semente % 7) / 15);
  const sMe = sg(pl.mercurio.lon), sSa = sg(pl.saturno.lon), sTr = mapa.casas ? sg(mapa.casas.cusps[3]) : (s7 + 9) % 12;
  const nome = (s) => SIGNOS[s].nome;
  const casaV = casaPara(pl.venus.lon, { sig, mapa: mapa.casas ? mapa : null });
  const onde7 = mapa.casas ? "Casa 7" : "Casa 7 solar";
  return {
    tracos, signo: s7, comHora: !!mapa.casas,
    titulo: ALMA_TITULO[s7], presenca: ALMA_PRESENCA[s7], sinais: ALMA_SINAIS[s7], onde: ALMA_ONDE[casaV - 1], casaOnde: casaV,
    idade: [meio - 5, meio + 5],
    chips: TRACOS[s7],
    ficha: [
      ["Idade aproximada", `Entre ${meio - 5} e ${meio + 5} anos`],
      ["Cabelo", `${NOME_COR[cor]}, ${NOME_CABELO[cabelo]}${tracos.grisalho > 0.12 ? ", com fios brancos" : ""}`],
      ["Rosto", `${NOME_ROSTO[tracos.rosto]}, olhos ${NOME_OLHOS[tracos.olhos]}${tracos.irisClara ? " e claros" : " e escuros"}${tracos.barba === 2 ? ", barba" : tracos.barba ? ", barba por fazer" : ""}${tracos.oculos ? ", óculos" : ""}${tracos.sardas ? ", sardas" : ""}`],
      ["Porte", PORTE[el(sM)]], ["Voz", VOZ[el(sMe)]], ["Estilo", ESTILO[el(sV)]],
    ],
    capitulos: [
      { titulo: "Quem é essa pessoa", fonte: `${onde7} em ${nome(s7)}`, textos: PERSONA[s7] },
      { titulo: "O melhor e o difícil", fonte: `${onde7} em ${nome(s7)}`, itens: LUZ[s7], sombra: SOMBRA[s7] },
      { titulo: "Como ama", fonte: `Vênus em ${nome(sV)}`, textos: [COMO_AMA[sV]] },
      { titulo: "Como cuida de você", fonte: `Lua em ${nome(sL)}`, textos: [COMO_CUIDA[sL]] },
      { titulo: "A química entre vocês", fonte: `Marte em ${nome(sM)}`, textos: [QUIMICA[sM]] },
      { titulo: "O que faz da vida", fonte: `${mapa.casas ? "Casa 4" : "Casa 4 solar"} em ${nome(sTr)}`, textos: [TRABALHO[sTr]] },
      { titulo: "O que já viveu", fonte: `Saturno em ${nome(sSa)}`, textos: [JA_VIVEU[el(sSa)]] },
      { titulo: "A primeira conversa", fonte: `Mercúrio em ${nome(sMe)}`, textos: [PRIMEIRA_CONVERSA[el(sMe)], `Uma mania para reconhecer: ${MANIAS[sMe][0].toLowerCase()}${MANIAS[sMe].slice(1)}`] },
      { titulo: "Como conquistar", fonte: `${onde7} em ${nome(s7)}`, textos: [CONQUISTA[s7]] },
      { titulo: "Um domingo de vocês", fonte: `Lua em ${nome(sL)}`, textos: [DOMINGO[sL]] },
      { titulo: "O que vê em você", fonte: `Sol em ${nome(sig)}`, textos: [VE_EM_VOCE[sig]] },
      { titulo: "O que vocês constroem", fonte: `${onde7} em ${nome(s7)}`, textos: [FUTURO[s7]] },
    ],
    motivos: [
      { ic: "olho", parte: "O olhar", fonte: `Vênus em ${SIGNOS[sV].nome}`, texto: OLHAR_VENUS[sV] },
      { ic: "brilho", parte: "O jeito de chegar", fonte: `${onde7} em ${SIGNOS[s7].nome}`, texto: `O cabelo e a presença seguem o signo de quem completa você: gente que vive ${SIGNOS[s7].estilo}.` },
      { ic: "lua", parte: "O rosto", fonte: `Lua em ${SIGNOS[sL].nome}`, texto: ROSTO_LUA[el(sL)] },
      { ic: "raio", parte: "A força do traço", fonte: `Marte em ${SIGNOS[sM].nome}`, texto: FORCA_MARTE[el(sM)] },
    ],
  };
}
