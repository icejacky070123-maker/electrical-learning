/* ============ 课程列表 ============ */
(function () {
  "use strict";

  let filter = "all";
  let query = "";

  function moduleColor(color) {
    return ["yellow", "orange", "teal", "blue"].indexOf(color) !== -1 ? color : "yellow";
  }

  function lessonSearchText(lesson) {
    const parts = [lesson.title, lesson.summary, lesson.tags.join(" ")];
    lesson.sections.forEach(function (sec) {
      if (sec.text) parts.push(sec.text);
      if (sec.title) parts.push(sec.title);
      if (sec.main) parts.push(sec.main);
      if (sec.note) parts.push(sec.note);
      if (sec.items) parts.push(sec.items.join(" "));
      if (sec.head) parts.push(sec.head.join(" "));
      if (sec.rows) parts.push(sec.rows.map(function (row) { return row.join(" "); }).join(" "));
      if (sec.question) parts.push(sec.question);
      if (sec.steps) parts.push(sec.steps.join(" "));
      if (sec.answer) parts.push(sec.answer);
    });
    return parts.join(" ").toLowerCase();
  }

  function render() {
    const box = document.getElementById("courseModules");
    if (!box) return;
    const allCourseLessons = COURSE.flatMap(function (m) { return m.lessons; });
    const completed = DG.getLessons().filter(function (id) {
      return allCourseLessons.some(function (lesson) { return lesson.id === id; });
    });
    let visibleLessons = 0;
    let html = "";

    COURSE.forEach(function (mod) {
      const lessons = mod.lessons.filter(function (lesson) {
        const isDone = completed.indexOf(lesson.id) !== -1;
        const matchFilter = filter === "all" || (filter === "done" && isDone) || (filter === "todo" && !isDone);
        const haystack = (lesson.title + " " + lesson.summary + " " + mod.title + " " + lesson.tags.join(" ") + " " + lessonSearchText(lesson)).toLowerCase();
        const matchQuery = !query || haystack.indexOf(query) !== -1;
        return matchFilter && matchQuery;
      });
      if (!lessons.length) return;
      visibleLessons += lessons.length;

      html += '<section class="module-block" id="' + mod.id + '">' +
        '<div class="mb-head">' +
          '<span class="module-icon ' + moduleColor(mod.color) + '"><svg class="icon"><use data-icon="' + mod.icon + '"></use></svg></span>' +
          '<div class="mb-title"><h3>' + mod.num + " · " + mod.title + '</h3><p>' + mod.subtitle + '</p></div>' +
          '<span class="mb-count">' + lessons.length + " / " + mod.lessons.length + " 课</span>" +
        "</div>";
      lessons.forEach(function (lesson, idx) {
        const isDone = completed.indexOf(lesson.id) !== -1;
        const originalIndex = mod.lessons.indexOf(lesson) + 1;
        html += '<a class="lesson-row' + (isDone ? " done" : "") + '" href="lesson.html?id=' + lesson.id + '">' +
          '<span class="lesson-status"><svg class="icon"><use data-icon="check"></use></svg></span>' +
          '<span class="lesson-index">' + String(originalIndex).padStart(2, "0") + '</span>' +
          '<span class="lesson-name"><strong>' + lesson.title + '</strong><span>' + lesson.summary + '</span></span>' +
          '<span class="tag ' + (lesson.difficulty === "实操必考" ? "orange" : lesson.difficulty === "必考" ? "yellow" : "teal") + '">' + lesson.difficulty + '</span>' +
          '<span class="row-arrow"><svg class="icon icon-sm"><use data-icon="arrow-right"></use></svg></span>' +
        "</a>";
      });
      html += "</section>";
    });

    box.innerHTML = html;
    DGIcons.hydrate(box);
    document.getElementById("courseEmpty").style.display = visibleLessons ? "none" : "block";

    const total = COURSE.reduce(function (n, m) { return n + m.lessons.length; }, 0);
    const done = completed.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById("coursePct").textContent = pct + "%";
    document.getElementById("courseDone").textContent = done + " / " + total + " 已完成";
    document.getElementById("courseProgressBar").style.width = pct + "%";

    const next = COURSE.flatMap(function (m) { return m.lessons; }).filter(function (l) { return completed.indexOf(l.id) === -1; })[0];
    if (next) {
      document.getElementById("continueTitle").textContent = done ? "接着学：" + next.title : "从第一课开始：" + next.title;
      document.getElementById("continueText").innerHTML = '已完成 ' + done + ' 节，还剩 ' + (total - done) + ' 节。<a href="lesson.html?id=' + next.id + '" style="color:var(--teal);font-weight:700">继续学习 →</a>';
    } else {
      document.getElementById("continueTitle").textContent = "28 节课已全部完成";
      document.getElementById("continueText").innerHTML = '接下来去 <a href="quiz.html?start=exam" style="color:var(--teal);font-weight:700">做一套模拟卷</a>，检验真实水平。';
    }
  }

  function init() {
    render();

    document.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-filter]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        filter = btn.getAttribute("data-filter");
        render();
      });
    });

    const search = document.getElementById("courseSearch");
    if (search) {
      let timer;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          query = search.value.trim().toLowerCase();
          render();
        }, 160);
      });
    }

    if (location.hash) {
      setTimeout(function () {
        const el = document.querySelector(location.hash);
        if (el) {
          const top = el.getBoundingClientRect().top + window.pageYOffset - 150;
          window.scrollTo({ top: top, behavior: "smooth" });
          el.style.borderColor = "var(--yellow)";
        }
      }, 120);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
  window.addEventListener("pageshow", function (e) { if (e.persisted) { render(); } });
})();
