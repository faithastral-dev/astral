// Horóscopo do dia, gerado a partir do céu real do dia (trânsitos).
import { posicoes, julianDay, signo, aspectos, faseLua, norm, casaDe } from "./astro.js";
import { localParaUtc } from "./geo.js";
import {
  SIGNOS, PLANETAS, MARTE_CASA, FASES, CORES,
  TRANSITO_ACAO, NATAL_AREA, TRANSITO_FIM, CASAL_LUA_CASA, CASAL_AREA, FACA_EVITE, AREAS,
} from "./textos.js";

const CASAS_CURTO = ["identidade", "dinheiro", "comunicação", "família", "romance", "rotina e saúde",
  "parcerias", "intimidade", "horizontes", "carreira", "amizades", "bastidores"];

/** Número pseudoaleatório estável para uma semente (mesmo dia e signo = mesmo resultado). */
function semente(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Relação entre dois signos pela distância no zodíaco (aspecto por signo inteiro). */
export function relacao(s1, s2) {
  const d = Math.min(norm((s1 - s2) * 30), norm((s2 - s1) * 30)) / 30;
  return { 0: 1, 1: 0, 2: 0.8, 3: -0.7, 4: 1, 5: -0.2, 6: -0.3 }[d];
}

const estrelas = (x) => Math.max(1, Math.min(5, Math.round(x)));

/** Céu de um dia (meio-dia no fuso informado). */
const cacheCeu = new Map();
export function ceuDoDia(dataISO, tz) {
  const chave = dataISO + tz;
  if (!cacheCeu.has(chave)) {
    if (cacheCeu.size > 800) cacheCeu.clear();
    cacheCeu.set(chave, calcularCeu(dataISO, tz));
  }
  return cacheCeu.get(chave);
}

function calcularCeu(dataISO, tz) {
  const utc = localParaUtc(dataISO, "12:00", tz);
  const jd = julianDay(utc);
  const pl = posicoes(jd);
  const por = Object.fromEntries(pl.map((p) => [p.id, p]));
  const fase = faseLua(jd);
  const idxFase = Math.floor(norm(fase.angulo + 22.5) / 45) % 8;
  return { jd, planetas: pl, por, fase: { ...fase, ...FASES[idxFase], indice: idxFase } };
}

/**
 * Horóscopo do dia para um signo solar (0 a 11).
 * mapa: se vier com casas (hora conhecida), as leituras usam as casas natais da pessoa.
 */
export function horoscopoSigno(sig, ceu, dataISO, mapa = null) {
  const casa = (id) => (mapa?.casas ? casaDe(ceu.por[id].lon, mapa.casas.cusps) : norm((signo(ceu.por[id].lon).signo - sig) * 30) / 30 + 1);
  const lua = signo(ceu.por.lua.lon).signo;
  const venus = signo(ceu.por.venus.lon).signo;
  const marte = signo(ceu.por.marte.lon).signo;
  const sol = signo(ceu.por.sol.lon).signo;
  const rnd = semente(dataISO + ":" + sig);

  const casaLua = casa("lua");
  const casaVenus = casa("venus");
  const casaMarte = casa("marte");

  // Pontuações: relação dos astros do dia com o seu signo, mais um leve fator do dia.
  const bonus = (c, bons) => (bons.includes(c) ? 0.8 : 0);
  const amor = 2.6 + relacao(lua, sig) * 0.8 + relacao(venus, sig) * 1.2 + bonus(casaLua, [5, 7, 1]) + bonus(casaVenus, [5, 7, 1]) + (rnd() - 0.5);
  const trabalho = 3 + relacao(sol, sig) * 0.6 + relacao(marte, sig) * 0.8 + bonus(casaLua, [10, 6, 2]) + (ceu.por.mercurio.retro ? -0.5 : 0) + (rnd() - 0.5);
  const energia = 3 + relacao(lua, sig) * 1.0 + relacao(marte, sig) * 0.8 + (casaLua === 12 ? -0.8 : 0) + (rnd() - 0.5);

  const avisos = [];
  if (ceu.por.mercurio.retro) avisos.push("Mercúrio retrógrado: revise mensagens, contratos e evite decisões apressadas.");
  if (ceu.por.venus.retro) avisos.push("Vênus retrógrada: fase de rever relações; ex podem reaparecer. Evite começar compromissos sérios agora.");
  if (ceu.por.marte.retro) avisos.push("Marte retrógrado: energia mais lenta. Retome projetos antigos em vez de começar novos.");

  // Áreas extras (premium): Lua sobre o setor da área + regente da área em relação ao signo.
  const areas = {};
  for (const [id, A] of Object.entries(AREAS)) {
    const sigCasa = (sig + A.casas[0] - 1) % 12;
    const regente = signo(ceu.por[A.regente].lon).signo;
    let n = 3 + relacao(lua, sigCasa) * 0.9 + relacao(regente, sig) * 0.6 + (A.casas.includes(casaLua) ? 0.8 : 0) + (rnd() - 0.5) * 0.8;
    if (id === "profissional" && ceu.por.mercurio.retro) n -= 0.4;
    const nota = estrelas(n);
    const tom = nota >= 4 ? "bom" : nota <= 2 ? "dificil" : "neutro";
    const lista = A[tom];
    let texto = lista[Math.floor(rnd() * lista.length)];
    if (A.casas[0] === casaLua) texto += ` A Lua passa hoje pelo seu setor de ${CASAS_CURTO[A.casas[0] - 1]}: o tema fica em evidência.`;
    areas[id] = { nome: A.nome, icone: A.icone, premium: A.premium, nota, texto };
  }

  return {
    areas,
    signo: SIGNOS[sig],
    indice: sig,
    faca: FACA_EVITE[casaLua - 1].faca,
    evite: FACA_EVITE[casaLua - 1].evite,
    casaLua,
    energia_txt: MARTE_CASA[casaMarte - 1],
    notas: { amor: estrelas(amor), trabalho: estrelas(trabalho), energia: estrelas(energia) },
    bruto: { amor, trabalho, energia },
    numero: 1 + Math.floor(rnd() * 60),
    cor: CORES[Math.floor(rnd() * CORES.length)],
    avisos,
  };
}

/** Trânsitos do dia sobre um mapa natal (horóscopo personalizado). */
export function transitosPessoais(mapa, ceu) {
  const natais = mapa.planetas
    // Sem a hora, a Lua natal pode errar até 7°: não serve para trânsitos.
    .filter((p) => NATAL_AREA[p.id] && (p.id !== "lua" || mapa.horaConhecida))
    .map((p) => ({ id: p.id, lon: p.lon }));
  if (mapa.casas) {
    natais.push({ id: "asc", lon: mapa.casas.asc }, { id: "mc", lon: mapa.casas.mc });
  }
  const transito = ceu.planetas
    .filter((p) => TRANSITO_ACAO[p.id])
    .map((p) => ({ id: p.id, lon: p.lon }));
  // Orbes menores que no mapa natal: trânsitos valem quando estão justos.
  const lista = aspectos(transito, natais, { fator: 0.3 })
    // A Lua passa rápido; os lentos sobre pontos lentos não dizem nada sobre um dia.
    .filter((a) => !(["urano", "netuno", "plutao", "saturno", "jupiter"].includes(a.a) && ["jupiter", "saturno"].includes(a.b)))
    .slice(0, 6);
  return lista.map((a) => {
    const nat = a.aspecto.natureza;
    return {
      ...a,
      titulo: `${PLANETAS[a.a].nome} ${a.aspecto.glifo} ${PLANETAS[a.b].nome} natal`,
      texto: `${cap(TRANSITO_ACAO[a.a])} ${NATAL_AREA[a.b]}. ${TRANSITO_FIM[a.a][nat]}`,
      natureza: nat,
    };
  });
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const FIM_CASAL = {
  harmonia: "Fica mais fácil se entender; aproveitem para ficar por perto.",
  tensao: "Um pouco de atrito é natural: combinem antes de reagir.",
  fusao: "O tema toma conta do dia de vocês e pede uma conversa.",
};

/** Horóscopo do dia para um casal, a partir do mapa composto. */
export function horoscopoCasal(composto, ceu, dataISO) {
  const por = Object.fromEntries(composto.planetas.map((p) => [p.id, p]));
  const sigSol = signo(por.sol.lon).signo;
  const sigLua = signo(ceu.por.lua.lon).signo;
  const casaLua = norm((sigLua - sigSol) * 30) / 30 + 1;

  const alvos = ["sol", "lua", "venus", "marte"].map((id) => ({ id, lon: por[id].lon }));
  if (composto.casas) alvos.push({ id: "asc", lon: composto.casas.asc });
  const transito = ceu.planetas
    .filter((p) => ["sol", "lua", "mercurio", "venus", "marte", "jupiter", "saturno"].includes(p.id))
    .map((p) => ({ id: p.id, lon: p.lon }));
  const asps = aspectos(transito, alvos, { fator: 0.3 }).slice(0, 3);

  let nota = 3 + relacao(sigLua, sigSol) * 0.6;
  for (const a of asps) nota += (a.aspecto.natureza === "harmonia" ? 0.6 : a.aspecto.natureza === "tensao" ? -0.5 : 0.3) * a.forca;
  const rnd = semente(dataISO + ":casal:" + Math.round(por.sol.lon * 10));
  nota += (rnd() - 0.5) * 0.6;

  return {
    texto: CASAL_LUA_CASA[casaLua - 1],
    nota: estrelas(nota),
    transitos: asps.map((a) => ({
      ...a,
      natureza: a.aspecto.natureza,
      titulo: `${PLANETAS[a.a].nome} ${a.aspecto.glifo} ${PLANETAS[a.b].nome} do casal`,
      texto: `${cap(TRANSITO_ACAO[a.a])} ${CASAL_AREA[a.b]}. ${FIM_CASAL[a.aspecto.natureza]}`,
    })),
  };
}

/** Em que casa natal está a Lua de hoje (se o mapa tiver hora). */
export function luaNaCasaNatal(mapa, ceu) {
  return mapa.casas ? casaDe(ceu.por.lua.lon, mapa.casas.cusps) : null;
}
