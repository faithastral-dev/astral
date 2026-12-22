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

const $app = document.getElementById("app");

// ---------- utilidades ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const somaDias = (iso, n) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
};
const dataLonga = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
};
const dataCurta = (iso) => iso.split("-").reverse().join("/");
const posTxt = (lon) => {
  const s = signo(lon);
  return `${s.graus}°${String(s.minutos).padStart(2, "0")}' ${SIGNOS[s.signo].nome}`;
};
const estrelas = (n) => `<span class="estrelas" aria-label="${n} de 5">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`;
const iconeFase = (i) => ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"][i];

// ---------- armazenamento ----------
const CHAVE = "astral.v1";
function carregar() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; }
}
const estado = Object.assign({ perfis: [], principal: null, signo: null }, carregar());
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(estado));
const perfil = (id) => estado.perfis.find((p) => p.id === id);
const principal = () => perfil(estado.principal) || null;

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

// ---------- tela: hoje ----------
let diaVisto = hojeISO();
function telaHoje() {
  const ceu = ceuDoDia(diaVisto, fusoLocal());
  const p = principal();
  const sel = estado.signo ?? (p ? "eu" : null);
  const sig = sel === "eu" && p ? signoSolar(p) : typeof sel === "number" ? sel : null;

  let h = `
    <section class="cabeca-dia">
      <div class="navdia">
        <button data-dia="-1" aria-label="Dia anterior">‹</button>
        <div><h1>${cap(dataLonga(diaVisto))}</h1>
        <p class="fase">${iconeFase(ceu.fase.indice)} ${ceu.fase.nome} · Lua em ${SIGNOS[signo(ceu.por.lua.lon).signo].nome}</p></div>
        <button data-dia="1" aria-label="Próximo dia">›</button>
      </div>
      ${diaVisto !== hojeISO() ? `<button class="link" data-dia="0">Voltar para hoje</button>` : ""}
    </section>
    <section class="seletor-signos" aria-label="Escolha o signo">
      ${p ? `<button class="chip-eu ${sel === "eu" ? "ativo" : ""}" data-signo="eu">✦ ${esc(p.nome)}</button>` : ""}
      <div class="grade-signos">
        ${SIGNOS.map((s, i) => `<button class="${sel === i ? "ativo" : ""}" data-signo="${i}" title="${s.nome} (${s.datas})"><b>${s.glifo}</b><small>${s.nome}</small></button>`).join("")}
      </div>
    </section>`;

  if (sig === null) {
    h += `<section class="cartao vazio"><p>Escolha um signo acima ou <a href="#mapa">crie seu mapa</a> para um horóscopo feito para você.</p></section>`;
  } else {
    const hs = horoscopoSigno(sig, ceu, diaVisto);
    h += `
      <section class="cartao destaque-amor">
        <div class="titulo-cartao"><h2>♡ Amor</h2>${estrelas(hs.notas.amor)}</div>
        <p>${hs.amor}</p>
        <p class="sub">${hs.fase_amor}</p>
      </section>
      <section class="cartao">
        <div class="titulo-cartao"><h2>${hs.signo.glifo} ${hs.signo.nome} hoje</h2></div>
        <p>${hs.geral}</p>
        <div class="notas">
          <div><span>Trabalho</span>${estrelas(hs.notas.trabalho)}</div>
          <div><span>Energia</span>${estrelas(hs.notas.energia)}</div>
        </div>
        <p class="sub">${hs.energia_txt}</p>
        <p class="sorte">Número da sorte <b>${hs.numero}</b> · Cor <b>${hs.cor}</b></p>
      </section>
      <section class="cartao fase-cartao"><h2>${iconeFase(ceu.fase.indice)} ${ceu.fase.nome}</h2><p>${ceu.fase.texto}</p></section>
      ${hs.avisos.map((a) => `<section class="cartao aviso"><p>⚠ ${a}</p></section>`).join("")}`;

    if (sel === "eu" && p) {
      const mapa = mapaDe(p);
      const tr = transitosPessoais(mapa, ceu);
      const casaLua = luaNaCasaNatal(mapa, ceu);
      h += `<section class="cartao"><h2>✦ Seus trânsitos de hoje</h2>
        ${casaLua ? `<p>A Lua passa pela sua <b>casa ${casaLua}</b>: o foco emocional fica ${CASAS[casaLua - 1].em}.</p>` : ""}
        ${tr.length ? `<ul class="lista-transitos">${tr.map((t) => `<li class="${t.natureza}"><b>${t.titulo}</b><span>${t.texto}</span></li>`).join("")}</ul>`
          : `<p class="sub">Nenhum trânsito forte sobre o seu mapa hoje: dia de seguir o próprio ritmo.</p>`}
      </section>`;
    }
  }

  const [ca, cb] = estado.casal || [];
  if (perfil(ca) && perfil(cb)) {
    const A = perfil(ca), B = perfil(cb);
    const hc = horoscopoCasal(mapaComposto(mapaDe(A), mapaDe(B)), ceu, diaVisto);
    h += `<section class="cartao destaque-amor"><div class="titulo-cartao"><h2>♡ ${esc(A.nome)} e ${esc(B.nome)}</h2>${estrelas(hc.nota)}</div>
      <p>${hc.texto}</p>
      ${hc.transitos.length ? `<ul class="lista-transitos">${hc.transitos.map((t) => `<li class="${t.natureza}"><b>${t.titulo}</b><span>${t.texto}</span></li>`).join("")}</ul>` : ""}
    </section>`;
  }

  h += `<section class="cartao"><h2>Céu do dia</h2><ul class="ceu">
    ${["sol", "lua", "mercurio", "venus", "marte", "jupiter", "saturno"].map((id) => {
      const pl = ceu.por[id];
      return `<li><span class="gl">${PLANETAS[id].glifo}</span>${PLANETAS[id].nome}<b>${posTxt(pl.lon)}${pl.retro ? " ℞" : ""}</b></li>`;
    }).join("")}</ul>
    <a class="btn sec bloco" href="#ceu">Calendário do mês: luas e retrógrados →</a></section>`;

  $app.innerHTML = h;
  $app.querySelectorAll("[data-signo]").forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.signo;
    estado.signo = v === "eu" ? "eu" : Number(v);
    salvar(); telaHoje();
  }));
  $app.querySelectorAll("[data-dia]").forEach((b) => b.addEventListener("click", () => {
    const n = Number(b.dataset.dia);
    diaVisto = n === 0 ? hojeISO() : somaDias(diaVisto, n);
    telaHoje();
  }));
}

// ---------- formulário de pessoa ----------
function formPessoa(alvo, { titulo = "Dados de nascimento", aoSalvar, cancelar = null }) {
  alvo.innerHTML = `
    <form class="cartao form-pessoa" autocomplete="off">
      <h2>${titulo}</h2>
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
        <button type="submit" class="btn">Calcular e salvar</button>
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
        if (e.name !== "AbortError") lista.innerHTML = `<li class="sub">Sem conexão para buscar cidades.</li>`;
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
    $app.innerHTML = `<section class="intro"><h1>Seu mapa astral</h1><p>Com data, hora e cidade de nascimento, calculamos a posição real dos planetas no momento em que você nasceu.</p></section><div id="f"></div>`;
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

  $app.innerHTML = `
    <section class="cabeca-mapa">
      <select id="troca" aria-label="Perfil">${estado.perfis.map((x) => `<option value="${x.id}" ${x.id === p.id ? "selected" : ""}>${esc(x.nome)}</option>`).join("")}</select>
      <a class="btn sec peq" href="#mapa/novo">+ Novo mapa</a>
    </section>
    <section class="intro"><h1>${esc(p.nome)}</h1>
      <p class="sub">${dataCurta(p.data)}${p.hora ? " às " + p.hora : " (hora desconhecida)"} · ${esc(p.local.nome)}</p></section>
    <section class="trio">
      <div><span>${PLANETAS.sol.glifo} Sol</span><b>${SIGNOS[sSol].glifo} ${SIGNOS[sSol].nome}</b></div>
      <div><span>${PLANETAS.lua.glifo} Lua</span><b>${SIGNOS[sLua].glifo} ${SIGNOS[sLua].nome}</b></div>
      <div><span>AC Ascendente</span><b>${sAsc !== null ? SIGNOS[sAsc].glifo + " " + SIGNOS[sAsc].nome : "—"}</b></div>
    </section>
    <section class="cartao roda-wrap">${rodaSVG(mapa)}
      ${mapa.casas ? `<p class="sub centro">Casas: ${mapa.casas.sistema}</p>` : `<p class="sub centro">Sem a hora de nascimento, o mapa não mostra ascendente nem casas, e a Lua pode variar alguns graus.</p>`}
    </section>
    <section class="cartao"><h2>Sua essência · Sol em ${SIGNOS[sSol].nome}${casaTxt(pl.sol)}</h2><p>${SIGNOS[sSol].perfil}</p>
      ${pl.sol.casa ? `<p class="sub">Na casa ${pl.sol.casa}, você brilha ${CASAS[pl.sol.casa - 1].em}.</p>` : ""}</section>
    <section class="cartao"><h2>Emoções · Lua em ${SIGNOS[sLua].nome}${casaTxt(pl.lua)}</h2><p>${LUA_SIGNOS[sLua]}</p></section>
    ${sAsc !== null ? `<section class="cartao"><h2>Ascendente em ${SIGNOS[sAsc].nome}</h2><p>${ASC_SIGNOS[sAsc]}</p></section>` : ""}
    <section class="cartao destaque-amor"><h2>♡ Como você ama · Vênus em ${SIGNOS[sVen].nome}${casaTxt(pl.venus)}</h2><p>${VENUS_SIGNOS[sVen]}</p>
      <h2>♂ Seu desejo · Marte em ${SIGNOS[sMar].nome}${casaTxt(pl.marte)}</h2><p>${MARTE_SIGNOS[sMar]}</p>
      ${mapa.casas ? `<p class="sub">Sua casa 7 (parcerias) começa em ${SIGNOS[sg(mapa.casas.cusps[6])].nome}: você se atrai por pessoas ${SIGNOS[sg(mapa.casas.cusps[6])].estilo}.</p>` : ""}
      <a class="btn" href="#casal">Ver compatibilidade com alguém</a>
    </section>
    <section class="cartao"><h2>Elementos</h2>
      <div class="barras">${Object.entries(elem).map(([e, v]) => `<div class="barra el-${e}"><span>${ELEMENTOS[e].nome}</span><i style="width:${Math.round((v / totalElem) * 100)}%"></i><b>${Math.round((v / totalElem) * 100)}%</b></div>`).join("")}</div>
      <p class="sub">Predomínio de ${ELEMENTOS[elemDom].nome}: ${ELEMENTOS[elemDom].texto}.</p></section>
    <section class="cartao"><h2>Planetas</h2>
      <table class="tabela"><tbody>${mapa.planetas.map((x) => `<tr><td class="gl">${PLANETAS[x.id].glifo}</td><td>${PLANETAS[x.id].nome}</td><td>${posTxt(x.lon)}${x.retro ? " ℞" : ""}</td><td>${x.casa ? "casa " + x.casa : ""}</td></tr>`).join("")}
      ${mapa.casas ? `<tr><td class="gl">AC</td><td>Ascendente</td><td>${posTxt(mapa.casas.asc)}</td><td></td></tr><tr><td class="gl">MC</td><td>Meio do Céu</td><td>${posTxt(mapa.casas.mc)}</td><td></td></tr>` : ""}
      </tbody></table></section>
    <section class="cartao"><h2>Outros planetas</h2>
      ${["mercurio", "jupiter", "saturno", "urano", "netuno", "plutao", "nodo"].map((k) => {
        const s = sg(pl[k].lon);
        return `<details><summary>${PLANETAS[k].glifo} ${PLANETAS[k].nome} em ${SIGNOS[s].nome}${casaTxt(pl[k])}</summary>
          <p>${cap(PLANETAS[k].dominio)} se expressa ${SIGNOS[s].estilo}${pl[k].casa ? `, principalmente ${CASAS[pl[k].casa - 1].em}` : ""}.${pl[k].retro ? " Retrógrado: essa energia é mais interna e reflexiva." : ""}</p></details>`;
      }).join("")}
    </section>
    <section class="cartao"><h2>Aspectos principais</h2>
      <ul class="lista-transitos">${asps.map((a) => `<li class="${a.aspecto.natureza}"><b>${PLANETAS[a.a].nome} ${a.aspecto.glifo} ${PLANETAS[a.b].nome}</b><span>${cap(a.aspecto.nome)}: ${PLANETAS[a.a].curto} e ${PLANETAS[a.b].curto} ${natureza[a.aspecto.natureza]} (orbe ${a.orbe.toFixed(1)}°).</span></li>`).join("")}</ul>
    </section>`;
  $app.querySelector("#troca").addEventListener("change", (e) => { location.hash = `#mapa/${e.target.value}`; });
}

// ---------- tela: casal ----------
let modoCasal = "mapa";
let tipoRel = "amor";
function telaCasal() {
  const n = estado.perfis.length;
  let h = `<section class="intro"><h1>Compatibilidade</h1><p>Compare dois mapas completos ou faça um teste rápido pelos signos.</p></section>
    <div class="alternador"><button data-modo="mapa" class="${modoCasal === "mapa" ? "ativo" : ""}">Pelo mapa</button><button data-modo="signo" class="${modoCasal === "signo" ? "ativo" : ""}">Pelo signo</button></div>`;

  if (modoCasal === "signo") {
    const opts = (sel) => SIGNOS.map((s, i) => `<option value="${i}" ${i === sel ? "selected" : ""}>${s.glifo} ${s.nome}</option>`).join("");
    const p = principal();
    h += `<section class="cartao"><div class="linha2">
      <label>Você <select id="s1">${opts(p ? signoSolar(p) : 0)}</select></label>
      <label>A outra pessoa <select id="s2">${opts(6)}</select></label></div>
      <button class="btn" id="cmp-signo">Ver compatibilidade</button></section><div id="res"></div>`;
  } else if (n < 2) {
    h += `<section class="cartao vazio"><p>Para comparar mapas você precisa de duas pessoas salvas. ${n === 0 ? "Comece pelo seu." : "Agora adicione a outra pessoa."}</p></section><div id="f"></div>`;
  } else {
    const p = principal();
    const opts = (sel) => estado.perfis.map((x) => `<option value="${x.id}" ${x.id === sel ? "selected" : ""}>${esc(x.nome)}</option>`).join("");
    const outro = estado.perfis.find((x) => x.id !== (p?.id))?.id;
    const [ca, cb] = estado.casal || [];
    const selA = perfil(ca) ? ca : p?.id ?? estado.perfis[0].id;
    const selB = perfil(cb) && cb !== selA ? cb : estado.perfis.find((x) => x.id !== selA)?.id ?? outro;
    h += `<section class="cartao">
      <div class="modos" role="group" aria-label="Tipo de relação">${Object.entries(MODOS).map(([k, m]) =>
        `<button data-tipo="${k}" class="${tipoRel === k ? "ativo" : ""}"><span>${m.icone}</span>${m.nome}</button>`).join("")}</div>
      <div class="linha2">
      <label>Pessoa 1 <select id="a">${opts(selA)}</select></label>
      <label>Pessoa 2 <select id="b">${opts(selB)}</select></label></div>
      <div class="acoes"><button class="btn" id="cmp-mapa">Comparar mapas</button><button class="btn sec" id="add">+ Adicionar pessoa</button></div></section>
      <div id="f"></div><div id="res"></div>`;
  }
  $app.innerHTML = h;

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
    const r = compatSignos(Number($app.querySelector("#s1").value), Number($app.querySelector("#s2").value));
    $app.querySelector("#res").innerHTML = `
      <section class="cartao resultado">${anel(r.nota)}
        <h2>${r.A.glifo} ${r.A.nome} + ${r.B.glifo} ${r.B.nome}</h2>
        <p>${r.texto}</p>${r.extra ? `<p>${r.extra}</p>` : ""}
        <p class="sub">Pelo signo é só uma amostra. Comparar os mapas completos mostra a química real.</p>
        <button class="btn sec" id="compartilhar">↗ Compartilhar</button></section>
      <section class="cartao"><h2>${r.A.nome} no amor</h2><p>${r.A.amor}</p><h2>${r.B.nome} no amor</h2><p>${r.B.amor}</p></section>`;
    $app.querySelector("#compartilhar").addEventListener("click", (ev) => compartilhar(ev.currentTarget, {
      titulo: `${r.A.nome} + ${r.B.nome}`, subtitulo: "Compatibilidade pelo signo", nota: r.nota, resumo: r.texto, categorias: [],
    }));
    $app.querySelector("#res").scrollIntoView({ behavior: "smooth" });
  });

  $app.querySelector("#cmp-mapa")?.addEventListener("click", () => {
    const A = perfil($app.querySelector("#a").value), B = perfil($app.querySelector("#b").value);
    const res = $app.querySelector("#res");
    if (A.id === B.id) { res.innerHTML = `<section class="cartao aviso"><p>Escolha duas pessoas diferentes.</p></section>`; return; }
    const mA = mapaDe(A), mB = mapaDe(B);
    const r = sinastria(mA, mB, [A.nome, B.nome], tipoRel);
    const M = MODOS[tipoRel];
    const amor = tipoRel === "amor";
    if (amor) { estado.casal = [A.id, B.id]; salvar(); }
    const item = (i) => `<li class="${i.natureza}"><b>${esc(i.titulo)}</b><span>${i.texto}</span></li>`;
    const sigA = r.signos.A, sigB = r.signos.B;

    let blocoCasal = "";
    if (amor) {
      const comp = mapaComposto(mA, mB);
      const pc = Object.fromEntries(comp.planetas.map((x) => [x.id, x]));
      const sg = (id) => signo(pc[id].lon).signo;
      const hc = horoscopoCasal(comp, ceuDoDia(hojeISO(), fusoLocal()), hojeISO());
      blocoCasal = `
      <section class="cartao destaque-amor"><div class="titulo-cartao"><h2>♡ Hoje para vocês</h2>${estrelas(hc.nota)}</div>
        <p>${hc.texto}</p>
        ${hc.transitos.length ? `<ul class="lista-transitos">${hc.transitos.map(item).join("")}</ul>` : ""}</section>
      <section class="cartao"><h2>✦ O mapa do casal</h2>
        <p class="sub">O mapa composto junta os dois mapas num só e mostra a relação como se ela fosse uma terceira pessoa.</p>
        <div class="roda-wrap">${rodaSVG(comp)}</div>
        <p><b>Sol do casal em ${SIGNOS[sg("sol")].nome}.</b> ${COMPOSTO_SOL[sg("sol")]}</p>
        <p><b>Lua do casal em ${SIGNOS[sg("lua")].nome}:</b> o clima emocional de vocês se expressa ${SIGNOS[sg("lua")].estilo}.</p>
        <p><b>Vênus do casal em ${SIGNOS[sg("venus")].nome}:</b> o romance entre vocês acontece ${SIGNOS[sg("venus")].estilo}.</p>
        <p><b>Marte do casal em ${SIGNOS[sg("marte")].nome}:</b> o desejo e as brigas aparecem ${SIGNOS[sg("marte")].estilo}.</p>
        ${comp.casas ? `<p class="sub">Ascendente do casal em ${SIGNOS[signo(comp.casas.asc).signo].nome}: é assim que os outros enxergam vocês juntos.</p>` : `<p class="sub">Com a hora de nascimento dos dois, o mapa do casal também mostra o ascendente e as casas.</p>`}
      </section>`;
    }

    res.innerHTML = `
      <section class="cartao resultado">${anel(r.total)}
        <h2>${esc(A.nome)} ${M.icone} ${esc(B.nome)}</h2><p class="sub">${M.nome}</p><p>${r.resumo}</p>
        <button class="btn sec" id="compartilhar">↗ Compartilhar</button></section>
      <section class="cartao"><div class="barras">${Object.values(r.categorias).map((c) => `<div class="barra cat"><span>${c.icone} ${c.nome}</span><i style="width:${c.nota}%"></i><b>${c.nota}%</b></div>`).join("")}</div></section>
      ${blocoCasal}
      ${r.fortes.length ? `<section class="cartao"><h2>O que une vocês</h2><ul class="lista-transitos">${r.fortes.map(item).join("")}</ul></section>` : ""}
      ${r.desafios.length ? `<section class="cartao"><h2>Onde pede cuidado</h2><ul class="lista-transitos">${r.desafios.map(item).join("")}</ul></section>` : ""}
      ${amor ? `<section class="cartao"><h2>${sigA.glifo} ${sigA.nome} + ${sigB.glifo} ${sigB.nome}</h2><p>${r.signos.texto}</p></section>` : ""}
      <section class="cartao"><details><summary>Todos os aspectos (${r.todos.length})</summary><ul class="lista-transitos">${r.todos.map(item).join("")}</ul></details></section>`;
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
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#2a1a5e"); g.addColorStop(1, "#0d0a22");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const brilho = ctx.createRadialGradient(W * 0.8, 0, 0, W * 0.8, 0, 700);
  brilho.addColorStop(0, "#ff7aa844"); brilho.addColorStop(1, "#ff7aa800");
  ctx.fillStyle = brilho; ctx.fillRect(0, 0, W, H);
  // estrelas fixas (mesma posição sempre)
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.2 + rnd() * 0.6; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, rnd() * 2.2 + 0.4, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;

  const serif = '"Palatino Linotype", Palatino, Georgia, serif';
  const sans = 'system-ui, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2c46d"; ctx.font = `600 44px ${serif}`;
  ctx.fillText("✦ Astral", W / 2, 110);
  ctx.fillStyle = "#ece8ff"; ctx.font = `600 64px ${serif}`;
  quebrarLinhas(ctx, titulo, W - 140).slice(0, 2).forEach((l, i) => ctx.fillText(l, W / 2, 220 + i * 74));
  ctx.fillStyle = "#a9a2cf"; ctx.font = `36px ${sans}`;
  ctx.fillText(subtitulo, W / 2, 330);

  // anel com a nota
  const cx = W / 2, cy = 525, r = 150;
  ctx.lineWidth = 30; ctx.lineCap = "round";
  ctx.strokeStyle = "#ffffff1f"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  const ga = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ga.addColorStop(0, "#ff7aa8"); ga.addColorStop(1, "#f2c46d");
  ctx.strokeStyle = ga; ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * nota) / 100); ctx.stroke();
  ctx.fillStyle = "#ece8ff"; ctx.font = `700 120px ${serif}`;
  ctx.fillText(`${nota}%`, cx, cy + 42);

  ctx.font = `38px ${sans}`; ctx.fillStyle = "#ece8ff";
  const linhas = quebrarLinhas(ctx, resumo, W - 180).slice(0, 3);
  linhas.forEach((l, i) => ctx.fillText(l, W / 2, 770 + i * 50));

  let y = 770 + linhas.length * 50 + 50;
  ctx.textAlign = "left";
  for (const [nome, v] of categorias) {
    ctx.fillStyle = "#a9a2cf"; ctx.font = `32px ${sans}`;
    ctx.fillText(nome, 120, y);
    ctx.textAlign = "right"; ctx.fillStyle = "#ece8ff"; ctx.font = `600 32px ${sans}`;
    ctx.fillText(`${v}%`, W - 120, y); ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff1f"; ctx.fillRect(120, y + 16, W - 240, 14);
    const gb = ctx.createLinearGradient(120, 0, W - 120, 0);
    gb.addColorStop(0, "#ff7aa8"); gb.addColorStop(1, "#f2c46d");
    ctx.fillStyle = gb; ctx.fillRect(120, y + 16, ((W - 240) * v) / 100, 14);
    y += 72;
  }
  ctx.textAlign = "center"; ctx.fillStyle = "#a9a2cf"; ctx.font = `30px ${sans}`;
  ctx.fillText("Calculado com o céu real · Astral", W / 2, H - 45);
  return new Promise((ok) => cv.toBlob(ok, "image/png"));
}

async function compartilhar(botao, dados) {
  const rotulo = botao.textContent;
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
    botao.disabled = false; botao.textContent = rotulo;
  }
}

function anel(n) {
  const c = 2 * Math.PI * 52;
  return `<svg class="anel" viewBox="0 0 120 120" aria-label="${n}% de compatibilidade">
    <circle cx="60" cy="60" r="52" class="anel-fundo"/>
    <circle cx="60" cy="60" r="52" class="anel-valor" stroke-dasharray="${(c * n) / 100} ${c}" transform="rotate(-90 60 60)"/>
    <text x="60" y="68">${n}%</text></svg>`;
}

// ---------- tela: céu (calendário do mês) ----------
let mesVisto = null;
function telaCeu() {
  const tz = fusoLocal();
  if (!mesVisto) { const d = new Date(); mesVisto = [d.getFullYear(), d.getMonth() + 1]; }
  const [ano, mes] = mesVisto;
  const { eventos, dias, retrogrados } = mesDoCeu(ano, mes, tz);
  const nomeMes = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const hoje = hojeISO();
  const quando = (t) => new Date(t).toLocaleString("pt-BR", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const vazios = dias[0].semana;

  $app.innerHTML = `
    <section class="cabeca-dia"><div class="navdia">
      <button data-mes="-1" aria-label="Mês anterior">‹</button>
      <div><h1>${cap(nomeMes)}</h1><p class="fase">Calendário do céu</p></div>
      <button data-mes="1" aria-label="Próximo mês">›</button></div></section>
    <section class="cartao"><h2>Lua dia a dia</h2>
      <div class="calendario">
        ${["D", "S", "T", "Q", "Q", "S", "S"].map((d) => `<span class="dsem">${d}</span>`).join("")}
        ${"<span></span>".repeat(vazios)}
        ${dias.map((d) => {
          const iso = `${ano}-${String(mes).padStart(2, "0")}-${String(d.dia).padStart(2, "0")}`;
          return `<div class="cdia ${iso === hoje ? "hoje" : ""}" title="Lua em ${SIGNOS[d.luaSigno].nome}"><b>${d.dia}</b><span>${iconeFase(d.fase)}</span><small>${SIGNOS[d.luaSigno].glifo}</small></div>`;
        }).join("")}
      </div>
      <p class="sub">Cada dia mostra a fase e o signo da Lua ao meio-dia.</p></section>
    ${retrogrados.length ? `<section class="cartao aviso"><p>℞ Retrógrados neste mês: <b>${retrogrados.join(", ")}</b>.</p></section>` : ""}
    <section class="cartao"><h2>Eventos do mês</h2>
      ${eventos.length ? `<ul class="eventos">${eventos.map((e) => `<li class="ev-${e.tipo}"><span class="ev-ic">${e.icone}</span><div><b>${e.titulo}</b><small>${quando(e.t)}</small><p>${e.texto}</p></div></li>`).join("")}</ul>` : `<p class="sub">Nenhum evento.</p>`}
    </section>`;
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
  $app.innerHTML = `<section class="intro"><h1>Perfis</h1><p>Os dados ficam só neste aparelho.</p></section>
    ${estado.perfis.length ? `<section class="cartao"><ul class="perfis">${estado.perfis.map((p) => {
      const s = SIGNOS[signoSolar(p)];
      return `<li><div><b>${esc(p.nome)}</b> ${p.id === estado.principal ? `<span class="selo">principal</span>` : ""}<small>${s.glifo} ${s.nome} · ${dataCurta(p.data)} · ${esc(p.local.nome)}</small></div>
        <div class="acoes-perfil"><a class="btn sec peq" href="#mapa/${p.id}">Mapa</a>
        ${p.id !== estado.principal ? `<button class="btn sec peq" data-principal="${p.id}">Tornar principal</button>` : ""}
        <button class="btn perigo peq" data-excluir="${p.id}">Excluir</button></div></li>`;
    }).join("")}</ul></section>` : `<section class="cartao vazio"><p>Nenhum perfil ainda.</p></section>`}
    <a class="btn" href="#mapa/novo">+ Adicionar pessoa</a>`;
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
