// Calendário do céu: fases da Lua, entradas dos planetas nos signos e retrogradações.
import { posicoes, julianDay, norm, diff, signo } from "./astro.js";
import { localParaUtc } from "./geo.js";
import { SIGNOS, PLANETAS, FASES } from "./textos.js";

const HORA = 3600000;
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
export function mesDoCeu(ano, mes, tz) {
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
          const sig = SIGNOS[signo(pos("lua", tt).lon).signo];
          eventos.push({ t: tt, tipo: "fase", icone: ["🌑", "🌓", "🌕", "🌗"][k], titulo: `${fase.nome} em ${sig.nome}`, texto: fase.texto });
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
          t: tt, tipo: "ingresso", icone: PLANETAS[id].glifo,
          titulo: `${PLANETAS[id].nome} entra em ${SIGNOS[s2].nome}${dir}`,
          texto: SIGNIFICADO_INGRESSO[id] ? SIGNIFICADO_INGRESSO[id](s2) : `${cap(PLANETAS[id].dominio)} ganha um tom ${SIGNOS[s2].estilo.replace(/^com /, "de ")}.`,
        });
      }
      if (id !== "sol" && Math.sign(ant.vel) !== Math.sign(at.vel)) {
        const tt = bissecao((x) => pos(id, x).vel, t - PASSO, t);
        const retro = at.vel < 0;
        const s = signo(pos(id, tt).lon);
        eventos.push({
          t: tt, tipo: retro ? "retro" : "direto", icone: PLANETAS[id].glifo,
          titulo: `${PLANETAS[id].nome} ${retro ? "fica retrógrado" : "volta a andar direto"} em ${s.graus}° de ${SIGNOS[s.signo].nome}`,
          texto: retro ? (SIGNIFICADO_RETRO[id] || `Hora de revisar ${PLANETAS[id].dominio}.`) : "A energia volta a fluir para a frente.",
        });
      }
      ant = at;
    }
  }
  eventos.sort((a, b) => a.t - b.t);

  // Grade dos dias: fase e signo da Lua ao meio-dia
  const dias = [];
  const nDias = Math.round((fim - inicio) / 86400000);
  for (let d = 1; d <= nDias; d++) {
    const t = localParaUtc(`${ano}-${pad(mes)}-${pad(d)}`, "12:00", tz);
    const e = elong(t);
    dias.push({
      dia: d,
      semana: new Date(Date.UTC(ano, mes - 1, d)).getUTCDay(),
      fase: Math.floor(norm(e + 22.5) / 45) % 8,
      angulo: norm(e),
      luaSigno: signo(pos("lua", t).lon).signo,
    });
  }

  // Quem passa o mês (ou parte dele) retrógrado
  const meio = (inicio + fim) / 2;
  const retrogrados = ["mercurio", "venus", "marte", "jupiter", "saturno", "urano", "netuno", "plutao"]
    .filter((id) => [inicio, meio, fim - HORA].some((t) => pos(id, t).vel < 0))
    .map((id) => PLANETAS[id].nome);

  return { eventos, dias, retrogrados };
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
