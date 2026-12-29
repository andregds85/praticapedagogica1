# Prática Pedagógica Interdisciplinar — A Informática no Espaço Escolar

Site de estudo estático (HTML, CSS e JavaScript puros, sem frameworks nem build) com o
conteúdo completo da aula pública **Prática Pedagógica Interdisciplinar: A Informática no
Espaço Escolar (FLD666)**, do canal *Cursos Uniasselvi — Ciências Exatas e da Terra*
(YouTube: `TBk_AMGzNP8`, 1h35min43s, publicado em 26/11/2025).

## O que o site oferece

- **Player integrado** do YouTube (carregado sob demanda via `youtube-nocookie.com`) com
  abertura em qualquer minuto a partir de capítulos e da transcrição.
- **Roteiro em 13 capítulos** temáticos com horários clicáveis.
- **Guia escrito completo** em dez blocos: abertura e avaliação, a história das colheres de
  cabo comprido, socialização e seus cinco formatos, Paulo Freire, acadêmicos e educadores
  brasileiros (Antonieta de Barros, Paulo Freire, Darcy Ribeiro, Anísio Teixeira),
  Maurice Tardif e os saberes docentes, LDB/BNCC/PPP (com autores do PPP e as atualizações
  da LDB em 2025 — Leis nº 15.231/2025 e nº 15.100/2025), BNCC e as dez competências gerais,
  a reflexão “se você fosse construir uma escola”, os quatro relatos de prática e o
  encerramento.
- **Caderno de rascunho** para a reflexão “minha escola ideal”, salvo no `localStorage`
  do próprio navegador.
- **Transcrição integral** (414 trechos), pesquisável sem diferenciar acentos e maiúsculas,
  filtrável por capítulo, com destaque dos termos e horários clicáveis.
- **Glossário** com 16 termos e **quiz** de 10 questões com feedback e placar.
- **Fontes, créditos e notas de edição**, com links para o vídeo, para os textos oficiais
  no Planalto e para os sites do MEC/INEP/CAPES.

## Estrutura

```text
index.html                  marcação semântica e conteúdo escrito completo
styles.css                  estilos, paleta, animações e responsividade
app.js                      player, capítulos, competências, glossário, transcrição, quiz e rascunho
assets/
  favicon.svg
  fonts/                    fontes self-hosted (Fraunces, Plus Jakarta Sans, IBM Plex Mono) e fonts.css
  js/data.js                dados do site (window.ROBO_SITE): capítulos, competências, glossário, quiz
  js/transcript-data.js     transcrição estruturada (window.ROBO_TRANSCRIPT): 414 blocos {t, c, x}
  video/thumb-maxres.jpg    miniatura usada na capa e no player
```

Não há etapa de build. O site funciona aberto diretamente pelo `index.html` ou servido por
qualquer servidor estático — por exemplo:

```powershell
python -m http.server 8000
# abra http://localhost:8000
```

## Edição de conteúdo

- **Capítulos, competências, glossário e quiz:** `assets/js/data.js`.
- **Transcrição:** `assets/js/transcript-data.js` — cada bloco tem `t` (segundos), `c`
  (id do capítulo) e `x` (texto).
- **Textos longos do guia:** `index.html`.
- **Cores, fontes e medidas:** variáveis CSS no início de `styles.css`.

Os ids de capítulo em `data.js` e em `transcript-data.js` devem permanecer iguais
(`abertura`, `socializacao`, `colheres`, `formatos`, `freire`, `educadores`, `documentos`,
`ldb`, `bncc`, `escola`, `relatos1`, `relatos2`, `encerramento`).

## Acessibilidade e desempenho

- Estrutura semântica com `lang="pt-BR"`, link “Pular para o conteúdo”, títulos hierárquicos,
  foco visível, `aria-expanded` no menu móvel e `aria-pressed` nos filtros da transcrição.
- Transcrição e quiz são renderizados no cliente; avisos em `<noscript>` explicam o que
  depende de JavaScript.
- Player em fachada (*facade*): nenhum recurso do YouTube é carregado antes do clique.
- Fontes locais em `woff2` com `font-display: swap` e pré-carregamento das duas principais.
- Respeito a `prefers-reduced-motion`: animações e rolagem suave são desativadas.

## Fontes e precisão do conteúdo

- **Aula original:** “Aula com o Professor — Prática Pedagógica Interdisciplinar: A
  Informática no Espaço Escolar — FLD666”, canal Cursos Uniasselvi — Ciências Exatas e da
  Terra, 26/11/2025. Conduzida pela profa. Danice Betânia de Almeida, com mediação do prof.
  Denilson Lima.
- **Transcrição:** adaptada das legendas automáticas em português do YouTube, com correções
  pontuais de nomes próprios e termos técnicos (por exemplo, Maurice Tardif, Darcy Ribeiro,
  Anísio Teixeira, Moacir Gadotti, Ilma Passos Veiga, José Carlos Libâneo, BNCC, CAPES, EJA,
  Lei nº 15.231/2025) e remoção de repetições típicas da fala. Onde a legenda automática era
  ambígua — o nome do software de robótica e o nome do colégio em Aracaju — o guia usa uma
  formulação mais segura.
- **Leis conferidas no Planalto:** Lei nº 9.394/1996 (LDB), Lei nº 15.100/2025 (restrição de
  aparelhos eletrônicos portáteis na educação básica) e Lei nº 15.231/2025 (notificação ao
  Conselho Tutelar de faltas acima de 30% do percentual permitido e de ocorrências de
  violência, automutilação e suicídio).
- **Aviso:** este é um material de estudo independente, não oficial. Os direitos sobre o
  vídeo e a aula pertencem a seus autores e à instituição. Para avaliações e orientações
  acadêmicas, consulte o AVA, o vídeo e os documentos originais.
