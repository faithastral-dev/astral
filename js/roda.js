// Desenho da roda do mapa astral em SVG.
import { norm, aspectos } from "./astro.js";
import { SIGNOS, PLANETAS } from "./textos.js";

const C = 200;
const R_EXT = 194, R_ZOD = 162, R_CASA = 142, R_ASP = 92;
const COR_ELEM = { fogo: "#ff7a59", terra: "#9ccf6a", ar: "#ffd36e", água: "#6ab8ff" };

const fmt = (n) => n.toFixed(1);
let contador = 0;

export function rodaSVG(mapa) {
  const asc0 = mapa.casas ? mapa.casas.asc : 0;
  const ang = (lon) => (180 + (lon - asc0)) * (Math.PI / 180);
  const pt = (r, lon) => [C + r * Math.cos(ang(lon)), C - r * Math.sin(ang(lon))];
  const linha = (r1, r2, lon, cls) => {
    const [x1, y1] = pt(r1, lon), [x2, y2] = pt(r2, lon);
    return `<line class="${cls}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
  };
  const texto = (r, lon, t, cls) => {
    const [x, y] = pt(r, lon);
    return `<text class="${cls}" x="${fmt(x)}" y="${fmt(y)}">${t}</text>`;
  };
  const arco = (r1, r2, a, b, fill) => {
    const [x1, y1] = pt(r2, a), [x2, y2] = pt(r2, b), [x3, y3] = pt(r1, b), [x4, y4] = pt(r1, a);
    // Ângulo crescente = sentido anti-horário na tela (sweep 0).
    return `<path d="M${fmt(x1)} ${fmt(y1)} A${r2} ${r2} 0 0 0 ${fmt(x2)} ${fmt(y2)} L${fmt(x3)} ${fmt(y3)} A${r1} ${r1} 0 0 1 ${fmt(x4)} ${fmt(y4)}Z" fill="${fill}"/>`;
  };

  const id = "rd" + (contador++);
  let s = `<svg class="roda" viewBox="-6 -6 412 412" role="img" aria-label="Roda do mapa astral">
  <defs>
    <radialGradient id="${id}f" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2a1b6b"/><stop offset=".7" stop-color="#160e3d"/><stop offset="1" stop-color="#0c0726"/></radialGradient>
    <radialGradient id="${id}c" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f2c66d22"/><stop offset="1" stop-color="#f2c66d00"/></radialGradient>
    <filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    .roda .r-div{stroke:#ffffff26;stroke-width:.8}
    .roda .r-grau{stroke:#ffffff40;stroke-width:.6}
    .roda .r-anel{fill:none;stroke:#f2c66d66;stroke-width:1}
    .roda .r-anel.fino{stroke:#ffffff1f}
    .roda .r-cusp{stroke:#ffffff26;stroke-width:.7}
    .roda .r-cusp.forte{stroke:#f2c66dcc;stroke-width:1.3}
    .roda .r-num{fill:#7d76a3;font:600 8.5px Manrope,sans-serif}
    .roda .r-eixo{fill:#f2c66d;font:800 9px Manrope,sans-serif}
    .roda .r-signo{font-size:17px}
    .roda .r-asp{stroke-width:1.1}
    .roda .r-asp.harmonia{stroke:#6cb4ff}
    .roda .r-asp.tensao{stroke:#ff6b7d}
    .roda .r-marca{stroke:#f2c66d;stroke-width:1.4}
    .roda .r-guia{stroke:#ffffff22;stroke-width:.6}
    .roda .r-planeta{fill:#fff4d6;font-size:20px}
    .roda .r-ponto{fill:#f2c66d}
    .roda .r-retro{fill:#ff6b7d;font:700 7.5px Manrope,sans-serif}
  </style>`;
  s += `<circle cx="${C}" cy="${C}" r="${R_EXT + 4}" fill="none" stroke="#f2c66d33" stroke-width="1"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${R_EXT}" fill="url(#${id}f)"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${R_ASP}" fill="url(#${id}c)"/>`;

  // Faixa do zodíaco
  SIGNOS.forEach((sg, i) => {
    s += arco(R_ZOD, R_EXT, i * 30, i * 30 + 30, COR_ELEM[sg.elemento] + "2a");
    s += linha(R_ZOD, R_EXT, i * 30, "r-div");
    const [x, y] = pt((R_ZOD + R_EXT) / 2, i * 30 + 15);
    s += `<text class="r-signo" x="${fmt(x)}" y="${fmt(y)}" fill="${COR_ELEM[sg.elemento]}">${sg.glifo}</text>`;
  });
  for (let g = 0; g < 360; g += 5) s += linha(R_ZOD, R_ZOD + (g % 10 === 0 ? 5 : 3), g, "r-grau");
  s += `<circle class="r-anel" cx="${C}" cy="${C}" r="${R_EXT}"/><circle class="r-anel" cx="${C}" cy="${C}" r="${R_ZOD}"/>`;
  s += `<circle class="r-anel fino" cx="${C}" cy="${C}" r="${R_ASP}"/>`;

  // Casas
  if (mapa.casas) {
    const cs = mapa.casas.cusps;
    cs.forEach((c, i) => {
      const forte = i % 3 === 0;
      s += linha(R_ASP, forte ? R_EXT + 4 : R_ZOD, c, forte ? "r-cusp forte" : "r-cusp");
      const meio = c + norm(cs[(i + 1) % 12] - c) / 2;
      s += texto(R_ASP + 10, meio, String(i + 1), "r-num");
    });
    s += texto(R_EXT - 4, mapa.casas.asc + 4, "AC", "r-eixo");
    s += texto(R_EXT - 4, mapa.casas.mc + 4, "MC", "r-eixo");
  }

  // Aspectos (sem conjunções, que ficam visíveis pela proximidade)
  const pts = mapa.planetas.filter((p) => p.id !== "nodo");
  for (const a of aspectos(pts)) {
    if (a.aspecto.natureza === "fusao") continue;
    const p1 = pts.find((p) => p.id === a.a), p2 = pts.find((p) => p.id === a.b);
    const [x1, y1] = pt(R_ASP, p1.lon), [x2, y2] = pt(R_ASP, p2.lon);
    s += `<line class="r-asp ${a.aspecto.natureza}" style="opacity:${(0.35 + 0.6 * a.forca).toFixed(2)}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
  }

  // Planetas com afastamento para não sobrepor
  const ordem = mapa.planetas.map((p) => ({ id: p.id, lon: p.lon, pos: p.lon, retro: p.retro })).sort((a, b) => a.lon - b.lon);
  const MIN = 11;
  for (let it = 0; it < 60; it++) {
    let mexeu = false;
    for (let i = 0; i < ordem.length; i++) {
      const a = ordem[i], b = ordem[(i + 1) % ordem.length];
      const d = norm(b.pos - a.pos);
      if (d < MIN && ordem.length > 1) {
        const ajuste = (MIN - d) / 2;
        a.pos = norm(a.pos - ajuste); b.pos = norm(b.pos + ajuste);
        mexeu = true;
      }
    }
    if (!mexeu) break;
  }
  for (const p of ordem) {
    s += linha(R_ZOD - 6, R_ZOD, p.lon, "r-marca");
    const [x1, y1] = pt(R_ZOD - 6, p.lon), [x2, y2] = pt(R_CASA - 12, p.pos);
    s += `<line class="r-guia" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
    const [xa, ya] = pt(R_ASP, p.lon);
    s += `<circle class="r-ponto" cx="${fmt(xa)}" cy="${fmt(ya)}" r="1.8"/>`;
    const [xp, yp] = pt(R_CASA - 22, p.pos);
    s += `<text class="r-planeta p-${p.id}" x="${fmt(xp)}" y="${fmt(yp)}" filter="url(#${id}g)">${PLANETAS[p.id].glifo}</text>`;
    if (p.retro) s += texto(R_CASA - 36, p.pos, "℞", "r-retro");
  }
  s += `</svg>`;
  return s;
}
