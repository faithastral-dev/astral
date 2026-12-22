// Interface do app: rotas, telas e armazenamento local dos perfis.
import { mapaNatal, signo, aspectos } from "./astro.js";
import { buscarCidades, localParaUtc, fusoLocal } from "./geo.js";
import { ceuDoDia, horoscopoSigno, transitosPessoais, luaNaCasaNatal, horoscopoCasal } from "./horoscopo.js";
import { sinastria, compatSignos, mapaComposto } from "./sinastria.js";
import { mesDoCeu } from "./calendario.js";
import { rodaSVG } from "./roda.js";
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
const rotas = { hoje: telaHoje, mapa: telaMapa, casal: telaCasal, ceu: telaCeu, perfis: telaPerfis };
function rotear() {
  const [aba, ...resto] = location.hash.replace(/^#/, "").split("/");
  const nome = rotas[aba] ? aba : "hoje";
  document.querySelectorAll(".abas a").forEach((a) => a.classList.toggle("ativa", a.dataset.aba === nome));
  $app.innerHTML = "";
  rotas[nome](resto);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", rotear);
function render(html) { $app.innerHTML = html; animar($app); }

// ---------- premium ----------
function abrirPremium() {
  const fundo = document.createElement("div");
  fundo.className = "folha-fundo";
  fundo.innerHTML = `<div class="folha" role="dialog" aria-modal="true" aria-label="Astral Premium">
    <span class="sobrancelha" style="color:var(--ouro)">Astral Premium</span>
    <h2>Seu dia completo, área por área</h2>
    <p class="suave">Leituras diárias de Profissional, Dinheiro e Saúde, calculadas com o céu real sobre o seu signo.</p>
    <ul>
      <li>${icone("maleta")} Carreira e trabalho todos os dias</li>
      <li>${icone("sorte")} Dinheiro e oportunidades</li>
      <li>${icone("raio")} Saúde e disposição</li>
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
function telaHoje() {
  const ceu = ceuDoDia(diaVisto, TZ);
  const p = principal();
  const sel = estado.signo ?? (p ? "eu" : null);
  const sig = sel === "eu" && p ? signoSolar(p) : typeof sel === "number" ? sel : null;
  const sigLua = SIGNOS[signo(ceu.por.lua.lon).signo];
  const ehHoje = diaVisto === hojeISO();

  let h = `
    <section class="ola">
      <span class="sobrancelha">${cap(dataLonga(diaVisto))}</span>
      <h1>${p ? `${saudacao()}, ${esc(primeiroNome(p.nome))}` : "Seu céu de hoje"}</h1>
    </section>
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
    </section>
    <section class="trilho-signos" aria-label="Escolha o signo">
      ${p ? `<button class="eu ${sel === "eu" ? "ativo" : ""}" data-signo="eu">${avatar(p.nome, 56)}<span>Você</span></button>` : ""}
      ${SIGNOS.map((s, i) => `<button class="${sel === i ? "ativo" : ""}" data-signo="${i}" aria-label="${s.nome} (${s.datas})">${medalhao(i, 56)}<span>${s.nome}</span></button>`).join("")}
    </section>`;

  if (sig === null) {
    h += `<section class="cartao vazio">
      <div style="display:flex;justify-content:center;margin-bottom:10px">${icone("brilho", "grande")}</div>
      <h2>Seu horóscopo personalizado</h2>
      <p class="suave">Toque no seu signo acima ou crie seu mapa para ver trânsitos feitos só para você.</p>
      <a class="btn" href="#mapa/novo" style="margin-top:8px">${icone("mais")} Criar meu mapa</a></section>`;
  } else {
    const hs = horoscopoSigno(sig, ceu, diaVisto);
    const geral = Math.round(((hs.notas.amor + hs.notas.trabalho + hs.notas.energia) / 15) * 100);
    const premium = premiumAtivo();
    h += `
      <section class="cartao seu-dia">
        ${anel(geral, { tamanho: 112, rotulo: "seu dia" })}
        <div>
          <div class="titulo-signo">${medalhao(sig, 34)}<div><h2>${hs.signo.nome}</h2><span class="apagado">${hs.signo.datas}</span></div></div>
          <p style="margin:6px 0 0">${hs.geral}</p>
        </div>
        <div class="metricas">
          <div class="metrica amor">${icone("coracao")}Amor${pontos(hs.notas.amor)}</div>
          <div class="metrica">${icone("maleta")}Trabalho${pontos(hs.notas.trabalho)}</div>
          <div class="metrica">${icone("raio")}Energia${pontos(hs.notas.energia)}</div>
        </div>
      </section>
      <section class="cartao amor">
        <div class="cartao-cab"><span class="icone-redondo">${icone("coracao")}</span><h2>Amor</h2>${pontos(hs.notas.amor)}</div>
        <p>${hs.amor}</p>
        <p class="suave">${hs.fase_amor}</p>
      </section>
      ${hs.avisos.map((a) => `<section class="cartao aviso">${icone("alerta")}<p style="margin:0">${a}</p></section>`).join("")}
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

    if (sel === "eu" && p) {
      const mapa = mapaDe(p);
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
    const hc = horoscopoCasal(mapaComposto(mapaDe(A), mapaDe(B)), ceu, diaVisto);
    h += `<section class="cartao amor">
      <div class="cartao-cab"><div class="par-avatares" style="margin:0">${avatar(A.nome, 38)}${avatar(B.nome, 38)}</div><h2>${esc(primeiroNome(A.nome))} e ${esc(primeiroNome(B.nome))}</h2>${pontos(hc.nota)}</div>
      <p>${hc.texto}</p>
      ${hc.transitos.length ? `<ul class="lista-itens">${hc.transitos.map(item).join("")}</ul>` : ""}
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
  $app.querySelectorAll("[data-premium]").forEach((b) => b.addEventListener("click", abrirPremium));
  // mostra o signo escolhido no trilho
  const ativo = $app.querySelector(".trilho-signos .ativo");
  if (ativo && !ativo.classList.contains("eu")) ativo.scrollIntoView({ inline: "center", block: "nearest" });
}

// ---------- formulário de pessoa ----------
function formPessoa(alvo, { titulo = "Dados de nascimento", aoSalvar, cancelar = null }) {
  alvo.innerHTML = `
    <form class="cartao form-pessoa" autocomplete="off">
      <div class="cartao-cab"><span class="icone-redondo">${icone("pessoa")}</span><h2>${titulo}</h2></div>
      <label>Nome <input name="nome" required maxlength="40" placeholder="Como quer ser chamado"></label>
      <div class="linha2">
        <label>Data <input name="data" type="date" required min="1900-01-01" max="2100-12-31"></label>
        <label>Hora <input name="hora" type="time"></label>
      </div>
      <label class="check"><input type="checkbox" name="semhora"> Não sei a hora (sem ascendente e casas)</label>
      <label>Cidade de nascimento
        <input name="cidade" placeholder="Digite e escolha na lista" required>
      </label>
      <ul class="sugestoes" role="listbox"></ul>
      <p class="erro" hidden></p>
      <div class="acoes">
        <button type="submit" class="btn">${icone("brilho")} Calcular e salvar</button>
        ${cancelar ? `<button type="button" class="btn sec" data-cancelar>Cancelar</button>` : ""}
      </div>
    </form>`;
  const f = alvo.querySelector("form");
  const lista = f.querySelector(".sugestoes");
  const erro = f.querySelector(".erro");
  let escolhida = null, timer = null, ctrl = null;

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
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      nome: f.nome.value.trim(),
      data: f.data.value,
      hora: f.semhora.checked ? "" : f.hora.value,
      local: { nome: f.cidade.value, lat: escolhida.lat, lon: escolhida.lon, tz: escolhida.tz },
    };
    estado.perfis.push(p);
    if (!estado.principal) estado.principal = p.id;
    salvar();
    aoSalvar(p);
  });
}

// ---------- tela: mapa ----------
function telaMapa([id]) {
  if (!estado.perfis.length || id === "novo") {
    render(`<section class="ola"><span class="sobrancelha">Mapa astral</span><h1>O céu do seu nascimento</h1>
      <p class="suave">Com data, hora e cidade, calculamos a posição real dos planetas no momento em que você nasceu.</p></section><div id="f"></div>`);
    formPessoa($app.querySelector("#f"), {
      aoSalvar: (p) => { location.hash = `#mapa/${p.id}`; },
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
    ${bloco(PLANETAS.lua.glifo, `Lua em ${SIGNOS[sLua].nome}${casaTxt(pl.lua)}`, "Suas emoções", `<p>${LUA_SIGNOS[sLua]}</p>`)}
    ${sAsc !== null ? bloco("AC", `Ascendente em ${SIGNOS[sAsc].nome}`, "Como você chega", `<p>${ASC_SIGNOS[sAsc]}</p>`) : ""}
    <section class="cartao amor">
      <div class="cartao-cab"><span class="icone-redondo">${icone("coracao")}</span><div><span class="sobrancelha" style="margin-bottom:4px">Vênus em ${SIGNOS[sVen].nome}${casaTxt(pl.venus)}</span><h2>Como você ama</h2></div></div>
      <p>${VENUS_SIGNOS[sVen]}</p>
      <div class="cartao-cab" style="margin-top:16px"><span class="icone-redondo gl">${PLANETAS.marte.glifo}</span><div><span class="sobrancelha" style="margin-bottom:4px">Marte em ${SIGNOS[sMar].nome}${casaTxt(pl.marte)}</span><h2>Seu desejo</h2></div></div>
      <p>${MARTE_SIGNOS[sMar]}</p>
      ${mapa.casas ? `<p class="suave">Sua casa 7 (parcerias) começa em ${SIGNOS[sg(mapa.casas.cusps[6])].nome}: você se atrai por pessoas ${SIGNOS[sg(mapa.casas.cusps[6])].estilo}.</p>` : ""}
      <a class="btn rosa bloco" href="#casal">${icone("coracao")} Ver compatibilidade com alguém</a>
    </section>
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
      const comp = mapaComposto(mA, mB);
      const pc = Object.fromEntries(comp.planetas.map((x) => [x.id, x]));
      const sg = (id) => signo(pc[id].lon).signo;
      const hc = horoscopoCasal(comp, ceuDoDia(hojeISO(), TZ), hojeISO());
      blocoCasal = `
      <section class="cartao amor">
        <div class="cartao-cab"><span class="icone-redondo">${icone("sol")}</span><h2>Hoje para vocês</h2>${pontos(hc.nota)}</div>
        <p>${hc.texto}</p>
        ${hc.transitos.length ? `<ul class="lista-itens">${hc.transitos.map(item).join("")}</ul>` : ""}</section>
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
    const blob = await cardImagem(dados);
    const arquivo = new File([blob], "astral-compatibilidade.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo], title: "Astral", text: `${dados.titulo}: ${dados.nota}% de compatibilidade` });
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
  const { eventos, dias, retrogrados } = mesDoCeu(ano, mes, TZ);
  const nomeMes = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", { month: "long" });
  const hoje = hojeISO();
  const quando = (t) => new Date(t).toLocaleString("pt-BR", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const FASES_EV = ["🌑", "🌓", "🌕", "🌗"];
  const icEvento = (e) => e.tipo === "fase" ? luaSVG(FASES_EV.indexOf(e.icone) * 90, 30, SUL) : e.icone;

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
          return `<div class="cdia ${iso === hoje ? "hoje" : ""}" title="Lua em ${SIGNOS[d.luaSigno].nome}"><b>${d.dia}</b>${luaSVG(d.angulo, 22, SUL)}<small>${SIGNOS[d.luaSigno].glifo}</small></div>`;
        }).join("")}
      </div>
      <p class="apagado" style="margin-top:10px">Fase e signo da Lua ao meio-dia.</p></section>
    ${retrogrados.length ? `<section class="cartao aviso">${icone("alerta")}<p style="margin:0">Retrógrados neste mês: <b>${retrogrados.join(", ")}</b>.</p></section>` : ""}
    <section class="cartao">
      <div class="cartao-cab"><span class="icone-redondo">${icone("calendario")}</span><h2>Eventos do mês</h2></div>
      ${eventos.length ? `<ul class="linha-tempo">${eventos.map((e) => `<li class="ev-${e.tipo}"><span class="ev-ic">${icEvento(e)}</span><div><small>${quando(e.t)}</small><b>${e.titulo}</b><p>${e.texto}</p></div></li>`).join("")}</ul>` : `<p class="suave">Nenhum evento.</p>`}
    </section>`);
  $app.querySelectorAll("[data-mes]").forEach((b) => b.addEventListener("click", () => {
    let [a, m] = mesVisto;
    m += Number(b.dataset.mes);
    if (m < 1) { m = 12; a--; } if (m > 12) { m = 1; a++; }
    mesVisto = [a, m];
    telaCeu();
  }));
}

// ---------- tela: perfis ----------
function telaPerfis() {
  render(`<section class="ola"><span class="sobrancelha">Pessoas salvas</span><h1>Perfis</h1><p class="suave">Os dados ficam só neste aparelho.</p></section>
    ${estado.perfis.length ? `<section class="cartao"><ul class="perfis">${estado.perfis.map((p) => {
      const si = signoSolar(p), s = SIGNOS[si];
      return `<li>${avatar(p.nome, 48)}<div class="info"><b>${esc(p.nome)}</b>${p.id === estado.principal ? `<span class="selo">você</span>` : ""}<small>${s.glifo} ${s.nome} · ${dataCurta(p.data)} · ${esc(p.local.nome.split(",")[0])}</small></div>
        <div class="acoes-perfil"><a class="btn sec peq" href="#mapa/${p.id}">Mapa</a>
        ${p.id !== estado.principal ? `<button class="btn sec peq" data-principal="${p.id}">Sou eu</button>` : ""}
        <button class="btn perigo peq" data-excluir="${p.id}" aria-label="Excluir ${esc(p.nome)}">${icone("lixo")}</button></div></li>`;
    }).join("")}</ul></section>` : `<section class="cartao vazio"><p class="suave">Nenhum perfil ainda.</p></section>`}
    <a class="btn bloco" href="#mapa/novo">${icone("mais")} Adicionar pessoa</a>
    ${PREMIUM_LIGADO ? `<section class="cartao" style="margin-top:22px">
      <div class="cartao-cab"><span class="icone-redondo">${icone("estrela")}</span><h2>Astral Premium</h2></div>
      <p class="suave">${estado.premium ? "Ativo neste aparelho." : premiumAtivo() ? "Prévia grátis liberada hoje." : "Leituras diárias de carreira, dinheiro e saúde."}</p>
      ${premiumAtivo() ? "" : `<button class="btn sec" data-premium>Conhecer</button>`}
    </section>` : ""}`);
  $app.querySelector("[data-premium]")?.addEventListener("click", abrirPremium);
  $app.querySelectorAll("[data-principal]").forEach((b) => b.addEventListener("click", () => { estado.principal = b.dataset.principal; estado.signo = "eu"; salvar(); telaPerfis(); }));
  $app.querySelectorAll("[data-excluir]").forEach((b) => b.addEventListener("click", () => {
    const p = perfil(b.dataset.excluir);
    if (!confirm(`Excluir o perfil de ${p.nome}?`)) return;
    estado.perfis = estado.perfis.filter((x) => x.id !== p.id);
    if (estado.casal?.includes(p.id)) estado.casal = null;
    if (estado.principal === p.id) { estado.principal = estado.perfis[0]?.id ?? null; if (estado.signo === "eu" && !estado.principal) estado.signo = null; }
    salvar(); telaPerfis();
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
