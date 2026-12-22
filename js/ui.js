// Componentes visuais: ícones, Lua na fase real, anéis de nota, avatares e medalhões.
import { SIGNOS } from "./textos.js";

const P = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const ICONES = {
  sol: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,
  lua: `<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>`,
  mapa: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21"/>`,
  coracao: `<path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7.2 3.8 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.4 0 5.6 3.2 4.4 6.6C19.5 15.4 12 20 12 20z"/>`,
  pessoa: `<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>`,
  maleta: `<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18"/>`,
  raio: `<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>`,
  estrela: `<path d="M12 2.5l2.6 6.2 6.7.5-5.1 4.4 1.6 6.5L12 16.6 6.2 20.1l1.6-6.5-5.1-4.4 6.7-.5z"/>`,
  brilho: `<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/><path d="M19 3v3M17.5 4.5h3"/>`,
  check: `<path d="M5 12.5l4.5 4.5L19 7.5"/>`,
  x: `<path d="M6 6l12 12M18 6 6 18"/>`,
  seta: `<path d="M9 5l7 7-7 7"/>`,
  voltar: `<path d="M15 5l-7 7 7 7"/>`,
  compartilhar: `<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/>`,
  mais: `<path d="M12 5v14M5 12h14"/>`,
  calendario: `<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>`,
  alerta: `<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>`,
  sorte: `<path d="M12 12c-2-4.5-7-4-7-.5S9.5 16 12 12zM12 12c4.5-2 4-7 .5-7S8 9.5 12 12zM12 12c2 4.5 7 4 7 .5S14.5 8 12 12zM12 12c-4.5 2-4 7-.5 7s3.5-4.5.5-7z"/>`,
  lixo: `<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>`,
  casa: `<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>`,
  amigos: `<circle cx="9" cy="8.5" r="3.5"/><circle cx="17" cy="9.5" r="2.7"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M15.5 14.6c3 0 5.2 1.6 6 4.4"/>`,
  lapis: `<path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z"/><path d="M14.5 6l3.5 3.5"/>`,
  olho: `<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`,
};

export const icone = (nome, cls = "") =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" ${P}>${ICONES[nome] || ""}</svg>`;

/** Hemisfério sul pelo fuso (no sul a Lua crescente aparece iluminada à esquerda). */
export function hemisferioSul(tz = "") {
  return /America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Noronha|Argentina|Santiago|Montevideo|Asuncion|La_Paz|Lima)|Australia|Pacific\/Auckland|Africa\/(Johannesburg|Maputo|Luanda|Harare)/.test(tz);
}

let idLua = 0;
/** Desenho da Lua na fase real. angulo: 0 = nova, 180 = cheia. */
export function luaSVG(angulo, tamanho = 64, sul = false) {
  const r = 46, id = "lg" + idLua++;
  const a = ((angulo % 360) + 360) % 360;
  const k = (1 - Math.cos((a * Math.PI) / 180)) / 2; // fração iluminada
  const rx = Math.abs(1 - 2 * k) * r;
  const crescente = a < 180;
  // parte iluminada: semicírculo do lado aceso + terminador (elipse)
  const lado = crescente ? 1 : 0;
  const bojo = (crescente ? k < 0.5 : k >= 0.5) ? 0 : 1;
  const d = k < 0.005 ? "" : k > 0.995
    ? `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`
    : `M0 ${-r}A${r} ${r} 0 0 ${lado} 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${bojo} 0 ${-r}Z`;
  return `<svg class="lua-svg" width="${tamanho}" height="${tamanho}" viewBox="-60 -60 120 120" aria-hidden="true">
    <defs>
      <radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f3e6c4"/><stop offset="1" stop-color="#cdb98f"/></radialGradient>
      <filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <circle r="${r}" fill="#ffffff10"/>
    <g ${sul ? 'transform="scale(-1 1)"' : ""}>
      ${d ? `<path d="${d}" fill="#f6e7bd" opacity=".55" filter="url(#${id}b)"/><path d="${d}" fill="url(#${id})"/>` : ""}
    </g>
    <circle r="${r}" fill="none" stroke="#ffffff22" stroke-width="1"/>
    <g fill="#00000012"><circle cx="-14" cy="-10" r="7"/><circle cx="12" cy="14" r="9"/><circle cx="18" cy="-18" r="4"/><circle cx="-18" cy="20" r="4"/></g>
  </svg>`;
}

/** Anel de progresso (0–100). */
export function anel(valor, { tamanho = 120, espessura = 9, rotulo = "", cls = "", contar = true } = {}) {
  const r = 50 - espessura / 2 - 1;
  const c = 2 * Math.PI * r;
  const id = "ga" + idLua++;
  return `<div class="anel ${cls}" style="width:${tamanho}px;height:${tamanho}px">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--rosa)"/><stop offset="1" stop-color="var(--ouro)"/></linearGradient></defs>
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="#ffffff14" stroke-width="${espessura}"/>
      <circle class="anel-arco" cx="50" cy="50" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${espessura}" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}" data-alvo="${(c * (1 - valor / 100)).toFixed(1)}" transform="rotate(-90 50 50)"/>
    </svg>
    <div class="anel-centro"><b ${contar ? `data-contar="${valor}"` : ""}>${contar ? 0 : valor}</b>${rotulo ? `<small>${rotulo}</small>` : ""}</div>
  </div>`;
}

/** Barrinhas de 1 a 5. */
export const pontos = (n) => `<span class="pontos" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;

const CORES_AVATAR = [["#ff6fa3", "#9b5cff"], ["#f6c66b", "#ff7a59"], ["#5cc8ff", "#6a5cff"], ["#7fdca4", "#2b9fb3"], ["#ff9a7a", "#d94a8c"], ["#b28cff", "#5b7cff"]];
export function avatar(nome, tamanho = 44) {
  let h = 0;
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [a, b] = CORES_AVATAR[h % CORES_AVATAR.length];
  const ini = nome.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  return `<span class="avatar" style="width:${tamanho}px;height:${tamanho}px;background:linear-gradient(135deg,${a},${b});font-size:${tamanho * 0.38}px">${ini}</span>`;
}

export const COR_ELEMENTO = { fogo: "#ff7a59", terra: "#8fd16a", ar: "#ffd36e", água: "#5cb8ff" };

/** Medalhão de signo: anel na cor do elemento com o glifo. */
export function medalhao(sig, tamanho = 56, cls = "") {
  const s = SIGNOS[sig];
  return `<span class="medalhao ${cls}" style="--el:${COR_ELEMENTO[s.elemento]};width:${tamanho}px;height:${tamanho}px;font-size:${tamanho * 0.44}px">${s.glifo}</span>`;
}

export const COR_HEX = {
  vermelho: "#e5484d", verde: "#3fbf7f", amarelo: "#f5c84c", prata: "#c9ced6", dourado: "#d4a64a", "azul-marinho": "#2f4b8f",
  rosa: "#ff7aa8", vinho: "#8e2843", roxo: "#8a5cff", cinza: "#8b8d98", "azul-turquesa": "#2ec4c9", lilás: "#c49bff",
};

/** Anima anéis e números depois de renderizar. */
export function animar(raiz = document) {
  requestAnimationFrame(() => {
    raiz.querySelectorAll(".anel-arco[data-alvo]").forEach((el) => { el.style.strokeDashoffset = el.dataset.alvo; });
    raiz.querySelectorAll("[data-contar]").forEach((el) => {
      const alvo = Number(el.dataset.contar);
      const t0 = performance.now(), dur = 900;
      const passo = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  });
}
