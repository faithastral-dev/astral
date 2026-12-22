// Desenho da roda do mapa astral em SVG.
import { norm, aspectos } from "./astro.js";
import { SIGNOS, PLANETAS } from "./textos.js";

const C = 200;
const R_EXT = 194, R_ZOD = 162, R_CASA = 142, R_ASP = 92;
const COR_ELEM = { fogo: "#ff7a59", terra: "#9ccf6a", ar: "#ffd36e", água: "#6ab8ff" };

const fmt = (n) => n.toFixed(1);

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

  let s = `<svg class="roda" viewBox="0 0 400 400" role="img" aria-label="Roda do mapa astral">`;
  s += `<circle class="r-fundo" cx="${C}" cy="${C}" r="${R_EXT}"/>`;

  // Faixa do zodíaco
  SIGNOS.forEach((sg, i) => {
    s += arco(R_ZOD, R_EXT, i * 30, i * 30 + 30, COR_ELEM[sg.elemento] + "22");
    s += linha(R_ZOD, R_EXT, i * 30, "r-div");
    s += texto((R_ZOD + R_EXT) / 2, i * 30 + 15, sg.glifo, "r-signo");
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
  const MIN = 9;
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
    s += texto(R_CASA - 22, p.pos, PLANETAS[p.id].glifo, `r-planeta p-${p.id}`);
    if (p.retro) s += texto(R_CASA - 36, p.pos, "℞", "r-retro");
  }
  s += `</svg>`;
  return s;
}
