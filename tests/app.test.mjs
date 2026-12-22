// Testes das partes sem tela: fuso, horóscopo do dia e sinastria.
// Rode com: node tests/app.test.mjs
import { localParaUtc } from "../js/geo.js";
import { mapaNatal, signo, sep } from "../js/astro.js";
import { ceuDoDia, horoscopoSigno, transitosPessoais, horoscopoCasal } from "../js/horoscopo.js";
import { sinastria, compatSignos, mapaComposto } from "../js/sinastria.js";
import { mesDoCeu, eclipses, luaForaDeCurso } from "../js/calendario.js";
import { previsaoPeriodo, melhoresDiasAmor, relatorioAmor, guiaDoAno, revolucaoSolar, proximoAniversario } from "../js/previsoes.js";
import { capituloDia, arcoAmor, aSeguir, atosPeriodo, nomeDoAno } from "../js/narrativa.js";
import { SIGNOS, PARES } from "../js/textos.js";
import { almaGemea } from "../js/alma.js";
import { relevo } from "../js/retrato.js";
import * as TL from "../js/textos-leitura.js";
import * as TA from "../js/textos-alma.js";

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
  if (!h.energia_txt || !h.faca || !h.evite || notas.some((n) => n < 1 || n > 5)) {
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

console.log("Eclipses e Lua fora de curso (v6):");
const ecl = eclipses(Date.UTC(2026, 0, 1), Date.UTC(2027, 0, 1)).map((e) => `${e.solar ? "S" : "L"}${new Date(e.t).toISOString().slice(0, 10)}`);
ok(ecl.join(" ") === "S2026-02-17 L2026-03-03 S2026-08-12 L2026-08-28", `os 4 eclipses de 2026: ${ecl.join(" ")}`);
const voc = luaForaDeCurso(Date.UTC(2026, 11, 11), Date.UTC(2026, 11, 12))[0];
// Referência (Authority Astrology): 10/12/2026 19:13 UTC a 12/12 16:08 UTC.
ok(voc && Math.abs(voc.inicio - Date.UTC(2026, 11, 10, 19, 13)) < 15 * 60000 && Math.abs(voc.fim - Date.UTC(2026, 11, 12, 16, 8)) < 15 * 60000, "Lua fora de curso de 10 a 12/12/2026");

console.log("Previsões, dias do amor, relatório e guia (v6):");
const TZ = "America/Sao_Paulo";
const limpo = (o) => !/undefined|NaN|null\b/.test(JSON.stringify(o, (k, v) => (v === null ? undefined : v)));
let bom = true;
for (let s = 0; s < 12; s++) for (const n of [7, 30]) {
  const pv = previsaoPeriodo({ sig: s, mapa: null }, "2026-12-21", n, TZ);
  if (pv.dias.length !== n || !limpo(pv)) { bom = false; ok(false, `previsão de ${n} dias, ${SIGNOS[s].nome}`); }
}
ok(bom, "semana e mês completos nos 12 signos");
for (const [nome, m] of [["com hora", m1], ["sem hora", m3]]) {
  const sig = signo(m.planetas[0].lon).signo;
  ok(limpo(previsaoPeriodo({ sig, mapa: m }, "2026-12-21", 30, TZ)), `previsão pelo mapa, ${nome}`);
  const ma = melhoresDiasAmor({ sig, mapa: m }, "2026-12-21", 30, TZ);
  ok(ma.dias.length === 30 && ma.melhores.length === 5 && ma.dias.every((d) => d.score >= 5 && d.score <= 98) && limpo(ma), `melhores dias, ${nome}`);
  ok(ma.evitar.every((d) => !ma.melhores.includes(d)), `dia a evitar nunca está entre os melhores, ${nome}`);
  const rel = relatorioAmor(m);
  ok(limpo(rel) && !!rel.casa7 === !!m.casas, `relatório do amor, ${nome}`);
}
const g = guiaDoAno({ data: "1992-03-08", local: { lat: -22.91, lon: -43.17 } }, m1, "2026-12-21", TZ);
ok(g.meses.length === 12 && limpo(g), "guia do ano com 12 meses");
const rs = revolucaoSolar(m1, 2026, 3, 8, { lat: -22.91, lon: -43.17 });
ok(sep(rs.mapa.planetas[0].lon, m1.planetas[0].lon) < 0.001, "revolução solar: Sol volta ao grau natal");
const antes = guiaDoAno({ data: "1992-03-08", local: { lat: -22.91, lon: -43.17 } }, m1, "2026-03-07", TZ);
ok(antes.ano === 2025, "antes do aniversário vale o guia do ano anterior");
const bissexto = mapaNatal({ utc: localParaUtc("1992-02-29", "10:00", TZ), lat: -22.91, lon: -43.17 });
ok(limpo(guiaDoAno({ data: "1992-02-29", local: { lat: -22.91, lon: -43.17 } }, bissexto, "2026-12-21", TZ)), "guia de quem nasceu em 29/02");

console.log("Narrativa:");
const leitores = [...SIGNOS.map((_, s) => ({ sig: s, mapa: null })), { sig: 11, mapa: m1 }, { sig: 6, mapa: m3 }];
let inteiras = true, repetidas = 0, pares = 0;
for (const ctx of leitores) {
  let antes = null;
  for (let i = 0; i < 60; i++) {
    const iso = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
    const c = capituloDia(ctx, iso, TZ);
    const fimDia = localParaUtc(new Date(Date.UTC(2026, 11, 2 + i)).toISOString().slice(0, 10), "00:00", TZ);
    if (!limpo(c) || !c.titulo || !c.continua || c.continua.t < fimDia) { inteiras = false; ok(false, `capítulo de ${iso}`); }
    if (antes) { pares++; if (antes === c.titulo) repetidas++; }
    antes = c.titulo;
  }
}
ok(inteiras, "60 dias de capítulos completos, sempre com continuação futura");
ok(repetidas / pares < 0.05, `manchete quase nunca repete a da véspera (${repetidas} de ${pares})`);
for (const ctx of leitores) {
  const arco = arcoAmor(ctx, "2026-12-21", TZ);
  const agora = localParaUtc("2026-12-21", "12:00", TZ);
  if (!limpo(arco) || arco.inicio > agora || arco.fim < agora || arco.dia > arco.total) ok(false, "arco do amor");
  const s = aSeguir(ctx, "2026-12-21", TZ);
  if (!limpo(s) || s.amor.faltam < 1 || s.virada?.faltam < 1) ok(false, "a seguir");
  for (const n of [7, 30]) { const a = atosPeriodo(ctx, "2026-12-21", n, TZ); if (!limpo(a) || !a.comeco || !a.depois) ok(false, "atos do período"); }
}
ok(true, "arco do amor, ganchos e atos em 14 leituras");
const pa = (d, h) => proximoAniversario(d, h);
ok(pa("1992-03-08", "2026-12-21") === "2027-03-08" && pa("1992-12-21", "2026-12-21") === "2027-12-21" && pa("1992-12-22", "2026-12-21") === "2026-12-22" && pa("1992-02-29", "2026-12-21") === "2027-03-01" && pa("1992-02-29", "2027-12-21") === "2028-02-29", "próximo aniversário, inclusive 29/02");
{
  const per = { data: "1992-03-08", local: { lat: -22.91, lon: -43.17 } };
  const px = guiaDoAno(per, m1, "2027-03-08", TZ), nx = nomeDoAno(per, m1, "2027-03-08");
  ok(limpo(px) && px.meses.length === 12 && px.titulo === nx.titulo && nx.mes === 1 && Math.abs(px.inicio - g.fim) < 1000, `próximo ano começa onde o atual termina: ${px.titulo}`);
}
const anoN = nomeDoAno({ data: "1992-03-08", local: { lat: -22.91, lon: -43.17 } }, m1, "2026-12-21");
ok(anoN.mes === 10 && anoN.titulo === g.titulo, `nome do ano bate com o guia: ${anoN.titulo}, mês ${anoN.mes}`);
// Ascendentes quase opostos: as 12 casas do composto precisam somar 360 graus, em ordem.
const falso = (asc) => ({ planetas: m1.planetas, casas: { cusps: Array.from({ length: 12 }, (_, i) => (asc + i * 30 + (i % 3) * 4) % 360) } });
const cc = mapaComposto(falso(10), { ...falso(188), casas: { cusps: Array.from({ length: 12 }, (_, i) => (188 + i * 30 - (i % 3) * 5 + 360) % 360) } }).casas.cusps;
const soma = cc.reduce((t, c, i) => t + ((cc[(i + 1) % 12] - c + 360) % 360), 0);
ok(Math.abs(soma - 360) < 1e-6, "mapa do casal com ascendentes opostos mantém as casas em ordem");
const ctxC = { sig: 0, mapa: comp, parceiros: [{ mapa: m1, nome: "Ana" }, { mapa: m2, nome: "Bia" }] };
const mc = melhoresDiasAmor(ctxC, "2026-12-21", 30, TZ);
ok(limpo(mc) && mc.dias.filter((d) => d.score >= 98).length < 5, `dias do casal sem saturar: ${mc.dias.map((d) => d.score).join(" ")}`);

console.log("Alma gêmea:");
ok(["ALMA_TITULO", "ALMA_PRESENCA", "ALMA_SINAIS", "ALMA_ONDE", "ALMA_HOJE", "OLHAR_VENUS"].every((k) => TA[k].length === 12 && TA[k].every(Boolean)), "12 textos em cada tema");
{
  const a1 = almaGemea(m1, "f"), a2 = almaGemea(m1, "f");
  ok(JSON.stringify(a1) === JSON.stringify(a2), "o mesmo mapa dá sempre o mesmo retrato");
  ok(a1.signo === signo(m1.casas.cusps[6]).signo && almaGemea(m3).signo === (signo(m3.planetas[0].lon).signo + 6) % 12, "casa 7 real com hora, casa 7 solar sem hora");
  ok(almaGemea(m1, "m").tracos.sexo === "m" && a1.tracos.sexo === "f", "respeita quem a pessoa procura");
  const vistos = new Set(), cabelos = new Set(), leituras = new Set(), x = { m: 0, f: 0 };
  let menor = Infinity;
  let certo = true;
  for (let i = 0; i < 150; i++) {
    const mp = mapaNatal({ utc: Date.UTC(1970 + (i % 38), (i * 5) % 12, 1 + (i * 7) % 28, (i * 11) % 24, (i * 13) % 60), lat: -23.5, lon: -46.6, horaConhecida: i % 4 !== 0 });
    const a = almaGemea(mp, ["m", "f", "x"][i % 3], 18 + (i % 60)), svg = JSON.stringify(a.tracos);
    if (a.idade[1] - a.idade[0] !== 10 || a.idade[0] < 18 || a.capitulos.length !== 12 || !/^.{1,}$/s.test(svg)) certo = false;
    if (i % 25 === 0 && relevo(a.tracos).z.some(Number.isNaN)) certo = false;
    leituras.add(JSON.stringify(a.capitulos)); menor = Math.min(menor, JSON.stringify(a.capitulos).split(/\s+/).length);
    if (/undefined|NaN|null/.test(svg) || !limpo(a)) certo = false;
    vistos.add(svg); cabelos.add(a.tracos.sexo + a.tracos.cabelo);
    x[almaGemea(mp, "x").tracos.sexo]++;
  }
  ok(certo && vistos.size === 150, `150 mapas, 150 retratos diferentes e completos (${cabelos.size} cabelos)`);
  ok(leituras.size === 150 && menor > 380, `${leituras.size} leituras diferentes em 150, a menor com ${menor} palavras`);
  ok(Object.values(TL).every((t) => Array.isArray(t) ? t.length === 12 : Object.keys(t).length === 4), "leitura completa: 12 signos ou 4 elementos em cada tema");
  ok(x.m > 45 && x.f > 45, `“tanto faz” divide bem: ${x.m} homens, ${x.f} mulheres`);
}

console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
