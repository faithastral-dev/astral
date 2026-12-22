// O suspense antes do retrato: a pessoa segura o coração, o mapa é lido ponto a ponto,
// os olhos aparecem primeiro e o rosto só surge quando ela pede.
import { camadas, LARG, ALT } from "./retrato.js";

const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const suave = (t) => t * t * (3 - 2 * t);
const novo = () => Object.assign(document.createElement("canvas"), { width: LARG, height: ALT });

/** Anima de 0 a 1 em ms, com relógio próprio para não travar se a aba perder o foco. */
function anima(ms, quadro, vivo) {
  return new Promise((ok) => {
    const t0 = performance.now();
    const passo = () => {
      const t = Math.min(1, (performance.now() - t0) / ms);
      if (!vivo()) return ok();
      quadro(t);
      if (t < 1) setTimeout(passo, 33); else ok();
    };
    passo();
  });
}

/** Mostra uma camada através de uma mancha macia que cresce. */
function mancha(ctx, apoio, camada, x, y, raio) {
  const a = apoio.getContext("2d");
  a.globalCompositeOperation = "source-over"; a.clearRect(0, 0, LARG, ALT); a.drawImage(camada, 0, 0);
  const g = a.createRadialGradient(x, y, Math.max(0, raio * 0.55), x, y, Math.max(1, raio));
  g.addColorStop(0, "#000"); g.addColorStop(1, "#0000");
  a.globalCompositeOperation = "destination-in"; a.fillStyle = g; a.fillRect(0, 0, LARG, ALT);
  ctx.drawImage(apoio, 0, 0);
}

/**
 * Abre o ritual em tela cheia. Resolve quando o rosto está pronto, quando a pessoa pula ou quando sai da tela.
 * passos: [{ fonte, texto }], lidos do mapa. idade: "Entre 28 e 38 anos".
 */
export function ritual({ tracos, passos, idade, titulo, coracao }) {
  const el = document.createElement("div");
  el.className = "ritual"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Revelando a sua alma gêmea");
  el.innerHTML = `<button class="ritual-pular" type="button">Pular</button>
    <div class="ritual-palco"></div><div class="ritual-fala" aria-live="polite"></div><div class="ritual-pe"></div>`;
  document.body.append(el); document.body.classList.add("em-ritual");
  const palco = el.querySelector(".ritual-palco"), fala = el.querySelector(".ritual-fala"), pe = el.querySelector(".ritual-pe");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vivo = true, fim;
  const acabou = new Promise((ok) => { fim = ok; });
  const fechar = () => {
    if (!vivo) return;
    vivo = false; el.classList.add("saindo"); document.body.classList.remove("em-ritual");
    removeEventListener("hashchange", fechar); removeEventListener("keydown", tecla);
    setTimeout(() => el.remove(), 600); fim();
  };
  const tecla = (e) => { if (e.key === "Escape") fechar(); };
  addEventListener("hashchange", fechar); addEventListener("keydown", tecla);
  el.querySelector(".ritual-pular").addEventListener("click", fechar);
  const diz = async (html, ms) => {
    if (!vivo) return;
    fala.innerHTML = `<div class="ritual-linha">${html}</div>`;
    await espera(calmo ? Math.min(ms, 900) : ms);
  };
  const toque = (texto) => new Promise((ok) => {
    pe.innerHTML = `<button type="button" class="btn rosa ritual-ver">${texto}</button>`;
    const b = pe.firstChild; b.focus({ preventScroll: true });
    b.addEventListener("click", () => { pe.innerHTML = ""; ok(); });
    acabou.then(ok);
  });

  (async () => {
    // 1. segurar o coração
    palco.innerHTML = `<button type="button" class="ritual-coracao" aria-label="Segure para começar"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="anda" cx="60" cy="60" r="54" pathLength="1"/></svg>${coracao}</button>`;
    fala.innerHTML = `<div class="ritual-linha"><h2>Pense em quem você quer encontrar</h2><p>Segure o coração até o círculo se fechar.</p></div>`;
    const bt = palco.firstChild, anel = bt.querySelector(".anda");
    bt.focus({ preventScroll: true });
    await new Promise((ok) => {
      let segura = false, p = 0, antes = performance.now();
      const liga = (e) => { if (e.type === "keydown" && ![" ", "Enter"].includes(e.key)) return; e.preventDefault(); segura = true; bt.classList.add("seguro"); };
      const solta = () => { segura = false; bt.classList.remove("seguro"); };
      bt.addEventListener("pointerdown", liga); bt.addEventListener("keydown", liga);
      for (const n of ["pointerup", "pointercancel", "pointerleave", "keyup", "blur"]) bt.addEventListener(n, solta);
      bt.addEventListener("contextmenu", (e) => e.preventDefault());
      const passo = () => {
        const agora = performance.now(), d = agora - antes; antes = agora;
        if (!vivo) return ok();
        p = Math.max(0, Math.min(1, p + (segura ? d / 2600 : -d / 1800)));
        anel.style.strokeDashoffset = 1 - p; bt.style.setProperty("--p", p);
        if (p >= 1) { navigator.vibrate?.(40); return ok(); }
        setTimeout(passo, 33);
      };
      passo();
    });
    if (!vivo) return;

    // 2. o mapa é lido, um ponto por vez
    palco.innerHTML = `<div class="ritual-ceu">${passos.map((_, i) => `<i style="--i:${i};--n:${passos.length}"></i>`).join("")}<b></b></div>`;
    const estrelas = palco.querySelectorAll("i");
    let c = null;
    for (let i = 0; i < passos.length; i++) {
      estrelas[i].classList.add("acesa");
      await diz(`<small>${passos[i].fonte}</small><h2>${passos[i].texto}</h2>`, 2100);
      if (!vivo) return;
      if (i === 1) c = camadas(tracos); // o cálculo pesado acontece com a frase já na tela
    }
    c ||= camadas(tracos);
    await diz("<h2>Espera.</h2>", 1500);
    if (!vivo) return;

    // 3. só os olhos
    palco.innerHTML = `<div class="moldura grande ritual-papel"></div>`;
    const cv = novo(), ctx = cv.getContext("2d"), apoio = novo();
    cv.className = "retrato"; palco.firstChild.append(cv);
    const base = (guia, olhos) => { ctx.globalAlpha = 1; ctx.drawImage(c.papel, 0, 0); ctx.globalAlpha = guia; ctx.drawImage(c.guia, 0, 0); ctx.globalAlpha = olhos; ctx.drawImage(c.olhos, 0, 0); ctx.globalAlpha = 1; };
    fala.innerHTML = "";
    await anima(calmo ? 300 : 1500, (t) => base(suave(t), 0), () => vivo);
    await anima(calmo ? 300 : 2600, (t) => base(1, suave(t)), () => vivo);
    await diz("<h2>Tem alguém olhando para você.</h2>", 1900);
    if (!vivo) return;
    await toque("Revelar o rosto");
    if (!vivo) return;

    // 4. o rosto surge a partir do olhar; o cabelo desce por último
    fala.innerHTML = `<div class="ritual-linha"><small>Fique olhando</small><h2>O rosto está se formando</h2></div>`;
    const cx = LARG / 2, cy = ALT * 0.485;
    await anima(calmo ? 500 : 6200, (t) => { base(1 - suave(t) * 0.9, 1); ctx.globalAlpha = Math.min(1, 0.35 + t); mancha(ctx, apoio, c.tom, cx, cy, 40 + suave(t) * LARG * 1.3); ctx.globalAlpha = 1; ctx.drawImage(c.olhos, 0, 0); }, () => vivo);
    if (!vivo) return;
    fala.innerHTML = `<div class="ritual-linha"><small>Idade aproximada</small><h2>${idade}</h2></div>`;
    await anima(calmo ? 500 : 4200, (t) => {
      ctx.globalAlpha = 1; ctx.drawImage(c.papel, 0, 0); ctx.drawImage(c.tom, 0, 0); ctx.drawImage(c.olhos, 0, 0);
      ctx.globalAlpha = suave(Math.min(1, t * 2)); ctx.drawImage(c.detalhes, 0, 0); ctx.globalAlpha = 1;
      mancha(ctx, apoio, c.cabelo, cx, -40, 60 + suave(t) * ALT * 2.1);
    }, () => vivo);
    if (!vivo) return;
    navigator.vibrate?.([30, 60, 30]);
    await diz(`<h2>${titulo}</h2>`, 1700);
    await toque("Conhecer essa pessoa");
    fechar();
  })();
  return acabou;
}
