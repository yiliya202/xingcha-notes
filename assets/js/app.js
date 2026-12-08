/* ============================================================
   星槎手记 · 交互与渲染
   ============================================================ */
(function () {
  "use strict";

  var SITE = window.SITE || {
    name: "星槎手记",
    tagline: {},
    about: [],
    facts: [],
    socials: []
  };
  var POSTS = Array.isArray(window.POSTS) ? window.POSTS : [];
  var THEMES = { tech: "科技", guofeng: "古风", minimal: "简约" };
  var root = document.documentElement;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function reduceMotion() { return motionQuery.matches; }
  function pad(n) { return String(n).padStart(2, "0"); }

  /* ---------------- 主题 ---------------- */

  function setTheme(name, opts) {
    opts = opts || {};
    if (!THEMES[name]) name = "tech";
    root.setAttribute("data-theme", name);

    $$("[data-set-theme]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.setTheme === name));
    });

    var tag = $("#tagline");
    if (tag && SITE.tagline && SITE.tagline[name] && tag.textContent !== SITE.tagline[name]) {
      tag.classList.add("is-fading");
      window.setTimeout(function () {
        tag.textContent = SITE.tagline[name];
        tag.classList.remove("is-fading");
      }, reduceMotion() ? 0 : 170);
    }

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var bg = getComputedStyle(root).getPropertyValue("--bg").trim();
      if (bg) meta.setAttribute("content", bg);
    }

    try { localStorage.setItem("xc-theme", name); } catch (e) { /* 忽略隐私模式 */ }

    document.dispatchEvent(new CustomEvent("themechange", { detail: name }));
    if (!opts.silent) toast("主题 · " + THEMES[name]);
  }

  function initTheme() {
    var current = root.getAttribute("data-theme");
    if (!THEMES[current]) current = "tech";
    setTheme(current, { silent: true });

    $$("[data-set-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () { setTheme(btn.dataset.setTheme); });
    });

    document.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
      var map = { "1": "tech", "2": "guofeng", "3": "minimal" };
      if (map[e.key]) setTheme(map[e.key]);
    });
  }

  /* ---------------- 轻提示 ---------------- */

  var toastEl = null;
  var toastTimer = 0;

  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove("is-on"); }, 1600);
  }

  /* ---------------- 星空画布 ---------------- */

  function initStars() {
    var canvas = $("#stars");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var stars = [];
    var raf = 0;
    var w = 0;
    var h = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(28, Math.round((w * h) / 15000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.25 + 0.25,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.012 + 0.003
        });
      }
    }

    function frame() {
      if (root.getAttribute("data-theme") !== "tech") { raf = 0; return; }
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.phase += s.speed;
        var alpha = 0.18 + Math.abs(Math.sin(s.phase)) * 0.72;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 9 === 0 ? "#c8b6ff" : "#c9efff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = window.requestAnimationFrame(frame);
    }

    function start() {
      if (raf || reduceMotion()) return;
      if (!w || !h) resize();
      raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, w, h);
    }

    window.addEventListener("resize", function () {
      if (root.getAttribute("data-theme") === "tech") resize();
    });

    document.addEventListener("themechange", function (e) {
      if (e.detail === "tech") start(); else stop();
    });

    resize();
    start();
  }

  /* ---------------- 时钟 ---------------- */

  function initClock() {
    var el = $("#clock");
    if (!el) return;
    var tick = function () {
      var d = new Date();
      el.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    };
    tick();
    window.setInterval(tick, 1000);
  }

  /* ---------------- 入场动画 ---------------- */

  var revealObserver = null;
  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
  }

  function watchReveals(ctx) {
    $$(".reveal", ctx || document).forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-in");
    });
  }

  /* ---------------- 首页 ---------------- */

  var state = { tag: "全部", q: "" };
  var allTags = [];

  function fmtDate(iso) { return iso ? String(iso).replace(/-/g, ".") : ""; }

  function cardHTML(post, i, feature) {
    return '' +
      '<article class="post-card reveal' + (feature ? " post-card--feature" : "") + '" style="--d:' + Math.min(i, 6) * 55 + 'ms">' +
        '<a class="card-link" href="post.html?id=' + encodeURIComponent(post.slug) + '">' +
          '<div class="card-top">' +
            '<span class="card-num">' + pad(i + 1) + '</span>' +
            '<time datetime="' + post.date + '">' + fmtDate(post.date) + '</time>' +
          '</div>' +
          '<h3 class="card-title">' + post.title + '</h3>' +
          '<p class="card-excerpt">' + post.excerpt + '</p>' +
          '<div class="card-foot">' +
            '<span class="card-tags">' + post.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join("") + '</span>' +
            '<span class="card-more">' + post.read + ' 分钟 <span aria-hidden="true">↗</span></span>' +
          '</div>' +
        '</a>' +
      '</article>';
  }

  function renderChips() {
    var box = $("#chips");
    if (!box) return;
    box.innerHTML = allTags.map(function (t) {
      return '<button type="button" class="chip" data-tag="' + t + '" aria-pressed="' + (t === state.tag) + '">' + t + '</button>';
    }).join("");
    box.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tag]");
      if (!btn) return;
      state.tag = btn.dataset.tag;
      $$(".chip", box).forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.tag === state.tag));
      });
      renderPosts();
    });
  }

  function renderPosts() {
    var grid = $("#post-grid");
    if (!grid) return;
    var q = state.q.toLowerCase();
    var list = POSTS.filter(function (p) {
      var okTag = state.tag === "全部" || p.tags.indexOf(state.tag) > -1;
      var hay = (p.title + " " + p.excerpt + " " + p.tags.join(" ")).toLowerCase();
      return okTag && (!q || hay.indexOf(q) > -1);
    });
    var plain = state.tag === "全部" && !q;

    grid.innerHTML = list.length
      ? list.map(function (p, i) { return cardHTML(p, i, plain && i === 0 && p.featured); }).join("")
      : '<div class="empty">没有找到匹配的文章。试试「代码」「雨」或者 <code>古风</code>？</div>';

    var count = $("#post-count");
    if (count) count.textContent = String(list.length);

    watchReveals(grid);

    $$(".post-card", grid).forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  function renderAbout() {
    var lead = $("#about-lead");
    var text = $("#about-text");
    var socials = $("#socials");
    var facts = $("#facts");
    var about = Array.isArray(SITE.about) ? SITE.about : [];

    if (lead && about.length) lead.textContent = about[0];
    if (text) text.innerHTML = about.slice(1).map(function (p) { return "<p>" + p + "</p>"; }).join("");

    if (socials && Array.isArray(SITE.socials)) {
      socials.innerHTML = SITE.socials.map(function (item) {
        var isMail = /^mailto:/.test(item[1]);
        return '<a href="' + item[1] + '"' + (isMail ? "" : ' target="_blank" rel="noopener"') + '>' +
          '<span aria-hidden="true">' + (item[2] || "↗") + '</span>' + item[0] + '</a>';
      }).join("");
    }

    if (facts && Array.isArray(SITE.facts)) {
      facts.innerHTML = SITE.facts.map(function (row) {
        return '<div><dt>' + row[0] + '</dt><dd>' + row[1] + '</dd></div>';
      }).join("");
    }
  }

  function initHome() {
    var grid = $("#post-grid");
    if (!grid) return;

    allTags = ["全部"].concat(Array.from(new Set(POSTS.reduce(function (acc, p) { return acc.concat(p.tags); }, []))));
    renderChips();

    var search = $("#search");
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value.trim();
        renderPosts();
      });
    }

    renderPosts();
    renderAbout();

    var heroCount = $("#post-count-hero");
    if (heroCount) heroCount.textContent = String(POSTS.length);
  }

  /* ---------------- 文章页 ---------------- */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* 忽略 */ }
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  function enhanceCode() {
    $$("#post-body pre").forEach(function (pre) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "复制";
      btn.setAttribute("aria-label", "复制代码");
      btn.addEventListener("click", function () {
        var code = pre.querySelector("code");
        copyText(code ? code.innerText : pre.innerText).then(function () {
          btn.textContent = "已复制";
          window.setTimeout(function () { btn.textContent = "复制"; }, 1400);
        });
      });
      pre.appendChild(btn);
    });
  }

  function buildToc() {
    var headings = $$("#post-body h2, #post-body h3");
    var nav = $("#toc-nav");
    var toc = $("#toc");
    if (!nav || !toc) return;
    if (!headings.length) { toc.style.display = "none"; return; }

    nav.innerHTML = headings.map(function (h, i) {
      var id = h.id || ("sec-" + (i + 1));
      h.id = id;
      var lvl = h.tagName === "H3" ? "lvl-3" : "lvl-2";
      return '<a class="' + lvl + '" href="#' + id + '">' + h.textContent + "</a>";
    }).join("");

    if (!("IntersectionObserver" in window)) return;
    var links = $$("a", nav);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-12% 0px -72% 0px" });
    headings.forEach(function (h) { spy.observe(h); });
  }

  function buildPostNav(post) {
    var body = $("#post-body");
    var main = body && body.closest(".post-main");
    if (!body || !main) return;
    var idx = POSTS.indexOf(post);
    var newer = POSTS[idx - 1];
    var older = POSTS[idx + 1];
    if (!newer && !older) return;

    var nav = document.createElement("nav");
    nav.className = "post-nav";
    nav.setAttribute("aria-label", "上一篇与下一篇");
    var html = "";
    if (newer) {
      html += '<a href="post.html?id=' + encodeURIComponent(newer.slug) + '"><span class="dir">← 上一篇 · 更新</span><span class="ttl">' + newer.title + "</span></a>";
    } else {
      html += "<span></span>";
    }
    if (older) {
      html += '<a class="next" href="post.html?id=' + encodeURIComponent(older.slug) + '"><span class="dir">下一篇 · 更早 →</span><span class="ttl">' + older.title + "</span></a>";
    }
    nav.innerHTML = html;
    main.appendChild(nav);
  }

  function initPost() {
    var body = $("#post-body");
    if (!body) return;

    var id = new URLSearchParams(window.location.search).get("id");
    var post = POSTS.filter(function (p) { return p.slug === id; })[0];

    if (!post) {
      $("#post-layout").hidden = true;
      $("#post-missing").hidden = false;
      $("#post-title").textContent = "文章未找到";
      $("#post-meta").innerHTML = '<span>404 · NOT FOUND</span>';
      document.title = "文章未找到 · " + SITE.name;
      return;
    }

    document.title = post.title + " · " + SITE.name;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", post.excerpt);

    $("#post-title").textContent = post.title;
    $("#post-meta").innerHTML =
      '<time datetime="' + post.date + '">' + fmtDate(post.date) + "</time>" +
      '<span class="sep" aria-hidden="true"></span>' +
      "<span>" + post.read + " 分钟阅读</span>" +
      '<span class="sep" aria-hidden="true"></span>' +
      post.tags.map(function (t) { return '<span class="tag">' + t + "</span>"; }).join("");

    body.innerHTML = post.content;
    buildToc();
    buildPostNav(post);
    enhanceCode();
    watchReveals();
  }

  /* ---------------- 滚动进度 ---------------- */

  function initProgress() {
    var bar = $("#progress");
    if (!bar) return;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.width = (p * 100).toFixed(2) + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initHeader() {
    var header = $("#site-header");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 6); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- 启动 ---------------- */

  function init() {
    initHeader();
    initTheme();
    initStars();
    initClock();
    initProgress();

    $$("[data-github]").forEach(function (a) {
      if (SITE.github) a.setAttribute("href", SITE.github);
    });
    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
    var footerAuthor = $("#footer-author");
    if (footerAuthor && SITE.author) footerAuthor.textContent = SITE.author;

    if ($("#post-body")) initPost(); else initHome();
    watchReveals();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
