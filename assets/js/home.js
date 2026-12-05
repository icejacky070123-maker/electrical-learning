/* ============ 首页仪表盘 ============ */
(function () {
  "use strict";

  function init() {
    if (!window.DG || typeof COURSE === "undefined") return;
    const total = COURSE.reduce(function (n, m) { return n + m.lessons.length; }, 0);
    const done = DG.getLessons().filter(function (id) {
      return COURSE.some(function (m) { return m.lessons.some(function (l) { return l.id === id; }); });
    }).length;
    const stats = DG.getStats();
    const exams = DG.getExams();
    const pct = total ? Math.round((done / total) * 100) : 0;
    const accuracy = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : null;
    const best = exams.length ? Math.max.apply(null, exams.map(function (e) { return e.score; })) : null;

    const ring = document.getElementById("heroRing");
    const pctEl = document.getElementById("heroPct");
    if (ring) ring.style.setProperty("--p", pct);
    if (pctEl) pctEl.textContent = pct + "%";

    const lessonBar = document.getElementById("barLessons");
    if (lessonBar) lessonBar.style.width = pct + "%";
    const lessonNum = document.getElementById("numLessons");
    if (lessonNum) lessonNum.textContent = done + " / " + total;

    const accBar = document.getElementById("barAccuracy");
    if (accBar) accBar.style.width = (accuracy === null ? 0 : accuracy) + "%";
    const accNum = document.getElementById("numAccuracy");
    if (accNum) accNum.textContent = accuracy === null ? "--" : accuracy + "%";

    const examBar = document.getElementById("barExam");
    if (examBar) examBar.style.width = (best === null ? 0 : Math.min(best, 100)) + "%";
    const examNum = document.getElementById("numExam");
    if (examNum) examNum.textContent = best === null ? "未参加" : best + " 分";

    const title = document.getElementById("heroTitle");
    const sub = document.getElementById("heroSub");
    if (title && done > 0) {
      if (pct >= 100) {
        title.innerHTML = "课程已全部完成，<br>接下来把错题刷透";
        sub.textContent = "去做一套模拟卷，检验真实水平。";
      } else {
        title.innerHTML = "已经学了 " + done + " 节课，<br>继续保持这个节奏";
        sub.textContent = "下一节已经给你准备好了，接着往下学。";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", init);
  window.addEventListener("pageshow", function (e) { if (e.persisted) init(); });
})();
