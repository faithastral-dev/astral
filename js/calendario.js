// Calendário do céu: fases da Lua, entradas dos planetas nos signos e retrogradações.
import { posicoes, longitudes, julianDay, norm, diff, sep, signo } from "./astro.js";
import { localParaUtc } from "./geo.js";
import { SIGNOS, PLANETAS, FASES } from "./textos.js";

const HORA = 3600000;
const DIA = 24 * HORA;
const PASSO = 6 * HORA;
const CORPOS = ["sol", "mercurio", "venus", "marte", "jupiter", "saturno", "urano", "netuno", "plutao"];

const pos = (id, t) => posicoes(julianDay(t), [id])[0];
const elong = (t) => {
  const [s, l] = posicoes(julianDay(t), ["sol", "lua"]);
  return norm(l.lon - s.lon);
};

/** Busca binária do instante em que f(t) muda de sinal entre a e b. */
function bissecao(f, a, b) {
  let fa = f(a);
  for (let i = 0; i < 30 && b - a > 60000; i++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m;
  }
  return (a + b) / 2;
}

const SIGNIFICADO_INGRESSO = {
  sol: (s) => `Começa a temporada de ${SIGNOS[s].nome}: o clima geral fica ${SIGNOS[s].estilo.replace(/^com /, "voltado para ")}.`,
  mercurio: (s) => `Conversas e ideias ganham um tom ${SIGNOS[s].estilo.replace(/^com /, "de ")}.`,
  venus: (s) => `O amor muda de clima: as relações pedem ${SIGNOS[s].estilo.replace(/^com /, "")}.`,
  marte: (s) => `A energia e o desejo se movem ${SIGNOS[s].estilo}.`,
};
const SIGNIFICADO_RETRO = {
  mercurio: "Revise mensagens e contratos; mal-entendidos e ex voltando são comuns.",
  venus: "Fase de rever relações e valores. Evite começar compromissos sérios.",
  marte: "Energia mais lenta: retome projetos em vez de iniciar novos.",
};

/**
 * Eventos de um mês (mes de 1 a 12) no fuso tz.
 * Retorna { eventos: [{t, icone, titulo, texto, tipo}], dias: [{dia, fase, luaSigno}], retrogrados: [...] }.
 */
const cacheMes = new Map();
export function mesDoCeu(ano, mes, tz, { soEventos = false } = {}) {
  const chave = [ano, mes, tz, soEventos].join("|");
  if (!cacheMes.has(chave)) cacheMes.set(chave, calcularMes(ano, mes, tz, soEventos));
  return cacheMes.get(chave);
}

function calcularMes(ano, mes, tz, soEventos) {
  const pad = (n) => String(n).padStart(2, "0");
  const inicio = localParaUtc(`${ano}-${pad(mes)}-01`, "00:00", tz);
  const proxMes = mes === 12 ? `${ano + 1}-01-01` : `${ano}-${pad(mes + 1)}-01`;
  const fim = localParaUtc(proxMes, "00:00", tz);
  const eventos = [];

  // Fases principais da Lua
  for (let t = inicio; t < fim; t += PASSO) {
    const e1 = elong(t), e2 = elong(t + PASSO);
    for (let k = 0; k < 4; k++) {
      const alvo = k * 90;
      const d1 = diff(e1, alvo), d2 = diff(e2, alvo);
      if (d1 < 0 && d2 >= 0 && d2 - d1 < 90) {
        const tt = bissecao((x) => diff(elong(x), alvo), t, t + PASSO);
        if (tt >= inicio && tt < fim) {
          const fase = FASES[k * 2];
          const lon = pos("lua", tt).lon; // na Lua Nova, é também a do Sol
          const sLua = signo(lon).signo;
          const ecl = k === 0 || k === 2 ? eclipse(tt, k === 0) : null;
          if (ecl) {
            eventos.push({
              t: tt, tipo: "eclipse", solar: ecl.solar, icone: ["🌑", "🌓", "🌕", "🌗"][k], lon, signo: sLua,
              titulo: `Eclipse ${ecl.solar ? "solar" : "lunar"} em ${SIGNOS[sLua].nome}`,
              texto: ecl.solar ? TEXTO_ECLIPSE.solar : TEXTO_ECLIPSE.lunar,
            });
          } else {
            eventos.push({ t: tt, tipo: "fase", fase: k, icone: ["🌑", "🌓", "🌕", "🌗"][k], lon, signo: sLua, titulo: `${fase.nome} em ${SIGNOS[sLua].nome}`, texto: fase.texto });
          }
        }
      }
    }
  }

  // Entradas nos signos e estações (retrógrado / direto), amostrando a cada 6 horas
  for (const id of CORPOS) {
    let ant = pos(id, inicio);
    for (let t = inicio + PASSO; t <= fim; t += PASSO) {
      const at = pos(id, t);
      const s1 = signo(ant.lon).signo, s2 = signo(at.lon).signo;
      if (s1 !== s2) {
        const tt = bissecao((x) => {
          const s = signo(pos(id, x).lon).signo;
          return s === s1 ? -1 : 1;
        }, t - PASSO, t);
        const dir = at.vel < 0 ? " (retrógrado)" : "";
        eventos.push({
          t: tt, tipo: "ingresso", planeta: id, lon: at.lon, signo: s2, icone: PLANETAS[id].glifo,
          titulo: `${PLANETAS[id].nome} entra em ${SIGNOS[s2].nome}${dir}`,
          texto: SIGNIFICADO_INGRESSO[id] ? SIGNIFICADO_INGRESSO[id](s2) : `${cap(PLANETAS[id].dominio)} ganha um tom ${SIGNOS[s2].estilo.replace(/^com /, "de ")}.`,
        });
      }
      if (id !== "sol" && Math.sign(ant.vel) !== Math.sign(at.vel)) {
        const tt = bissecao((x) => pos(id, x).vel, t - PASSO, t);
        const retro = at.vel < 0;
        const lon = pos(id, tt).lon;
        const s = signo(lon);
        eventos.push({
          t: tt, tipo: retro ? "retro" : "direto", planeta: id, lon, signo: s.signo, icone: PLANETAS[id].glifo,
          titulo: `${PLANETAS[id].nome} ${retro ? "fica retrógrado" : "volta a andar direto"} em ${s.graus}° de ${SIGNOS[s.signo].nome}`,
          texto: retro ? (SIGNIFICADO_RETRO[id] || `Hora de revisar ${PLANETAS[id].dominio}.`) : "A energia volta a fluir para a frente.",
        });
      }
      ant = at;
    }
  }
  eventos.sort((a, b) => a.t - b.t);
  if (soEventos) return { eventos };

  // Grade dos dias: fase e signo da Lua ao meio-dia, eclipses e Lua fora de curso
  const dias = [];
  const nDias = Math.round((fim - inicio) / 86400000);
  const vocs = luaForaDeCurso(inicio, fim);
  for (let d = 1; d <= nDias; d++) {
    const iso = `${ano}-${pad(mes)}-${pad(d)}`;
    const t = localParaUtc(iso, "12:00", tz);
    const e = elong(t);
    const ini = localParaUtc(iso, "00:00", tz);
    dias.push({
      dia: d,
      semana: new Date(Date.UTC(ano, mes - 1, d)).getUTCDay(),
      fase: Math.floor(norm(e + 22.5) / 45) % 8,
      angulo: norm(e),
      luaSigno: signo(pos("lua", t).lon).signo,
      eclipse: eventos.some((ev) => ev.tipo === "eclipse" && ev.t >= ini && ev.t < ini + DIA),
      // fora de curso por pelo menos 2 horas entre 8h e 22h
      voc: vocs.some((v) => Math.min(v.fim, ini + 22 * HORA) - Math.max(v.inicio, ini + 8 * HORA) >= 2 * HORA),
    });
  }

  // Quem passa o mês (ou parte dele) retrógrado
  const meio = (inicio + fim) / 2;
  const retrogrados = ["mercurio", "venus", "marte", "jupiter", "saturno", "urano", "netuno", "plutao"]
    .filter((id) => [inicio, meio, fim - HORA].some((t) => pos(id, t).vel < 0))
    .map((id) => PLANETAS[id].nome);

  return { eventos, dias, retrogrados, vocs };
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const TEXTO_ECLIPSE = {
  solar: "Eclipse solar: um portal de recomeço. Algo novo começa, às vezes de forma inesperada. Não force decisões no dia; observe o que surge nas semanas seguintes.",
  lunar: "Eclipse lunar: emoções à flor da pele e encerramentos. Algo chega ao fim ou vem à tona. Bom para soltar o que já não cabe na sua vida.",
};

/**
 * Lua Nova ou Cheia perto do nodo lunar = eclipse.
 * Limites aproximados: solar até 17° do nodo, lunar até 11,5° (penumbrais fracos ficam de fora).
 */
function eclipse(t, solar) {
  const L = longitudes(julianDay(t), ["sol", "nodo"]);
  const d = Math.min(sep(L.sol, L.nodo), sep(L.sol, L.nodo + 180));
  return d < (solar ? 17 : 11.5) ? { solar, distancia: d } : null;
}

/** Eclipses entre dois instantes (ms). */
export function eclipses(t0, t1) {
  const res = [];
  for (let t = t0; t < t1; t += PASSO) {
    const e1 = elong(t), e2 = elong(t + PASSO);
    for (const alvo of [0, 180]) {
      const d1 = diff(e1, alvo), d2 = diff(e2, alvo);
      if (d1 < 0 && d2 >= 0 && d2 - d1 < 90) {
        const tt = bissecao((x) => diff(elong(x), alvo), t, t + PASSO);
        const ecl = tt >= t0 && tt < t1 ? eclipse(tt, alvo === 0) : null;
        if (ecl) res.push({ t: tt, solar: ecl.solar, signo: signo(pos(ecl.solar ? "sol" : "lua", tt).lon).signo });
      }
    }
  }
  return res;
}

const sigLua = (t) => Math.floor(norm(longitudes(julianDay(t), ["lua"]).lua) / 30);

/** Entradas da Lua nos signos entre t0 e t1. */
export function ingressosLua(t0, t1) {
  const res = [];
  const P = 2 * HORA;
  let s0 = sigLua(t0);
  for (let t = t0 + P; t <= t1 + P; t += P) {
    const s = sigLua(t);
    if (s !== s0) {
      const anterior = s0;
      res.push({ t: bissecao((x) => (sigLua(x) === anterior ? -1 : 1), t - P, t), signo: s });
      s0 = s;
    }
  }
  return res;
}

const OUTROS = ["sol", "mercurio", "venus", "marte", "jupiter", "saturno", "urano", "netuno", "plutao"];
const ALVOS = [0, 60, 90, 120, 180, 240, 270, 300];

/** Aspectos maiores exatos da Lua entre t0 e t1, em ordem: [{ t, planeta, angulo }]. */
export function aspectosLua(t0, t1) {
  const res = [];
  const P = 2 * HORA;
  let L1 = longitudes(julianDay(t0));
  for (let t = t0; t < t1; t += P) {
    const fim = Math.min(t + P, t1);
    const L2 = longitudes(julianDay(fim));
    for (const p of OUTROS) {
      for (const a of ALVOS) {
        const f1 = diff(norm(L1.lua - L1[p]), a), f2 = diff(norm(L2.lua - L2[p]), a);
        if (f1 < 0 && f2 >= 0 && f2 - f1 < 30) {
          const tt = bissecao((x) => {
            const L = longitudes(julianDay(x), ["lua", p]);
            return diff(norm(L.lua - L[p]), a);
          }, t, fim);
          res.push({ t: tt, planeta: p, angulo: a });
        }
      }
    }
    L1 = L2;
  }
  return res.sort((x, y) => x.t - y.t);
}

/**
 * Períodos de Lua fora de curso que tocam [t0, t1]: do último aspecto maior
 * da Lua num signo até a entrada no signo seguinte.
 */
export function luaForaDeCurso(t0, t1) {
  const ings = ingressosLua(t0 - 3 * DIA, t1 + 3 * DIA);
  const res = [];
  for (let i = 1; i < ings.length; i++) {
    const ini = ings[i - 1].t, fim = ings[i].t;
    if (fim < t0 || ini > t1) continue;
    const inicio = aspectosLua(ini, fim).at(-1)?.t ?? ini;
    if (inicio <= t1) res.push({ inicio, fim, signoSeguinte: ings[i].signo });
  }
  return res;
}
