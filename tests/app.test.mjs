// Testes das partes sem tela: fuso, horóscopo do dia e sinastria.
// Rode com: node tests/app.test.mjs
import { localParaUtc } from "../js/geo.js";
import { mapaNatal, signo, sep } from "../js/astro.js";
import { ceuDoDia, horoscopoSigno, transitosPessoais, horoscopoCasal } from "../js/horoscopo.js";
import { sinastria, compatSignos, mapaComposto } from "../js/sinastria.js";
import { mesDoCeu } from "../js/calendario.js";
import { SIGNOS, PARES } from "../js/textos.js";

let falhas = 0;
const ok = (cond, msg) => { if (!cond) falhas++; console.log((cond ? "  ok   " : "  FALHA") + "  " + msg); };

console.log("Fuso horário:");
// Rio, 15/01/1990 10:00, havia horário de verão (UTC-2) => 12:00 UTC
ok(new Date(localParaUtc("1990-01-15", "10:00", "America/Sao_Paulo")).toISOString() === "1990-01-15T12:00:00.000Z", "horário de verão de 1990 no Brasil (UTC-2)");
// 15/07/2023 10:00 em São Paulo (sem horário de verão, UTC-3)
ok(new Date(localParaUtc("2023-07-15", "10:00", "America/Sao_Paulo")).toISOString() === "2023-07-15T13:00:00.000Z", "São Paulo em 2023 (UTC-3)");
ok(new Date(localParaUtc("2000-06-01", "08:30", "Europe/Lisbon")).toISOString() === "2000-06-01T07:30:00.000Z", "Lisboa no verão (UTC+1)");

console.log("Horóscopo do dia:");
const ceu = ceuDoDia("2026-12-21", "America/Sao_Paulo");
ok(signo(ceu.por.sol.lon).signo === 8 || signo(ceu.por.sol.lon).signo === 9, "Sol em 21/12 está na virada Sagitário/Capricórnio");
for (let s = 0; s < 12; s++) {
  const h = horoscopoSigno(s, ceu, "2026-12-21");
  const notas = Object.values(h.notas);
  if (!h.geral || !h.amor || !h.fase_amor || notas.some((n) => n < 1 || n > 5)) {
    ok(false, `horóscopo incompleto para ${SIGNOS[s].nome}`);
  }
}
ok(true, "12 signos com textos e notas de 1 a 5");
const h1 = horoscopoSigno(4, ceu, "2026-12-21"), h2 = horoscopoSigno(4, ceu, "2026-12-21");
ok(JSON.stringify(h1) === JSON.stringify(h2), "mesmo dia e signo dão o mesmo resultado");

console.log("Mapa e trânsitos:");
const m1 = mapaNatal({ utc: localParaUtc("1992-03-08", "14:20", "America/Sao_Paulo"), lat: -22.91, lon: -43.17 });
const m2 = mapaNatal({ utc: localParaUtc("1994-09-23", "07:05", "America/Sao_Paulo"), lat: -23.55, lon: -46.63 });
const m3 = mapaNatal({ utc: localParaUtc("1994-09-23", "12:00", "America/Sao_Paulo"), lat: -23.55, lon: -46.63, horaConhecida: false });
ok(signo(m1.planetas[0].lon).signo === 11, "08/03/1992: Sol em Peixes");
ok(signo(m2.planetas[0].lon).signo === 6, "23/09/1994 07:05: Sol em Libra");
ok(m1.planetas.every((p) => p.casa >= 1 && p.casa <= 12), "todos os planetas com casa");
ok(m3.casas === null && m3.planetas[0].casa === undefined, "sem hora: sem casas");
const tr = transitosPessoais(m1, ceu);
ok(Array.isArray(tr) && tr.every((t) => t.texto && t.titulo), `trânsitos pessoais (${tr.length})`);

console.log("Sinastria:");
const r = sinastria(m1, m2, ["Ana", "Bia"]);
ok(r.total >= 0 && r.total <= 100, `nota total ${r.total}%`);
ok(Object.values(r.categorias).every((c) => c.nota >= 0 && c.nota <= 100), "categorias entre 0 e 100");
ok(r.todos.every((i) => i.texto && !i.texto.includes("undefined")), `textos completos (${r.todos.length} aspectos)`);
const r3 = sinastria(m1, m3);
ok(!r3.todos.some((i) => i.b === "asc"), "sem hora: sem aspectos ao ascendente da pessoa 2");
let somaSig = 0;
for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) {
  const c = compatSignos(a, b);
  if (!(c.nota >= 20 && c.nota <= 98 && c.texto)) ok(false, `compatSignos(${a},${b})`);
  somaSig += c.nota;
}
ok(true, `compatibilidade de 144 pares de signos (média ${Math.round(somaSig / 144)}%)`);
ok(Object.values(PARES).every((p) => p.harmonia && p.tensao && p.fusao && p.cat), "todos os pares com os 3 textos");

console.log("Modos e mapa composto (v2):");
for (const modo of ["amor", "amizade", "familia", "trabalho"]) {
  const rm = sinastria(m1, m2, ["Ana", "Bia"], modo);
  const ok1 = rm.total >= 0 && rm.total <= 100 && Object.values(rm.categorias).every((c) => c.nome && c.icone)
    && rm.todos.every((i) => i.texto && !i.texto.includes("undefined")) && rm.resumo;
  ok(ok1, `modo ${modo}: ${rm.total}% (${Object.values(rm.categorias).map((c) => c.nome).join(", ")})`);
}
const comp = mapaComposto(m1, m2);
const solA = m1.planetas[0].lon, solB = m2.planetas[0].lon, solC = comp.planetas[0].lon;
ok(Math.abs(sep(solC, solA) - sep(solC, solB)) < 1e-6 && sep(solC, solA) <= 90, "Sol composto no ponto médio do arco menor");
ok(comp.casas && comp.planetas.every((p) => p.casa >= 1 && p.casa <= 12), "composto com casas quando os dois têm hora");
ok(mapaComposto(m1, m3).casas === null, "composto sem casas se alguém não tem hora");
const hc = horoscopoCasal(comp, ceu, "2026-12-21");
ok(hc.texto && hc.nota >= 1 && hc.nota <= 5 && hc.transitos.every((t) => !t.texto.includes("undefined")), `horóscopo do casal (${hc.nota} estrelas, ${hc.transitos.length} trânsitos)`);

console.log("Calendário do céu:");
const dez = mesDoCeu(2026, 12, "America/Sao_Paulo");
const cheia = dez.eventos.find((e) => e.titulo.startsWith("Lua Cheia"));
const dataSP = (t) => new Date(t).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
ok(cheia && dataSP(cheia.t) === "23/12/2026", `Lua Cheia de dezembro/2026 em ${cheia && dataSP(cheia.t)} (referência: 24/12 01:28 UTC = 23/12 em SP)`);
const nova = dez.eventos.find((e) => e.titulo.startsWith("Lua Nova"));
// Referência: 09/12/2026 00:52 UTC, que em São Paulo ainda é 08/12 às 21:52.
ok(nova && Math.abs(nova.t - Date.UTC(2026, 11, 9, 0, 52)) < 15 * 60000, `Lua Nova de dezembro/2026 em ${nova && new Date(nova.t).toISOString()} (referência 00:52 UTC)`);
const solCap = dez.eventos.find((e) => e.titulo === "Sol entra em Capricórnio");
ok(solCap && dataSP(solCap.t) === "21/12/2026", "solstício: Sol entra em Capricórnio em 21/12/2026");
ok(dez.dias.length === 31, "31 dias na grade");
const out = mesDoCeu(2026, 10, "America/Sao_Paulo");
const mr = out.eventos.find((e) => e.tipo === "retro" && e.titulo.startsWith("Mercúrio"));
ok(mr && ["23/10/2026", "24/10/2026"].includes(dataSP(mr.t)), `Mercúrio fica retrógrado em ${mr && dataSP(mr.t)} (referência: 24/10/2026)`);

console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
