/* ============ 题库、练习与模拟考试 ============ */
(function () {
  "use strict";

  const state = {
    mode: null,
    list: [],
    index: 0,
    answers: {},
    revealed: {},
    flags: new Set(),
    title: "",
    deadline: 0,
    remaining: 0,
    timerId: null,
    submitted: false,
    startTime: 0
  };

  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  const letters = ["A", "B", "C", "D"];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function byId(id) {
    return QUESTIONS.filter(function (q) { return q.id === id; })[0];
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  /* ---------------- 题库首页 ---------------- */
  function renderLanding() {
    const stats = DG.getStats();
    const wrong = DG.getWrong();
    const exams = DG.getExams();
    const accuracy = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : null;
    const best = exams.length ? Math.max.apply(null, exams.map(function (e) { return e.score; })) : null;

    $("#heroAccuracy").textContent = accuracy === null ? "--" : accuracy + "%";
    $("#heroBest").textContent = best === null ? "--" : best;
    $("#statAnswered").textContent = stats.answered + " 题";
    $("#statCorrect").textContent = stats.correct + " 题";
    $("#statWrong").textContent = wrong.length + " 题";
    $("#statFav").textContent = DG.getFav().length + " 题";
    $("#statBar").style.width = (accuracy === null ? 0 : accuracy) + "%";
    $("#wrongModeCount").textContent = wrong.length + " 题 · 待复习";
    $$("[data-count='practice']").forEach(function (el) { el.textContent = QUESTIONS.length + " 道日常题"; });
    $$("[data-count='practice-num']").forEach(function (el) { el.textContent = QUESTIONS.length; });
    $$("[data-count='exam']").forEach(function (el) { el.textContent = EXAM_ONLY.length + " 道模考专用"; });
    $$("[data-count='exam-num']").forEach(function (el) { el.textContent = EXAM_ONLY.length; });

    const catBox = $("#catList");
    catBox.innerHTML = QUIZ_CATS.map(function (cat) {
      const list = QUESTIONS.filter(function (q) { return q.cat === cat.name; });
      const c = stats.byCat[cat.name] || { answered: 0, correct: 0 };
      const pct = c.answered ? Math.round((c.correct / c.answered) * 100) : 0;
      return '<button class="cat-row" type="button" data-cat="' + cat.name + '">' +
        '<span class="cat-dot" style="background:' + cat.color + '"></span>' +
        '<span class="cat-name">' + cat.name + '</span>' +
        '<span class="cat-count">' + list.length + " 题" + (c.answered ? " · " + pct + "%" : "") + '</span>' +
        '<span class="cat-bar"><i style="width:' + pct + "%;background:" + cat.color + '"></i></span>' +
        '<svg class="icon icon-sm"><use data-icon="chevron-right"></use></svg>' +
      "</button>";
    }).join("");
    DGIcons.hydrate(catBox);
    catBox.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const cat = btn.getAttribute("data-cat");
        startPractice(QUESTIONS.filter(function (q) { return q.cat === cat; }), cat + " · 章节练习");
      });
    });

    const rec = $("#examRecords");
    if (!exams.length) {
      rec.innerHTML = '<div class="empty-state" style="border:1px dashed var(--line);border-radius:14px;background:var(--card)"><svg class="icon"><use data-icon="target"></use></svg>还没有考试记录，先来一套模拟卷吧。</div>';
      DGIcons.hydrate(rec);
    } else {
      rec.innerHTML = '<div class="table-wrap"><table class="record-table"><thead><tr><th>时间</th><th>用时</th><th>得分</th><th>结果</th></tr></thead><tbody>' +
        exams.slice(0, 5).map(function (e) {
          return "<tr><td>" + DGIcons.formatDate(e.ts) + "</td><td>" + formatTime(e.duration) + "</td>" +
            '<td class="score">' + e.score + "</td><td>" + (e.pass ? '<span class="tag green">通过</span>' : '<span class="tag red">未通过</span>') + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
  }

  /* ---------------- 练习 / 考试通用 ---------------- */
  function enterQuizUI() {
    $("#quizLanding").style.display = "none";
    $("#quizResult").style.display = "none";
    $("#quizPractice").style.display = "block";
    $("#siteFooter").style.display = "none";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function goLanding() {
    stopTimer();
    state.mode = null;
    state.list = [];
    $("#quizPractice").style.display = "none";
    $("#quizResult").style.display = "none";
    $("#quizLanding").style.display = "block";
    $("#siteFooter").style.display = "";
    $("#modalMask").classList.remove("open");
    DGIcons.replaceUrl("quiz.html");
    renderLanding();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function startPractice(list, title, isQuick) {
    if (!list.length) {
      DGIcons.toast("这里还没有题目，先去练几道吧");
      return;
    }
    stopTimer();
    state.mode = "practice";
    state.quick = !!isQuick;
    state.list = list;
    state.index = 0;
    state.answers = {};
    state.revealed = {};
    state.flags = new Set();
    state.title = title || "练习模式";
    state.submitted = false;
    state.timerId = null;
    $("#quizTitle").textContent = state.title;
    $("#quizTypeTag").textContent = isQuick ? "10 题快测" : "练习模式";
    $("#quizTimer").style.display = "none";
    $("#submitExamBtn").style.display = "none";
    $("#exitBottom").textContent = "退出本轮练习";
    $("#sideTip").innerHTML = '<b><svg class="icon icon-sm"><use data-icon="info"></use></svg>练习提示</b>先自己选，再提交看解析。答错会自动进入错题本，答对则移出。';
    DGIcons.hydrate($("#sideTip"));
    enterQuizUI();
    renderQuestion();
    DGIcons.replaceUrl("quiz.html");
  }

  function startQuick() {
    startPractice(shuffle(QUESTIONS).slice(0, 10), "10 题快测", true);
  }

  function startExam() {
    const practiceJudges = QUESTIONS.filter(function (q) { return q.type === "judge"; });
    const practiceSingles = QUESTIONS.filter(function (q) { return q.type === "single"; });
    const examJudges = EXAM_ONLY.filter(function (q) { return q.type === "judge"; });
    const examSingles = EXAM_ONLY.filter(function (q) { return q.type === "single"; });
    const judges = shuffle(
      shuffle(practiceJudges).slice(0, EXAM_CONFIG.practiceJudgeCount)
        .concat(shuffle(examJudges).slice(0, EXAM_CONFIG.examOnlyJudgeCount))
    );
    const singles = shuffle(
      shuffle(practiceSingles).slice(0, EXAM_CONFIG.practiceSingleCount)
        .concat(shuffle(examSingles).slice(0, EXAM_CONFIG.examOnlySingleCount))
    );
    const list = judges.concat(singles);
    if (judges.length < EXAM_CONFIG.judgeCount || singles.length < EXAM_CONFIG.singleCount) {
      DGIcons.toast("题库数量不足，暂时无法组卷");
      return;
    }
    stopTimer();
    state.mode = "exam";
    state.quick = false;
    state.list = list;
    state.index = 0;
    state.answers = {};
    state.revealed = {};
    state.flags = new Set();
    state.title = "低压电工理论模拟考试";
    state.submitted = false;
    state.startTime = Date.now();
    state.remaining = EXAM_CONFIG.minutes * 60;
    state.deadline = Date.now() + state.remaining * 1000;
    $("#quizTitle").textContent = state.title;
    $("#quizTypeTag").textContent = "本站模拟配置";
    $("#quizTimer").style.display = "inline-flex";
    $("#quizTimer").classList.remove("warning");
    $("#timerText").textContent = formatTime(state.remaining);
    $("#submitExamBtn").style.display = "inline-flex";
    $("#exitBottom").textContent = "退出本轮考试";
    $("#sideTip").innerHTML = '<b><svg class="icon icon-sm"><use data-icon="info"></use></svg>考试提示</b>本卷含 30 道模考专用题，不进入日常练习。可以随时改答案，交卷后统一评分。点答题卡方块可跳题，右上角可标记不确定的题。';
    DGIcons.hydrate($("#sideTip"));
    enterQuizUI();
    renderQuestion();
    DGIcons.replaceUrl("quiz.html");
    stopTimer();
    state.timerId = setInterval(tickExam, 1000);
  }

  function tickExam() {
    if (state.mode !== "exam" || state.submitted) return;
    state.remaining = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    $("#timerText").textContent = formatTime(state.remaining);
    $("#quizTimer").classList.toggle("warning", state.remaining <= 300);
    if (state.remaining <= 0) {
      stopTimer();
      finishExam(true);
    }
  }

  function currentQuestion() {
    return state.list[state.index];
  }

  function isAnswered(q) {
    return Object.prototype.hasOwnProperty.call(state.answers, q.id);
  }

  function isRevealed(q) {
    return state.mode === "practice" && !!state.revealed[q.id];
  }

  function selectOption(idx) {
    const q = currentQuestion();
    if (!q || isRevealed(q)) return;
    state.answers[q.id] = idx;
    renderQuestion();
  }

  function submitPractice() {
    const q = currentQuestion();
    if (!q || isRevealed(q) || !isAnswered(q)) return;
    const selected = state.answers[q.id];
    const ok = selected === q.answer;
    state.revealed[q.id] = true;
    DG.recordAnswer(q.cat, ok);
    if (ok) DG.removeWrong(q.id); else DG.addWrong(q.id);
    renderQuestion();
    if (ok) DGIcons.toast("答对了");
  }

  function nextQuestion() {
    if (state.index < state.list.length - 1) {
      state.index += 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (state.mode === "practice") {
      showPracticeResult();
    }
  }

  function prevQuestion() {
    if (state.index > 0) {
      state.index -= 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function renderQuestion() {
    const q = currentQuestion();
    if (!q) return;
    const revealed = isRevealed(q);
    const selected = state.answers[q.id];
    const total = state.list.length;
    const card = $("#qCard");

    let options = q.options.map(function (opt, i) {
      let cls = "option";
      let mark = "";
      if (revealed) {
        cls += " disabled";
        if (i === q.answer) { cls += " is-correct"; mark = '<svg class="icon option-mark"><use data-icon="check"></use></svg>'; }
        if (selected === i && i !== q.answer) { cls += " is-wrong"; mark = '<svg class="icon option-mark"><use data-icon="x"></use></svg>'; }
      } else if (selected === i) {
        cls += " selected";
      }
      return '<button class="' + cls + '" type="button" data-option="' + i + '" aria-pressed="' + (selected === i) + '">' +
        '<span class="key">' + letters[i] + "</span><span>" + opt + "</span>" + mark + "</button>";
    }).join("");

    let actions = "";
    if (state.mode === "exam") {
      actions += '<button class="icon-btn ' + (state.flags.has(q.id) ? "active" : "") + '" id="flagQBtn" type="button" aria-label="标记本题" title="标记本题，方便回头检查"><svg class="icon"><use data-icon="flag"></use></svg></button>';
    } else {
      actions += '<button class="icon-btn ' + (DG.isFav(q.id) ? "active" : "") + '" id="favQBtn" type="button" aria-label="收藏本题" title="收藏本题"><svg class="icon"><use data-icon="star"></use></svg></button>';
    }
    actions += '<button class="btn btn-ghost btn-sm" id="prevQBtn" type="button"' + (state.index === 0 ? " disabled" : "") + '>上一题</button>' +
      '<span class="spacer"></span>';

    if (state.mode === "exam") {
      actions += '<button class="btn btn-dark btn-sm" id="nextQBtn" type="button">' + (state.index === total - 1 ? "最后一题 · 检查答题卡" : "下一题") + '</button>';
    } else if (revealed) {
      actions += '<button class="btn btn-primary btn-sm" id="nextQBtn" type="button">' + (state.index === total - 1 ? "查看本轮结果" : "下一题") + '</button>';
    } else {
      actions += '<button class="btn btn-primary btn-sm" id="submitQBtn" type="button"' + (selected === undefined ? " disabled" : "") + '>提交答案</button>';
    }

    let explain = "";
    if (revealed) {
      const ok = selected === q.answer;
      explain = '<div class="explain show ' + (ok ? "" : "bad") + '">' +
        '<div class="explain-head"><svg class="icon icon-sm"><use data-icon="' + (ok ? "check" : "alert") + '"></use></svg>' + (ok ? "回答正确" : "回答错误") + '</div>' +
        '<p class="exp-answer">正确答案：' + letters[q.answer] + " · " + q.options[q.answer] + '</p>' +
        '<p>' + q.exp + '</p>' +
        '<p class="exp-basis">依据：' + q.basis + "（版本 " + QUESTION_VERSION + "）</p></div>";
    }

    card.innerHTML = '<div class="q-meta">' +
      '<span class="tag ' + (q.type === "judge" ? "blue" : "yellow") + '">' + (q.type === "judge" ? "判断题" : "单选题") + '</span>' +
      '<span class="tag">' + q.cat + '</span>' +
      '<span class="tag teal">考点：' + q.topic + '</span>' +
      (q.examOnly ? '<span class="tag orange">模考专用</span>' : "") +
      '<span class="q-no">第 ' + (state.index + 1) + " / " + total + " 题</span></div>" +
      '<h2 class="q-text">' + q.q + "</h2>" +
      '<div class="options">' + options + "</div>" +
      '<div class="q-actions">' + actions + "</div>" + explain;

    DGIcons.hydrate(card);

    card.querySelectorAll("[data-option]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (revealed) return;
        selectOption(Number(btn.getAttribute("data-option")));
      });
    });
    const favBtn = $("#favQBtn");
    if (favBtn) {
      favBtn.addEventListener("click", function () {
        const now = DG.toggleFav(q.id);
        favBtn.classList.toggle("active", now);
        DGIcons.toast(now ? "已收藏" : "已取消收藏");
      });
    }
    const flagBtn = $("#flagQBtn");
    if (flagBtn) {
      flagBtn.addEventListener("click", function () {
        if (state.flags.has(q.id)) state.flags.delete(q.id); else state.flags.add(q.id);
        flagBtn.classList.toggle("active", state.flags.has(q.id));
        renderSheet();
        DGIcons.toast(state.flags.has(q.id) ? "已标记，交卷前可重点检查" : "已取消标记");
      });
    }
    const submitBtn = $("#submitQBtn");
    if (submitBtn) submitBtn.addEventListener("click", submitPractice);
    const nextBtn = $("#nextQBtn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (state.mode === "exam" && state.index === total - 1) {
          confirmSubmit();
        } else {
          nextQuestion();
        }
      });
    }
    const prevBtn = $("#prevQBtn");
    if (prevBtn) prevBtn.addEventListener("click", prevQuestion);

    renderSheet();
    $("#quizProgressBar").style.width = Math.round(((state.index + 1) / total) * 100) + "%";
  }

  function renderSheet() {
    const grid = $("#sheetGrid");
    const total = state.list.length;
    const answeredCount = state.list.filter(function (q) { return isAnswered(q); }).length;
    $("#sheetCount").textContent = (state.mode === "exam" ? answeredCount : Object.keys(state.revealed).length) + " / " + total;

    grid.innerHTML = state.list.map(function (q, i) {
      let cls = "sheet-cell";
      if (i === state.index) {
        cls += " current";
      } else if (state.mode === "exam") {
        if (state.flags.has(q.id)) cls += " flagged";
        if (isAnswered(q)) cls += " done";
      } else if (state.revealed[q.id]) {
        cls += state.answers[q.id] === q.answer ? " right" : " wrong";
      }
      if (state.mode === "exam" && state.flags.has(q.id)) cls += " flagged";
      return '<button class="' + cls + '" type="button" data-jump="' + i + '" title="第 ' + (i + 1) + ' 题">' + (i + 1) + "</button>";
    }).join("");
    grid.querySelectorAll("[data-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.index = Number(btn.getAttribute("data-jump"));
        renderQuestion();
      });
    });

    const legend = $("#sheetLegend");
    if (legend) {
      if (state.mode === "exam") {
        legend.innerHTML = '<span><i style="background:var(--yellow-soft);border-color:#ecd486"></i>已答</span><span><i style="background:var(--ink);border-color:var(--ink)"></i>当前</span><span><i class="legend-flag"></i>标记</span>';
      } else {
        legend.innerHTML = '<span><i style="background:var(--teal-soft);border-color:#a9d6cc"></i>答对</span><span><i style="background:#f8dcd9;border-color:#e8b4ad"></i>答错</span><span><i style="background:var(--ink);border-color:var(--ink)"></i>当前</span>';
      }
    }
  }

  /* ---------------- 交卷与结果 ---------------- */
  function confirmSubmit() {
    const unanswered = state.list.filter(function (q) { return !isAnswered(q); }).length;
    openModal("确认交卷？", unanswered ? "还有 " + unanswered + " 道题未作答，未答题按错误计分。" : "所有题目都已作答，交卷后将立即评分。", "确认交卷", function () {
      finishExam(false);
    }, "继续答题");
  }

  function finishExam(auto) {
    if (state.mode !== "exam" || state.submitted) return;
    state.submitted = true;
    stopTimer();
    const total = state.list.length;
    let correct = 0;
    let answered = 0;
    const catStats = {};

    state.list.forEach(function (q) {
      const has = isAnswered(q);
      const ok = has && state.answers[q.id] === q.answer;
      if (has) answered += 1;
      if (ok) correct += 1;
      if (!catStats[q.cat]) catStats[q.cat] = { total: 0, correct: 0 };
      catStats[q.cat].total += 1;
      if (ok) catStats[q.cat].correct += 1;
      if (has) DG.recordAnswer(q.cat, ok);
      if (has && !ok && !q.examOnly) DG.addWrong(q.id);
      if (has && ok) DG.removeWrong(q.id);
    });

    const score = correct;
    const pass = score >= EXAM_CONFIG.passScore;
    const duration = Math.min(EXAM_CONFIG.minutes * 60, Math.max(1, Math.round((Date.now() - state.startTime) / 1000)));
    DG.saveExam({ ts: Date.now(), score: score, total: total, pass: pass, duration: duration, answered: answered });

    const wrongList = state.list.filter(function (q) { return !isAnswered(q) || state.answers[q.id] !== q.answer; });
    const catRows = Object.keys(catStats).map(function (cat) {
      const c = catStats[cat];
      const pct = Math.round((c.correct / c.total) * 100);
      return "<tr><td>" + cat + "</td><td>" + c.correct + " / " + c.total + '</td><td><div style="height:5px;background:var(--paper-2);border-radius:5px;overflow:hidden;min-width:90px"><i style="display:block;height:100%;width:' + pct + '%;background:' + (pct >= 80 ? "var(--teal)" : pct >= 60 ? "var(--yellow)" : "var(--red)") + '"></i></div></td><td>' + pct + "%</td></tr>";
    }).join("");

    $("#quizPractice").style.display = "none";
    $("#quizResult").style.display = "block";
    $("#siteFooter").style.display = "";
    $("#quizResult").innerHTML = '<div class="result-wrap">' +
      '<div class="result-hero ' + (pass ? "" : "fail") + '">' +
        '<span class="result-badge"><svg class="icon icon-sm"><use data-icon="' + (pass ? "award" : "alert") + '"></use></svg>' + (pass ? "达到合格线" : "未达到合格线") + '</span>' +
        '<div class="result-score">' + score + '<small> / 100</small></div>' +
        "<h2>" + (pass ? "通过了，离拿证又近一步" : "还差一点，先把错题吃透") + "</h2>" +
        "<p>" + (auto ? "考试时间到，系统已自动交卷。" : "模拟考试已完成，结果已保存到本机。") + " 合格线 " + EXAM_CONFIG.passScore + " 分。本卷为本站模拟配置（70 判断 + 30 单选 / 60 分钟），含 30 道模考专用题，不是官方考务安排。</p>" +
        '<div class="result-stats">' +
          '<div class="result-stat"><strong>' + correct + '</strong><span>答对</span></div>' +
          '<div class="result-stat"><strong>' + (total - correct) + '</strong><span>答错 / 未答</span></div>' +
          '<div class="result-stat"><strong>' + answered + '</strong><span>已作答</span></div>' +
          '<div class="result-stat"><strong>' + formatTime(duration) + '</strong><span>用时</span></div>' +
        "</div>" +
        '<div class="result-actions">' +
          '<button class="btn btn-primary" id="retryExam" type="button">再考一次 <svg class="icon icon-sm"><use data-icon="refresh"></use></svg></button>' +
          '<button class="btn btn-ghost" id="practiceWrong" type="button">重练错题</button>' +
          '<button class="btn btn-ghost" id="backLanding" type="button">返回题库</button>' +
        "</div>" +
      "</div>" +
      '<div class="review-head"><h3>分类得分</h3><span class="tag">共 ' + total + " 题</span></div>" +
      '<div class="table-wrap"><table class="record-table"><thead><tr><th>分类</th><th>答对</th><th>正确率</th><th>比例</th></tr></thead><tbody>' + catRows + "</tbody></table></div>" +
      '<div class="review-head"><h3>错题与未答题</h3><span class="tag red">' + wrongList.length + " 题</span></div>" +
      (wrongList.length ? '<div class="review-list">' + wrongList.map(function (q) {
        const has = isAnswered(q);
        const your = has ? letters[state.answers[q.id]] + " · " + q.options[state.answers[q.id]] : "未作答";
        const qNo = state.list.indexOf(q) + 1;
        return '<details class="review-item"><summary><span class="r-no">Q' + qNo + '</span><span class="r-q">' + q.q + '</span><span class="r-state no"><svg class="icon icon-sm"><use data-icon="x"></use></svg></span></summary>' +
          '<div class="review-body"><p><span class="tag red">你的答案</span>' + your + '</p>' +
          '<p><span class="tag green">正确答案</span>' + letters[q.answer] + " · " + q.options[q.answer] + "</p>" +
          '<p><span class="tag teal">考点</span>' + q.topic + '</p>' +
          "<p>" + q.exp + "</p>" +
          '<p class="exp-basis">依据：' + q.basis + "（版本 " + QUESTION_VERSION + "）</p></div></details>";
      }).join("") + "</div>" : '<div class="empty-state" style="background:var(--card);border:1px solid var(--line);border-radius:14px">全部答对，漂亮。可以挑战一次更快的模拟考。</div>') +
    "</div>";

    $("#retryExam").addEventListener("click", startExam);
    $("#practiceWrong").addEventListener("click", function () {
      startPractice(shuffle(wrongList), "错题重练");
    });
    $("#backLanding").addEventListener("click", goLanding);
    DGIcons.hydrate($("#quizResult"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function showPracticeResult() {
    const total = state.list.length;
    const answered = Object.keys(state.revealed).length;
    const correct = state.list.filter(function (q) { return state.revealed[q.id] && state.answers[q.id] === q.answer; }).length;
    const pct = answered ? Math.round((correct / answered) * 100) : 0;
    const wrongList = state.list.filter(function (q) {
      return state.revealed[q.id] && state.answers[q.id] !== q.answer;
    });
    const isQuick = !!state.quick;
    $("#quizPractice").style.display = "none";
    $("#quizResult").style.display = "block";
    $("#siteFooter").style.display = "";
    $("#quizResult").innerHTML = '<div class="result-wrap">' +
      '<div class="result-hero">' +
        '<span class="result-badge"><svg class="icon icon-sm"><use data-icon="check"></use></svg>' + (isQuick ? "10 题快测完成" : "本轮练习完成") + '</span>' +
        '<div class="result-score">' + correct + '<small> / ' + answered + ' 题</small></div>' +
        "<h2>" + (pct >= 80 ? "掌握得不错，继续扩大优势" : "基础还需再扎实一点") + "</h2>" +
        "<p>本轮共 " + total + " 题，已作答 " + answered + " 题，答对 " + correct + " 题，正确率 " + pct + "%。" + (wrongList.length ? "错题已自动进入错题本。" : "本轮没有错题。") + "</p>" +
        '<div class="result-stats">' +
          '<div class="result-stat"><strong>' + total + '</strong><span>本轮题量</span></div>' +
          '<div class="result-stat"><strong>' + correct + '</strong><span>答对</span></div>' +
          '<div class="result-stat"><strong>' + (answered - correct) + '</strong><span>答错</span></div>' +
          '<div class="result-stat"><strong>' + pct + '%</strong><span>正确率</span></div>' +
        "</div>" +
        '<div class="result-actions">' +
          '<button class="btn btn-primary" id="practiceAgain" type="button">' + (isQuick ? "再来一组快测" : "再练一轮") + ' <svg class="icon icon-sm"><use data-icon="refresh"></use></svg></button>' +
          '<button class="btn btn-ghost" id="practiceWrongBtn" type="button">重练错题</button>' +
          '<button class="btn btn-ghost" id="practiceHome" type="button">返回题库</button>' +
        "</div>" +
      "</div>" +
      (wrongList.length ? '<div class="review-head"><h3>本轮错题解析</h3><span class="tag red">' + wrongList.length + " 题</span></div>" +
        '<div class="review-list">' + wrongList.map(function (q) {
          return '<details class="review-item" open><summary><span class="r-no">Q' + (state.list.indexOf(q) + 1) + '</span><span class="r-q">' + q.q + '</span><span class="r-state no"><svg class="icon icon-sm"><use data-icon="x"></use></svg></span></summary>' +
            '<div class="review-body"><p><span class="tag red">你的答案</span>' + letters[state.answers[q.id]] + " · " + q.options[state.answers[q.id]] + '</p>' +
            '<p><span class="tag green">正确答案</span>' + letters[q.answer] + " · " + q.options[q.answer] + '</p>' +
            '<p><span class="tag teal">考点</span>' + q.topic + '</p>' +
            "<p>" + q.exp + "</p>" +
            '<p class="exp-basis">依据：' + q.basis + "（版本 " + QUESTION_VERSION + "）</p></div></details>";
        }).join("") + "</div>" : "") +
      "</div>";
    $("#practiceAgain").addEventListener("click", function () {
      if (isQuick) startQuick();
      else startPractice(shuffle(state.list), state.title);
    });
    $("#practiceWrongBtn").addEventListener("click", function () {
      const wrong = DG.getWrong().map(byId).filter(Boolean);
      if (!wrong.length) { DGIcons.toast("错题本是空的"); return; }
      startPractice(shuffle(wrong), "错题重练");
    });
    $("#practiceHome").addEventListener("click", goLanding);
    DGIcons.hydrate($("#quizResult"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------------- 模态框 ---------------- */
  let modalCallback = null;

  function openModal(title, text, confirmText, cb, cancelText) {
    $("#modalTitle").textContent = title;
    $("#modalText").textContent = text;
    $("#modalConfirm").textContent = confirmText || "确认";
    $("#modalCancel").textContent = cancelText || "取消";
    modalCallback = cb;
    $("#modalMask").classList.add("open");
  }

  function closeModal() {
    $("#modalMask").classList.remove("open");
    modalCallback = null;
  }

  function initModal() {
    $("#modalCancel").addEventListener("click", closeModal);
    $("#modalConfirm").addEventListener("click", function () {
      const cb = modalCallback;
      closeModal();
      if (cb) cb();
    });
    $("#modalMask").addEventListener("click", function (e) {
      if (e.target === $("#modalMask")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  function requestExit() {
    if (state.mode === "exam" && !state.submitted) {
      openModal("退出模拟考试？", "本轮考试的作答不会保存，也不会生成成绩记录。", "退出考试", goLanding);
    } else {
      const answered = Object.keys(state.revealed).length;
      if (!answered) { goLanding(); return; }
      openModal("退出本轮练习？", "已完成的练习记录会保留，但本轮答题进度不会保存。", "退出练习", goLanding);
    }
  }

  /* ---------------- 事件与入口 ---------------- */
  function init() {
    renderLanding();
    initModal();

    $$("[data-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const mode = btn.getAttribute("data-mode");
        if (mode === "sequence") startPractice(QUESTIONS.slice(), "顺序练习");
        else if (mode === "random") startPractice(shuffle(QUESTIONS), "随机练习");
        else if (mode === "exam") startExam();
        else if (mode === "quick") startQuick();
        else if (mode === "wrong") {
          const wrong = DG.getWrong().map(byId).filter(Boolean);
          if (!wrong.length) {
            DGIcons.toast("错题本是空的，先去练几道吧");
            return;
          }
          startPractice(shuffle(wrong), "错题重练");
        }
      });
    });

    $("#favBtn").addEventListener("click", function () {
      const fav = DG.getFav().map(byId).filter(Boolean);
      if (!fav.length) {
        DGIcons.toast("还没有收藏题目。答题时点星标即可收藏");
        return;
      }
      startPractice(shuffle(fav), "收藏题练习");
    });

    $("#quitBtn").addEventListener("click", requestExit);
    $("#exitBottom").addEventListener("click", requestExit);
    $("#submitExamBtn").addEventListener("click", confirmSubmit);

    document.addEventListener("keydown", function (e) {
      if (!state.mode || $("#modalMask").classList.contains("open")) return;
      if ($("#quizPractice").style.display === "none") return;
      const q = currentQuestion();
      if (!q) return;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= q.options.length) {
        e.preventDefault();
        selectOption(num - 1);
        return;
      }
      if (e.key === "ArrowRight") {
        if (state.mode === "practice" && isRevealed(q)) nextQuestion();
        else if (state.mode === "exam") nextQuestion();
      } else if (e.key === "ArrowLeft") {
        prevQuestion();
      } else if (e.key === "Enter") {
        const submitBtn = $("#submitQBtn");
        const nextBtn = $("#nextQBtn");
        if (submitBtn && !submitBtn.disabled) { e.preventDefault(); submitPractice(); }
        else if (nextBtn) { e.preventDefault(); nextQuestion(); }
      }
    });

    const params = new URLSearchParams(location.search);
    if (params.get("start") === "quick" || params.get("mode") === "quick") {
      startQuick();
    } else if (params.get("start") === "exam") {
      startExam();
    } else if (params.get("mode") === "wrong") {
      const wrong = DG.getWrong().map(byId).filter(Boolean);
      if (wrong.length) startPractice(shuffle(wrong), "错题重练");
      else DGIcons.toast("错题本是空的，先按章节练几道吧");
    } else if (params.get("mode") === "practice" && params.get("topics")) {
      const topics = params.get("topics").split("|").filter(Boolean);
      let list = QUESTIONS.filter(function (q) { return topics.indexOf(q.topic) !== -1; });
      if (!list.length && params.get("cat")) {
        list = QUESTIONS.filter(function (q) { return q.cat === params.get("cat"); });
      }
      const primary = list.filter(function (q) { return q.topic === topics[0]; });
      const others = list.filter(function (q) { return q.topic !== topics[0]; });
      startPractice(primary.concat(shuffle(others)), topics.join(" / ") + " · 本课练习");
    } else if (params.get("mode") === "practice" && params.get("cat")) {
      const cat = params.get("cat");
      startPractice(QUESTIONS.filter(function (q) { return q.cat === cat; }), cat + " · 章节练习");
    } else if (params.get("mode") === "fav") {
      const fav = DG.getFav().map(byId).filter(Boolean);
      if (fav.length) startPractice(shuffle(fav), "收藏题练习");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
