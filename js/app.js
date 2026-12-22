// Interface do app: rotas, telas e armazenamento local dos perfis.
import { mapaNatal, signo, aspectos } from "./astro.js";
import { buscarCidades, localParaUtc, fusoLocal } from "./geo.js";
import { ceuDoDia, horoscopoSigno, transitosPessoais, luaNaCasaNatal, horoscopoCasal } from "./horoscopo.js";
import { sinastria, compatSignos, mapaComposto } from "./sinastria.js";
import { mesDoCeu } from "./calendario.js";
import { previsaoPeriodo, melhoresDiasAmor, notaAmor, vocDoDia, relatorioAmor, guiaDoAno, proximoAniversario, casaPara, TAGS_AMOR } from "./previsoes.js";
import { capituloDia, arcoAmor, aSeguir, atosPeriodo, nomeDoAno } from "./narrativa.js";
import { rodaSVG } from "./roda.js";
import { pintar } from "./retrato.js";
import { ritual } from "./ritual.js";
import { almaGemea, BUSCAS } from "./alma.js";
import { ALMA_HOJE } from "./textos-alma.js";
import {
  SIGNOS, PLANETAS, CASAS, LUA_SIGNOS, VENUS_SIGNOS, MARTE_SIGNOS, ASC_SIGNOS, ELEMENTOS, MODOS, COMPOSTO_SOL,
} from "./textos.js";
import { icone, luaSVG, hemisferioSul, anel, pontos, avatar, medalhao, animar, COR_ELEMENTO, COR_HEX } from "./ui.js";

const $app = document.getElementById("app");
const TZ = fusoLocal();
const SUL = hemisferioSul(TZ);

// ---------- utilidades ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const somaDias = (iso, n) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
const dataLonga = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
};
const dataCurta = (iso) => iso.split("-").reverse().join("/");
const grauTxt = (lon) => {
  const s = signo(lon);
  return `${s.graus}°${String(s.minutos).padStart(2, "0")}'`;
};
const posTxt = (lon) => `${grauTxt(lon)} ${SIGNOS[signo(lon).signo].nome}`;
const primeiroNome = (n) => n.trim().split(/\s+/)[0];
const saudacao = () => { const h = new Date().getHours(); return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };
const ICONE_MODO = { amor: "coracao", amizade: "amigos", familia: "casa", trabalho: "maleta" };
const item = (i) => `<li class="${i.natureza}"><b>${esc(i.titulo)}</b><span>${i.texto}</span></li>`;

// ---------- armazenamento ----------
const CHAVE = "astral.v1";
function carregar() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; }
}
const estado = Object.assign({ perfis: [], principal: null, signo: null }, carregar());
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(estado));
const perfil = (id) => estado.perfis.find((p) => p.id === id);
const principal = () => perfil(estado.principal) || null;
// Premium desligado por enquanto: tudo liberado. Para religar, mude para true
// (as áreas pagas são as marcadas com premium: true em AREAS, no textos.js).
const PREMIUM_LIGADO = false;
const premiumAtivo = () => !PREMIUM_LIGADO || !!estado.premium || estado.previa === hojeISO();

const cacheMapas = new Map();
function mapaDe(p) {
  const chave = JSON.stringify([p.data, p.hora, p.local]);
  if (!cacheMapas.has(chave)) {
    const utc = localParaUtc(p.data, p.hora || "12:00", p.local.tz);
    cacheMapas.set(chave, mapaNatal({ utc, lat: p.local.lat, lon: p.local.lon, horaConhecida: !!p.hora }));
  }
  return cacheMapas.get(chave);
}
const signoSolar = (p) => signo(mapaDe(p).planetas[0].lon).signo;
/** Contexto de leitura do casal: o mapa composto mais os dois mapas. Os nomes já saem escapados. */
function ctxCasal(A, B) {
  const mA = mapaDe(A), mB = mapaDe(B), comp = mapaComposto(mA, mB);
  return {
    sig: signo(comp.planetas[0].lon).signo, mapa: comp,
    parceiros: [{ mapa: mA, nome: esc(primeiroNome(A.nome)) }, { mapa: mB, nome: esc(primeiroNome(B.nome)) }],
  };
}
/** O que vem depois do gancho. Com o premium desligado, aparece tudo. */
const continuacao = (html, chamada) => premiumAtivo() ? html : `<section class="cartao vazio">
  <div style="display:flex;justify-content:center;margin-bottom:10px">${icone("estrela", "grande")}</div>
  <h2>${chamada}</h2><button class="btn bloco" data-premium style="margin-top:12px">Continuar a leitura</button></section>`;

// ---------- fundo estrelado ----------
(function estrelas() {
  const el = document.querySelector(".estrelas-fundo");
  if (!el) return;
  let s = 11;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  el.innerHTML = Array.from({ length: 70 }, () => {
    const t = r() * 1.6 + 0.6;
    return `<span style="left:${(r() * 100).toFixed(2)}%;top:${(r() * 100).toFixed(2)}%;width:${t.toFixed(1)}px;height:${t.toFixed(1)}px;opacity:${(0.25 + r() * 0.6).toFixed(2)};animation-delay:-${(r() * 4).toFixed(1)}s"></span>`;
  }).join("");
})();

// ---------- rotas ----------
const rotas = { hoje: telaHoje, alma: telaAlma, mapa: telaMapa, casal: telaCasal, ceu: telaCeu, perfis: telaPerfis, amor: telaAmor, relatorio: telaRelatorio, ano: telaAno };
const ABA_DE = { amor: "hoje", relatorio: "mapa", ano: "mapa" };
function rotear() {
  const [aba, ...resto] = location.hash.replace(/^#/, "").split("/");
  const nome = rotas[aba] ? aba : "hoje";
  const abaAtiva = ABA_DE[nome] || nome;
  document.querySelectorAll(".abas a").forEach((a) => a.classList.toggle("ativa", a.dataset.aba === abaAtiva));
  perfilNoTopo();
  $app.innerHTML = "";
  rotas[nome](resto);
  window.scrollTo(0, 0);
}
/** Os perfis saíram da barra de baixo e ficam no canto de cima. */
function perfilNoTopo() {
  const p = principal();
  document.getElementById("perfil-topo").innerHTML = p ? avatar(p.nome, 34) : icone("pessoa");
}
history.scrollRestoration = "manual"; // cada tela abre no topo
window.addEventListener("hashchange", rotear);
function render(html) { $app.innerHTML = html; animar($app); pintarRetratos(); }
$app.addEventListener("click", (e) => { if (e.target.closest("[data-premium]")) abrirPremium(); });

// O app fica aberto de um dia para o outro no celular: ao voltar, passa para o dia certo.
let hojeVisto = hojeISO();
document.addEventListener("visibilitychange", () => {
  const h = hojeISO();
  if (document.hidden || h === hojeVisto) return;
  if (diaVisto === hojeVisto) diaVisto = h;
  hojeVisto = h;
  if (!document.querySelector("form")) rotear();
});

// ---------- premium ----------
function abrirPremium() {
  const fundo = document.createElement("div");
  fundo.className = "folha-fundo";
  fundo.innerHTML = `<div class="folha" role="dialog" aria-modal="true" aria-label="Astral Premium">
    <span class="sobrancelha" style="color:var(--ouro)">Astral Premium</span>
    <h2>A sua história continua</h2>
    <p class="suave">O capítulo de hoje é seu. O Premium abre o que vem depois, com datas.</p>
    <ul>
      <li>${icone("estrela")} Guia do Ano, mês a mês</li>
      <li>${icone("coracao")} Relatório do Amor completo</li>
      <li>${icone("calendario")} Todos os melhores dias para o amor</li>
      <li>${icone("maleta")} Carreira, dinheiro e saúde todos os dias</li>
    </ul>
    <button class="btn bloco" disabled>Assinatura em breve</button>
    <button class="btn sec bloco" data-previa>Ver uma prévia grátis hoje</button>
    <button class="link" data-fechar style="display:block;margin:14px auto 0">Agora não</button>
  </div>`;
  const fechar = () => fundo.remove();
  fundo.addEventListener("click", (e) => { if (e.target === fundo || e.target.closest("[data-fechar]")) fechar(); });
  fundo.querySelector("[data-previa]").addEventListener("click", () => { estado.previa = hojeISO(); salvar(); fechar(); rotear(); });
  document.body.append(fundo);
}

// ---------- tela: hoje ----------
let diaVisto = hojeISO();
let periodo = "dia";
const horaTxt = (t) => new Date(t).toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const semPonto = (t) => t.replaceAll(".", ""); // "sáb., 26 de dez." -> "sáb, 26 de dez"
const diaCurtoTxt = (iso) => { const [y, m, d] = iso.split("-").map(Number); return semPonto(new Date(y, m - 1, d).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" })); };
const dataHoraTxt = (t) => semPonto(new Date(t).toLocaleString("pt-BR", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
const mesAnoTxt = (y, m) => cap(new Date(y, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }));
const dataMesTxt = (t) => semPonto(new Date(t).toLocaleDateString("pt-BR", { timeZone: TZ, day: "numeric", month: "short" }));
function faixaHoras(v) {
  const ini = isoDoInstante(v.inicio), fim = isoDoInstante(v.fim);
  if (ini === fim) return `das ${horaTxt(v.inicio)} às ${horaTxt(v.fim)}`;
  return `de ${diaCurtoTxt(ini)}, ${horaTxt(v.inicio)}, até ${diaCurtoTxt(fim)}, ${horaTxt(v.fim)}`;
}
/** "amanhã, às 3h20", "quinta-feira, às 14h" ou "8 de jan". */
function quandoTxt(t, comHora = true) {
  const iso = isoDoInstante(t);
  const n = Math.round((Date.parse(iso) - Date.parse(hojeISO())) / 86400000);
  const dia = n === 0 ? "hoje" : n === 1 ? "amanhã" : n > 1 && n < 7
    ? new Date(t).toLocaleDateString("pt-BR", { timeZone: TZ, weekday: "long" }) : dataMesTxt(t);
  return comHora ? `${dia}, às ${horaTxt(t)}` : dia;
}
const emDias = (n) => (n === 1 ? "Amanhã" : `Em ${n} dias`);
const isoDoInstante = (t) => new Date(t).toLocaleDateString("en-CA", { timeZone: TZ });
const icEventoCeu = (e) => (e.tipo === "fase" || e.tipo === "eclipse") ? luaSVG(["🌑", "🌓", "🌕", "🌗"].indexOf(e.icone) * 90, 30, SUL) : e.icone;
const linhaTempo = (evs, quando = dataHoraTxt) => `<ul class="linha-tempo">${evs.map((e) => `<li class="ev-${e.tipo}"><span class="ev-ic">${icEventoCeu(e)}</span><div><small>${quando(e.t)}</small><b>${e.titulo}</b><p>${e.texto}</p></div></li>`).join("")}</ul>`;

const diaSemana = (iso) => new Date(iso + "T12:00:00").getDay();
const semanaCab = ["D", "S", "T", "Q", "Q", "S", "S"].map((d) => `<small>${d}</small>`).join("");

/** Capítulo do dia: manchete, abertura, momento com hora, virada e continuação. */
function blocoCapitulo(c) {
  const passos = [];
  if (c.momento) passos.push({ t: c.momento.t, ic: c.momento.tenso ? "alerta" : "brilho", h: `<b>${horaTxt(c.momento.t)}</b> ${cap(c.momento.texto)}.` });
  if (c.virada && !c.virada.jaFoi) passos.push({ t: c.virada.t, ic: "lua", h: `<b>${horaTxt(c.virada.t)}</b> A história vira e ${c.virada.texto}.` });
  passos.sort((a, b) => a.t - b.t);
  return `<section class="cartao capitulo">
    <span class="sobrancelha">Capítulo do dia</span>
    <h2>${c.titulo}</h2>
    <p>${c.abertura}</p>
    ${passos.length ? `<ul class="momentos">${passos.map((x) => `<li>${icone(x.ic)}<span>${x.h}</span></li>`).join("")}</ul>` : ""}
    ${c.continua ? `<p class="continua"><span>Continua ${quandoTxt(c.continua.t)}</span>A história ${c.continua.texto}. <em>${c.continua.pergunta}</em></p>` : ""}
  </section>`;
}

/** Arco do amor: em que ponto do capítulo de Vênus a pessoa está. */
function blocoArco(arco, textoDia) {
  return `<section class="cartao amor">
    <div class="cartao-cab"><span class="icone-redondo">${icone("coracao")}</span><div style="flex:1"><span class="sobrancelha" style="margin-bottom:4px">Sua história no amor</span><h2>${arco.titulo}</h2></div></div>
    <p>${textoDia}</p>
    <p class="suave">${arco.texto} ${arco.meio}</p>
    <div class="arco"><i style="--v:${arco.progresso}%"></i><small>Dia ${arco.dia} de ${arco.total}</small><small>até ${dataMesTxt(arco.fim)}</small></div>
    <p class="continua"><span>Próximo capítulo</span>“${arco.proximo}” começa em ${dataMesTxt(arco.fim)}.</p>
  </section>`;
}

/** Ganchos: o que vem depois na história, com data. */
function blocoASeguir(s, p, mapa, casaJaDita) {
  const v = s.virada;
  const atual = p && mapa && faltaProximoAno(p) <= PERTO_DO_ANO ? nomeDoAno(p, mapa, hojeISO()) : null; // longe do aniversário, o cartão do ano já mostra o atual
  const padrao = p && mapa ? relatorioAmor(mapa).padrao.split(". ")[0] : null;
  const linha = (href, ic, sobre, titulo, texto) => `<a class="episodio" href="${href}"><span class="icone-redondo">${ic}</span><div><small>${sobre}</small><b>${titulo}</b><p>${texto}</p></div>${icone("seta")}</a>`;
  return `<section class="cartao">
    <div class="cartao-cab"><span class="icone-redondo">${icone("brilho")}</span><h2>A seguir na sua história</h2></div>
    ${linha("#amor", icone("coracao"), `${emDias(s.amor.faltam)} · ${diaCurtoTxt(s.amor.iso)}`, "O seu melhor dia para o amor", `${s.amor.positivos[0] || "O céu fica a seu favor"}. Veja os outros dias fortes do mês.`)}
    ${v ? linha("#ceu", icEventoCeu(v), `${emDias(v.faltam)} · ${diaCurtoTxt(isoDoInstante(v.t))}`, v.titulo, v.casa === casaJaDita ? v.texto : v.pergunta) : ""}
    ${padrao ? linha(`#relatorio/${p.id}`, icone("coracao"), "Relatório do Amor", "O padrão que se repete no seu amor", `${padrao}. Veja aonde isso leva.`)
      : principal() ? "" : linha("#mapa/novo/relatorio", icone("coracao"), "Relatório do Amor", "O padrão que se repete no seu amor", "O que atrai você nem sempre é o que te faz bem. O seu mapa mostra por quê.")}
    ${atual ? linha(`#ano/${p.id}`, icone("estrela"), `Mês ${atual.mes} de 12`, atual.titulo || "O seu ano astral", "O ciclo está chegando ao desfecho. Veja o que ele ainda reserva.") : ""}
  </section>`;
}

// ---------- convites da tela inicial ----------
const PERTO_DO_ANO = 120; // dias antes do aniversário em que o convite passa a ser para o próximo ano
const faltaProximoAno = (p) => Math.round((Date.parse(proximoAniversario(p.data, hojeISO())) - Date.parse(hojeISO())) / 86400000);
const incognita = (tam) => `<span class="medalhao" style="--el:#7d76a3;width:${tam}px;height:${tam}px;font-size:${Math.round(tam * 0.42)}px">?</span>`;

/** Para quem ainda não tem mapa: o signo é uma das três peças; faltam a Lua e o ascendente. */
function conviteMapa(sig) {
  const S = sig === null ? null : SIGNOS[sig];
  return `<section class="cartao convite">
    <span class="sobrancelha">Seu mapa astral</span>
    <h2>${S ? `${S.nome} é só o começo` : "Seu signo é só o começo"}</h2>
    <p>O céu do seu nascimento mostra o que o signo sozinho não conta: como você sente, como te veem e como você ama.</p>
    <div class="trio">
      <div>${S ? medalhao(sig, 44) : incognita(44)}<span>Sol</span><b>${S ? S.nome : "Seu signo"}</b></div>
      <div>${incognita(44)}<span>Lua</span><b>O que sente</b></div>
      <div>${incognita(44)}<span>Ascendente</span><b>Como chega</b></div>
    </div>
    <a class="btn bloco" href="#mapa/novo">${icone("mapa")} Fazer meu mapa astral</a>
    <small>Grátis e sem cadastro. Seus dados ficam só neste aparelho.</small>
  </section>`;
}

/** Convite do Guia do Ano: o próximo ciclo quando o aniversário está perto; senão, o que está em curso. */
function conviteAno(p, mapa) {
  const cartao = (sobre, titulo, texto, href, botao) => `<section class="cartao convite ano">
    <span class="sobrancelha">${sobre}</span><h2>${titulo}</h2><p>${texto}</p>
    <a class="btn ${p ? "" : "sec"} bloco" href="${href}">${icone("estrela")} ${botao}</a></section>`;
  if (!p) return cartao("Guia do Ano", "Que nome tem o seu próximo ano?",
    "“O ano dos encontros”, “O ano da grande meta”, “O ano de brilhar”… A cada aniversário começa um ciclo, e o céu desse momento dá o tom dele. Descubra o seu, mês a mês.",
    "#mapa/novo/ano", "Descobrir o meu ano");
  const falta = faltaProximoAno(p);
  if (falta <= PERTO_DO_ANO) {
    const prox = proximoAniversario(p.data, hojeISO());
    const [y, m, d] = prox.split("-").map(Number);
    const data = new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    const n = nomeDoAno(p, mapa, prox);
    return cartao(`${emDias(falta)} · seu próximo ano`, n.titulo || "Um novo ciclo vem aí",
      `${n.titulo ? "É o nome do ciclo que começa" : "O seu próximo ciclo começa"} no seu aniversário, em ${data}. Veja antes o melhor mês para o amor, onde está a sorte e o que vai pedir calma.`,
      `#ano/${p.id}/proximo`, "Ver o meu próximo ano");
  }
  const n = nomeDoAno(p, mapa, hojeISO());
  return cartao(`Mês ${n.mes} de 12 · seu ano`, n.titulo || "O seu ano em 12 capítulos",
    "É o ciclo que você está vivendo, de um aniversário ao outro. Veja o melhor mês para o amor, onde está a sorte e o que vai pedir calma.",
    `#ano/${p.id}`, "Ler o meu ano");
}

/** Previsão da semana ou do mês. */
function blocoPeriodo(sig, mapa, tipo) {
  const n = tipo === "semana" ? 7 : 30;
  const inicio = diaVisto;
  const pv = previsaoPeriodo({ sig, mapa }, inicio, n, TZ);
  const atos = atosPeriodo({ sig, mapa }, inicio, n, TZ);
  const entreDatas = (a) => (a.ini === a.fim ? diaCurtoTxt(a.ini) : `${diaCurtoTxt(a.ini)} a ${diaCurtoTxt(a.fim)}`);
  const S = SIGNOS[sig];
  const titulo = tipo === "semana" ? "Sua semana" : "Seus próximos 30 dias";
  const faixa = `${diaCurtoTxt(inicio)} a ${diaCurtoTxt(somaDias(inicio, n - 1))}`;
  const grafico = tipo === "semana"
    ? `<div class="grafico-semana">${pv.dias.map((d) => `<div><i style="--a:${d.amor * 20}%;--t:${d.trabalho * 20}%"><span class="ga"></span><span class="gt"></span></i><small>${diaCurtoTxt(d.iso).split(",")[0].replace(".", "")}</small></div>`).join("")}</div>
       <div class="legenda"><span><i class="la"></i>Amor</span><span><i class="lt"></i>Trabalho</span></div>`
    : `<div class="mapa-calor">${semanaCab}${"<span class='vago'></span>".repeat(diaSemana(inicio))}${pv.dias.map((d) => `<span title="${diaCurtoTxt(d.iso)}: amor ${d.amor.toFixed(1)} de 5" style="--n:${d.amor.toFixed(2)}"><b>${Number(d.iso.slice(8))}</b></span>`).join("")}</div>
       <div class="legenda"><span>Quanto mais rosa, melhor o dia para o amor</span></div>`;
  return `
    <section class="cartao seu-dia">
      ${anel(Math.round(((pv.notas.amor + pv.notas.trabalho + pv.notas.energia) / 15) * 100), { tamanho: 104, rotulo: tipo === "semana" ? "a semana" : "o mês" })}
      <div>
        <div class="titulo-signo">${medalhao(sig, 34)}<div><h2>${titulo}</h2><span class="apagado">${S.nome}${mapa ? " · pelo seu mapa" : ""} · ${faixa}</span></div></div>
      </div>
      <div class="metricas">
        <div class="metrica amor">${icone("coracao")}Amor${pontos(pv.notas.amor)}</div>
        <div class="metrica">${icone("maleta")}Trabalho${pontos(pv.notas.trabalho)}</div>
        <div class="metrica">${icone("raio")}Energia${pontos(pv.notas.energia)}</div>
      </div>
    </section>
    <section class="cartao capitulo">
      <span class="sobrancelha">${tipo === "semana" ? "A semana" : "O mês"} em três atos</span>
      <ol class="atos">
        <li><small>${entreDatas(atos.comeco)}</small><p>${cap(atos.comeco.texto)}.</p></li>
        <li class="virada"><small>${atos.virada ? dataHoraTxt(atos.virada.t) : diaCurtoTxt(pv.melhorAmor.iso)} · o ponto de virada</small>${atos.virada ? `<b>${atos.virada.titulo}</b><p>${atos.virada.texto}</p>` : `<p>O melhor dia do período para o amor. Guarde espaço na agenda.</p>`}</li>
        ${atos.final ? `<li><small>${entreDatas(atos.final)}</small><p>${cap(atos.final.texto)}.</p></li>` : ""}
      </ol>
      ${atos.depois ? `<p class="continua"><span>Continua ${quandoTxt(atos.depois.t, false)}</span>${atos.depois.titulo}. <em>${atos.depois.pergunta}</em></p>` : ""}
    </section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("olho")}</span><h2>${tipo === "semana" ? "Dia a dia" : "Os melhores dias do mês"}</h2></div>
      ${grafico}
      <details style="margin-top:12px"><summary>O pano de fundo no céu</summary>${pv.intro.map((t) => `<p>${t}</p>`).join("")}</details>
    </section>
    <section class="destaques">
      <div class="destaque amor">${icone("coracao")}<small>Melhor dia para o amor</small><b>${diaCurtoTxt(pv.melhorAmor.iso)}</b></div>
      <div class="destaque">${icone("maleta")}<small>Melhor dia para o trabalho</small><b>${diaCurtoTxt(pv.melhorTrabalho.iso)}</b></div>
      <div class="destaque atencao">${icone("alerta")}<small>Dia de ir com calma</small><b>${diaCurtoTxt(pv.atencao.iso)}</b></div>
    </section>
    ${pv.eventos.length ? `<section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone("calendario")}</span><h2>Datas importantes</h2></div>${linhaTempo(pv.eventos)}</section>` : ""}
    ${mapa ? `<section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone("mapa")}</span><h2>Trânsitos no seu mapa</h2></div>
      ${pv.transitos.length ? `<ul class="lista-itens">${pv.transitos.map((t) => `<li class="${t.natureza}"><b>${t.titulo}</b><small class="apagado" style="display:block">${t.ini === t.fim ? dataMesTxt(t.pico) : `${dataMesTxt(t.ini)} a ${dataMesTxt(t.fim)} · auge em ${dataMesTxt(t.pico)}`}</small><span>${t.texto}</span></li>`).join("")}</ul>` : `<p class="suave">Período tranquilo no seu mapa, sem trânsitos fortes.</p>`}
    </section>` : principal() ? "" : conviteMapa(sig)}
    <a class="cartao atalho amor" href="#amor"><span class="icone-redondo">${icone("calendario")}</span><div><b>Melhores dias para o amor</b><small>Ranking dos próximos 30 dias</small></div>${icone("seta")}</a>`;
}
function telaHoje() {
  const ceu = ceuDoDia(diaVisto, TZ);
  const p = principal();
  const sel = estado.signo ?? (p ? "eu" : null);
  const sig = sel === "eu" && p ? signoSolar(p) : typeof sel === "number" ? sel : null;
  const sigLua = SIGNOS[signo(ceu.por.lua.lon).signo];
  const ehHoje = diaVisto === hojeISO();

  const ola = `
    <section class="ola">
      <span class="sobrancelha">${cap(dataLonga(diaVisto))}</span>
      <h1>${p ? `${saudacao()}, ${esc(primeiroNome(p.nome))}` : "Tem alguém no seu céu"}</h1>
    </section>`;
  const heroi = `
    <section class="cartao heroi-lua">
      ${luaSVG(ceu.fase.angulo, 92, SUL)}
      <div>
        <span class="sobrancelha">Lua em ${sigLua.nome} ${sigLua.glifo}</span>
        <h2>${ceu.fase.nome}</h2>
        <p class="suave" style="font-size:.9rem;margin:4px 0 0">${Math.round(ceu.fase.iluminada * 100)}% iluminada</p>
        <div class="navdia">
          <button data-dia="-1" aria-label="Dia anterior">${icone("voltar")}</button>
          <button data-dia="0" class="${ehHoje ? "ativo" : ""}">Hoje</button>
          <button data-dia="1" aria-label="Próximo dia">${icone("seta")}</button>
        </div>
      </div>
    </section>`;
  const trilho = `
    <section class="trilho-signos" aria-label="Escolha o signo">
      ${p ? `<button class="eu ${sel === "eu" ? "ativo" : ""}" data-signo="eu">${avatar(p.nome, 56)}<span>Você</span></button>` : ""}
      ${SIGNOS.map((s, i) => `<button class="${sel === i ? "ativo" : ""}" data-signo="${i}" aria-label="${s.nome} (${s.datas})">${medalhao(i, 56)}<span>${s.nome}</span></button>`).join("")}
    </section>
    ${sig !== null ? `<div class="alternador tres" role="tablist">${[["dia", "Dia"], ["semana", "Semana"], ["mes", "Mês"]].map(([k, n]) => `<button data-periodo="${k}" class="${periodo === k ? "ativo" : ""}">${n}</button>`).join("")}</div>` : ""}`;
  let h = ola + blocoAlma(p) + (sig === null ? trilho + conviteMapa(null) + heroi : heroi + trilho);

  const mapaEu = sel === "eu" && p ? mapaDe(p) : null;
  if (sig !== null && periodo !== "dia") {
    h += blocoPeriodo(sig, mapaEu, periodo) + (mapaEu || !p ? conviteAno(p, mapaEu) : "");
  } else if (sig === null) {
    h += conviteAno(null);
  } else {
    const ctx = { sig, mapa: mapaEu };
    const hs = horoscopoSigno(sig, ceu, diaVisto, mapaEu);
    hs.notas.amor = notaAmor(ctx, diaVisto, TZ); // a mesma régua de "Melhores dias"
    const capitulo = capituloDia(ctx, diaVisto, TZ);
    const geral = Math.round(((hs.notas.amor + hs.notas.trabalho + hs.notas.energia) / 15) * 100);
    const premium = premiumAtivo();
    h += `
      ${blocoCapitulo(capitulo)}
      ${p ? "" : conviteMapa(sig)}
      <section class="cartao seu-dia">
        ${anel(geral, { tamanho: 92, rotulo: "seu dia" })}
        <div class="titulo-signo">${medalhao(sig, 34)}<div><h2>${hs.signo.nome}</h2><span class="apagado">${mapaEu?.casas ? "pelas casas do seu mapa" : hs.signo.datas}</span></div></div>
        <div class="metricas">
          <div class="metrica amor">${icone("coracao")}Amor${pontos(hs.notas.amor)}</div>
          <div class="metrica">${icone("maleta")}Trabalho${pontos(hs.notas.trabalho)}</div>
          <div class="metrica">${icone("raio")}Energia${pontos(hs.notas.energia)}</div>
        </div>
      </section>
      ${blocoArco(arcoAmor(ctx, diaVisto, TZ), capitulo.amor)}
      ${hs.avisos.map((a) => `<section class="cartao aviso">${icone("alerta")}<p style="margin:0">${a}</p></section>`).join("")}
      ${vocDoDia(diaVisto, TZ).map((v) => `<section class="cartao aviso">${icone("lua")}<p style="margin:0"><b>Lua fora de curso ${faixaHoras(v)}.</b> Bom para descansar, rever e curtir; evite começar coisas importantes ou tomar decisões nesse intervalo.</p></section>`).join("")}
      ${blocoASeguir(aSeguir(ctx, diaVisto, TZ), sel === "eu" ? p : null, mapaEu, capitulo.continua?.casa)}
      ${mapaEu || !p ? conviteAno(p, mapaEu) : ""}
      <section class="cartao">
        <div class="cartao-cab"><span class="icone-redondo">${icone("brilho")}</span><h2>Seu dia em detalhes</h2>${premium ? "" : `<button class="selo-premium" data-premium>${icone("estrela")}Premium</button>`}</div>
        <div class="areas">${Object.values(hs.areas).sort((a, b) => (PREMIUM_LIGADO ? a.premium - b.premium : 0)).map((a) => `
          <div class="area ${a.premium && !premium ? "travada" : ""}">
            <div class="area-cab">${icone(a.icone)}<b>${a.nome}</b>${pontos(a.nota)}</div>
            <p>${a.texto}</p>
            ${a.premium && !premium ? `<button class="cadeado" data-premium>${icone("estrela")}Desbloquear</button>` : ""}
          </div>`).join("")}
        </div>
      </section>
      <section class="cartao">
        <div class="cartao-cab"><span class="icone-redondo">${icone("check")}</span><h2>Para hoje</h2></div>
        <div class="faca-evite">
          <div class="faca"><h3>${icone("check")}Faça</h3><ul>${hs.faca.map((x) => `<li>${x}</li>`).join("")}</ul></div>
          <div class="evite"><h3>${icone("x")}Evite</h3><ul>${hs.evite.map((x) => `<li>${x}</li>`).join("")}</ul></div>
        </div>
        <p class="suave" style="margin-top:12px">${hs.energia_txt}</p>
        <div class="sorte-linha">
          <span class="chip">${icone("sorte")} Número <b>${hs.numero}</b></span>
          <span class="chip"><i class="bola" style="background:${COR_HEX[hs.cor] || "#fff"};color:${COR_HEX[hs.cor] || "#fff"}"></i> Cor <b>${hs.cor}</b></span>
        </div>
      </section>`;

    if (mapaEu) {
      const mapa = mapaEu;
      const tr = transitosPessoais(mapa, ceu);
      const casaLua = luaNaCasaNatal(mapa, ceu);
      h += `<section class="cartao">
        <div class="cartao-cab"><span class="icone-redondo">${icone("mapa")}</span><h2>Seus trânsitos</h2></div>
        ${casaLua ? `<p>A Lua passa pela sua <b>casa ${casaLua}</b>: o foco emocional fica ${CASAS[casaLua - 1].em}.</p>` : ""}
        ${tr.length ? `<ul class="lista-itens">${tr.map(item).join("")}</ul>`
          : `<p class="suave">Nenhum trânsito forte sobre o seu mapa hoje: dia de seguir o próprio ritmo.</p>`}
      </section>`;
    }
  }

  const [ca, cb] = estado.casal || [];
  if (perfil(ca) && perfil(cb)) {
    const A = perfil(ca), B = perfil(cb);
    const cc = ctxCasal(A, B);
    const hc = horoscopoCasal(cc.mapa, ceu, diaVisto);
    hc.nota = notaAmor(cc, diaVisto, TZ);
    h += `<section class="cartao amor">
      <div class="cartao-cab"><div class="par-avatares" style="margin:0">${avatar(A.nome, 38)}${avatar(B.nome, 38)}</div><h2>${esc(primeiroNome(A.nome))} e ${esc(primeiroNome(B.nome))}</h2>${pontos(hc.nota)}</div>
      <p>${hc.texto}</p>
      ${hc.transitos.length ? `<ul class="lista-itens">${hc.transitos.map(item).join("")}</ul>` : ""}
      <a class="btn sec bloco" href="#amor/casal">${icone("calendario")} Melhores dias para vocês</a>
    </section>`;
  }

  h += `<section class="cartao">
    <div class="cartao-cab"><span class="icone-redondo">${icone("sol")}</span><h2>Céu do dia</h2></div>
    <p class="suave" style="margin-top:-4px">${ceu.fase.texto}</p>
    <div class="planetas-grade">
    ${["sol", "lua", "mercurio", "venus", "marte", "jupiter", "saturno", "urano"].map((id) => {
      const pl = ceu.por[id];
      const s = SIGNOS[signo(pl.lon).signo];
      return `<div class="planeta-tile"><span class="gl">${PLANETAS[id].glifo}</span><div><b>${PLANETAS[id].nome}</b><small>${s.glifo} ${s.nome} ${grauTxt(pl.lon)}${pl.retro ? ' <span class="retro">℞</span>' : ""}</small></div></div>`;
    }).join("")}</div>
    <a class="btn sec bloco" href="#ceu">${icone("calendario")} Calendário do mês</a></section>`;

  render(h);
  $app.querySelectorAll("[data-signo]").forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.signo;
    estado.signo = v === "eu" ? "eu" : Number(v);
    salvar();
    const x = document.querySelector(".trilho-signos").scrollLeft;
    telaHoje();
    document.querySelector(".trilho-signos").scrollLeft = x;
  }));
  $app.querySelectorAll("[data-dia]").forEach((b) => b.addEventListener("click", () => {
    const n = Number(b.dataset.dia);
    diaVisto = n === 0 ? hojeISO() : somaDias(diaVisto, n);
    telaHoje();
  }));
  $app.querySelectorAll("[data-periodo]").forEach((b) => b.addEventListener("click", () => {
    periodo = b.dataset.periodo;
    const y = window.scrollY, x = document.querySelector(".trilho-signos").scrollLeft;
    telaHoje();
    document.querySelector(".trilho-signos").scrollLeft = x;
    window.scrollTo(0, y);
  }));
  // mostra o signo escolhido no trilho
  const ativo = $app.querySelector(".trilho-signos .ativo");
  if (ativo && !ativo.classList.contains("eu")) ativo.scrollIntoView({ inline: "center", block: "nearest" });
}

// ---------- alma gêmea ----------
// Retrato que falta terminar: aparece para quem ainda não fez o seu.
const ESBOCO = { sexo: "m", rosto: "suave", olhos: "grande", cor: "castanho", sobrancelha: 0.3, nariz: 0.3, semente: 77, idade: 30 };
// O retrato leva cerca de um segundo para ser calculado: fica guardado no aparelho, em JPEG.
const CHAVE_RETRATOS = "astral.retratos";
const lerRetratos = () => { try { return JSON.parse(localStorage.getItem(CHAVE_RETRATOS)) || []; } catch { return []; } };
let aPintar = [];
function retratoImg(t, esboco = false) {
  const chave = `2|${esboco}|${JSON.stringify(t)}`, pronto = lerRetratos().find((r) => r[0] === chave);
  if (!pronto) aPintar.push({ chave, t, esboco });
  return `<img class="retrato" width="656" height="820" alt="${esboco ? "Esboço de um rosto: só o olhar" : "Retrato da alma gêmea em lápis de cor"}" ${pronto ? `src="${pronto[1]}"` : `data-retrato="${aPintar.length - 1}"`}>`;
}
/** Pinta os retratos que ainda não estavam guardados, depois que a tela já apareceu. */
function pintarRetratos() {
  const fila = aPintar; aPintar = [];
  $app.querySelectorAll("img[data-retrato]").forEach((img) => setTimeout(() => {
    const q = fila[img.dataset.retrato];
    if (!img.isConnected || !q) return;
    img.src = pintar(q.t, { esboco: q.esboco }).toDataURL("image/jpeg", 0.86);
    img.removeAttribute("data-retrato");
    try { localStorage.setItem(CHAVE_RETRATOS, JSON.stringify([[q.chave, img.src], ...lerRetratos().filter((r) => r[0] !== q.chave)].slice(0, 3))); } catch { /* sem espaço: pinta de novo na próxima vez */ }
  }, 60));
}
const idadeDe = (p) => { const [a, m, d] = p.data.split("-").map(Number), [A, M, D] = hojeISO().split("-").map(Number); return A - a - (M < m || (M === m && D < d) ? 1 : 0); };
const almaDe = (p) => almaGemea(mapaDe(p), p.busca, idadeDe(p));
/** Dois pontos de luz ligados por um fio: a busca. */
const fio = `<svg class="fio" viewBox="0 0 320 44" aria-hidden="true"><path pathLength="1" d="M18 26C70 4 104 44 160 24S252 2 302 20"/><g><path d="M18 17l2.2 6.8L27 26l-6.8 2.2L18 35l-2.2-6.8L9 26l6.8-2.2z"/><path d="M302 9l2.6 8.4L313 20l-8.4 2.6L302 31l-2.6-8.4L291 20l8.4-2.6z"/></g></svg>`;
const contextoDe = (p) => ({ sig: signoSolar(p), mapa: mapaDe(p) });
const sinalDeHoje = (p) => ALMA_HOJE[casaPara(ceuDoDia(hojeISO(), TZ).por.lua.lon, contextoDe(p)) - 1];

/** Cartão da alma gêmea na tela Hoje: convite ou, para quem já tem o retrato, o sinal do dia. */
function blocoAlma(p) {
  if (p && idadeDe(p) < 18) return "";
  if (!p?.busca) return `<a class="cartao alma-convite" href="#alma">
    <div class="moldura">${retratoImg(ESBOCO, true)}</div>
    <div class="alma-texto"><span class="sobrancelha">Sua alma gêmea</span>
      <h2>Que rosto tem quem você procura?</h2>
      <p>O seu mapa guarda pistas. A gente desenha.</p>
      <span class="btn rosa">${icone("lapis")} ${p ? "Terminar o retrato" : "Ver o desenho"}</span></div></a>`;
  const a = almaDe(p);
  return `<a class="cartao alma-convite feito" href="#alma/${p.id}">
    <div class="moldura">${retratoImg(a.tracos)}</div>
    <div class="alma-texto"><span class="sobrancelha">O sinal de hoje na sua busca</span>
      <p>${sinalDeHoje(p)}</p><span class="link-seta">Ver o retrato ${icone("seta")}</span></div></a>`;
}

let redesenhar = false;
function telaAlma([id, acao]) {
  const p = perfil(id) || principal();
  if (!p) {
    render(`<section class="alma-abre">
        <span class="sobrancelha">Sua alma gêmea</span><h1>Que rosto tem quem você procura?</h1>${fio}
        <div class="moldura grande">${retratoImg(ESBOCO, true)}<span class="falta">falta a sua parte</span></div>
        <p>Vênus mostra o olhar que te prende. A casa 7, quem completa você. Com o seu nascimento, o rosto aparece, com a idade aproximada e a personalidade.</p>
      </section><div id="f"></div>
      <p class="nota-alma">Grátis e sem cadastro. Seus dados ficam só neste aparelho.</p>`);
    formPessoa($app.querySelector("#f"), { titulo: "Quando você nasceu?", botao: "Continuar", aoSalvar: (n) => { location.hash = `#alma/${n.id}`; } });
    return;
  }
  if (idadeDe(p) < 18) {
    render(`<section class="alma-abre"><span class="sobrancelha">Sua alma gêmea</span><h1>Este capítulo abre aos 18</h1>${fio}
      <p>Por enquanto, o seu mapa tem muito para contar sobre você.</p>
      <div class="acoes centro-acoes"><a class="btn" href="#mapa/${p.id}">Ver o meu mapa</a></div></section>`);
    return;
  }
  if (!p.busca || acao === "mudar") {
    render(`<section class="alma-abre">
        <span class="sobrancelha">${esc(primeiroNome(p.nome))}, só mais uma coisa</span><h1>Quem você quer encontrar?</h1>${fio}
        <div class="moldura grande">${retratoImg(ESBOCO, true)}</div>
      </section>
      <div class="buscas">${Object.entries(BUSCAS).map(([k, n]) => `<button data-busca="${k}" class="${p.busca === k ? "ativo" : ""}">${n}</button>`).join("")}</div>`);
    $app.querySelectorAll("[data-busca]").forEach((b) => b.addEventListener("click", () => {
      p.busca = b.dataset.busca; salvar();
      redesenhar = true;
      if (acao === "mudar") location.replace(`#alma/${p.id}`); else { rotear(); }
    }));
    return;
  }

  const mapa = mapaDe(p), ctx = contextoDe(p);
  const a = almaDe(p);
  const S = SIGNOS[a.signo];
  const [i0, i1] = a.idade, idadeTxt = `Entre ${i0} e ${i1} anos`;
  if (redesenhar) {
    redesenhar = false;
    const aqui = location.hash, [ano, mes, dia] = p.data.split("-").map(Number), f = a.motivos.map((m) => m.fonte);
    render("");
    ritual({
      tracos: a.tracos, idade: idadeTxt, titulo: a.titulo, coracao: icone("coracao"),
      passos: [
        { fonte: `O céu de ${new Date(ano, mes - 1, dia).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}`, texto: "Abrindo o seu mapa" },
        { fonte: f[0], texto: "Procurando o olhar que prende você" },
        { fonte: f[1], texto: "Chamando quem completa você" },
        { fonte: f[2], texto: "Os contornos começam a aparecer" },
        { fonte: f[3], texto: "Falta pouco. Alguém está chegando" },
      ],
    }).then(() => { if (location.hash === aqui) { telaAlma([id]); window.scrollTo(0, 0); } });
    return;
  }
  const dias = melhoresDiasAmor(ctx, hojeISO(), 30, TZ);
  const tres = [...dias.melhores].sort((x, y) => y.score - x.score).slice(0, 3).sort((x, y) => x.iso.localeCompare(y.iso));
  const arco = arcoAmor(ctx, hojeISO(), TZ);
  const padrao = relatorioAmor(mapa).padrao.split(". ")[0];
  render(`
    <section class="alma-abre">
      <span class="sobrancelha">A alma gêmea de ${esc(primeiroNome(p.nome))}</span>
      <div class="moldura grande">${retratoImg(a.tracos)}</div>
      <div class="alma-revela">${fio}<h1>${a.titulo}</h1><p class="alma-idade">${idadeTxt}</p><p>${a.presenca}</p>
        <div class="alma-chips">${a.chips.map((c) => `<span>${c}</span>`).join("")}</div>
        <div class="acoes centro-acoes"><button class="btn rosa" id="compartilhar">${icone("compartilhar")} Compartilhar</button>
          <button class="btn sec" id="rever">${icone("lapis")} Ver de novo</button></div></div>
    </section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("olho")}</span><h2>À primeira vista</h2></div>
      <dl class="ficha">${a.ficha.map(([k, v]) => `<div><dt>${k}</dt><dd>${cap(v)}</dd></div>`).join("")}</dl>
    </section>
    <section class="cartao leitura">
      <span class="sobrancelha">A leitura completa</span><h2>Tudo o que o seu mapa conta sobre essa pessoa</h2>
      ${a.capitulos.map((c, i) => `<article><span class="num">${i + 1}</span><h3>${c.titulo}</h3><small>${c.fonte}</small>
        ${(c.textos || []).map((t) => `<p>${t}</p>`).join("")}
        ${c.itens ? `<ul>${c.itens.map((t) => `<li>${t}</li>`).join("")}</ul><div class="sombra"><b>${c.sombra[0]}</b><p>${c.sombra[1]}</p></div>` : ""}</article>`).join("")}
    </section>
    <section class="cartao amor">
      <div class="cartao-cab"><span class="icone-redondo">${icone("brilho")}</span><div><span class="sobrancelha" style="margin-bottom:4px">Hoje na sua busca</span><h2>O sinal do dia</h2></div>${pontos(notaAmor(ctx, hojeISO(), TZ))}</div>
      <p>${sinalDeHoje(p)}</p>
    </section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("calendario")}</span><h2>Quando o céu ajuda</h2></div>
      <p class="suave">Os três dias mais fortes para encontros nos próximos 30, pelo seu mapa.</p>
      <div class="tres-dias">${tres.map((d) => `<div><b>${Number(d.iso.slice(8))}</b><span>${diaCurtoTxt(d.iso).split(" de ")[1]}</span><small>${diaCurtoTxt(d.iso).split(",")[0]}</small></div>`).join("")}</div>
      <p class="continua"><span>${arco.titulo}</span>É o capítulo do amor que você vive até ${dataMesTxt(arco.fim)}. Depois começa “${arco.proximo}”.</p>
      <a class="btn sec bloco" href="#amor">Ver todos os dias</a>
    </section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("mapa")}</span><div><span class="sobrancelha" style="margin-bottom:4px">Vênus na casa ${a.casaOnde}</span><h2>Onde vocês podem se cruzar</h2></div></div>
      <p>${a.onde}</p>
    </section>
    <section class="cartao amor">
      <div class="cartao-cab"><span class="icone-redondo">${icone("coracao")}</span><h2>Como reconhecer</h2></div>
      <ul class="lista-itens fusao-itens">${a.sinais.map((x) => `<li class="fusao"><span>${x}</span></li>`).join("")}</ul>
    </section>
    <section class="cartao">
      <div class="cartao-cab">${medalhao(a.signo, 38)}<h2>Cada traço tem um motivo</h2></div>
      <ul class="motivos">${a.motivos.map((m) => `<li>${icone(m.ic)}<div><b>${m.parte}</b><small>${m.fonte}</small><p>${m.texto}</p></div></li>`).join("")}</ul>
      ${a.comHora ? "" : `<p class="apagado">Com a hora de nascimento, a casa 7 fica exata e o retrato pode mudar. <a href="#perfis">Completar</a></p>`}
    </section>
    <a class="cartao atalho amor" href="#relatorio/${p.id}"><span class="icone-redondo">${icone("coracao")}</span><div><b>O que pode atrasar esse encontro</b><small>${padrao}. Veja o padrão que se repete no seu amor.</small></div>${icone("seta")}</a>
    <a class="cartao atalho" href="#casal"><span class="icone-redondo">${icone("amigos")}</span><div><b>Será que já é alguém que você conhece?</b><small>Compare o seu mapa com o dessa pessoa</small></div>${icone("seta")}</a>
    <p class="nota-alma">Retrato simbólico, feito a partir do seu mapa. É um convite para imaginar: o rosto, a idade e a personalidade não são a previsão de alguém real.<br><a href="#alma/${p.id}/mudar">Mudar quem eu procuro</a></p>`);
  $app.querySelector("#rever").addEventListener("click", () => { redesenhar = true; rotear(); });
  $app.querySelector("#compartilhar").addEventListener("click", (ev) => compartilhar(ev.currentTarget, {
    gerar: () => cardAlma(a, S), arquivo: "astral-alma-gemea.png", texto: `Desenharam a minha alma gêmea pelo meu mapa: ${a.titulo.toLowerCase()}. Faça a sua:`,
  }));
}

/** Card do retrato para compartilhar (1080 x 1350). */
async function cardAlma(a, S) {
  const W = 1080, H = 1350, cv = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = cv.getContext("2d");
  try { await document.fonts.ready; } catch { /* segue com as fontes do sistema */ }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#4a1638"); g.addColorStop(1, "#14071c");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const img = pintar(a.tracos);
  const w = 720, h = 900, x = (W - w) / 2, y = 130;
  ctx.shadowColor = "#0009"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#fbf3e8"; ctx.fillRect(x - 18, y - 18, w + 36, h + 36);
  ctx.shadowColor = "transparent";
  ctx.drawImage(img, x, y, w, h);
  const serif = '"Cormorant Garamond", "Palatino Linotype", Georgia, serif', sans = 'Manrope, system-ui, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2c66d"; ctx.font = `600 44px ${serif}`; ctx.fillText("✦ Astral", W / 2, 78);
  ctx.fillStyle = "#fff3f6"; ctx.font = `600 66px ${serif}`;
  const l = quebrarLinhas(ctx, a.titulo, W - 160).slice(0, 2);
  l.forEach((t, i) => ctx.fillText(t, W / 2, 1136 + i * 68));
  ctx.fillStyle = "#d9b3c6"; ctx.font = `600 28px ${sans}`;
  ctx.fillText(`Entre ${a.idade[0]} e ${a.idade[1]} anos · casa 7 ${a.comHora ? "" : "solar "}em ${S.nome}`, W / 2, H - 58);
  return new Promise((ok) => cv.toBlob(ok, "image/png"));
}

// ---------- formulário de pessoa ----------
function formPessoa(alvo, { titulo = "Dados de nascimento", botao = "Calcular e salvar", aoSalvar, cancelar = null, editar = null }) {
  alvo.innerHTML = `
    <form class="cartao form-pessoa" autocomplete="off">
      <div class="cartao-cab"><span class="icone-redondo">${icone("pessoa")}</span><h2>${titulo}</h2></div>
      <label>Nome <input name="nome" required maxlength="40" placeholder="Como prefere que te chamem"></label>
      <div class="linha2">
        <label>Data <input name="data" type="date" required min="1900-01-01" max="${hojeISO()}"></label>
        <label>Hora <input name="hora" type="time"></label>
      </div>
      <label class="check"><input type="checkbox" name="semhora"> Não sei a hora (sem ascendente e casas)</label>
      <label>Cidade de nascimento
        <input name="cidade" placeholder="Digite e escolha na lista" required>
      </label>
      <ul class="sugestoes" role="listbox"></ul>
      <p class="erro" hidden></p>
      <div class="acoes">
        <button type="submit" class="btn">${icone("brilho")} ${botao}</button>
        ${cancelar ? `<button type="button" class="btn sec" data-cancelar>Cancelar</button>` : ""}
      </div>
    </form>`;
  const f = alvo.querySelector("form");
  const lista = f.querySelector(".sugestoes");
  const erro = f.querySelector(".erro");
  let escolhida = null, timer = null, ctrl = null;
  if (editar) {
    f.nome.value = editar.nome; f.data.value = editar.data; f.hora.value = editar.hora;
    f.semhora.checked = !editar.hora; f.hora.disabled = !editar.hora;
    f.cidade.value = editar.local.nome; escolhida = editar.local;
  }

  f.semhora.addEventListener("change", () => { f.hora.disabled = f.semhora.checked; if (f.semhora.checked) f.hora.value = ""; });
  f.cidade.addEventListener("input", () => {
    escolhida = null;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      ctrl?.abort(); ctrl = new AbortController();
      try {
        const res = await buscarCidades(f.cidade.value, ctrl.signal);
        lista.innerHTML = res.map((c, i) => `<li><button type="button" data-i="${i}">${esc(c.nome)} <small>${esc(c.detalhe)}</small></button></li>`).join("");
        lista.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
          escolhida = res[Number(b.dataset.i)];
          f.cidade.value = `${escolhida.nome}, ${escolhida.detalhe}`;
          lista.innerHTML = "";
        }));
      } catch (e) {
        if (e.name !== "AbortError") lista.innerHTML = `<li class="apagado" style="padding:10px">Sem conexão para buscar cidades.</li>`;
      }
    }, 350);
  });
  f.querySelector("[data-cancelar]")?.addEventListener("click", cancelar);
  f.addEventListener("submit", (ev) => {
    ev.preventDefault();
    erro.hidden = true;
    if (!escolhida) { erro.textContent = "Escolha a cidade na lista de sugestões."; erro.hidden = false; return; }
    if (!f.semhora.checked && !f.hora.value) { erro.textContent = "Informe a hora ou marque “Não sei a hora”."; erro.hidden = false; return; }
    const p = {
      ...(editar?.busca ? { busca: editar.busca } : {}),
      id: editar?.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      nome: f.nome.value.trim(),
      data: f.data.value,
      hora: f.semhora.checked ? "" : f.hora.value,
      local: { nome: f.cidade.value, lat: escolhida.lat, lon: escolhida.lon, tz: escolhida.tz },
    };
    if (editar) estado.perfis = estado.perfis.map((x) => (x.id === p.id ? p : x)); else estado.perfis.push(p);
    if (!estado.principal) { estado.principal = p.id; estado.signo = "eu"; }
    salvar();
    perfilNoTopo();
    aoSalvar(p);
  });
}

// ---------- tela: mapa ----------
const DEPOIS_DO_MAPA = {
  ano: { rota: "ano", sobre: "Guia do Ano", titulo: "Descubra o nome do seu ano" },
  relatorio: { rota: "relatorio", sobre: "Relatório do Amor", titulo: "A sua história no amor" },
};
function telaMapa([id, destino]) {
  const dep = (id === "novo" && DEPOIS_DO_MAPA[destino]) || { rota: "mapa", sobre: "Mapa astral", titulo: "O céu do seu nascimento" };
  if (!estado.perfis.length || id === "novo") {
    render(`<section class="ola"><span class="sobrancelha">${dep.sobre}</span><h1>${dep.titulo}</h1>
      <p class="suave">Com data, hora e cidade, calculamos a posição real dos planetas no momento em que você nasceu.</p></section><div id="f"></div>`);
    formPessoa($app.querySelector("#f"), {
      aoSalvar: (p) => { location.hash = `#${dep.rota}/${p.id}`; },
      cancelar: estado.perfis.length ? () => history.back() : null,
    });
    return;
  }
  const p = perfil(id) || principal() || estado.perfis[0];
  const mapa = mapaDe(p);
  const pl = Object.fromEntries(mapa.planetas.map((x) => [x.id, x]));
  const sg = (lon) => signo(lon).signo;
  const sSol = sg(pl.sol.lon), sLua = sg(pl.lua.lon), sVen = sg(pl.venus.lon), sMar = sg(pl.marte.lon);
  const sAsc = mapa.casas ? sg(mapa.casas.asc) : null;
  let luaOutra = "";
  if (!mapa.horaConhecida) {
    const meia = (d) => mapaNatal({ utc: localParaUtc(d, "00:00", p.local.tz), horaConhecida: false }).planetas[1].lon;
    const s0 = sg(meia(p.data)), s1 = sg(meia(somaDias(p.data, 1)));
    if (s0 !== s1) luaOutra = `${SIGNOS[s0].nome} para ${SIGNOS[s1].nome}`;
  }
  const casaTxt = (x) => (x.casa ? ` · casa ${x.casa}` : "");

  const elem = { fogo: 0, terra: 0, ar: 0, água: 0 };
  ["sol", "lua", "mercurio", "venus", "marte", "jupiter", "saturno"].forEach((k) => {
    elem[SIGNOS[sg(pl[k].lon)].elemento] += k === "sol" || k === "lua" ? 2 : 1;
  });
  if (sAsc !== null) elem[SIGNOS[sAsc].elemento] += 2;
  const totalElem = Object.values(elem).reduce((a, b) => a + b, 0);
  const elemDom = Object.entries(elem).sort((a, b) => b[1] - a[1])[0][0];

  const natureza = { harmonia: "se ajudam", tensao: "se desafiam", fusao: "se misturam" };
  const asps = aspectos(mapa.planetas.filter((x) => x.id !== "nodo")).slice(0, 10);
  const bloco = (ic, sobre, titulo, corpo, cls = "") => `<section class="cartao ${cls}">
    <div class="cartao-cab"><span class="icone-redondo gl">${ic}</span><div><span class="sobrancelha" style="margin-bottom:4px">${sobre}</span><h2>${titulo}</h2></div></div>${corpo}</section>`;

  render(`
    <section class="cab-pessoa">
      ${avatar(p.nome, 60)}
      <div style="flex:1;min-width:0">
        <h1>${esc(p.nome)}</h1>
        <span class="apagado">${dataCurta(p.data)}${p.hora ? " · " + p.hora : " · hora desconhecida"} · ${esc(p.local.nome.split(",")[0])}</span>
      </div>
    </section>
    <div class="acoes" style="margin-top:8px">
      ${estado.perfis.length > 1 ? `<select id="troca" aria-label="Perfil" style="flex:1;margin:0">${estado.perfis.map((x) => `<option value="${x.id}" ${x.id === p.id ? "selected" : ""}>${esc(x.nome)}</option>`).join("")}</select>` : ""}
      <a class="btn sec peq" href="#mapa/novo">${icone("mais")} Novo mapa</a>
    </div>
    <section class="trio">
      <div>${medalhao(sSol, 46)}<span>Sol</span><b>${SIGNOS[sSol].nome}</b></div>
      <div>${medalhao(sLua, 46)}<span>Lua</span><b>${SIGNOS[sLua].nome}</b></div>
      <div>${sAsc !== null ? medalhao(sAsc, 46) : `<span class="medalhao" style="--el:#7d76a3;width:46px;height:46px;font-size:18px">?</span>`}<span>Ascendente</span><b>${sAsc !== null ? SIGNOS[sAsc].nome : "—"}</b></div>
    </section>
    <section class="cartao roda-wrap">${rodaSVG(mapa)}
      <p class="apagado centro" style="margin-top:8px">${mapa.casas ? `Casas ${mapa.casas.sistema} · linhas azuis ajudam, vermelhas desafiam` : "Sem a hora de nascimento, o mapa não mostra ascendente nem casas, e a Lua pode variar alguns graus."}</p>
    </section>
    ${bloco(PLANETAS.sol.glifo, `Sol em ${SIGNOS[sSol].nome}${casaTxt(pl.sol)}`, "Sua essência", `<p>${SIGNOS[sSol].perfil}</p>${pl.sol.casa ? `<p class="suave">Na casa ${pl.sol.casa}, você brilha ${CASAS[pl.sol.casa - 1].em}.</p>` : ""}`)}
    ${bloco(PLANETAS.lua.glifo, `Lua em ${SIGNOS[sLua].nome}${casaTxt(pl.lua)}`, "Suas emoções", `<p>${LUA_SIGNOS[sLua]}</p>${luaOutra ? `<p class="suave">Nesse dia a Lua passou de ${luaOutra}. Só a hora de nascimento confirma qual é a sua.</p>` : ""}`)}
    ${sAsc !== null ? bloco("AC", `Ascendente em ${SIGNOS[sAsc].nome}`, "Como você chega", `<p>${ASC_SIGNOS[sAsc]}</p>`) : ""}
    <section class="cartao amor">
      <div class="cartao-cab"><span class="icone-redondo">${icone("coracao")}</span><div><span class="sobrancelha" style="margin-bottom:4px">Vênus em ${SIGNOS[sVen].nome}${casaTxt(pl.venus)}</span><h2>Como você ama</h2></div></div>
      <p>${VENUS_SIGNOS[sVen]}</p>
      <div class="cartao-cab" style="margin-top:16px"><span class="icone-redondo gl">${PLANETAS.marte.glifo}</span><div><span class="sobrancelha" style="margin-bottom:4px">Marte em ${SIGNOS[sMar].nome}${casaTxt(pl.marte)}</span><h2>Seu desejo</h2></div></div>
      <p>${MARTE_SIGNOS[sMar]}</p>
      ${mapa.casas ? `<p class="suave">Sua casa 7 (parcerias) começa em ${SIGNOS[sg(mapa.casas.cusps[6])].nome}: você se atrai por pessoas ${SIGNOS[sg(mapa.casas.cusps[6])].estilo}.</p>` : ""}
      <a class="btn rosa bloco" href="#relatorio/${p.id}">${icone("coracao")} Relatório do Amor completo</a>
      <a class="btn sec bloco" href="#casal" style="margin-top:10px">${icone("amigos")} Ver compatibilidade com alguém</a>
    </section>
    <a class="cartao atalho" href="#ano/${p.id}">
      <span class="icone-redondo">${icone("estrela")}</span>
      <div><b>Guia do Ano de ${esc(primeiroNome(p.nome))}</b><small>Revolução solar, grandes trânsitos e o ano mês a mês</small></div>${icone("seta")}
    </a>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("brilho")}</span><h2>Elementos</h2></div>
      <div class="barras">${Object.entries(elem).map(([e, v]) => { const pc = Math.round((v / totalElem) * 100); return `<div class="barra" style="--v:${pc}%;--cor:${COR_ELEMENTO[e]}"><span>${ELEMENTOS[e].nome}</span><b>${pc}%</b><i></i></div>`; }).join("")}</div>
      <p class="suave" style="margin-top:12px">Predomínio de ${ELEMENTOS[elemDom].nome}: ${ELEMENTOS[elemDom].texto}.</p></section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("mapa")}</span><h2>Planetas</h2></div>
      <ul class="linhas-planetas">${mapa.planetas.map((x) => `<li><span class="gl">${PLANETAS[x.id].glifo}</span><div><b>${PLANETAS[x.id].nome}</b><br><small>${posTxt(x.lon)}${x.retro ? ' <span style="color:var(--vermelho)">℞</span>' : ""}</small></div><em>${x.casa ? "casa " + x.casa : ""}</em></li>`).join("")}
      ${mapa.casas ? `<li><span class="gl">AC</span><div><b>Ascendente</b><br><small>${posTxt(mapa.casas.asc)}</small></div></li><li><span class="gl">MC</span><div><b>Meio do Céu</b><br><small>${posTxt(mapa.casas.mc)}</small></div></li>` : ""}
      </ul></section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("olho")}</span><h2>Outros planetas</h2></div>
      ${["mercurio", "jupiter", "saturno", "urano", "netuno", "plutao", "nodo"].map((k) => {
        const s = sg(pl[k].lon);
        return `<details><summary>${PLANETAS[k].glifo} ${PLANETAS[k].nome} em ${SIGNOS[s].nome}${casaTxt(pl[k])}</summary>
          <p>${cap(PLANETAS[k].dominio)} se expressa ${SIGNOS[s].estilo}${pl[k].casa ? `, principalmente ${CASAS[pl[k].casa - 1].em}` : ""}.${pl[k].retro ? " Retrógrado: essa energia é mais interna e reflexiva." : ""}</p></details>`;
      }).join("")}
    </section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("estrela")}</span><h2>Aspectos principais</h2></div>
      <ul class="lista-itens">${asps.map((a) => `<li class="${a.aspecto.natureza}"><b>${PLANETAS[a.a].nome} ${a.aspecto.glifo} ${PLANETAS[a.b].nome}</b><span>${cap(a.aspecto.nome)}: ${PLANETAS[a.a].curto} e ${PLANETAS[a.b].curto} ${natureza[a.aspecto.natureza]} (orbe ${a.orbe.toFixed(1)}°).</span></li>`).join("")}</ul>
    </section>`);
  $app.querySelector("#troca")?.addEventListener("change", (e) => { location.hash = `#mapa/${e.target.value}`; });
}

// ---------- tela: casal ----------
let modoCasal = "mapa";
let tipoRel = "amor";
function telaCasal() {
  const n = estado.perfis.length;
  let h = `<section class="ola"><span class="sobrancelha">Sinastria</span><h1>Compatibilidade</h1>
    <p class="suave">Compare dois mapas completos ou faça um teste rápido pelos signos.</p></section>
    <div class="alternador"><button data-modo="mapa" class="${modoCasal === "mapa" ? "ativo" : ""}">Pelo mapa</button><button data-modo="signo" class="${modoCasal === "signo" ? "ativo" : ""}">Pelo signo</button></div>`;

  if (modoCasal === "signo") {
    const opts = (sel) => SIGNOS.map((s, i) => `<option value="${i}" ${i === sel ? "selected" : ""}>${s.nome}</option>`).join("");
    const p = principal();
    h += `<section class="cartao">
      <div class="linha2">
        <label>Você <select id="s1">${opts(p ? signoSolar(p) : 0)}</select></label>
        <label>A outra pessoa <select id="s2">${opts(6)}</select></label></div>
      <button class="btn rosa bloco" id="cmp-signo">${icone("coracao")} Ver compatibilidade</button></section><div id="res"></div>`;
  } else if (n < 2) {
    h += `<section class="cartao vazio">
      <div class="par-avatares">${avatar(n ? estado.perfis[0].nome : "?", 56)}<span class="coracao-meio">${icone("coracao")}</span><span class="avatar" style="width:56px;height:56px;background:#ffffff14;font-size:22px">?</span></div>
      <p class="suave">Para comparar mapas você precisa de duas pessoas salvas. ${n === 0 ? "Comece pelo seu." : "Agora adicione a outra pessoa."}</p></section><div id="f"></div>`;
  } else {
    const p = principal();
    const opts = (sel) => estado.perfis.map((x) => `<option value="${x.id}" ${x.id === sel ? "selected" : ""}>${esc(x.nome)}</option>`).join("");
    const [ca, cb] = estado.casal || [];
    const selA = perfil(ca) ? ca : p?.id ?? estado.perfis[0].id;
    const selB = perfil(cb) && cb !== selA ? cb : estado.perfis.find((x) => x.id !== selA)?.id;
    h += `<section class="cartao">
      <div class="modos" role="group" aria-label="Tipo de relação">${Object.entries(MODOS).map(([k, m]) =>
        `<button data-tipo="${k}" class="${tipoRel === k ? "ativo" : ""}">${icone(ICONE_MODO[k] || "coracao")}${m.nome}</button>`).join("")}</div>
      <div class="linha2">
        <label>Pessoa 1 <select id="a">${opts(selA)}</select></label>
        <label>Pessoa 2 <select id="b">${opts(selB)}</select></label></div>
      <button class="btn rosa bloco" id="cmp-mapa">${icone("brilho")} Comparar mapas</button>
      <button class="btn sec bloco" id="add" style="margin-top:10px">${icone("mais")} Adicionar pessoa</button></section>
      <div id="f"></div><div id="res"></div>`;
  }
  render(h);

  $app.querySelectorAll("[data-modo]").forEach((b) => b.addEventListener("click", () => { modoCasal = b.dataset.modo; telaCasal(); }));
  $app.querySelectorAll("[data-tipo]").forEach((b) => b.addEventListener("click", () => {
    tipoRel = b.dataset.tipo;
    $app.querySelectorAll("[data-tipo]").forEach((x) => x.classList.toggle("ativo", x === b));
    $app.querySelector("#res").innerHTML = "";
  }));
  const f = $app.querySelector("#f");
  if (f && n < 2 && modoCasal === "mapa") formPessoa(f, { titulo: n === 0 ? "Seus dados" : "Dados da outra pessoa", aoSalvar: () => telaCasal() });
  $app.querySelector("#add")?.addEventListener("click", () => formPessoa(f, { titulo: "Nova pessoa", aoSalvar: () => telaCasal(), cancelar: () => (f.innerHTML = "") }));

  $app.querySelector("#cmp-signo")?.addEventListener("click", () => {
    const a = Number($app.querySelector("#s1").value), b = Number($app.querySelector("#s2").value);
    const r = compatSignos(a, b);
    const res = $app.querySelector("#res");
    res.innerHTML = `
      <section class="cartao resultado">
        <div class="par-avatares">${medalhao(a, 60)}<span class="coracao-meio">${icone("coracao")}</span>${medalhao(b, 60)}</div>
        ${anel(r.nota, { tamanho: 150, espessura: 10, rotulo: "química" })}
        <h2>${r.A.nome} + ${r.B.nome}</h2>
        <p>${r.texto}</p>${r.extra ? `<p>${r.extra}</p>` : ""}
        <p class="apagado">Pelo signo é só uma amostra. Comparar os mapas completos mostra a química real.</p>
        <button class="btn sec" id="compartilhar">${icone("compartilhar")} Compartilhar</button></section>
      <section class="cartao"><h3>${r.A.nome} no amor</h3><p class="suave">${r.A.amor}</p><h3 style="margin-top:14px">${r.B.nome} no amor</h3><p class="suave">${r.B.amor}</p></section>`;
    animar(res);
    res.querySelector("#compartilhar").addEventListener("click", (ev) => compartilhar(ev.currentTarget, {
      titulo: `${r.A.nome} + ${r.B.nome}`, subtitulo: "Compatibilidade pelo signo", nota: r.nota, resumo: r.texto, categorias: [],
    }));
    res.scrollIntoView({ behavior: "smooth" });
  });

  $app.querySelector("#cmp-mapa")?.addEventListener("click", () => {
    const A = perfil($app.querySelector("#a").value), B = perfil($app.querySelector("#b").value);
    const res = $app.querySelector("#res");
    if (A.id === B.id) { res.innerHTML = `<section class="cartao aviso">${icone("alerta")}<p style="margin:0">Escolha duas pessoas diferentes.</p></section>`; return; }
    const mA = mapaDe(A), mB = mapaDe(B);
    const r = sinastria(mA, mB, [A.nome, B.nome], tipoRel);
    const M = MODOS[tipoRel];
    const amor = tipoRel === "amor";
    if (amor) { estado.casal = [A.id, B.id]; salvar(); }
    const sigA = r.signos.A, sigB = r.signos.B;

    let blocoCasal = "";
    if (amor) {
      const cc = ctxCasal(A, B), comp = cc.mapa;
      const pc = Object.fromEntries(comp.planetas.map((x) => [x.id, x]));
      const sg = (id) => signo(pc[id].lon).signo;
      const hc = horoscopoCasal(comp, ceuDoDia(hojeISO(), TZ), hojeISO());
      hc.nota = notaAmor(cc, hojeISO(), TZ);
      blocoCasal = `
      <section class="cartao amor">
        <div class="cartao-cab"><span class="icone-redondo">${icone("sol")}</span><h2>Hoje para vocês</h2>${pontos(hc.nota)}</div>
        <p>${hc.texto}</p>
        ${hc.transitos.length ? `<ul class="lista-itens">${hc.transitos.map(item).join("")}</ul>` : ""}</section>
      <a class="cartao atalho amor" href="#amor/casal">
        <span class="icone-redondo">${icone("calendario")}</span>
        <div><b>Melhores dias para vocês</b><small>Encontros, conversas e romance nos próximos 30 dias</small></div>${icone("seta")}
      </a>
      <section class="cartao">
        <div class="cartao-cab"><span class="icone-redondo">${icone("mapa")}</span><div><span class="sobrancelha" style="margin-bottom:4px">Mapa composto</span><h2>O mapa do casal</h2></div></div>
        <p class="suave">Junta os dois mapas num só e mostra a relação como se ela fosse uma terceira pessoa.</p>
        <div class="roda-wrap">${rodaSVG(comp)}</div>
        <ul class="linhas-planetas">
          <li>${medalhao(sg("sol"), 32)}<div><b>Sol do casal em ${SIGNOS[sg("sol")].nome}</b><br><small>${COMPOSTO_SOL[sg("sol")]}</small></div></li>
          <li>${medalhao(sg("lua"), 32)}<div><b>Lua em ${SIGNOS[sg("lua")].nome}</b><br><small>O clima emocional de vocês se expressa ${SIGNOS[sg("lua")].estilo}.</small></div></li>
          <li>${medalhao(sg("venus"), 32)}<div><b>Vênus em ${SIGNOS[sg("venus")].nome}</b><br><small>O romance entre vocês acontece ${SIGNOS[sg("venus")].estilo}.</small></div></li>
          <li>${medalhao(sg("marte"), 32)}<div><b>Marte em ${SIGNOS[sg("marte")].nome}</b><br><small>O desejo e as brigas aparecem ${SIGNOS[sg("marte")].estilo}.</small></div></li>
        </ul>
        ${comp.casas ? `<p class="suave">Ascendente do casal em ${SIGNOS[signo(comp.casas.asc).signo].nome}: é assim que os outros enxergam vocês juntos.</p>` : `<p class="apagado">Com a hora de nascimento dos dois, o mapa do casal também mostra o ascendente e as casas.</p>`}
      </section>`;
    }

    res.innerHTML = `
      <section class="cartao resultado">
        <div class="par-avatares">${avatar(A.nome, 60)}<span class="coracao-meio">${icone(ICONE_MODO[tipoRel] || "coracao")}</span>${avatar(B.nome, 60)}</div>
        <span class="sobrancelha">${M.nome} · ${sigA.nome} + ${sigB.nome}</span>
        ${anel(r.total, { tamanho: 160, espessura: 10, rotulo: "compatível" })}
        <h2>${esc(primeiroNome(A.nome))} e ${esc(primeiroNome(B.nome))}</h2>
        <p>${r.resumo}</p>
        <button class="btn sec" id="compartilhar">${icone("compartilhar")} Compartilhar</button></section>
      <section class="categorias">${Object.values(r.categorias).map((c) => `<div class="categoria">${anel(c.nota, { tamanho: 54, espessura: 10, cls: "mini" })}<span>${c.nome}</span></div>`).join("")}</section>
      ${blocoCasal}
      ${r.fortes.length ? `<section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone("check")}</span><h2>O que une vocês</h2></div><ul class="lista-itens">${r.fortes.map(item).join("")}</ul></section>` : ""}
      ${r.desafios.length ? `<section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone("alerta")}</span><h2>Onde pede cuidado</h2></div><ul class="lista-itens">${r.desafios.map(item).join("")}</ul></section>` : ""}
      ${amor ? `<section class="cartao"><div class="cartao-cab">${medalhao(SIGNOS.indexOf(sigA), 38)}${medalhao(SIGNOS.indexOf(sigB), 38)}<h2>${sigA.nome} + ${sigB.nome}</h2></div><p>${r.signos.texto}</p></section>` : ""}
      <section class="cartao"><details><summary>Todos os aspectos (${r.todos.length})</summary><ul class="lista-itens">${r.todos.map(item).join("")}</ul></details></section>`;
    animar(res);
    res.querySelector("#compartilhar").addEventListener("click", (ev) => compartilhar(ev.currentTarget, {
      titulo: `${A.nome} ${amor ? "♡" : "+"} ${B.nome}`,
      subtitulo: `${M.nome} · ${sigA.nome} + ${sigB.nome}`,
      nota: r.total, resumo: r.resumo,
      categorias: Object.values(r.categorias).map((c) => [c.nome, c.nota]),
    }));
    res.scrollIntoView({ behavior: "smooth" });
  });
}

// ---------- compartilhar como imagem ----------
function quebrarLinhas(ctx, texto, largura) {
  const linhas = [];
  let atual = "";
  for (const p of texto.split(" ")) {
    const teste = atual ? atual + " " + p : p;
    if (ctx.measureText(teste).width > largura && atual) { linhas.push(atual); atual = p; } else atual = teste;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/** Desenha o card (1080 x 1350, formato de post) e devolve um PNG. */
async function cardImagem({ titulo, subtitulo, nota, resumo, categorias }) {
  const W = 1080, H = 1350;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  try { await document.fonts.ready; } catch { /* segue com as fontes do sistema */ }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1d0f4d"); g.addColorStop(1, "#07051a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, c] of [[W * 0.1, 80, 620, "#5b2bd066"], [W * 0.95, 380, 520, "#c0388a55"], [W * 0.4, H, 600, "#1b4f8a55"]]) {
    const b = ctx.createRadialGradient(x, y, 0, x, y, r);
    b.addColorStop(0, c); b.addColorStop(1, "#00000000");
    ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
  }
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 110; i++) { ctx.globalAlpha = 0.2 + rnd() * 0.6; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, rnd() * 2.2 + 0.4, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;

  const serif = '"Cormorant Garamond", "Palatino Linotype", Georgia, serif';
  const sans = 'Manrope, system-ui, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2c66d"; ctx.font = `600 48px ${serif}`;
  ctx.fillText("✦ Astral", W / 2, 110);
  ctx.fillStyle = "#f3efff"; ctx.font = `600 72px ${serif}`;
  quebrarLinhas(ctx, titulo, W - 140).slice(0, 2).forEach((l, i) => ctx.fillText(l, W / 2, 225 + i * 80));
  ctx.fillStyle = "#b3abd6"; ctx.font = `600 32px ${sans}`;
  ctx.fillText(subtitulo.toUpperCase(), W / 2, 330);

  const cx = W / 2, cy = 525, r = 150;
  ctx.lineWidth = 28; ctx.lineCap = "round";
  ctx.strokeStyle = "#ffffff1f"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  const ga = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ga.addColorStop(0, "#ff6fa3"); ga.addColorStop(1, "#f2c66d");
  ctx.shadowColor = "#ff6fa3aa"; ctx.shadowBlur = 30;
  ctx.strokeStyle = ga; ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * nota) / 100); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f3efff"; ctx.font = `700 128px ${serif}`;
  ctx.fillText(`${nota}%`, cx, cy + 42);

  ctx.font = `38px ${sans}`; ctx.fillStyle = "#f3efff";
  const linhas = quebrarLinhas(ctx, resumo, W - 180).slice(0, 3);
  linhas.forEach((l, i) => ctx.fillText(l, W / 2, 770 + i * 50));

  let y = 770 + linhas.length * 50 + 50;
  ctx.textAlign = "left";
  for (const [nome, v] of categorias) {
    ctx.fillStyle = "#b3abd6"; ctx.font = `600 30px ${sans}`;
    ctx.fillText(nome, 120, y);
    ctx.textAlign = "right"; ctx.fillStyle = "#f3efff"; ctx.font = `700 30px ${sans}`;
    ctx.fillText(`${v}%`, W - 120, y); ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff1f"; ctx.beginPath(); ctx.roundRect(120, y + 16, W - 240, 14, 7); ctx.fill();
    const gb = ctx.createLinearGradient(120, 0, W - 120, 0);
    gb.addColorStop(0, "#ff6fa3"); gb.addColorStop(1, "#f2c66d");
    ctx.fillStyle = gb; ctx.beginPath(); ctx.roundRect(120, y + 16, Math.max(14, ((W - 240) * v) / 100), 14, 7); ctx.fill();
    y += 72;
  }
  ctx.textAlign = "center"; ctx.fillStyle = "#b3abd6"; ctx.font = `28px ${sans}`;
  ctx.fillText("Calculado com o céu real · Astral", W / 2, H - 45);
  return new Promise((ok) => cv.toBlob(ok, "image/png"));
}

async function compartilhar(botao, dados) {
  const rotulo = botao.innerHTML;
  botao.disabled = true; botao.textContent = "Gerando imagem…";
  try {
    const blob = await (dados.gerar ? dados.gerar() : cardImagem(dados));
    const arquivo = new File([blob], dados.arquivo || "astral-compatibilidade.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo], title: "Astral", text: `${dados.texto || `${dados.titulo}: ${dados.nota}% de compatibilidade. Faça o seu:`} ${location.origin}${location.pathname}` });
    } else {
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: arquivo.name });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  } catch (e) {
    if (e.name !== "AbortError") alert("Não foi possível gerar a imagem.");
  } finally {
    botao.disabled = false; botao.innerHTML = rotulo;
  }
}

// ---------- tela: céu (calendário do mês) ----------
let mesVisto = null;
function telaCeu() {
  if (!mesVisto) { const d = new Date(); mesVisto = [d.getFullYear(), d.getMonth() + 1]; }
  const [ano, mes] = mesVisto;
  const { eventos, dias, retrogrados, vocs } = mesDoCeu(ano, mes, TZ);
  const nomeMes = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", { month: "long" });
  const hoje = hojeISO();

  render(`
    <section class="ola"><span class="sobrancelha">Calendário do céu · ${ano}</span>
      <div class="cab-mes"><h1>${cap(nomeMes)}</h1>
        <div style="display:flex;gap:8px"><button data-mes="-1" aria-label="Mês anterior">${icone("voltar")}</button><button data-mes="1" aria-label="Próximo mês">${icone("seta")}</button></div>
      </div></section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("lua")}</span><h2>Lua dia a dia</h2></div>
      <div class="calendario">
        ${["D", "S", "T", "Q", "Q", "S", "S"].map((d) => `<span class="dsem">${d}</span>`).join("")}
        ${"<span></span>".repeat(dias[0].semana)}
        ${dias.map((d) => {
          const iso = `${ano}-${String(mes).padStart(2, "0")}-${String(d.dia).padStart(2, "0")}`;
          return `<div class="cdia ${iso === hoje ? "hoje" : ""} ${d.eclipse ? "eclipse" : ""} ${d.voc ? "voc" : ""}" title="Lua em ${SIGNOS[d.luaSigno].nome}${d.eclipse ? " · eclipse" : ""}${d.voc ? " · Lua fora de curso" : ""}"><b>${d.dia}</b>${luaSVG(d.angulo, 22, SUL)}<small>${SIGNOS[d.luaSigno].glifo}</small></div>`;
        }).join("")}
      </div>
      <div class="legenda"><span><i class="lv"></i>Lua fora de curso</span><span><i class="le"></i>Eclipse</span></div>
      <p class="apagado" style="margin-top:10px">Fase e signo da Lua ao meio-dia.</p></section>
    ${retrogrados.length ? `<section class="cartao aviso">${icone("alerta")}<p style="margin:0">Retrógrados neste mês: <b>${retrogrados.join(", ")}</b>.</p></section>` : ""}
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("calendario")}</span><h2>Eventos do mês</h2></div>
      ${eventos.length ? linhaTempo(eventos) : `<p class="suave">Nenhum evento.</p>`}
    </section>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("lua")}</span><h2>Lua fora de curso</h2></div>
      <p class="suave">Entre o último aspecto da Lua num signo e a entrada no signo seguinte. Bom para descansar e concluir; evite começar coisas importantes.</p>
      <ul class="lista-voc">${vocs.filter((v) => v.fim - v.inicio >= 3600000).map((v) => `<li><b>${dataHoraTxt(v.inicio)}</b><span>até ${dataHoraTxt(v.fim)} · Lua entra em ${SIGNOS[v.signoSeguinte].nome}</span></li>`).join("")}</ul>
    </section>`);
  $app.querySelectorAll("[data-mes]").forEach((b) => b.addEventListener("click", () => {
    let [a, m] = mesVisto;
    m += Number(b.dataset.mes);
    if (m < 1) { m = 12; a--; } if (m > 12) { m = 1; a++; }
    mesVisto = [a, m];
    telaCeu();
  }));
}

// ---------- subtelas: melhores dias, relatório do amor, guia do ano ----------
const voltar = (href, txt) => `<a class="voltar" href="${href}">${icone("voltar")} ${txt}</a>`;
const pedirMapa = (titulo, texto, destino = "") => `${voltar("#hoje", "Hoje")}<section class="cartao vazio"><div style="display:flex;justify-content:center;margin-bottom:10px">${icone("mapa", "grande")}</div>
  <h2>${titulo}</h2><p class="suave">${texto}</p><a class="btn" href="#mapa/novo${destino}" style="margin-top:8px">${icone("mais")} Criar meu mapa</a></section>`;

const IDEIA_DIA = {
  romance: ["Marque o encontro, faça o convite ou recrie o primeiro. O clima ajuda.", "Quem está só: aceite o convite que recusaria. Quem tem par: tirem uma hora só para vocês.", "Uma surpresa pequena rende mais do que um plano grande.", "Capriche no que você já sabe que agrada e conte um motivo para gostar de estar ali."],
  conversa: ["Bom para dizer o que importa, combinar os próximos passos ou fazer as pazes.", "Faça a pergunta que você vem adiando. A resposta tende a vir com carinho.", "Conte o que tem sentido e ouça sem preparar a defesa."],
  paixao: ["O desejo fala alto. Desligue o celular e deixe a noite sem hora para acabar.", "Tome a iniciativa sem rodeios: hoje o interesse aparece no olhar.", "Saiam do roteiro. A química responde bem a novidade."],
};
function telaAmor([quem]) {
  const [ca, cb] = estado.casal || [];
  const temCasal = !!(perfil(ca) && perfil(cb));
  const casal = quem === "casal" && temCasal;
  const p = principal();
  const usaMapa = p && (estado.signo === null || estado.signo === undefined || estado.signo === "eu");
  let ctx, titulo, base;
  if (casal) {
    const A = perfil(ca), B = perfil(cb);
    ctx = ctxCasal(A, B);
    titulo = `${esc(primeiroNome(A.nome))} e ${esc(primeiroNome(B.nome))}`;
    base = "Pelo mapa do casal e pelo mapa de cada um";
  } else if (usaMapa) {
    ctx = { sig: signoSolar(p), mapa: mapaDe(p) };
    titulo = "Seus melhores dias";
    base = "Pelos trânsitos no seu mapa";
  } else if (typeof estado.signo === "number") {
    ctx = { sig: estado.signo };
    titulo = `Melhores dias para ${SIGNOS[estado.signo].nome}`;
    base = "Pelo signo solar. Com o seu mapa, o ranking fica bem mais preciso";
  } else {
    render(pedirMapa("Melhores dias para o amor", "Escolha um signo na tela Hoje ou crie seu mapa para ver o ranking dos próximos 30 dias."));
    return;
  }
  const inicio = hojeISO();
  const r = melhoresDiasAmor(ctx, inicio, 30, TZ);
  const top = r.melhores.reduce((a, b) => (b.score > a.score ? b : a));
  const ordem = [top, ...r.melhores.filter((d) => d !== top)];
  const usadas = {};
  const ideia = (tag) => { const l = IDEIA_DIA[tag]; usadas[tag] = (usadas[tag] ?? -1) + 1; return l[usadas[tag] % l.length]; };
  const cartaoDia = (d) => `<section class="cartao dia-amor ${d === top ? "campeao" : ""}">
      ${anel(d.score, { tamanho: 72, espessura: 10, cls: "mini" })}
      <div><span class="sobrancelha">${d === top ? "O melhor de todos · " : ""}${TAGS_AMOR[d.tag]}</span><h2>${cap(diaCurtoTxt(d.iso))}</h2>
        <p>${ideia(d.tag)}</p>
        <ul>${d.positivos.map((x) => `<li>${x}</li>`).join("")}${d.negativos.slice(0, 1).map((x) => `<li class="neg">${x}</li>`).join("")}</ul></div>
    </section>`;
  const evitar = `${r.evitar.length ? `<section class="cartao aviso">${icone("alerta")}<div><b>Dias para ir com calma</b>${r.evitar.map((d) => `<p style="margin:6px 0 0"><b>${cap(diaCurtoTxt(d.iso))}:</b> ${d.negativos[0] || "clima morno para o romance"}.</p>`).join("")}</div></section>` : ""}`;
  render(`
    ${voltar(casal ? "#casal" : "#hoje", casal ? "Casal" : "Hoje")}
    <section class="ola"><span class="sobrancelha">Próximos 30 dias</span><h1>${titulo}</h1><p class="suave">${base}.</p></section>
    ${temCasal && p ? `<div class="alternador"><a href="#amor" class="${casal ? "" : "ativo"}">Só eu</a><a href="#amor/casal" class="${casal ? "ativo" : ""}">Casal</a></div>` : ""}
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("calendario")}</span><h2>Visão geral</h2></div>
      <div class="mapa-calor">${semanaCab}${"<span class='vago'></span>".repeat(diaSemana(inicio))}${r.dias.map((d) => `<span class="${r.melhores.includes(d) ? "top" : ""}" style="--n:${(d.score / 20).toFixed(2)}" title="${diaCurtoTxt(d.iso)}: ${d.score}"><b>${Number(d.iso.slice(8))}</b></span>`).join("")}</div>
      <div class="legenda"><span>Quanto mais rosa, melhor para o amor. Os dias com contorno são os cinco melhores.</span></div>
    </section>
    ${cartaoDia(ordem[0])}
    ${continuacao(ordem.slice(1).map(cartaoDia).join("") + evitar, "Há mais quatro dias fortes neste mês")}
    ${!ctx.mapa ? `<a class="btn bloco" href="#mapa/novo">${icone("mais")} Criar meu mapa</a>` : ""}`);
}

function telaRelatorio([id]) {
  const p = perfil(id) || principal();
  if (!p) { render(pedirMapa("Relatório do Amor", "Crie seu mapa para receber a leitura completa de como você ama, deseja e escolhe parceiros.", "/relatorio")); return; }
  const r = relatorioAmor(mapaDe(p));
  const arco = arcoAmor({ sig: signoSolar(p), mapa: mapaDe(p) }, hojeISO(), TZ);
  const S = (i) => SIGNOS[i].nome;
  const cab = (ic, sobre, titulo) => `<div class="cartao-cab"><span class="icone-redondo gl">${ic}</span><div><span class="sobrancelha" style="margin-bottom:4px">${sobre}</span><h2>${titulo}</h2></div></div>`;
  const casa = (c, n, titulo) => c ? `<section class="cartao">${cab(n, `Casa ${n} em ${S(c.signo)}`, titulo)}<p>${c.texto}</p>${c.planetas.length ? `<ul class="lista-simples">${c.planetas.map((x) => `<li>${x}.</li>`).join("")}</ul>` : ""}</section>` : "";
  render(`
    ${voltar(`#mapa/${p.id}`, "Mapa")}
    <section class="ola"><span class="sobrancelha">Relatório do Amor</span><h1>A história de amor de ${esc(primeiroNome(p.nome))}</h1><p class="suave">${r.resumo}</p></section>
    <section class="cartao amor">${cab(PLANETAS.venus.glifo, `Capítulo 1 · Vênus em ${S(r.venus.signo)}${r.venus.casa ? `, casa ${r.venus.casa}` : ""}`, "Seu jeito de amar")}
      <p>${r.venus.texto}</p>${r.venus.casaTexto ? `<p class="suave">${r.venus.casaTexto}</p>` : ""}</section>
    <section class="cartao">${cab(PLANETAS.marte.glifo, `Capítulo 2 · Marte em ${S(r.marte.signo)}${r.marte.casa ? `, casa ${r.marte.casa}` : ""}`, "O que acende você")}
      <p>${r.marte.texto}</p>${r.marte.casaTexto ? `<p class="suave">${r.marte.casaTexto}</p>` : ""}
      <p class="continua"><span>A seguir</span>O que atrai você nem sempre é o que te faz bem. É aí que nasce o padrão.</p></section>
    ${continuacao(`
    <section class="cartao amor">${cab(PLANETAS.lua.glifo, `Capítulo 3 · Vênus em ${S(r.venus.signo)}, Lua em ${S(r.lua)}`, "O padrão que se repete")}<p>${r.padrao}</p></section>
    ${casa(r.casa5, 5, "Paquera e romance")}
    ${casa(r.casa7, 7, "Quem você procura")}
    ${casa(r.casa8, 8, "Intimidade")}
    ${r.casa7 ? "" : `<section class="cartao aviso">${icone("alerta")}<p style="margin:0">Com a hora de nascimento, o relatório também mostra a paquera (casa 5), o par ideal (casa 7) e a intimidade (casa 8).</p></section>`}
    <section class="cartao">${cab("⚸", `Lilith em ${S(r.lilith.signo)}${r.lilith.casa ? `, casa ${r.lilith.casa}` : ""}`, "Seu lado oculto")}<p>${r.lilith.texto}</p></section>
    ${r.aspectos.length ? `<section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone("estrela")}</span><h2>Marcas do seu amor</h2></div>
      <ul class="lista-itens">${r.aspectos.map((a) => `<li class="${a.natureza}"><b>${PLANETAS[a.a].nome} ${a.glifo} ${PLANETAS[a.b].nome}</b><span>${a.texto}</span></li>`).join("")}</ul></section>` : ""}
    <section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone("coracao")}</span><h2>Vênus que combinam com a sua</h2></div>
      <p class="suave">Pessoas com Vênus nestes signos costumam falar a sua língua no amor.</p>
      <div class="combina">${r.combina.map((i) => `<div>${medalhao(i, 44)}<span>${S(i)}</span></div>`).join("")}</div></section>
    <section class="cartao amor">${cab(PLANETAS.venus.glifo, `Agora · até ${dataMesTxt(arco.fim)}`, `O capítulo em andamento: ${arco.titulo}`)}<p>${arco.meio}</p>
      <p class="continua"><span>Continua em ${dataMesTxt(arco.fim)}</span>“${arco.proximo}”.</p></section>`, "O padrão que se repete no seu amor")}
    <a class="btn rosa bloco" href="#casal">${icone("coracao")} Comparar com alguém</a>
    <a class="btn sec bloco" href="#amor" style="margin-top:10px">${icone("calendario")} Melhores dias para o amor</a>`);
}

function telaAno([id, qual]) {
  const p = perfil(id) || principal();
  if (!p) { render(pedirMapa("Guia do Ano", "Crie seu mapa para ver a sua revolução solar e o ano mês a mês.", "/ano")); return; }
  const proximo = qual === "proximo";
  const g = guiaDoAno({ data: p.data, local: p.local }, mapaDe(p), proximo ? proximoAniversario(p.data, hojeISO()) : hojeISO(), TZ);
  const [hy, hm] = hojeISO().split("-").map(Number);
  const LENTO_IC = { jupiter: "sorte", saturno: "alerta" };
  const longa = (t) => new Date(t).toLocaleDateString("pt-BR", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" });
  render(`
    ${voltar(`#mapa/${p.id}`, "Mapa")}
    <section class="ola"><span class="sobrancelha">Guia do Ano · revolução solar</span><h1>O ${proximo ? "próximo " : ""}ano de ${esc(primeiroNome(p.nome))}</h1>
      <p class="suave">De ${longa(g.inicio)} a ${longa(g.fim)}, de um aniversário ao outro.</p></section>
    <div class="alternador"><a href="#ano/${p.id}" class="${proximo ? "" : "ativo"}">Ano atual</a><a href="#ano/${p.id}/proximo" class="${proximo ? "ativo" : ""}">Próximo ano</a></div>
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("sol")}</span><div>${g.comHora ? `<span class="sobrancelha" style="margin-bottom:4px">Ascendente do ano em ${SIGNOS[g.ascSigno].nome}</span>` : ""}<h2>${g.titulo || "O seu ano"}</h2></div></div>
      ${g.comHora ? `<p>${g.tom}</p><p>${g.foco}</p><p class="suave">${g.coracao}</p>` : `<p class="suave">Sem a hora de nascimento, o guia não calcula o ascendente nem as casas do ano. Os trânsitos e o mês a mês continuam valendo.</p>`}
    </section>
    <section class="cartao amor"><div class="cartao-cab"><span class="icone-redondo">${icone("coracao")}</span><h2>Amor no ano</h2></div>
      <p>${g.amor}</p><p class="suave">O mês mais favorável para o amor é <b>${mesAnoTxt(g.melhorAmor.ano, g.melhorAmor.mes).toLowerCase()}</b>; para o trabalho, <b>${mesAnoTxt(g.melhorTrabalho.ano, g.melhorTrabalho.mes).toLowerCase()}</b>.</p></section>
    ${continuacao(`
    ${g.lentos.map((l) => `<section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone(LENTO_IC[l.id])}</span><h2>${l.id === "jupiter" ? "Onde está a sorte" : "Onde vem o desafio"}</h2></div><p>${l.texto}</p></section>`).join("")}
    ${g.grandes.length ? `<section class="cartao"><div class="cartao-cab"><span class="icone-redondo">${icone("estrela")}</span><h2>Grandes trânsitos</h2></div>
      <ul class="lista-itens">${g.grandes.map((t) => `<li class="${t.natureza}"><b>${t.titulo}</b><small class="apagado" style="display:block">${t.fim - t.ini < 86400000 * 3 ? dataMesTxt(t.pico) : `${dataMesTxt(t.ini)} a ${dataMesTxt(t.fim)}`}</small><span>${t.texto}</span></li>`).join("")}</ul></section>` : ""}
    <section class="ola" style="margin-top:22px"><h2>O seu ano, capítulo a capítulo</h2></section>
    ${g.meses.map((m, i) => {
      const prox = g.meses[i + 1];
      const atual = m.ano === hy && m.mes === hm;
      return `<details class="cartao mes" ${atual ? "open" : ""}><summary><b><small>${i + 1} · ${mesAnoTxt(m.ano, m.mes)}</small>${m.titulo}</b>${atual ? `<span class="chip">agora</span>` : ""}<span class="mes-notas">${icone("coracao")}${pontos(m.amor)}${icone("maleta")}${pontos(m.trabalho)}</span></summary>
        <p>${m.cena} ${m.venus}</p>${m.eventos.length ? linhaTempo(m.eventos, dataMesTxt) : ""}
        ${prox ? `<p class="continua"><span>Próximo capítulo</span>“${prox.titulo}”, em ${mesAnoTxt(prox.ano, prox.mes).toLowerCase()}.</p>` : ""}</details>`;
    }).join("")}`, "Os 12 capítulos do seu ano")}`);
}

// ---------- tela: perfis ----------
function telaPerfis() {
  render(`<section class="ola"><span class="sobrancelha">Pessoas salvas</span><h1>Perfis</h1><p class="suave">Os dados ficam só neste aparelho.</p></section>
    ${estado.perfis.length ? `<section class="cartao"><ul class="perfis">${estado.perfis.map((p) => {
      const si = signoSolar(p), s = SIGNOS[si];
      return `<li>${avatar(p.nome, 48)}<div class="info"><b>${esc(p.nome)}</b>${p.id === estado.principal ? `<span class="selo">você</span>` : ""}<small>${s.glifo} ${s.nome} · ${dataCurta(p.data)} · ${esc(p.local.nome.split(",")[0])}</small></div>
        <div class="acoes-perfil"><a class="btn sec peq" href="#mapa/${p.id}">Mapa</a>
        ${p.id !== estado.principal ? `<button class="btn sec peq" data-principal="${p.id}">Sou eu</button>` : ""}
        <button class="btn sec peq" data-editar="${p.id}">Editar</button>
        <button class="btn perigo peq" data-excluir="${p.id}" aria-label="Excluir ${esc(p.nome)}">${icone("lixo")}</button></div></li>`;
    }).join("")}</ul></section>` : `<section class="cartao vazio"><p class="suave">Nenhum perfil ainda.</p></section>`}
    <div id="f"></div>
    <a class="btn bloco" href="#mapa/novo">${icone("mais")} Adicionar pessoa</a>
    ${PREMIUM_LIGADO ? `<section class="cartao" style="margin-top:22px">
      <div class="cartao-cab"><span class="icone-redondo">${icone("estrela")}</span><h2>Astral Premium</h2></div>
      <p class="suave">${estado.premium ? "Ativo neste aparelho." : premiumAtivo() ? "Prévia grátis liberada hoje." : "Leituras diárias de carreira, dinheiro e saúde."}</p>
      ${premiumAtivo() ? "" : `<button class="btn sec" data-premium>Conhecer</button>`}
    </section>` : ""}`);
  $app.querySelectorAll("[data-principal]").forEach((b) => b.addEventListener("click", () => { estado.principal = b.dataset.principal; estado.signo = "eu"; salvar(); perfilNoTopo(); telaPerfis(); }));
  $app.querySelectorAll("[data-editar]").forEach((b) => b.addEventListener("click", () => {
    const f = $app.querySelector("#f");
    formPessoa(f, { titulo: "Editar perfil", editar: perfil(b.dataset.editar), aoSalvar: telaPerfis, cancelar: () => (f.innerHTML = "") });
    f.scrollIntoView({ behavior: "smooth" });
  }));
  $app.querySelectorAll("[data-excluir]").forEach((b) => b.addEventListener("click", () => {
    const p = perfil(b.dataset.excluir);
    if (!confirm(`Excluir o perfil de ${p.nome}?`)) return;
    estado.perfis = estado.perfis.filter((x) => x.id !== p.id);
    if (estado.casal?.includes(p.id)) estado.casal = null;
    if (estado.principal === p.id) { estado.principal = estado.perfis[0]?.id ?? null; if (estado.signo === "eu" && !estado.principal) estado.signo = null; }
    salvar(); perfilNoTopo(); telaPerfis();
  }));
}

// ---------- instalação (PWA) ----------
let pedidoInstalar = null;
const btnInstalar = document.getElementById("instalar");
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedidoInstalar = e; btnInstalar.hidden = false; });
btnInstalar.addEventListener("click", async () => {
  if (!pedidoInstalar) return;
  pedidoInstalar.prompt();
  await pedidoInstalar.userChoice;
  pedidoInstalar = null; btnInstalar.hidden = true;
});
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

rotear();
