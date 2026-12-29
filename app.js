/* =========================================================================
   Prática Pedagógica Interdisciplinar — Informática no Espaço Escolar
   Interações da página: player, capítulos, competências, glossário,
   transcrição pesquisável, quiz e caderno de rascunho.
   ========================================================================= */
(function () {
  "use strict";

  var SITE = window.ROBO_SITE || {};
  var TRANSCRIPT = Array.isArray(window.ROBO_TRANSCRIPT) ? window.ROBO_TRANSCRIPT : [];
  var CHAPTERS = Array.isArray(SITE.chapters) ? SITE.chapters : [];
  var VIDEO_ID = SITE.videoId || "TBk_AMGzNP8";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilidades ------------------------------------------------ */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function formatTime(total) {
    var s = Math.max(0, Math.floor(Number(total) || 0));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    if (h > 0) return h + ":" + pad2(m) + ":" + pad2(sec);
    return pad2(m) + ":" + pad2(sec);
  }

  function normalize(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function scrollToEl(el, block) {
    if (!el) return;
    if (typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: block || "start" });
    }
  }

  /* ---------- Ano no rodapé -------------------------------------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Cabeçalho: menu mobile, progresso e link ativo ------------ */
  (function header() {
    var headerEl = $("#site-header");
    var toggle = $("#nav-toggle");
    var nav = $("#site-nav");
    var progress = $("#progress-bar");
    var navLinks = $$(".site-nav a");
    var sections = navLinks
      .map(function (a) { return document.querySelector(a.getAttribute("href")); })
      .filter(Boolean);
    var ticking = false;

    function closeNav(returnFocus) {
      if (!nav || !toggle) return;
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
      if (returnFocus) toggle.focus();
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        if (open) {
          closeNav(false);
        } else {
          nav.classList.add("is-open");
          toggle.setAttribute("aria-expanded", "true");
          document.body.classList.add("nav-open");
          var first = nav.querySelector("a");
          if (first) first.focus();
        }
      });

      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) closeNav(false);
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
          closeNav(true);
        }
      });

      document.addEventListener("click", function (e) {
        if (toggle.getAttribute("aria-expanded") !== "true") return;
        if (nav.contains(e.target) || toggle.contains(e.target)) return;
        closeNav(false);
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth > 760 && toggle.getAttribute("aria-expanded") === "true") {
          closeNav(false);
        }
      });
    }

    function update() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (headerEl) headerEl.classList.toggle("is-scrolled", y > 8);

      if (progress) {
        var doc = document.documentElement;
        var max = Math.max(1, doc.scrollHeight - window.innerHeight);
        var pct = Math.min(100, Math.max(0, (y / max) * 100));
        progress.style.width = pct.toFixed(2) + "%";
      }

      var offset = 140;
      var currentId = "";
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= offset) currentId = sec.id;
      });
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 4 && sections.length) {
        currentId = sections[sections.length - 1].id;
      }
      navLinks.forEach(function (a) {
        var active = a.getAttribute("href") === "#" + currentId;
        a.classList.toggle("is-active", active);
        if (active) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();
  })();

  /* ---------- Player do YouTube (facade → iframe) ----------------------- */
  var player = (function () {
    var facade = $("#player-facade");
    var shell = $("#player-frame");
    var iframe = null;
    var started = false;

    function load(sec) {
      if (!shell || !facade) return;
      var start = Math.max(0, Math.floor(Number(sec) || 0));
      var src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(VIDEO_ID) +
        "?autoplay=1&rel=0&start=" + start + "&hl=pt-BR&color=white";

      if (!started) {
        facade.hidden = true;
        shell.hidden = false;
        iframe = document.createElement("iframe");
        iframe.title = "Aula: Prática Pedagógica Interdisciplinar — Informática no Espaço Escolar";
        iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        iframe.src = src;
        shell.appendChild(iframe);
        started = true;
      } else if (iframe) {
        iframe.src = src;
      }

      var target = shell.hidden ? facade : shell;
      window.requestAnimationFrame(function () {
        scrollToEl(target, "start");
      });
    }

    function playAt(sec, chapterId) {
      load(sec);
      if (chapterId) {
        $$(".chapter-btn").forEach(function (btn) {
          btn.classList.toggle("is-current", btn.getAttribute("data-chapter") === chapterId);
        });
      }
    }

    return { playAt: playAt, load: load };
  })();

  document.addEventListener("click", function (e) {
    var chapterBtn = e.target.closest(".chapter-btn");
    if (chapterBtn) {
      player.playAt(Number(chapterBtn.getAttribute("data-seek")) || 0, chapterBtn.getAttribute("data-chapter"));
      return;
    }

    var playEl = e.target.closest("[data-play]");
    if (playEl) {
      player.playAt(Number(playEl.getAttribute("data-play")) || 0);
      return;
    }

    var seekEl = e.target.closest("[data-seek]");
    if (seekEl) {
      var sec = Number(seekEl.getAttribute("data-seek")) || 0;
      player.playAt(sec);
      return;
    }

    var linkEl = e.target.closest(".ts-link");
    if (linkEl) {
      e.preventDefault();
      player.load(Number(linkEl.getAttribute("data-ts")) || 0);
    }
  });

  /* ---------- Capítulos ------------------------------------------------ */
  (function renderChapters() {
    var list = $("#chapters-list");
    if (!list || !CHAPTERS.length) return;

    list.innerHTML = CHAPTERS.map(function (ch) {
      return "" +
        '<li class="chapter-item">' +
          '<button class="chapter-btn" type="button" data-seek="' + Number(ch.time || 0) + '" data-chapter="' + esc(ch.id) + '">' +
            '<span class="chapter-time">' + esc(ch.start || formatTime(ch.time)) + "</span>" +
            '<span class="chapter-body"><strong>' + esc(ch.label) + "</strong><small>" + esc(ch.desc) + "</small></span>" +
            '<span class="chapter-play" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8 5v14l11-7z"/></svg></span>' +
          "</button>" +
        "</li>";
    }).join("");
  })();

  /* ---------- Competências da BNCC ------------------------------------- */
  (function renderCompetencies() {
    var grid = $("#competencies-grid");
    if (!grid || !Array.isArray(SITE.competencies) || !SITE.competencies.length) return;

    var html = SITE.competencies.map(function (c) {
      return "" +
        '<article class="competency tone-' + esc(c.tone || "coral") + '">' +
          '<span class="competency-num" aria-hidden="true">' + esc(c.n) + "</span>" +
          "<div>" +
            "<h5>" + esc(c.title) + "</h5>" +
            "<p>" + esc(c.text) + "</p>" +
          "</div>" +
        "</article>";
    }).join("");

    var noscript = grid.querySelector("noscript");
    grid.innerHTML = html;
    if (noscript) { /* o conteúdo substitui o aviso de fallback */ }
  })();

  /* ---------- Glossário ------------------------------------------------ */
  (function renderGlossary() {
    var list = $("#glossary-list");
    if (!list || !Array.isArray(SITE.glossary) || !SITE.glossary.length) return;

    list.innerHTML = SITE.glossary.map(function (g) {
      return "" +
        '<details class="glossary-item">' +
          "<summary>" +
            "<span>" + esc(g.term) + "</span>" +
            '<span class="glossary-icon" aria-hidden="true"></span>' +
          "</summary>" +
          '<div class="glossary-body"><p>' + esc(g.text) + "</p></div>" +
        "</details>";
    }).join("");
  })();

  /* ---------- Transcrição pesquisável ---------------------------------- */
  (function transcript() {
    var listEl = $("#transcript-list");
    var chipsEl = $("#transcript-chapters");
    var countEl = $("#transcript-count");
    var emptyEl = $("#transcript-empty");
    var searchEl = $("#transcript-search");
    var clearEl = $("#transcript-clear");
    if (!listEl || !countEl) return;

    if (!TRANSCRIPT.length) {
      countEl.textContent = "Transcrição indisponível no momento.";
      return;
    }

    var state = { chapter: "all", query: "", terms: [] };

    var chapterById = {};
    CHAPTERS.forEach(function (ch, i) { chapterById[ch.id] = { label: ch.label, order: i }; });

    var counts = {};
    TRANSCRIPT.forEach(function (b) { counts[b.c] = (counts[b.c] || 0) + 1; });

    var extras = [];
    Object.keys(counts).forEach(function (id) {
      if (!chapterById[id]) {
        chapterById[id] = { label: id, order: 900 + extras.length };
        extras.push(id);
      }
    });

    var chipOrder = Object.keys(chapterById).sort(function (a, b) {
      return chapterById[a].order - chapterById[b].order;
    });

    chipsEl.innerHTML =
      '<button class="chip is-active" type="button" data-chapter="all" aria-pressed="true">Todos<span>' + TRANSCRIPT.length + "</span></button>" +
      chipOrder.map(function (id) {
        return '<button class="chip" type="button" data-chapter="' + esc(id) + '" aria-pressed="false">' +
          esc(chapterById[id].label) + "<span>" + (counts[id] || 0) + "</span></button>";
      }).join("");

    listEl.innerHTML = TRANSCRIPT.map(function (b, i) {
      var time = formatTime(b.t);
      return "" +
        '<article class="t-row" data-index="' + i + '" data-chapter="' + esc(b.c) + '">' +
          '<button class="t-time" type="button" data-seek="' + Math.floor(Number(b.t) || 0) + '" aria-label="Assistir à aula a partir de ' + time + '">' + time + "</button>" +
          '<p class="t-text">' + esc(b.x) + "</p>" +
        "</article>";
    }).join("");

    var rows = $$(".t-row", listEl).map(function (el, i) {
      var block = TRANSCRIPT[i];
      return {
        el: el,
        textEl: el.querySelector(".t-text"),
        chapter: block.c,
        raw: block.x,
        norm: normalize(block.x)
      };
    });

    var ACCENTS = {
      a: "a\u00e1\u00e0\u00e2\u00e3\u00e4",
      e: "e\u00e9\u00e8\u00ea\u00eb",
      i: "i\u00ed\u00ec\u00ee\u00ef",
      o: "o\u00f3\u00f2\u00f4\u00f5\u00f6",
      u: "u\u00fa\u00f9\u00fb\u00fc",
      c: "c\u00e7"
    };

    function termRegex(term) {
      var escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var pattern = "";
      for (var i = 0; i < escaped.length; i++) {
        var ch = escaped[i];
        var group = ACCENTS[ch];
        pattern += group ? "[" + group + "]" : ch;
      }
      try {
        return new RegExp(pattern, "gi");
      } catch (err) {
        return null;
      }
    }

    function highlight(text, terms) {
      if (!terms.length) return esc(text);
      var regexes = terms.map(termRegex).filter(Boolean);
      if (!regexes.length) return esc(text);

      var out = "";
      var pos = 0;
      var guard = 0;
      while (pos < text.length && guard < 2000) {
        guard++;
        var bestStart = -1;
        var bestLen = 0;
        for (var r = 0; r < regexes.length; r++) {
          regexes[r].lastIndex = pos;
          var m = regexes[r].exec(text);
          if (m && m[0].length > 0 && (bestStart === -1 || m.index < bestStart || (m.index === bestStart && m[0].length > bestLen))) {
            bestStart = m.index;
            bestLen = m[0].length;
          }
        }
        if (bestStart === -1) {
          out += esc(text.slice(pos));
          pos = text.length;
          break;
        }
        out += esc(text.slice(pos, bestStart));
        out += "<mark>" + esc(text.slice(bestStart, bestStart + bestLen)) + "</mark>";
        pos = bestStart + bestLen;
      }
      if (pos < text.length) out += esc(text.slice(pos));
      return out;
    }

    function applyFilters() {
      var query = searchEl ? searchEl.value.trim() : "";
      var normQuery = normalize(query);
      var terms = normQuery.split(/\s+/).filter(function (t) { return t.length > 0; });
      state.query = query;
      state.terms = terms;

      var shown = 0;
      rows.forEach(function (row) {
        var visible = state.chapter === "all" || row.chapter === state.chapter;
        if (visible && terms.length) {
          for (var i = 0; i < terms.length; i++) {
            if (row.norm.indexOf(terms[i]) === -1) { visible = false; break; }
          }
        }

        row.el.classList.toggle("is-hidden", !visible);
        var isMatch = visible && terms.length > 0;
        row.el.classList.toggle("is-match", isMatch);

        if (isMatch) {
          row.textEl.innerHTML = highlight(row.raw, terms);
        } else if (row.textEl.getAttribute("data-plain") !== "1") {
          row.textEl.textContent = row.raw;
        }
        row.textEl.setAttribute("data-plain", isMatch ? "0" : "1");

        if (visible) shown++;
      });

      var msg = "Mostrando " + shown + " de " + TRANSCRIPT.length + " trechos";
      if (query) msg += " para \u201c" + query + "\u201d";
      if (state.chapter !== "all" && chapterById[state.chapter]) {
        msg += " em " + chapterById[state.chapter].label;
      }
      countEl.textContent = msg;
      if (emptyEl) emptyEl.hidden = shown > 0;
    }

    // marca o texto inicial como "plain" para evitar re-render desnecessário
    rows.forEach(function (row) { row.textEl.setAttribute("data-plain", "1"); });

    if (chipsEl) {
      chipsEl.addEventListener("click", function (e) {
        var chip = e.target.closest(".chip");
        if (!chip) return;
        state.chapter = chip.getAttribute("data-chapter") || "all";
        $$(".chip", chipsEl).forEach(function (c) {
          var active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyFilters();
      });
    }

    if (searchEl) {
      var timer = null;
      searchEl.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(applyFilters, 90);
      });
      searchEl.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && searchEl.value) {
          searchEl.value = "";
          applyFilters();
        }
      });
    }

    if (clearEl) {
      clearEl.addEventListener("click", function () {
        if (searchEl) searchEl.value = "";
        state.chapter = "all";
        if (chipsEl) {
          $$(".chip", chipsEl).forEach(function (c) {
            var isAll = c.getAttribute("data-chapter") === "all";
            c.classList.toggle("is-active", isAll);
            c.setAttribute("aria-pressed", isAll ? "true" : "false");
          });
        }
        applyFilters();
        if (searchEl) searchEl.focus();
      });
    }

    applyFilters();
  })();

  /* ---------- Quiz ----------------------------------------------------- */
  (function quiz() {
    var root = $("#quiz-root");
    var QUESTIONS = Array.isArray(SITE.quiz) ? SITE.quiz : [];
    if (!root || !QUESTIONS.length) return;

    var total = QUESTIONS.length;
    var state = { index: 0, score: 0, chosen: null, results: [], done: false };
    var letters = ["A", "B", "C", "D", "E", "F"];

    function dots() {
      var html = "";
      for (var i = 0; i < total; i++) {
        var cls = "quiz-dot";
        if (typeof state.results[i] === "boolean") cls += state.results[i] ? " is-ok" : " is-bad";
        if (!state.done && i === state.index) cls += " is-current";
        html += '<span class="' + cls + '"></span>';
      }
      return '<div class="quiz-progress-dots" aria-hidden="true">' + html + "</div>";
    }

    function renderQuestion() {
      var q = QUESTIONS[state.index];
      var isDone = state.chosen !== null;
      var pct = ((state.index) / total) * 100;

      var optionsHtml = q.options.map(function (opt, i) {
        var cls = "quiz-option";
        var mark = "";
        if (isDone) {
          if (i === q.answer) { cls += " is-correct"; mark = "\u2713"; }
          else if (i === state.chosen) { cls += " is-wrong"; mark = "\u2715"; }
          else { cls += " is-dim"; }
        }
        return "" +
          '<button class="' + cls + '" type="button" data-opt="' + i + '"' + (isDone ? ' aria-disabled="true"' : "") + ">" +
            '<span class="opt-letter" aria-hidden="true">' + letters[i] + "</span>" +
            "<span>" + esc(opt) + "</span>" +
            '<span class="opt-mark" aria-hidden="true">' + mark + "</span>" +
          "</button>";
      }).join("");

      var feedback = "";
      var actions = "";
      if (isDone) {
        var ok = state.chosen === q.answer;
        feedback = "" +
          '<div class="quiz-feedback ' + (ok ? "" : "is-wrong") + '" role="status">' +
            "<strong>" + (ok ? "Resposta correta!" : "Quase! A resposta correta é a alternativa " + letters[q.answer] + ".") + "</strong>" +
            esc(q.explain) +
          "</div>";
        var last = state.index === total - 1;
        actions = '<div class="quiz-actions">' +
          '<button class="btn btn-primary" type="button" id="quiz-next">' + (last ? "Ver resultado" : "Pr\u00f3xima pergunta") + "</button>" +
        "</div>";
      }

      root.innerHTML = "" +
        '<div class="quiz-top">' +
          '<span class="quiz-meta">Pergunta ' + (state.index + 1) + " de " + total + "</span>" +
          '<span class="quiz-score">Acertos: <strong>' + state.score + "</strong></span>" +
        "</div>" +
        '<div class="quiz-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
        '<h3 class="quiz-q" id="quiz-q" tabindex="-1">' + esc(q.q) + "</h3>" +
        '<div class="quiz-options" role="group" aria-labelledby="quiz-q">' + optionsHtml + "</div>" +
        feedback +
        actions +
        dots();

      if (isDone) {
        var nextBtn = $("#quiz-next", root);
        if (nextBtn) {
          nextBtn.addEventListener("click", function () {
            if (state.index === total - 1) {
              state.done = true;
              renderResult();
            } else {
              state.index++;
              state.chosen = null;
              renderQuestion();
              var h = $("#quiz-q", root);
              if (h) h.focus({ preventScroll: true });
            }
          });
        }
      }

      $$(".quiz-option", root).forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (state.chosen !== null || state.done) return;
          var idx = Number(btn.getAttribute("data-opt"));
          state.chosen = idx;
          var correct = idx === q.answer;
          if (correct) state.score++;
          state.results[state.index] = correct;
          renderQuestion();
          var next = $("#quiz-next", root);
          if (next) next.focus({ preventScroll: true });
        });
      });
    }

    function renderResult() {
      var pct = Math.round((state.score / total) * 100);
      var title, text;
      if (state.score === total) {
        title = "Gabarito completo!";
        text = "Voc\u00ea lembra dos conceitos, dos autores e das leis comentados na aula. Vale rever a transcri\u00e7\u00e3o para fixar os detalhes que mais interessaram a voc\u00ea.";
      } else if (state.score >= Math.ceil(total * 0.8)) {
        title = "Muito bom!";
        text = "Voc\u00ea acompanhou bem a aula. Reveja as quest\u00f5es em que trope\u00e7ou e volte ao guia escrito nos pontos correspondentes.";
      } else if (state.score >= Math.ceil(total * 0.6)) {
        title = "Bom trabalho!";
        text = "Os principais conceitos j\u00e1 est\u00e3o a\u00ed. Vale reler os blocos sobre Freire, os documentos normativos e os relatos para firmar o conte\u00fado.";
      } else {
        title = "Vale revisar com calma";
        text = "Sem problema: releia o guia escrito, use a transcri\u00e7\u00e3o para localizar os trechos citados nas perguntas e tente de novo. Voc\u00ea pode refazer o quiz quantas vezes quiser.";
      }

      root.innerHTML = "" +
        '<div class="quiz-result">' +
          '<p class="quiz-result-label">Resultado do quiz</p>' +
          '<p class="quiz-result-score">' + state.score + "<small>/" + total + "</small></p>" +
          '<p class="quiz-result-label">' + pct + "% de acertos</p>" +
          '<h3 id="quiz-result-title" tabindex="-1">' + esc(title) + "</h3>" +
          "<p>" + esc(text) + "</p>" +
          '<button class="btn btn-primary" type="button" id="quiz-restart">Refazer o quiz</button>' +
        "</div>" +
        dots();

      var restart = $("#quiz-restart", root);
      if (restart) {
        restart.addEventListener("click", function () {
          state = { index: 0, score: 0, chosen: null, results: [], done: false };
          renderQuestion();
          var h = $("#quiz-q", root);
          if (h) h.focus({ preventScroll: true });
        });
      }

      var resultTitle = $("#quiz-result-title", root);
      if (resultTitle) resultTitle.focus({ preventScroll: true });
    }

    renderQuestion();
  })();

  /* ---------- Caderno "minha escola" com localStorage ------------------ */
  (function worksheet() {
    var area = $("#school-notes");
    var status = $("#school-save-status");
    var clearBtn = $("#school-clear");
    if (!area) return;

    var KEY = "robo-escola-rascunho-v1";
    var storageOk = true;
    var saveTimer = null;

    function setStatus(text, saved) {
      if (!status) return;
      status.textContent = text;
      status.classList.toggle("is-saved", !!saved);
    }

    function read() {
      try {
        return window.localStorage.getItem(KEY);
      } catch (err) {
        storageOk = false;
        return null;
      }
    }

    function write(value) {
      try {
        window.localStorage.setItem(KEY, value);
        return true;
      } catch (err) {
        storageOk = false;
        return false;
      }
    }

    function remove() {
      try {
        window.localStorage.removeItem(KEY);
      } catch (err) { /* armazenamento indisponível */ }
    }

    function nowLabel() {
      var d = new Date();
      return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    }

    var initial = read();
    if (initial) {
      area.value = initial;
      setStatus("Rascunho recuperado deste navegador. Continue de onde parou.", true);
    } else if (!storageOk) {
      setStatus("Seu navegador est\u00e1 bloqueando o salvamento local; o texto n\u00e3o ser\u00e1 guardado.", false);
    }

    area.addEventListener("input", function () {
      if (!storageOk) {
        setStatus("Seu navegador est\u00e1 bloqueando o salvamento local; o texto n\u00e3o ser\u00e1 guardado.", false);
        return;
      }
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(function () {
        if (area.value.trim() === "") {
          remove();
          setStatus("Rascunho vazio \u2014 nada salvo neste navegador.", false);
          return;
        }
        var ok = write(area.value);
        if (ok) setStatus("Rascunho salvo neste navegador \u00e0s " + nowLabel() + ".", true);
        else setStatus("N\u00e3o foi poss\u00edvel salvar neste navegador.", false);
      }, 250);
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (area.value.trim() !== "" && !window.confirm("Apagar o rascunho salvo neste navegador?")) {
          return;
        }
        window.clearTimeout(saveTimer);
        area.value = "";
        remove();
        setStatus("Rascunho apagado. Seu texto fica salvo apenas neste navegador.", false);
        area.focus();
      });
    }

    window.addEventListener("pagehide", function () {
      window.clearTimeout(saveTimer);
      if (storageOk && area.value.trim() !== "") write(area.value);
    });
  })();

  /* ---------- Animações de entrada (reveal) ---------------------------- */
  (function reveal() {
    var items = $$(".reveal");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });

    items.forEach(function (el) { observer.observe(el); });
  })();
})();
