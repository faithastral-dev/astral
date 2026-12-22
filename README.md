# Astral: alma gêmea, mapa astral e horóscopo

**No ar:** https://faithastral-dev.github.io/astral/

App web instalável (PWA), sem dependências e sem servidor próprio. Funciona no celular e no PC. No celular, abra o endereço e toque em "Adicionar à tela inicial".

## O que faz

- **Alma gêmea** (`#alma`): retrato desenhado no próprio aparelho a partir do mapa (casa 7, Vênus, Lua e Marte), com suspense antes da revelação, intervalo aproximado de idade (10 anos), 12 capítulos sobre a personalidade, onde pode aparecer, os dias mais fortes e o sinal do dia. É um retrato simbólico: o mesmo mapa dá sempre o mesmo desenho.
- **Hoje**: o dia contado como capítulo (manchete, momento com hora, virada e o que vem depois), com leitura do dia, da semana e do mês, áreas da vida, arco do amor e avisos de retrógrados e de Lua fora de curso. Com um perfil salvo, usa as casas do mapa e mostra os trânsitos pessoais.
- **Melhores dias para o amor** (`#amor` e `#amor/casal`): ranking dos próximos 30 dias, com o motivo de cada um.
- **Mapa**: mapa astral completo a partir de data, hora e cidade de nascimento, com roda, planetas, casas (Placidus), elementos, aspectos e interpretações. Daqui saem o **Relatório do Amor** (`#relatorio/<id>`) e o **Guia do Ano**, com revolução solar (`#ano/<id>`).
- **Casal**: sinastria nos modos amor, amizade, família e trabalho, mapa composto e o dia do casal. Também tem um teste rápido só pelos signos.
- **Céu**: calendário do mês com fases, signo da Lua, eclipses, Lua fora de curso, ingressos e retrógrados.
- **Perfis** (no canto de cima): as pessoas ficam salvas só no aparelho, no `localStorage`, e podem ser editadas.

O premium está desligado: tudo é livre. Para ligar os trechos fechados, mude `PREMIUM_LIGADO` para `true` em `js/app.js`. Ainda não há pagamento.

## Como funciona

| Arquivo | Papel |
|---|---|
| `js/astro.js` | Posições dos planetas pelo método de Paul Schlyter (erro de cerca de 1' frente às efemérides), casas Placidus e aspectos |
| `js/geo.js` | Busca de cidades na API gratuita do Open-Meteo e conversão de fuso histórico com `Intl` (inclui o horário de verão antigo do Brasil) |
| `js/calendario.js` | Fases, eclipses, ingressos, estações e Lua fora de curso |
| `js/horoscopo.js` | Horóscopo do dia a partir do céu real, pelas casas do mapa ou pelas casas solares |
| `js/previsoes.js` | Semana e mês, melhores dias para o amor, Relatório do Amor e Guia do Ano |
| `js/narrativa.js` | Monta a história: capítulo do dia, arco do amor, atos e "continua" |
| `js/sinastria.js` | Compatibilidade e mapa composto |
| `js/alma.js` | Tira do mapa os traços do retrato e a leitura da alma gêmea |
| `js/retrato.js` | Pinta o retrato em lápis de cor: relevo do rosto iluminado ponto a ponto, mais olhos, cabelo e barba fio a fio |
| `js/ritual.js` | O suspense antes do retrato: segurar o coração, leitura do mapa, olhos e rosto |
| `js/textos.js`, `js/textos-amor.js`, `js/textos-historia.js`, `js/textos-alma.js`, `js/textos-leitura.js` | Todos os textos em pt-BR |
| `js/roda.js` | Desenho da roda do mapa |
| `js/app.js` | Telas e navegação |
| `sw.js` | Funcionamento offline. **Aumente `VERSAO` ao publicar mudanças.** |

## Rodar e testar

```powershell
python -m http.server 5173
```

Depois, abra http://localhost:5173.

```powershell
npm test
```

Para gerar os ícones de novo:

```powershell
python tools/gerar-icones.py
```

## Publicar

O app está no GitHub Pages (repositório `faithastral-dev/astral`, branch `main`, pasta raiz). Para atualizar:

1. Aumente `VERSAO` em `sw.js`.
2. Faça o commit e o `git push`.

O Pages republica em cerca de 1 minuto.
