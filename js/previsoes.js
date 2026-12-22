// Previsões de período (semana e mês), melhores dias para o amor,
// Relatório do Amor e Guia do Ano (revolução solar).
import { longitudes, julianDay, norm, diff, signo, aspectos, casaDe, lilith, mapaNatal } from "./astro.js";
import { localParaUtc } from "./geo.js";
import { ceuDoDia, horoscopoSigno, relacao } from "./horoscopo.js";
import { mesDoCeu, luaForaDeCurso } from "./calendario.js";
import { SIGNOS, PLANETAS, CASAS, VENUS_SIGNOS, MARTE_SIGNOS, TRANSITO_ACAO, NATAL_AREA, TRANSITO_FIM } from "./textos.js";
import {
  VENUS_CASA_NATAL, MARTE_CASA_NATAL, DESC_SIGNOS, CASA5_SIGNOS, CASA8_SIGNOS, LILITH_SIGNOS, PLANETA_AMOR,
  ASPECTOS_AMOR, RESUMO_ELEMENTO_VENUS, RS_ASC, RS_SOL_CASA, INGRESSO_CASA,
} from "./textos-amor.js";
import { TITULO_ANO, TITULO_MES, CENA_CASA, CAPITULO_AMOR, PADRAO_AMOR } from "./textos-historia.js";

const HORA = 3600000;
const DIA = 24 * HORA;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const estrelas = (x) => Math.max(1, Math.min(5, Math.round(x)));
export const somaDias = (iso, n) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
export const isoDe = (t, tz) => new Date(t).toLocaleDateString("en-CA", { timeZone: tz });

function bissecao(f, a, b) {
  let fa = f(a);
  for (let i = 0; i < 40 && b - a > 30000; i++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m;
  }
  return (a + b) / 2;
}

/** Casa de uma longitude: natal (se houver hora) ou solar (a partir do signo). */
export function casaPara(lon, { sig, mapa }) {
  if (mapa?.casas) return casaDe(lon, mapa.casas.cusps);
  return norm((signo(lon).signo - sig) * 30) / 30 + 1;
}

/** Eventos do céu (ingressos, lunações, eclipses, estações) entre t0 e t1. */
function eventosPeriodo(t0, t1, tz) {
  const res = [];
  let [y, m] = isoDe(t0, tz).split("-").map(Number);
  const [yf, mf] = isoDe(t1 - 1, tz).split("-").map(Number);
  for (;;) {
    res.push(...mesDoCeu(y, m, tz, { soEventos: true }).eventos.filter((e) => e.t >= t0 && e.t < t1));
    if (y === yf && m === mf) break;
    m++; if (m > 12) { m = 1; y++; }
  }
  return res;
}

/** Traduz um evento do céu para as casas da pessoa. Devolve null para o que não interessa. */
function interpretar(ev, ctx) {
  const h = casaPara(ev.lon, ctx);
  const C = CASAS[h - 1];
  let texto;
  if (ev.tipo === "ingresso") texto = `Na sua casa ${h}, ${INGRESSO_CASA[ev.planeta]} ${C.em}.`;
  else if (ev.tipo === "eclipse") texto = `${ev.texto} Para você, as mudanças passam por ${C.tema}.`;
  else if (ev.tipo === "fase") {
    if (ev.fase === 0) texto = `Na sua casa ${h}, é hora de plantar um começo. O tema é ${C.tema}.`;
    else if (ev.fase === 2) texto = `Na sua casa ${h}, algo chega ao auge e fica claro. O tema é ${C.tema}.`;
    else return null;
  } else if (ev.tipo === "retro") texto = `${ev.texto} Na sua casa ${h}: revise o que envolve ${C.tema}.`;
  else if (ev.tipo === "direto") texto = `Os assuntos ligados a ${C.tema} voltam a andar.`;
  else return null;
  return { ...ev, casa: h, texto };
}

/** Eventos do céu entre t0 e t1, já traduzidos para as casas da pessoa. */
export const proximosEventos = (ctx, t0, t1, tz) => eventosPeriodo(t0, t1, tz).map((e) => interpretar(e, ctx)).filter(Boolean);

const NATAIS = ["sol", "lua", "mercurio", "venus", "marte", "jupiter", "saturno"];
const TRANSITANTES = ["sol", "mercurio", "venus", "marte", "jupiter", "saturno", "urano", "netuno", "plutao"];
const LENTOS = ["jupiter", "saturno", "urano", "netuno", "plutao"];

/** Trânsitos sobre o mapa natal ao longo de um período, agrupados em janelas. */
function transitosNoPeriodo(mapa, t0, nDias, { passo = 1, fator = 0.15, transitantes = TRANSITANTES, natais = NATAIS } = {}) {
  const alvos = mapa.planetas.filter((p) => natais.includes(p.id) && (p.id !== "lua" || mapa.horaConhecida)).map((p) => ({ id: p.id, lon: p.lon }));
  if (mapa.casas) alvos.push({ id: "asc", lon: mapa.casas.asc }, { id: "mc", lon: mapa.casas.mc });
  const janelas = [];
  const atual = new Map(); // chave do trânsito -> janela mais recente
  for (let i = 0; i < nDias; i += passo) {
    const t = t0 + i * DIA + 12 * HORA;
    const L = longitudes(julianDay(t), transitantes);
    const trans = transitantes.map((id) => ({ id, lon: L[id] }));
    for (const a of aspectos(trans, alvos, { fator })) {
      if (LENTOS.includes(a.a) && ["jupiter", "saturno"].includes(a.b)) continue;
      if (a.a === a.b && ["jupiter", "saturno"].includes(a.a)) continue;
      const k = `${a.a}-${a.b}-${a.aspecto.id}`;
      const j = atual.get(k);
      if (j && t - j.fim <= 30 * DIA) {
        j.fim = t;
        if (a.forca > j.forca) { j.forca = a.forca; j.pico = t; }
      } else {
        // nova janela (ou o trânsito voltou depois de um tempo, por retrogradação)
        const nova = { ...a, ini: t, fim: t, pico: t };
        janelas.push(nova);
        atual.set(k, nova);
      }
    }
  }
  return janelas
    .map((j) => ({
      ...j,
      natureza: j.aspecto.natureza,
      titulo: `${PLANETAS[j.a].nome} ${j.aspecto.glifo} ${PLANETAS[j.b].nome} natal`,
      texto: `${cap(TRANSITO_ACAO[j.a])} ${NATAL_AREA[j.b]}. ${TRANSITO_FIM[j.a][j.aspecto.natureza]}`,
    }))
    .sort((x, y) => x.pico - y.pico);
}

// ---------- semana e mês ----------

/**
 * Previsão de período para um signo (e, se houver, para o mapa).
 * ctx: { sig, mapa? }. Devolve notas dia a dia, destaques, eventos e trânsitos pessoais.
 */
export function previsaoPeriodo(ctx, inicioISO, nDias, tz) {
  // O amor vem do mesmo cálculo de "Melhores dias", para as telas nunca se contradizerem.
  const doAmor = melhoresDiasAmor(ctx, inicioISO, nDias, tz).dias;
  const limite = (x) => Math.max(1, Math.min(5, x));
  const dias = doAmor.map(({ iso, score }) => {
    const { trabalho, energia } = horoscopoSigno(ctx.sig, ceuDoDia(iso, tz), iso, ctx.mapa).bruto;
    const d = { iso, amor: limite(score / 20), trabalho: limite(trabalho), energia: limite(energia) };
    return { ...d, media: (d.amor + d.trabalho + d.energia) / 3 };
  });
  const melhor = (k) => dias.reduce((a, b) => (b[k] > a[k] ? b : a));
  const melhorAmor = melhor("amor"), melhorTrabalho = melhor("trabalho");
  const pior = dias.filter((d) => d !== melhorAmor && d !== melhorTrabalho).reduce((a, b) => (b.media < a.media ? b : a));

  const t0 = localParaUtc(inicioISO, "00:00", tz);
  const t1 = t0 + nDias * DIA;
  const eventos = proximosEventos(ctx, t0, t1, tz);

  const ceu0 = ceuDoDia(inicioISO, tz);
  const casa = (id) => casaPara(ceu0.por[id].lon, ctx);
  const hs = casa("sol"), hv = casa("venus"), hm = casa("marte");
  const intro = [
    `O Sol passa pela sua casa ${hs}: o foco do período vai para ${CASAS[hs - 1].tema}.`,
    `Vênus, na casa ${hv}, coloca o amor ${CASAS[hv - 1].em}.`,
    `Marte, na casa ${hm}, pede ação ${CASAS[hm - 1].em}.`,
  ];
  const ceuFim = ceuDoDia(somaDias(inicioISO, nDias - 1), tz);
  if (ceu0.por.mercurio.retro || ceuFim.por.mercurio.retro) intro.push("Mercúrio fica retrógrado em parte do período: revise mensagens e evite assinar contratos às pressas.");
  if (ceu0.por.venus.retro || ceuFim.por.venus.retro) intro.push("Vênus retrógrada: fase de rever relações; ex podem reaparecer.");

  // Os mais fortes do período (planetas lentos marcam mais), mostrados em ordem de data.
  const forca = (x) => x.forca + (LENTOS.includes(x.a) ? 1 : x.a === "marte" || x.a === "venus" ? 0.4 : 0);
  const transitos = ctx.mapa
    ? transitosNoPeriodo(ctx.mapa, t0, nDias).sort((a, b) => forca(b) - forca(a)).slice(0, nDias > 10 ? 10 : 6).sort((a, b) => a.pico - b.pico)
    : [];
  const nota = (k) => estrelas(dias.reduce((s, d) => s + d[k], 0) / dias.length);
  return {
    dias, intro, eventos, transitos,
    notas: { amor: nota("amor"), trabalho: nota("trabalho"), energia: nota("energia") },
    melhorAmor, melhorTrabalho, atencao: pior,
  };
}

// ---------- melhores dias para o amor ----------

const PESO = { lua: 7, venus: 12, sol: 5, marte: 7, jupiter: 10, saturno: 9 };
const ALVO_NATAL = { venus: "sua Vênus", marte: "seu Marte", sol: "seu Sol", lua: "sua Lua", dsc: "sua casa 7" };
const ALVO_CASAL = { venus: "a Vênus do casal", marte: "o Marte do casal", sol: "o Sol do casal", lua: "a Lua do casal", dsc: "a casa 7 do casal" };
const alvoDe = (nome) => ({ venus: `a Vênus de ${nome}`, marte: `o Marte de ${nome}`, sol: `o Sol de ${nome}`, lua: `a Lua de ${nome}`, dsc: `a casa 7 de ${nome}` });
/** "a Vênus de Bia" -> "à Vênus de Bia"; "o Sol" -> "ao Sol"; "sua Lua" -> "a sua Lua". */
const crase = (n) => (n.startsWith("a ") ? `à ${n.slice(2)}` : n.startsWith("o ") ? `ao ${n.slice(2)}` : `a ${n}`);
export const TAGS_AMOR = { romance: "Encontro e romance", conversa: "Conversa a dois", paixao: "Paixão e intimidade" };
const BONUS_CASA = { 5: 14, 7: 12, 8: 8, 1: 6, 11: 4, 6: -3, 12: -8 };

function fatorAspecto(nat, p) {
  if (nat === "harmonia") return 1;
  if (nat === "fusao") return p === "saturno" ? -0.5 : p === "marte" ? 0.8 : 1;
  return p === "saturno" || p === "marte" ? -1 : -0.6;
}
const tagDe = (a) => (a.a === "marte" || a.b === "marte" ? "paixao" : a.b === "lua" || a.b === "dsc" ? "conversa" : "romance");

/**
 * Pontua os próximos dias para o amor (0 a 100).
 * ctx: { sig, mapa? } para uma pessoa; no casal, mapa é o composto e
 * parceiros traz os dois mapas: [{ mapa, nome }, { mapa, nome }].
 */
export function melhoresDiasAmor(ctx, inicioISO, nDias, tz) {
  const t0 = localParaUtc(inicioISO, "00:00", tz);
  const vocs = luaForaDeCurso(t0, t0 + nDias * DIA);
  const casal = !!ctx.parceiros;
  const pontos = (m) => {
    const l = m.planetas.filter((p) => ["venus", "marte", "sol"].includes(p.id) || (p.id === "lua" && m.horaConhecida)).map((p) => ({ id: p.id, lon: p.lon }));
    if (m.casas) l.push({ id: "dsc", lon: norm(m.casas.asc + 180) });
    return l;
  };
  // Cada fonte: pontos do mapa, como chamá-los e quanto pesam.
  const fontes = casal
    ? [[pontos(ctx.mapa), ALVO_CASAL, 0.7], ...ctx.parceiros.map((x) => [pontos(x.mapa), alvoDe(x.nome), 0.5])]
    : ctx.mapa ? [[pontos(ctx.mapa), ALVO_NATAL, 1]] : [];
  // Só com o signo há menos fatores: amplia a diferença entre os dias para a escala ser a mesma.
  const escala = fontes.length ? 1 : 1.7;

  const dias = [];
  for (let i = 0; i < nDias; i++) {
    const iso = somaDias(inicioISO, i);
    const ceu = ceuDoDia(iso, tz);
    let score = 46;
    const motivos = [];
    const add = (w, txt, tag) => { score += w; motivos.push({ w, txt, tag }); };

    const casaLua = casaPara(ceu.por.lua.lon, ctx);
    const b = BONUS_CASA[casaLua];
    if (b) add(b, b > 0 ? `Lua na ${casal ? "casa" : "sua casa"} ${casaLua}${casal ? " do casal" : ""} (${CASAS[casaLua - 1].curto})` : `Lua na casa ${casaLua}: dia mais ${casaLua === 12 ? "introspectivo" : "de rotina"}`, casaLua === 7 ? "conversa" : casaLua === 8 ? "paixao" : "romance");
    score += relacao(signo(ceu.por.lua.lon).signo, ctx.sig) * 6 + relacao(signo(ceu.por.venus.lon).signo, ctx.sig) * 5;

    const trans = ["lua", "venus", "marte", "sol", "jupiter", "saturno"].map((id) => ({ id, lon: ceu.por[id].lon }));
    for (const [alvos, nomes, f] of fontes) {
      for (const a of aspectos(trans, alvos, { fator: 0.6 })) {
        if (a.a === "sol" && a.b === "sol") continue;
        const w = PESO[a.a] * fatorAspecto(a.aspecto.natureza, a.a) * a.forca * f * (["venus", "dsc"].includes(a.b) ? 1.3 : 1);
        if (Math.abs(w) >= 2) add(w, `${PLANETAS[a.a].nome} em ${a.aspecto.nome} ${a.aspecto.id === "oposicao" ? crase(nomes[a.b]) : `com ${nomes[a.b]}`}`, tagDe(a));
      }
    }
    const ini = localParaUtc(iso, "00:00", tz);
    const voc = vocs.find((v) => Math.min(v.fim, ini + 22 * HORA) - Math.max(v.inicio, ini + 10 * HORA) >= 3 * HORA);
    if (voc) add(-6, "Lua fora de curso em boa parte do dia: bom para curtir, não para decidir", "romance");
    if (ceu.por.venus.retro) add(-8, "Vênus retrógrada: evite começar compromissos", "romance");

    const pos = motivos.filter((m) => m.w > 0).sort((x, y) => y.w - x.w);
    const neg = motivos.filter((m) => m.w < 0).sort((x, y) => x.w - y.w);
    dias.push({
      iso, score: Math.max(5, Math.min(98, Math.round(46 + (score - 46) * escala))),
      positivos: pos.slice(0, 3).map((m) => m.txt), negativos: neg.slice(0, 2).map((m) => m.txt),
      tag: pos[0]?.tag || "romance",
    });
  }
  const ordenados = [...dias].sort((a, b) => b.score - a.score);
  const melhores = ordenados.slice(0, 5).sort((a, b) => a.iso.localeCompare(b.iso));
  const evitar = ordenados.slice(-3).filter((d) => d.score < 45).sort((a, b) => a.iso.localeCompare(b.iso));
  return { dias, melhores, evitar };
}

/** Nota do amor de um dia só, de 1 a 5, na mesma régua do ranking. */
export const notaAmor = (ctx, iso, tz) => estrelas(melhoresDiasAmor(ctx, iso, 1, tz).dias[0].score / 20);

/** Períodos de Lua fora de curso que tocam um dia local. */
export function vocDoDia(iso, tz) {
  const ini = localParaUtc(iso, "00:00", tz);
  return luaForaDeCurso(ini, ini + DIA).filter((v) => v.fim > ini && v.inicio < ini + DIA && v.fim - v.inicio >= HORA);
}

// ---------- Relatório do Amor ----------

const PARES_AMOR = [["venus", "marte"], ["venus", "saturno"], ["venus", "jupiter"], ["venus", "netuno"], ["venus", "urano"], ["venus", "plutao"], ["lua", "venus"], ["lua", "marte"]];
const COMBINA = { fogo: ["fogo", "ar"], ar: ["ar", "fogo"], terra: ["terra", "água"], água: ["água", "terra"] };

export function relatorioAmor(mapa) {
  const pl = Object.fromEntries(mapa.planetas.map((p) => [p.id, p]));
  const sg = (lon) => signo(lon).signo;
  const sV = sg(pl.venus.lon), sM = sg(pl.marte.lon);
  const naCasa = (n) => mapa.planetas.filter((p) => p.casa === n && p.id !== "nodo").map((p) => `${PLANETAS[p.id].nome} ${PLANETA_AMOR[p.id]}`);

  const lil = lilith(mapa.jd);
  const r = {
    venus: { signo: sV, texto: VENUS_SIGNOS[sV], casa: pl.venus.casa || null, casaTexto: pl.venus.casa ? VENUS_CASA_NATAL[pl.venus.casa - 1] : null },
    marte: { signo: sM, texto: MARTE_SIGNOS[sM], casa: pl.marte.casa || null, casaTexto: pl.marte.casa ? MARTE_CASA_NATAL[pl.marte.casa - 1] : null },
    lilith: { signo: sg(lil), texto: LILITH_SIGNOS[sg(lil)], casa: mapa.casas ? casaDe(lil, mapa.casas.cusps) : null },
    aspectos: [],
    // O padrão que se repete: o que atrai (Vênus) contra o que acalma (Lua).
    padrao: PADRAO_AMOR[`${SIGNOS[sV].elemento}-${SIGNOS[sg(pl.lua.lon)].elemento}`],
    lua: sg(pl.lua.lon),
    resumo: RESUMO_ELEMENTO_VENUS[SIGNOS[sV].elemento],
    combina: SIGNOS.map((s, i) => ({ s, i })).filter(({ s }) => COMBINA[SIGNOS[sV].elemento].includes(s.elemento)).map(({ i }) => i),
  };
  if (mapa.casas) {
    const c = mapa.casas.cusps;
    r.casa7 = { signo: sg(c[6]), texto: DESC_SIGNOS[sg(c[6])], planetas: naCasa(7) };
    r.casa5 = { signo: sg(c[4]), texto: CASA5_SIGNOS[sg(c[4])], planetas: naCasa(5) };
    r.casa8 = { signo: sg(c[7]), texto: CASA8_SIGNOS[sg(c[7])], planetas: naCasa(8) };
  }
  for (const [a, b] of PARES_AMOR) {
    const [asp] = aspectos([{ id: a, lon: pl[a].lon }], [{ id: b, lon: pl[b].lon }]);
    if (asp) r.aspectos.push({ a, b, glifo: asp.aspecto.glifo, natureza: asp.aspecto.natureza, texto: ASPECTOS_AMOR[`${a}-${b}`][asp.aspecto.natureza] });
  }
  return r;
}

// ---------- Guia do Ano (revolução solar) ----------

/** Ano em que começou o ciclo pessoal atual (o do último aniversário). */
export function anoAstral(data, hojeISO) {
  const [, bm, bd] = data.split("-").map(Number);
  const [hy, hm, hd] = hojeISO.split("-").map(Number);
  return hm > bm || (hm === bm && hd >= bd) ? hy : hy - 1;
}

/** Dia em que começa o próximo ciclo pessoal. Quem nasceu em 29/02 usa 1/3 nos anos comuns. */
export function proximoAniversario(data, hojeISO) {
  const [, bm, bd] = data.split("-").map(Number);
  const d = new Date(Date.UTC(anoAstral(data, hojeISO) + 1, bm - 1, bd));
  return d.toISOString().slice(0, 10);
}

/** Instante em que o Sol volta à posição natal no ano dado, e o mapa desse momento. */
export function revolucaoSolar(mapa, ano, mes, dia, local) {
  const sol0 = mapa.planetas.find((p) => p.id === "sol").lon;
  const centro = Date.UTC(ano, mes - 1, dia, 12);
  const f = (x) => diff(longitudes(julianDay(x), ["sol"]).sol, sol0);
  const t = bissecao(f, centro - 3 * DIA, centro + 3 * DIA);
  return { t, mapa: mapaNatal({ utc: t, lat: local.lat, lon: local.lon, horaConhecida: mapa.horaConhecida }) };
}

const PRIORIDADE = (e) =>
  e.tipo === "eclipse" ? 0 : e.tipo === "retro" && ["venus", "marte"].includes(e.planeta) ? 1
    : e.tipo === "ingresso" && e.planeta === "venus" ? 2 : e.tipo === "ingresso" && e.planeta === "marte" ? 3
      : e.tipo === "retro" && e.planeta === "mercurio" ? 4 : e.tipo === "ingresso" && ["jupiter", "saturno"].includes(e.planeta) ? 5
        : e.tipo === "direto" && ["venus", "marte", "mercurio"].includes(e.planeta) ? 6 : 99;

/**
 * Guia do ano pessoal, de um aniversário ao outro.
 * perfil: { data: "AAAA-MM-DD", local: {lat, lon} }.
 */
export function guiaDoAno(perfil, mapa, hojeISO, tz) {
  const [, bm, bd] = perfil.data.split("-").map(Number);
  const [hy, hm] = hojeISO.split("-").map(Number);
  const ano = anoAstral(perfil.data, hojeISO);
  const rs = revolucaoSolar(mapa, ano, bm, bd, perfil.local);
  const sig = signo(mapa.planetas[0].lon).signo;
  const ctx = { sig, mapa };
  const R = rs.mapa;
  const rp = Object.fromEntries(R.planetas.map((p) => [p.id, p]));

  const g = { ano, inicio: rs.t, fim: revolucaoSolar(mapa, ano + 1, bm, bd, perfil.local).t, comHora: !!R.casas };
  if (R.casas) {
    g.ascSigno = signo(R.casas.asc).signo;
    g.tom = RS_ASC[g.ascSigno];
    g.titulo = TITULO_ANO[g.ascSigno];
    g.casaSol = rp.sol.casa;
    g.foco = RS_SOL_CASA[rp.sol.casa - 1];
    g.coracao = `Emocionalmente, o ano gira em torno de ${CASAS[rp.lua.casa - 1].tema}, e você vai lidar com os sentimentos ${SIGNOS[signo(rp.lua.lon).signo].estilo}.`;
    g.amor = `Vênus da revolução está na casa ${rp.venus.casa}: o romance acontece ${CASAS[rp.venus.casa - 1].em}, ${SIGNOS[signo(rp.venus.lon).signo].estilo}.`;
  } else {
    g.amor = `Neste ano, o amor se expressa ${SIGNOS[signo(rp.venus.lon).signo].estilo}.`;
  }

  // Júpiter e Saturno: por onde passam no seu mapa ao longo do ano
  const lentos = [];
  for (const [id, frase] of [["jupiter", "sorte e crescimento"], ["saturno", "amadurecimento e cobranças"]]) {
    const ini = longitudes(julianDay(rs.t), [id])[id];
    const fim = longitudes(julianDay(g.fim), [id])[id];
    const h1 = casaPara(ini, ctx), h2 = casaPara(fim, ctx);
    lentos.push({ id, texto: `${PLANETAS[id].nome} passa pela sua casa ${h1}: ${frase} ${CASAS[h1 - 1].em}.${h2 !== h1 ? ` Mais para o fim do ano, chega à casa ${h2} (${CASAS[h2 - 1].curto}).` : ""}` });
  }
  g.lentos = lentos;

  // Grandes trânsitos do ano (planetas lentos sobre os pontos pessoais)
  const nDias = Math.round((g.fim - rs.t) / DIA);
  g.grandes = transitosNoPeriodo(mapa, rs.t, nDias, { passo: 2, fator: 0.25, transitantes: LENTOS, natais: ["sol", "lua", "venus", "marte"] })
    .sort((a, b) => b.forca - a.forca || a.ini - b.ini).slice(0, 8).sort((a, b) => a.ini - b.ini);

  // Mês a mês
  g.meses = [];
  let [y, m] = isoDe(rs.t, tz).split("-").map(Number);
  // 12 meses a partir do aniversário; nos dias que antecedem o próximo, inclui também o mês atual.
  const nMeses = hy === ano + 1 && hm === bm ? 13 : 12;
  for (let i = 0; i < nMeses; i++) {
    const pad = (n) => String(n).padStart(2, "0");
    const nd = new Date(Date.UTC(y, m, 0)).getUTCDate();
    let amor = 0, trab = 0, n = 0;
    for (let d = 1; d <= nd; d += 3) {
      const iso = `${y}-${pad(m)}-${pad(d)}`;
      amor += melhoresDiasAmor(ctx, iso, 1, tz).dias[0].score / 20;
      trab += horoscopoSigno(sig, ceuDoDia(iso, tz), iso, mapa).bruto.trabalho; n++;
    }
    const meio = localParaUtc(`${y}-${pad(m)}-15`, "12:00", tz);
    const L = longitudes(julianDay(meio), ["sol", "venus"]);
    const hs = casaPara(L.sol, ctx), hv = casaPara(L.venus, ctx);
    const evs = mesDoCeu(y, m, tz, { soEventos: true }).eventos
      .filter((e) => PRIORIDADE(e) < 99)
      .sort((a, b) => PRIORIDADE(a) - PRIORIDADE(b))
      .slice(0, 3)
      .map((e) => interpretar(e, ctx))
      .filter(Boolean)
      .sort((a, b) => a.t - b.t);
    g.meses.push({
      ano: y, mes: m, titulo: TITULO_MES[hs - 1], cena: `Neste mês, ${CENA_CASA[hs - 1]}.`,
      amor: estrelas(amor / n), trabalho: estrelas(trab / n), brutoAmor: amor / n, brutoTrabalho: trab / n,
      venus: `No amor, o capítulo é “${CAPITULO_AMOR[hv - 1].titulo}”. ${CAPITULO_AMOR[hv - 1].meio}`, eventos: evs,
    });
    m++; if (m > 12) { m = 1; y++; }
  }
  // As notas comparam os meses entre si: a média do mês inteiro quase não varia em valor absoluto.
  for (const [k, b] of [["amor", "brutoAmor"], ["trabalho", "brutoTrabalho"]]) {
    const v = g.meses.map((x) => x[b]), min = Math.min(...v), max = Math.max(...v);
    for (const x of g.meses) x[k] = estrelas(2 + (3 * (x[b] - min)) / (max - min || 1));
  }
  // O Sol pode levar mais de um mês numa casa: o capítulo continua.
  g.meses.forEach((x, i) => { if (i && g.meses[i - 1].titulo.split(", parte")[0] === x.titulo) x.titulo += ", parte 2"; });
  const maior = (k) => g.meses.reduce((a, b) => (b[k] > a[k] ? b : a));
  g.melhorAmor = maior("brutoAmor");
  g.melhorTrabalho = maior("brutoTrabalho");
  return g;
}
