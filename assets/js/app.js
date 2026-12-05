/* ============ 电工学堂 · 全站共享脚本 ============ */
(function () {
  "use strict";

  const ICONS = {
    zap: '<path d="M13 2 4.5 13H11l-1 9 8.5-11H12l1-9Z"/>',
    "arrow-right": '<path d="M4 12h16M13 5l7 7-7 7"/>',
    "arrow-left": '<path d="M20 12H4M11 19l-7-7 7-7"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/><path d="M8 7h8"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8.1 7.5 9 4.3-.9 7.5-4.4 7.5-9V6L12 3Z"/><path d="m8.8 12 2.1 2.1 4.3-4.3"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-3-3 2.3-2.3Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    alert: '<path d="M12 3 2.8 19h18.4L12 3Z"/><path d="M12 9v4.5M12 17h.01"/>',
    flame: '<path d="M12 22c4.4 0 7-2.8 7-6.6 0-3-1.8-5.3-3.4-7.2C14.2 6.5 13 4.7 13 2c-3.2 1.4-5 4.2-5 7 0 1.6.5 2.8 1.2 3.7-1.7-.3-2.7-1.4-3.2-2.7-.9 1.3-1 2.7-1 4.1C5 19.3 7.8 22 12 22Z"/><path d="M12 22c-1.9 0-3.2-1.3-3.2-3.1 0-1.6 1.2-2.6 2-3.9.6 1 1.4 1.4 2.2 2.4.8 1 .8 2.2.2 3.2-.4.8-1 1.4-1.2 1.4Z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
    award: '<circle cx="12" cy="8" r="5"/><path d="m8.5 12.5-1 9L12 19l4.5 2.5-1-9"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="m5 5 14 14M19 5 5 19"/>',
    spark: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    plug: '<path d="M9 3v6M15 3v6M6 9h12v2a6 6 0 0 1-6 6 6 6 0 0 1-6-6V9Z"/><path d="M12 17v4"/>',
    gauge: '<path d="M4.2 18a9 9 0 1 1 15.6 0"/><path d="M12 13l3.5-4"/><circle cx="12" cy="14" r="1.5"/>',
    bulb: '<path d="M9 18h6M10 22h4M8.5 14.5a6 6 0 1 1 7 0c-.9.8-1.5 1.7-1.5 2.5h-4c0-.8-.6-1.7-1.5-2.5Z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/>',
    flag: '<path d="M5 21V4M5 4h13l-2 4 2 4H5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    "trend-up": '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    "rotate-ccw": '<path d="M3 11a9 9 0 1 0 3-6.7L3 7"/><path d="M3 3v4h4"/>',
    "clipboard": '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4"/>',
    "wifi-off": '<path d="m2 2 20 20M8.5 8.5A10 10 0 0 1 22 9M2 9a15 15 0 0 1 4.5-2.4M5 13a10 10 0 0 1 4-1.5M8.5 17a5 5 0 0 1 7 0"/><path d="M12 21h.01"/>'
  };

  function injectSprite() {
    if (document.getElementById("dg-sprite")) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("id", "dg-sprite");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    svg.innerHTML = "<defs>" + Object.keys(ICONS).map(function (name) {
      return '<symbol id="i-' + name + '" viewBox="0 0 24 24">' + ICONS[name] + "</symbol>";
    }).join("") + "</defs>";
    document.body.insertBefore(svg, document.body.firstChild);
  }

  /* ---------- 本地存储 ---------- */
  const KEYS = {
    lessons: "dg_lessons_v1",
    stats: "dg_stats_v1",
    wrong: "dg_wrong_v1",
    fav: "dg_fav_v1",
    exams: "dg_exams_v1",
    checks: "dg_checks_v1"
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 忽略隐私模式写入失败 */ }
  }
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  const DG = {
    read: read,
    write: write,
    keys: KEYS,
    todayKey: todayKey,
    getLessons: function () { return read(KEYS.lessons, []); },
    isLessonDone: function (id) { return this.getLessons().indexOf(id) !== -1; },
    setLessonDone: function (id, done) {
      let list = this.getLessons();
      if (done && list.indexOf(id) === -1) list.push(id);
      if (!done) list = list.filter(function (x) { return x !== id; });
      write(KEYS.lessons, list);
      document.dispatchEvent(new CustomEvent("dg:progress"));
      return list;
    },
    getStats: function () {
      return read(KEYS.stats, { answered: 0, correct: 0, byCat: {}, days: {} });
    },
    recordAnswer: function (cat, ok) {
      const s = this.getStats();
      s.answered += 1;
      if (ok) s.correct += 1;
      if (!s.byCat[cat]) s.byCat[cat] = { answered: 0, correct: 0 };
      s.byCat[cat].answered += 1;
      if (ok) s.byCat[cat].correct += 1;
      const day = todayKey();
      if (!s.days[day]) s.days[day] = { answered: 0, correct: 0 };
      s.days[day].answered += 1;
      if (ok) s.days[day].correct += 1;
      write(KEYS.stats, s);
      return s;
    },
    getWrong: function () { return read(KEYS.wrong, []); },
    addWrong: function (id) { const l = this.getWrong(); if (l.indexOf(id) === -1) { l.push(id); write(KEYS.wrong, l); } },
    removeWrong: function (id) { write(KEYS.wrong, this.getWrong().filter(function (x) { return x !== id; })); },
    getFav: function () { return read(KEYS.fav, []); },
    toggleFav: function (id) {
      let l = this.getFav();
      if (l.indexOf(id) === -1) l.push(id); else l = l.filter(function (x) { return x !== id; });
      write(KEYS.fav, l);
      return l.indexOf(id) !== -1;
    },
    isFav: function (id) { return this.getFav().indexOf(id) !== -1; },
    getExams: function () { return read(KEYS.exams, []); },
    saveExam: function (record) { const l = this.getExams(); l.unshift(record); write(KEYS.exams, l.slice(0, 20)); return l; },
    getChecks: function () { return read(KEYS.checks, {}); },
    setCheck: function (key, done) { const c = this.getChecks(); c[key] = done; write(KEYS.checks, c); },
    resetAll: function () { Object.keys(KEYS).forEach(function (k) { localStorage.removeItem(KEYS[k]); }); }
  };
  window.DG = DG;

  /* ---------- 图标填充 ---------- */
  function hydrateIcons(root) {
    (root || document).querySelectorAll("use[data-icon]").forEach(function (use) {
      const name = use.getAttribute("data-icon");
      use.setAttribute("href", "#i-" + name);
    });
  }

  /* ---------- 导航 ---------- */
  function initNav() {
    const page = document.body.getAttribute("data-page");
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === page) link.classList.add("active");
    });
    const toggle = document.querySelector(".nav-toggle");
    const mobile = document.querySelector(".mobile-nav");
    if (toggle && mobile) {
      toggle.addEventListener("click", function () {
        const open = mobile.classList.toggle("open");
        document.body.classList.toggle("no-scroll", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.innerHTML = '<svg class="icon"><use href="#i-' + (open ? "x" : "menu") + '"></use></svg>';
      });
      mobile.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          mobile.classList.remove("open");
          document.body.classList.remove("no-scroll");
          toggle.innerHTML = '<svg class="icon"><use href="#i-menu"></use></svg>';
        });
      });
    }
  }

  /* ---------- 滚动显现 ---------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
    items.forEach(function (el) { io.observe(el); });
  }

  function formatDate(ts) {
    const d = new Date(ts);
    return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function toast(message) {
    let el = document.querySelector(".dg-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "dg-toast";
      document.body.appendChild(el);
      const style = document.createElement("style");
      style.textContent = ".dg-toast{position:fixed;left:50%;bottom:30px;transform:translate(-50%,14px);background:#101b2d;color:#fff;font-size:13px;padding:11px 18px;border-radius:999px;z-index:200;opacity:0;transition:.25s;box-shadow:0 12px 30px rgba(0,0,0,.24);max-width:calc(100vw - 40px);text-align:center}.dg-toast.show{opacity:1;transform:translate(-50%,0)}";
      document.head.appendChild(style);
    }
    el.textContent = message;
    requestAnimationFrame(function () { el.classList.add("show"); });
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  function replaceUrl(url) {
    try { history.replaceState(null, "", url); } catch (e) { /* file:// 或部分浏览器禁止修改历史记录 */ }
  }

  document.addEventListener("DOMContentLoaded", function () {
    injectSprite();
    hydrateIcons();
    initNav();
    initReveal();
    const year = document.querySelector("[data-year]");
    if (year) year.textContent = new Date().getFullYear();
  });

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function () {
        /* 离线缓存不可用时不影响网站主体功能 */
      });
    });
  }

  window.DGIcons = { hydrate: hydrateIcons, toast: toast, formatDate: formatDate, replaceUrl: replaceUrl };
})();
