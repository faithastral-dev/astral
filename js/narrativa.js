// Narrativa: transforma o céu real em capítulos, com começo, tensão, virada e gancho.
// Todo gancho aponta para um evento calculado, com data e hora de verdade.
import { longitudes, julianDay, signo } from "./astro.js";
import { localParaUtc } from "./geo.js";
import { aspectosLua } from "./calendario.js";
import { casaPara, melhoresDiasAmor, proximosEventos, revolucaoSolar, anoAstral, somaDias, isoDe } from "./previsoes.js";
import { SIGNOS, AMOR_LUA_CASA, VENUS_CASA } from "./textos.js";
import {
  CAPITULO_DIA, AMOR_CENA_2, LUA_TENSA, LUA_LEVE, VIRADA_CASA, PERGUNTA_CASA, CAPITULO_AMOR, CENA_CASA, TITULO_ANO,
} from "./textos-historia.js";

const DIA = 86400000;
const HORA = 3600000;
/** Casa por onde um corpo passa num instante (natal, se houver hora; senão, solar). */
const casaEm = (id, t, ctx) => casaPara(longitudes(julianDay(t), [id])[id], ctx);

/** Instante, entre a e b, em que o corpo deixa a casa em que está em a. */
function troca(id, a, b, ctx) {
  const c = casaEm(id, a, ctx);
  while (b - a > 60000) {
    const m = (a + b) / 2;
    if (casaEm(id, m, ctx) === c) a = m; else b = m;
  }
  return b;
}
/** Trocas de casa da Lua entre t0 e t1. */
function trocasLua(t0, t1, ctx) {
  const res = [];
  for (let t = t0; t < t1; t += 2 * HORA) {
    if (casaEm("lua", t, ctx) !== casaEm("lua", t + 2 * HORA, ctx)) {
      const tt = troca("lua", t, t + 2 * HORA, ctx);
      const casa = casaEm("lua", tt, ctx);
      res.push({ t: tt, casa, texto: VIRADA_CASA[casa - 1] });
    }
  }
  return res;
}
const TENSOS = [0, 90, 180, 270];
const DUROS = ["marte", "saturno", "urano", "netuno", "plutao"];
// Peso narrativo: o que rende mais história no dia.
const PESO = { plutao: 5, saturno: 5, marte: 5, venus: 4, urano: 4, netuno: 3, jupiter: 3, mercurio: 3, sol: 2 };

/** Que dia da passagem da Lua é este (0 = chegou agora, 1 = meio, 2 = despedida). */
function cenaDaLua(meioDia, ctx) {
  const c = casaEm("lua", meioDia, ctx);
  if (casaEm("lua", meioDia - DIA, ctx) !== c) return 0;
  return casaEm("lua", meioDia + DIA, ctx) !== c ? 2 : 1;
}

/**
 * Capítulo do dia (ctx: { sig, mapa? }): manchete, abertura, momento do dia (com hora),
 * virada (se a Lua troca de casa no dia) e continuação (a próxima troca).
 */
export function capituloDia(ctx, iso, tz) {
  const meio = localParaUtc(iso, "12:00", tz);
  const ini = localParaUtc(iso, "00:00", tz), fim = localParaUtc(somaDias(iso, 1), "00:00", tz);
  const casa = casaEm("lua", meio, ctx);
  const cena = cenaDaLua(meio, ctx);
  const [titulo, abertura] = CAPITULO_DIA[casa - 1][cena];

  // O aspecto mais marcante da Lua entre 7h e 23h
  const asps = aspectosLua(ini + 7 * HORA, ini + 23 * HORA).map((a) => {
    const tenso = a.angulo === 0 ? DUROS.includes(a.planeta) : TENSOS.includes(a.angulo);
    return { ...a, tenso, peso: PESO[a.planeta] + (tenso ? 1 : 0) };
  }).sort((a, b) => b.peso - a.peso);
  const m = asps[0];
  const momento = m ? { t: m.t, planeta: m.planeta, tenso: m.tenso, texto: (m.tenso ? LUA_TENSA : LUA_LEVE)[m.planeta] } : null;

  const trocas = trocasLua(ini, ini + 6 * DIA, ctx);
  const doDia = trocas.find((x) => x.t < fim);
  const prox = trocas.find((x) => x.t >= fim);
  return {
    casa, cena, titulo, abertura, momento,
    // Se a Lua mudou de manhã, a manchete (meio-dia) já é a da casa nova.
    virada: doDia ? { ...doDia, jaFoi: doDia.t <= meio } : null,
    continua: prox ? { ...prox, pergunta: PERGUNTA_CASA[prox.casa - 1] } : null,
    amor: cena === 1 ? AMOR_CENA_2[casa - 1] : AMOR_LUA_CASA[casa - 1],
  };
}

/** Arco do amor: a passagem de Vênus pela casa atual, com início, fim e próximo capítulo. */
export function arcoAmor(ctx, iso, tz) {
  const t = localParaUtc(iso, "12:00", tz);
  const casa = casaEm("venus", t, ctx);
  let a = t, b = t;
  while (casaEm("venus", a, ctx) === casa && t - a < 250 * DIA) a -= DIA;
  while (casaEm("venus", b, ctx) === casa && b - t < 250 * DIA) b += DIA;
  const inicio = troca("venus", a, a + DIA, ctx), fim = troca("venus", b - DIA, b, ctx);
  const prox = casaEm("venus", fim + HORA, ctx);
  const total = Math.max(1, Math.round((fim - inicio) / DIA));
  const dia = Math.min(total, Math.max(1, Math.ceil((t - inicio) / DIA)));
  return {
    casa, inicio, fim, dia, total, progresso: Math.round((dia / total) * 100),
    titulo: CAPITULO_AMOR[casa - 1].titulo, texto: VENUS_CASA[casa - 1], meio: CAPITULO_AMOR[casa - 1].meio,
    proximo: CAPITULO_AMOR[prox - 1].titulo,
  };
}

const PRINCIPAL = (e) => e.tipo === "eclipse" || (e.tipo === "fase" && (e.fase === 0 || e.fase === 2))
  || (e.tipo === "ingresso" && ["venus", "marte", "jupiter", "saturno"].includes(e.planeta))
  || (e.tipo === "retro" && ["mercurio", "venus", "marte"].includes(e.planeta));
const FORCA = (e) => (e.tipo === "eclipse" ? 5 : e.tipo === "fase" ? 4 : e.planeta === "venus" ? 3 : e.tipo === "retro" ? 3 : 2);

/** O que vem a seguir: o melhor dia para o amor e a próxima grande virada do céu. */
export function aSeguir(ctx, iso, tz) {
  const amanha = somaDias(iso, 1);
  const { dias } = melhoresDiasAmor(ctx, amanha, 30, tz);
  const amor = dias.reduce((a, b) => (b.score > a.score ? b : a));
  const t0 = localParaUtc(amanha, "00:00", tz);
  const virada = proximosEventos(ctx, t0, t0 + 45 * DIA, tz).find(PRINCIPAL) || null;
  const faltam = (d) => Math.round((Date.parse(d) - Date.parse(iso)) / DIA);
  return {
    amor: { ...amor, faltam: faltam(amor.iso) },
    virada: virada && { ...virada, faltam: faltam(isoDe(virada.t, tz)), pergunta: PERGUNTA_CASA[virada.casa - 1] },
  };
}

/** Semana e mês em três atos: como começa, o ponto de virada, como termina. E o que vem depois. */
export function atosPeriodo(ctx, inicioISO, nDias, tz) {
  const corpo = nDias > 10 ? "sol" : "lua"; // a Lua conta a semana; o Sol conta o mês
  const grupos = [];
  for (let i = 0; i < nDias; i++) {
    const iso = somaDias(inicioISO, i);
    const casa = casaEm(corpo, localParaUtc(iso, "12:00", tz), ctx);
    const g = grupos[grupos.length - 1];
    if (g && g.casa === casa) g.fim = iso; else grupos.push({ casa, ini: iso, fim: iso });
  }
  const t0 = localParaUtc(inicioISO, "00:00", tz), t1 = localParaUtc(somaDias(inicioISO, nDias), "00:00", tz);
  const evs = proximosEventos(ctx, t0, t1 + 45 * DIA, tz).filter(PRINCIPAL);
  const dentro = evs.filter((e) => e.t < t1).sort((a, b) => FORCA(b) - FORCA(a) || a.t - b.t);
  const depois = evs.find((e) => e.t >= t1);
  const ato = (g) => ({ ini: g.ini, fim: g.fim, texto: CENA_CASA[g.casa - 1] });
  return {
    comeco: ato(grupos[0]),
    virada: dentro[0] || null,
    final: grupos.length > 1 ? ato(grupos[grupos.length - 1]) : null,
    depois: depois ? { ...depois, pergunta: PERGUNTA_CASA[depois.casa - 1] } : null,
  };
}

/** O nome do ano pessoal e em que mês dele a pessoa está. Leve: só calcula a revolução solar. */
export function nomeDoAno(perfil, mapa, hojeISO) {
  const [, bm, bd] = perfil.data.split("-").map(Number);
  const [hy, hm, hd] = hojeISO.split("-").map(Number);
  const ano = anoAstral(perfil.data, hojeISO);
  const mes = (hy - ano) * 12 + hm - bm + (hd >= bd ? 1 : 0);
  const rs = revolucaoSolar(mapa, ano, bm, bd, perfil.local).mapa;
  const asc = rs.casas ? signo(rs.casas.asc).signo : null;
  return { mes: Math.max(1, Math.min(12, mes)), titulo: asc === null ? null : TITULO_ANO[asc], signo: asc === null ? null : SIGNOS[asc].nome };
}
