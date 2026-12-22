// Busca de cidades e conversão de horário local para UTC.
// Geocodificação: API pública e gratuita do Open-Meteo (sem chave).
// Fuso histórico (inclusive horário de verão antigo do Brasil): base de fusos do
// próprio navegador, via Intl.

const URL_BUSCA = "https://geocoding-api.open-meteo.com/v1/search";

/** Procura cidades pelo nome. Devolve [{ nome, detalhe, lat, lon, tz }]. */
export async function buscarCidades(texto, sinal) {
  const q = texto.trim();
  if (q.length < 2) return [];
  const url = `${URL_BUSCA}?name=${encodeURIComponent(q)}&count=8&language=pt&format=json`;
  const r = await fetch(url, { signal: sinal });
  if (!r.ok) throw new Error("Falha na busca de cidades (" + r.status + ")");
  const dados = await r.json();
  return (dados.results || [])
    .filter((c) => c.timezone)
    .map((c) => ({
      nome: c.name,
      detalhe: [c.admin1, c.country].filter(Boolean).join(", "),
      lat: c.latitude,
      lon: c.longitude,
      tz: c.timezone,
    }));
}

/** Diferença, em minutos, entre o horário local de um fuso e o UTC num instante. */
export function deslocamentoMin(utcMs, tz) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  const comoUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((comoUtc - Math.floor(utcMs / 1000) * 1000) / 60000);
}

/**
 * Converte data e hora locais de um fuso IANA para milissegundos UTC.
 * data: "AAAA-MM-DD"; hora: "HH:MM".
 */
export function localParaUtc(data, hora, tz) {
  const [y, m, d] = data.split("-").map(Number);
  const [h, mi] = (hora || "12:00").split(":").map(Number);
  const ingenuo = Date.UTC(y, m - 1, d, h, mi);
  let off = deslocamentoMin(ingenuo, tz);
  let utc = ingenuo - off * 60000;
  const off2 = deslocamentoMin(utc, tz);
  if (off2 !== off) utc = ingenuo - off2 * 60000;
  return utc;
}

/** Fuso do aparelho (para o horóscopo do dia). */
export const fusoLocal = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo";
