// wikish app — search, render, URL sync
(function () {
  const $ = (s) => document.querySelector(s);

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  }

  // every view in #page, and the one helper that hides all the others —
  // settings, login and the article all fight over the same space
  const VIEWS = ["landing-view", "article-view", "settings-view", "login-view"];
  function hideViewsExcept(id) {
    VIEWS.forEach((v) => {
      const el = document.getElementById(v);
      if (el) el.classList.toggle("hidden", v !== id);
    });
  }
  function showPreviousView() {
    hideViewsExcept($("#content").innerHTML ? "article-view" : "landing-view");
  }

  // the byline shown at the bottom of the article — logged in, it's always you
  // (Auth is a top-level const in js/auth.js: script-scoped, not window.Auth)
  let currentEditorNote = "";
  function loggedByline() {
    const u = typeof Auth !== "undefined" && Auth.currentUser();
    return u ? "This page was last edited by " + u.name + " at 3:47 AM." : currentEditorNote;
  }
  function refreshByline() {
    const note = document.querySelector("#content .editnote");
    if (note) note.textContent = loggedByline();
  }

  function drawLogo(canvas, seed, hue) {
    const rng = PRNG.makeRng(String(seed));
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    ctx.fillStyle = `hsl(${hue}, 60%, 92%)`;
    ctx.fillRect(0, 0, w, w);
    const shapes = rng.int(5, 11);
    for (let i = 0; i < shapes; i++) {
      ctx.beginPath();
      const x = rng.int(0, w);
      const y = rng.int(0, w);
      const r = rng.int(8, 42);
      const h = (hue + rng.int(-60, 60) + 360) % 360;
      ctx.fillStyle = `hsla(${h}, ${rng.int(40, 90)}%, ${rng.int(35, 70)}%, ${rng.float() * 0.7 + 0.3})`;
      if (rng.chance(0.5)) {
        ctx.arc(x, y, r, 0, Math.PI * 2);
      } else if (rng.chance(0.5)) {
        ctx.rect(x - r / 2, y - r / 2, r, r);
      } else {
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y + r);
        ctx.lineTo(x - r, y + r);
        ctx.closePath();
      }
      ctx.fill();
    }
    // initial letter
    ctx.font = `bold ${w * 0.5}px Georgia, serif`;
    ctx.fillStyle = `hsl(${hue}, 50%, 25%)`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((seed + "").charAt(0).toUpperCase(), w / 2, w / 2 + 2);
  }

  function render(word) {
    const art = Article.build(word);
    document.title = art.title + " - Wikish";
    $("#article-title").textContent = art.title;

    // infobox
    const ib = art.infobox;
    $("#infobox").innerHTML = `
      <table class="ib-table">
        <tr><td colspan="2" class="ib-logo"><canvas id="logo" width="140" height="140"></canvas></td></tr>
        <tr><th>Type</th><td>${ib.type}</td></tr>
        <tr><th>Founded</th><td>${ib.founded}</td></tr>
        <tr><th>Founder(s)</th><td>${escapeHtml(ib.founder)}</td></tr>
        <tr><th>Headquarters</th><td>${escapeHtml(ib.hq)}</td></tr>
        <tr><th>CEO</th><td>${escapeHtml(ib.ceo)}</td></tr>
        <tr><th>Revenue</th><td>${ib.revenue}</td></tr>
        <tr><th>Employees</th><td>${ib.employees.toLocaleString()}</td></tr>
        <tr><th>Fate</th><td>${escapeHtml(ib.fate)}</td></tr>
        <tr><th>Website</th><td><a href="#">${escapeHtml(ib.website)}</a></td></tr>
      </table>`;
    drawLogo($("#logo"), ib.logoSeed, ib.color);

    // lead + sections
    let html = `<p class="pron">${escapeHtml(art.pron)}</p>`;
    html += `<p class="lead">${art.lead}</p>`;

    const tocItems = [];
    const secHtml = [];
    art.sections.forEach((s, i) => {
      const id = "sec" + i;
      tocItems.push(`<li><a href="#${id}">${escapeHtml(s.title)}</a></li>`);
      if (s.isCategories) {
        secHtml.push(`<div class="section categories" id="${id}">${s.html.join("")}</div>`);
      } else {
        secHtml.push(`<div class="section" id="${id}"><h2><span class="mw-headline">${escapeHtml(s.title)}</span></h2>${s.html.join("")}</div>`);
      }
    });
    // build toc as a string first — #toc only exists once #content is set
    html += `<div id="toc"><div class="toc-title">Contents</div><ol>${tocItems.join("")}</ol></div>`;
    html += secHtml.join("");

    currentEditorNote = art.editorNote;
    $("#content").innerHTML = html + `<p class="editnote">${escapeHtml(loggedByline())}</p>`;
    hideViewsExcept("article-view");

    // URL sync
    const url = new URL(location);
    url.searchParams.set("q", word);
    history.replaceState(null, "", url);
  }

  function search(word) {
    word = (word || "").trim();
    if (!word) return;
    render(word);
    window.scrollTo(0, 0);
  }

  function randomWord() {
    const rng = PRNG.makeRng(String(Date.now()));
    const a = ["bread", "filing", "mango", "void", "sideways", "liquidation", "tophat", "reactor", "objection", "pixel", "cursed", "bureau", "loaf", "fax", "hostile"];
    const b = ["corporation", "incident", "engine", "syndicate", "protocol", "foundation", "alliance", "paradox", "accord", "catastrophe", "institute", "directive"];
    return rng.pick(a) + " " + rng.pick(b);
  }

  // toast — replaces native alert() so browser dialog-blocking can't kill the jokes
  function toast(msg) {
    let t = document.getElementById("wikish-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "wikish-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._hide);
    t._hide = setTimeout(() => t.classList.remove("show"), 4500);
  }

  // tab stubs — cursed error messages
  const tabMsgs = {
    talk: "The talk page is empty because nobody wanted to discuss this. Someone typed 'no' and left.",
    edit: "Editing is disabled. The article is being held together by citations and hope.",
    history: "Page history unavailable. There was only ever one edit. It was a typo. It was fixed. The typo was the content.",
    read: "You are reading it. Stop clicking things.",
  };

  function init() {
    $("#search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      search($("#search-input").value);
    });
    $("#search-form-lg").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = $("#search-input-lg").value;
      $("#search-input").value = v;
      search(v);
    });
    $("#random-btn").addEventListener("click", () => search(randomWord()));
    $("#logo-link").addEventListener("click", (e) => {
      e.preventDefault();
      hideViewsExcept("landing-view");
      const url = new URL(location);
      url.searchParams.delete("q");
      history.replaceState(null, "", url);
      document.title = "Wikish";
    });
    document.querySelectorAll(".tab").forEach((t) => {
      t.addEventListener("click", (e) => {
        e.preventDefault();
        const k = t.dataset.tab;
        if (k === "article") {
          // back from settings or login if either is open
          const overlayOpen =
            !$("#settings-view").classList.contains("hidden") ||
            !$("#login-view").classList.contains("hidden");
          if (overlayOpen) showPreviousView();
          return;
        }
        toast(tabMsgs[k] || "This tab is decorative.");
      });
    });

    // footer / misc toast links
    document.querySelectorAll("[data-toast]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        toast(el.dataset.toast);
      });
    });

    // settings — dark mode toggle, persisted
    const themeBtn = $("#settings-btn");
    const settingsView = $("#settings-view");
    themeBtn.addEventListener("click", () => {
      const opening = settingsView.classList.contains("hidden");
      if (opening) {
        hideViewsExcept("settings-view");
        window.scrollTo(0, 0);
      } else {
        showPreviousView();
      }
    });

    const darkToggle = $("#dark-toggle");
    darkToggle.checked = document.documentElement.getAttribute("data-theme") === "dark";
    darkToggle.addEventListener("change", () => {
      if (darkToggle.checked) {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("wikish-theme", "dark");
        toast("dark mode enabled. the void approves.");
      } else {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("wikish-theme", "light");
        toast("dark mode disabled. the void is disappointed.");
      }
    });

    // deep link
    const q = new URL(location).searchParams.get("q");
    if (q) {
      $("#search-input").value = q;
      search(q);
    }
  }

  // small API for js/auth.js (toast + view juggling + byline refresh)
  window.WikishApp = { toast, hideViewsExcept, showPreviousView, refreshByline };

  document.addEventListener("DOMContentLoaded", init);
})();
