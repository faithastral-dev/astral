# Astral: horóscopo, mapa astral e compatibilidade amorosa

**No ar:** https://faithastral-dev.github.io/astral/

App web instalável (PWA), sem dependências e sem servidor próprio. Funciona no celular e no PC. No celular, abra o endereço e toque em "Adicionar à tela inicial".

## O que faz

- **Hoje**: horóscopo do dia por signo, com amor em destaque, notas de trabalho e energia, fase da Lua e avisos de retrógrados. Com um perfil salvo, mostra também os trânsitos do dia sobre o seu mapa.
- **Mapa**: mapa astral completo a partir de data, hora e cidade de nascimento. Inclui roda em SVG, planetas, casas (Placidus), elementos, aspectos e interpretações. O foco está no amor: Vênus, Marte e a casa 7.
- **Casal**: sinastria entre dois mapas, com nota geral e notas para atração, emoção, comunicação e futuro. Também tem um teste rápido só pelos signos.
- **Perfis**: as pessoas ficam salvas só no aparelho, no `localStorage`.

## Como funciona

| Arquivo | Papel |
|---|---|
| `js/astro.js` | Posições dos planetas pelo método de Paul Schlyter (erro de cerca de 1' frente às efemérides), casas Placidus e aspectos |
| `js/geo.js` | Busca de cidades na API gratuita do Open-Meteo e conversão de fuso histórico com `Intl` (inclui o horário de verão antigo do Brasil) |
| `js/horoscopo.js` | Horóscopo do dia gerado a partir do céu real: Lua, Vênus e Marte por casa solar |
| `js/sinastria.js` | Compatibilidade amorosa |
| `js/textos.js` | Todos os textos em pt-BR |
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
