// Compatibilidade: sinastria (comparação de dois mapas), mapa composto e combinação por signo.
import { aspectos, signo, norm, diff, casaDe } from "./astro.js";
import { SIGNOS, PLANETAS, PARES, PAR_TEMAS, MODOS, ELEMENTOS_PAR } from "./textos.js";

const GERACIONAIS = ["urano", "netuno", "plutao"];
const CATEGORIA_PADRAO = {
  sol: "compromisso", lua: "emocao", mercurio: "comunicacao", venus: "atracao", marte: "atracao",
  jupiter: "compromisso", saturno: "compromisso", urano: "atracao", netuno: "emocao", plutao: "atracao", asc: "atracao",
};

const chavePar = (a, b) => (PARES[`${a}-${b}`] ? `${a}-${b}` : PARES[`${b}-${a}`] ? `${b}-${a}` : null);
export const parTexto = (a, b) => PARES[chavePar(a, b)] || null;

function chaveElementos(e1, e2) {
  return ELEMENTOS_PAR[`${e1}-${e2}`] ? `${e1}-${e2}` : `${e2}-${e1}`;
}

/** Compatibilidade só pelos signos solares. */
export function compatSignos(s1, s2) {
  const A = SIGNOS[s1], B = SIGNOS[s2];
  let [nota, texto] = ELEMENTOS_PAR[chaveElementos(A.elemento, B.elemento)];
  const dist = Math.min(norm((s1 - s2) * 30), norm((s2 - s1) * 30)) / 30;
  let extra = "";
  if (dist === 0) { nota += 2; extra = "Mesmo signo: vocês se entendem de cara, mas também enxergam no outro os próprios defeitos."; }
  else if (dist === 6) { nota += 8; extra = "Signos opostos se atraem: cada um tem o que falta no outro. A relação é magnética e ensina muito."; }
  else if (dist === 3) { nota -= 4; extra = "Signos em quadratura: há faísca e atrito. A relação cresce quando os dois aprendem a ceder."; }
  else if (dist === 4) { nota += 4; extra = "Signos em trígono: harmonia natural, a relação flui sem esforço."; }
  else if (dist === 2) { nota += 3; extra = "Signos em sextil: amizade e cumplicidade que facilitam o romance."; }
  else if (dist === 1 || dist === 5) { extra = "Signos vizinhos ou em quincúncio: jeitos bem diferentes que pedem adaptação."; }
  return { nota: Math.max(20, Math.min(98, nota)), texto, extra, A, B };
}

/**
 * Sinastria completa.
 * mapaA/mapaB: resultado de mapaNatal(); nomes: [nomeA, nomeB];
 * modo: "amor" | "amizade" | "familia" | "trabalho".
 */
export function sinastria(mapaA, mapaB, nomes = ["Pessoa 1", "Pessoa 2"], modo = "amor") {
  const M = MODOS[modo] || MODOS.amor;
  const amor = modo === "amor";
  const pontos = (m) => {
    const l = m.planetas.filter((p) => p.id !== "nodo").map((p) => ({ id: p.id, lon: p.lon }));
    if (m.casas) l.push({ id: "asc", lon: m.casas.asc });
    return l;
  };
  const lista = aspectos(pontos(mapaA), pontos(mapaB), { fator: 0.85 })
    .filter((x) => !(GERACIONAIS.includes(x.a) && GERACIONAIS.includes(x.b)))
    .filter((x) => !(x.a === "asc" && x.b === "asc"));

  const soma = { atracao: 0, emocao: 0, comunicacao: 0, compromisso: 0 };
  const itens = lista.map((x) => {
    const chave = chavePar(x.a, x.b);
    const par = chave ? PARES[chave] : null;
    const cat = par ? par.cat : CATEGORIA_PADRAO[x.a] || CATEGORIA_PADRAO[x.b] || "atracao";
    const peso = (par ? par.peso : 0.4) * (0.5 + 0.5 * x.forca);
    const nat = x.aspecto.natureza;
    let valor;
    if (nat === "harmonia") valor = x.aspecto.id === "trigono" ? 1 : 0.8;
    else if (nat === "fusao") valor = 0.8;
    else valor = x.aspecto.id === "quadratura" ? -0.7 : -0.4;
    // No amor, tensão na atração também é combustível.
    if (amor && cat === "atracao" && nat === "tensao") valor = 0.3;
    soma[cat] += valor * peso;

    let texto;
    if (amor && par) {
      texto = par[nat];
    } else {
      const tema = (chave && PAR_TEMAS[chave]) || `${PLANETAS[x.a].curto} de um e ${PLANETAS[x.b].curto} do outro`;
      const fim = amor
        ? (nat === "harmonia" ? "se encontram com facilidade e apoio mútuo." : nat === "fusao" ? "se misturam de forma intensa e marcante." : "se esbarram, o que pede diálogo e ajustes.")
        : M.nat[nat];
      texto = `${cap(tema)} ${fim}`;
    }
    const nomeA = `${PLANETAS[x.a].nome} de ${nomes[0]}`;
    const nomeB = `${PLANETAS[x.b].nome} de ${nomes[1]}`;
    return { ...x, cat, peso, valor, titulo: `${nomeA} ${x.aspecto.glifo} ${nomeB}`, aspectoNome: x.aspecto.nome, texto, natureza: nat, importante: !!par };
  });

  const sA = signo(mapaA.planetas[0].lon).signo;
  const sB = signo(mapaB.planetas[0].lon).signo;
  const base = compatSignos(sA, sB);

  const categorias = {};
  for (const [cat, raw] of Object.entries(soma)) {
    const astro = 50 + 45 * Math.tanh(raw / 2.5);
    categorias[cat] = {
      ...M.cats[cat],
      nota: Math.round(0.8 * astro + 0.2 * base.nota),
      itens: itens.filter((i) => i.cat === cat),
    };
  }
  const pesos = amor
    ? { atracao: 1, emocao: 1.2, comunicacao: 0.8, compromisso: 1 }
    : { atracao: 0.8, emocao: 1.1, comunicacao: 1.1, compromisso: 1 };
  const total = Math.round(
    Object.entries(categorias).reduce((s, [c, v]) => s + v.nota * pesos[c], 0) /
    Object.values(pesos).reduce((a, b) => a + b, 0),
  );

  const relevantes = itens.filter((i) => i.importante).sort((a, b) => b.peso - a.peso);
  return {
    modo,
    total,
    categorias,
    fortes: relevantes.filter((i) => i.natureza !== "tensao").slice(0, 4),
    desafios: relevantes.filter((i) => i.natureza === "tensao").slice(0, 3),
    todos: itens,
    signos: base,
    resumo: M.resumos[total >= 85 ? 0 : total >= 72 ? 1 : total >= 60 ? 2 : total >= 48 ? 3 : 4],
  };
}

const meio = (a, b) => norm(a + diff(b, a) / 2);

/**
 * Mapa composto: ponto médio de cada planeta dos dois mapas.
 * Casas só quando os dois mapas têm hora (cúspides pelo ponto médio).
 */
export function mapaComposto(mapaA, mapaB) {
  const porB = Object.fromEntries(mapaB.planetas.map((p) => [p.id, p]));
  const planetas = mapaA.planetas.map((p) => ({ id: p.id, lon: meio(p.lon, porB[p.id].lon), retro: false }));
  let casas = null;
  if (mapaA.casas && mapaB.casas) {
    // Todas as cúspides usam o mesmo lado do ponto médio que o ascendente. Escolher o lado
    // cúspide a cúspide embaralharia as casas quando os ascendentes são quase opostos.
    const cA = mapaA.casas.cusps, cB = mapaB.casas.cusps;
    const d0 = diff(cB[0], cA[0]);
    const cusps = cA.map((c, i) => norm(c + (d0 + diff(cB[i] - cA[i], d0)) / 2));
    casas = { asc: cusps[0], mc: cusps[9], cusps, sistema: "composto (pontos médios)" };
    for (const p of planetas) p.casa = casaDe(p.lon, cusps);
  }
  return { planetas, casas, horaConhecida: !!casas, composto: true };
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
