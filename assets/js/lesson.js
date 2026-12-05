/* ============ 课程详情 ============ */
(function () {
  "use strict";

  let currentLesson = null;
  let allLessons = [];
  let currentIndex = -1;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function renderSection(sec, i) {
    switch (sec.type) {
      case "p":
        return "<p>" + sec.text + "</p>";
      case "h":
        return '<h2 id="sec-' + i + '">' + sec.text + "</h2>";
      case "list":
        return "<ul>" + sec.items.map(function (item) { return "<li>" + item + "</li>"; }).join("") + "</ul>";
      case "table":
        return '<div class="table-wrap"><table><thead><tr>' + sec.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") +
          "</tr></thead><tbody>" + sec.rows.map(function (row) {
            return "<tr>" + row.map(function (cell) { return "<td>" + cell + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table></div>";
      case "tip": {
        const kind = sec.kind || "tip";
        const icon = kind === "warn" ? "alert" : kind === "note" ? "info" : "bulb";
        return '<div class="callout ' + kind + '"><span class="callout-icon"><svg class="icon icon-sm"><use data-icon="' + icon + '"></use></svg></span>' +
          "<div><strong>" + sec.title + "</strong><p>" + sec.text + "</p></div></div>";
      }
      case "formula":
        return '<div class="formula"><div class="f-label">' + (sec.label || "FORMULA") + '</div><div class="f-main">' + sec.main + '</div>' +
          (sec.note ? '<div class="f-note">' + sec.note + "</div>" : "") + "</div>";
      case "key":
        return '<div class="key-box"><div class="kb-head"><svg class="icon icon-sm"><use data-icon="check"></use></svg>' + sec.title + "</div><ul>" +
          sec.items.map(function (item) { return "<li>" + item + "</li>"; }).join("") + "</ul></div>";
      default:
        return "";
    }
  }

  function setDoneUI(done) {
    const label = done ? "已完成 · 点击取消" : "标记本课完成";
    const main = document.getElementById("mainDoneBtn");
    const aside = document.getElementById("asideDoneBtn");
    if (main) {
      main.className = "btn " + (done ? "btn-ghost" : "btn-primary");
      main.innerHTML = '<svg class="icon icon-sm"><use data-icon="check"></use></svg><span>' + label + "</span>";
    }
    if (aside) {
      aside.className = "btn btn-sm " + (done ? "btn-ghost" : "btn-primary");
      aside.innerHTML = '<svg class="icon icon-sm"><use data-icon="check"></use></svg><span>' + label + "</span>";
    }
    const state = document.getElementById("lessonDoneState");
    if (state) state.textContent = done ? "已完成" : "未完成";
  }

  function toggleDone() {
    if (!currentLesson) return;
    const next = !DG.isLessonDone(currentLesson.id);
    DG.setLessonDone(currentLesson.id, next);
    setDoneUI(next);
    DGIcons.hydrate(document);
    DGIcons.toast(next ? "已记录完成，继续下一课吧" : "已取消完成标记");
  }

  function init() {
    const id = new URLSearchParams(location.search).get("id") || "l1";
    allLessons = [];
    COURSE.forEach(function (mod) {
      mod.lessons.forEach(function (lesson) { allLessons.push({ lesson: lesson, mod: mod }); });
    });
    currentIndex = allLessons.findIndex(function (item) { return item.lesson.id === id; });

    const article = document.getElementById("lessonArticle");
    if (currentIndex === -1) {
      document.getElementById("lessonTitle").textContent = "没有找到这一课";
      article.innerHTML = '<p>课程编号可能不正确。请回到<a href="course.html">课程列表</a>重新选择。</p>';
      return;
    }

    const item = allLessons[currentIndex];
    currentLesson = item.lesson;
    const lesson = item.lesson;
    const mod = item.mod;
    document.title = lesson.title + " · 电工学堂";
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", lesson.summary + " 低压电工系统课程 · 电工学堂");

    document.getElementById("lessonTitle").textContent = lesson.title;
    document.getElementById("lessonMinutes").textContent = lesson.minutes + " 分钟";
    document.getElementById("lessonModule").textContent = mod.num + " · " + mod.title;
    document.getElementById("lessonDifficulty").textContent = lesson.difficulty;
    document.getElementById("lessonCrumbs").innerHTML =
      '<a href="index.html">首页</a><svg class="icon icon-sm"><use data-icon="chevron-right"></use></svg>' +
      '<a href="course.html">系统课程</a><svg class="icon icon-sm"><use data-icon="chevron-right"></use></svg>' +
      '<a href="course.html#' + mod.id + '">' + mod.title + "</a>";

    const tags = document.getElementById("lessonTags");
    tags.innerHTML = lesson.tags.map(function (t, i) {
      return '<span class="tag ' + (i === 0 ? "yellow" : "") + '">' + t + "</span>";
    }).join("") + '<span class="tag">' + lesson.minutes + " 分钟</span>";

    let html = '<p class="lead-p">' + lesson.summary + "</p>";
    html += '<div class="lesson-source"><div><span class="tag teal">依据</span><strong>' + (lesson.basisNote || "59号文（2025版）") + '</strong></div>' +
      '<div class="source-meta">内容版本 ' + SITE_VERSION + ' · 复核 ' + CONTENT_REVIEWED + ' · ' +
      '<a href="' + OFFICIAL_SOURCES.standard.url + '" target="_blank" rel="noopener">59号文</a> · ' +
      '<a href="' + OFFICIAL_SOURCES.order19.url + '" target="_blank" rel="noopener">19号令</a> · ' +
      '<a href="' + OFFICIAL_SOURCES.gdPractical.url + '" target="_blank" rel="noopener">广东实操说明</a></div></div>';
    html += '<p style="color:var(--muted);font-size:13px;margin-top:6px">下面按“概念 → 场景 → 考点”的顺序展开。看到黄色提示框，建议停下来用自己的话复述一遍。带“待核验”的内容，请以当地考点和实操教员要求为准。</p>';
    lesson.sections.forEach(function (sec, i) { html += renderSection(sec, i); });

    const prev = allLessons[currentIndex - 1];
    const next = allLessons[currentIndex + 1];
    html += '<div class="lesson-footer"><div class="lf-hint">学完了？做个标记，进度会保存在本机。</div>' +
      '<button class="btn btn-primary" id="mainDoneBtn" type="button"><svg class="icon icon-sm"><use data-icon="check"></use></svg><span>标记本课完成</span></button></div>';
    article.innerHTML = html;
    DGIcons.hydrate(article);

    const toc = document.getElementById("lessonToc");
    toc.innerHTML = lesson.sections.map(function (sec, i) {
      return sec.type === "h" ? '<a href="#sec-' + i + '" data-sec="sec-' + i + '">' + sec.text + "</a>" : "";
    }).join("") || '<a href="#lessonArticle">本课内容</a>';

    const quizLink = document.getElementById("quizLink");
    if (quizLink) {
      const topics = lesson.quizTopics || [lesson.quizCat];
      const count = QUESTIONS.filter(function (q) { return topics.indexOf(q.topic) !== -1; }).length;
      quizLink.href = "quiz.html?mode=practice&topics=" + encodeURIComponent(topics.join("|")) + "&cat=" + encodeURIComponent(lesson.quizCat);
      quizLink.innerHTML = "配套练习 · " + count + " 题 <svg class=\"icon icon-sm\"><use data-icon=\"arrow-right\"></use></svg>";
      quizLink.title = "练习考点：" + topics.join("、");
    }

    const nav = document.getElementById("lessonNav");
    nav.innerHTML =
      (prev ? '<a class="prev" href="lesson.html?id=' + prev.lesson.id + '"><svg class="icon"><use data-icon="arrow-left"></use></svg><span><small>上一课</small><strong>' + prev.lesson.title + "</strong></span></a>" : '<span></span>') +
      (next ? '<a class="next" href="lesson.html?id=' + next.lesson.id + '"><span><small>下一课</small><strong>' + next.lesson.title + '</strong></span><svg class="icon"><use data-icon="arrow-right"></use></svg></a>' :
        '<a class="next" href="quiz.html?start=exam"><span><small>课程结束</small><strong>去模拟考试检验一下</strong></span><svg class="icon"><use data-icon="arrow-right"></use></svg></a>');

    setDoneUI(DG.isLessonDone(lesson.id));
    document.getElementById("mainDoneBtn").addEventListener("click", toggleDone);
    document.getElementById("asideDoneBtn").addEventListener("click", toggleDone);

    // 目录点击平滑滚动
    toc.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        const target = document.getElementById(a.getAttribute("href").slice(1));
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.pageYOffset - 96;
        window.scrollTo({ top: top, behavior: "smooth" });
        DGIcons.replaceUrl("#" + target.id);
      });
    });

    // 阅读进度 + 目录高亮
    const line = document.getElementById("readingLine");
    const headings = Array.prototype.slice.call(article.querySelectorAll("h2"));
    const tocLinks = Array.prototype.slice.call(toc.querySelectorAll("a[data-sec]"));
    let ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        const rect = article.getBoundingClientRect();
        const total = article.offsetHeight - window.innerHeight + 160;
        const passed = Math.min(Math.max(120 - rect.top, 0), Math.max(total, 1));
        if (line) line.style.width = Math.min(100, Math.round((passed / Math.max(total, 1)) * 100)) + "%";
        let active = null;
        headings.forEach(function (h) {
          if (h.getBoundingClientRect().top < 150) active = h.id;
        });
        tocLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-sec") === active); });
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (location.hash && location.hash.indexOf("sec-") === 0) {
      setTimeout(function () {
        const target = document.getElementById(location.hash.slice(1));
        if (target) {
          const top = target.getBoundingClientRect().top + window.pageYOffset - 96;
          window.scrollTo({ top: top, behavior: "smooth" });
        }
      }, 120);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
