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

  // infobox logo —6 deterministic styles. the letter is the ARTICLE's
  // initial (the old version printed the first digit of the prng seed,
  // which is why every logo looked like "7 with shapes")
  function drawLogo(canvas, seed, hue, letter, word) {
    const rng = PRNG.makeRng(String(seed));
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const style = rng.int(0, 5);
    const L = String(letter || "W").toUpperCase().charAt(0);
    const hue2 = (hue + rng.int(40, 180)) % 360;
    const serif = (px, weight) => `${weight || "bold"} ${px}px Georgia, serif`;
    const center = (txt, font, color) => {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, w / 2, w / 2);
    };

    if (style === 0) {
      // monogram badge — solid field, ring, big serif letter
      ctx.fillStyle = `hsl(${hue}, 60%, 45%)`;
      ctx.fillRect(0, 0, w, w);
      ctx.beginPath();
      ctx.arc(w / 2, w / 2, w * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${hue}, 45%, 93%)`;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = `hsl(${hue}, 55%, 30%)`;
      ctx.stroke();
      center(L, serif(w * 0.5), `hsl(${hue}, 60%, 28%)`);
    } else if (style === 1) {
      // geometric emblem — gradient field, scattered shapes, letter on top
      const g = ctx.createLinearGradient(0, 0, w, w);
      g.addColorStop(0, `hsl(${hue}, 65%, 50%)`);
      g.addColorStop(1, `hsl(${hue2}, 70%, 38%)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      const shapes = rng.int(5, 10);
      for (let i = 0; i < shapes; i++) {
        ctx.beginPath();
        const x = rng.int(0, w);
        const y = rng.int(0, w);
        const r = rng.int(8, 34);
        const h = (hue + rng.int(-70, 70) + 360) % 360;
        ctx.fillStyle = `hsla(${h}, ${rng.int(45, 90)}%, ${rng.int(40, 75)}%, ${rng.float() * 0.6 + 0.25})`;
        if (rng.chance(0.5)) ctx.arc(x, y, r, 0, Math.PI * 2);
        else if (rng.chance(0.5)) ctx.rect(x - r / 2, y - r / 2, r, r);
        else {
          ctx.moveTo(x, y - r);
          ctx.lineTo(x + r, y + r);
          ctx.lineTo(x - r, y + r);
          ctx.closePath();
        }
        ctx.fill();
      }
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 6;
      center(L, serif(w * 0.52), "#fff");
      ctx.shadowBlur = 0;
    } else if (style === 2) {
      // wordmark — clean field, full word, underline bar
      ctx.fillStyle = `hsl(${hue}, 25%, 95%)`;
      ctx.fillRect(0, 0, w, w);
      const wd = String(word || L).toUpperCase().slice(0, 12);
      const fs = Math.min(22, Math.floor((w - 14) / (wd.length * 0.62)));
      ctx.font = `bold ${fs}px Georgia, serif`;
      ctx.fillStyle = `hsl(${hue}, 55%, 35%)`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(wd, w / 2, w / 2 - 6);
      ctx.fillStyle = `hsl(${hue2}, 70%, 50%)`;
      ctx.fillRect(w * 0.15, w / 2 + fs * 0.7, w * 0.7, 5);
      ctx.font = serif(13);
      ctx.fillStyle = `hsl(${hue}, 20%, 55%)`;
      ctx.fillText("est. " + String(seed).slice(0, 4), w / 2, w / 2 + fs * 1.4);
    } else if (style === 3) {
      // crest — shield shape, letter, banner dots
      ctx.fillStyle = `hsl(${hue}, 30%, 20%)`;
      ctx.fillRect(0, 0, w, w);
      ctx.beginPath();
      ctx.moveTo(w * 0.2, w * 0.14);
      ctx.lineTo(w * 0.8, w * 0.14);
      ctx.lineTo(w * 0.8, w * 0.58);
      ctx.quadraticCurveTo(w * 0.8, w * 0.84, w * 0.5, w * 0.92);
      ctx.quadraticCurveTo(w * 0.2, w * 0.84, w * 0.2, w * 0.58);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, w * 0.14, 0, w * 0.92);
      g.addColorStop(0, `hsl(${hue}, 65%, 52%)`);
      g.addColorStop(1, `hsl(${hue}, 65%, 34%)`);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = `hsl(${hue2}, 70%, 65%)`;
      ctx.stroke();
      ctx.font = serif(w * 0.4);
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(L, w / 2, w * 0.46);
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(w / 2 + i * 16, w * 0.7, 4, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue2}, 80%, 75%)`;
        ctx.fill();
      }
    } else if (style === 4) {
      // hex tech mark — hexagon, inner outline, corner nodes
      const hex = (cx, cy, r) => {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 2;
          const px = cx + r * Math.cos(a);
          const py = cy + r * Math.sin(a);
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath();
      };
      ctx.fillStyle = `hsl(${hue2}, 35%, 16%)`;
      ctx.fillRect(0, 0, w, w);
      hex(w / 2, w / 2, w * 0.44);
      ctx.fillStyle = `hsl(${hue}, 60%, 45%)`;
      ctx.fill();
      hex(w / 2, w / 2, w * 0.33);
      ctx.lineWidth = 2;
      ctx.strokeStyle = `hsl(${hue}, 80%, 75%)`;
      ctx.stroke();
      center(L, serif(w * 0.34), `hsl(${hue}, 90%, 85%)`);
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i + Math.PI / 4;
        ctx.beginPath();
        ctx.arc(w / 2 + Math.cos(a) * w * 0.44, w / 2 + Math.sin(a) * w * 0.44, 4, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue2}, 80%, 65%)`;
        ctx.fill();
      }
    } else {
      // retro — stripe field, white badge, dark letter
      const stripes = rng.int(4, 6);
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2
          ? `hsl(${hue}, 70%, 55%)`
          : `hsl(${hue2}, 70%, 45%)`;
        ctx.fillRect(0, (w / stripes) * i, w, w / stripes + 1);
      }
      ctx.beginPath();
      ctx.arc(w / 2, w / 2, w * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = `hsl(${hue}, 60%, 30%)`;
      ctx.stroke();
      center(L, serif(w * 0.46), `hsl(${hue}, 65%, 30%)`);
    }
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
        ${(ib.extras || [])
          .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`)
          .join("")}
        <tr><th>Fate</th><td>${escapeHtml(ib.fate)}</td></tr>
        <tr><th>Website</th><td><a href="#">${escapeHtml(ib.website)}</a></td></tr>
      </table>`;
    drawLogo($("#logo"), ib.logoSeed, ib.color, ib.letter, ib.word);

    // lead + sections
    let html = "";
    if (art.banner) html += `<div class="mstab">${escapeHtml(art.banner)}</div>`;
    if (art.hatnote) html += `<p class="hatnote">${art.hatnote}</p>`;
    html += `<p class="pron">${escapeHtml(art.pron)}</p>`;
    html += `<p class="lead">${art.lead}</p>`;

    const tocItems = [];
    const secHtml = [];
    art.sections.forEach((s, i) => {
      const id = "sec" + i;
      if (s.title) tocItems.push(`<li><a href="#${id}">${escapeHtml(s.title)}</a></li>`);
      if (s.isCategories) {
        secHtml.push(`<div class="section categories" id="${id}">${s.html.join("")}</div>`);
      } else if (s.isNavbox) {
        secHtml.push(`<div class="section" id="${id}">${s.html.join("")}</div>`);
      } else {
        secHtml.push(`<div class="section" id="${id}"><h2><span class="mw-headline">${escapeHtml(s.title)}</span></h2>${s.html.join("")}</div>`);
      }
    });
    // build toc as a string first — #toc only exists once #content is set
    html += `<div id="toc"><div class="toc-title">Contents</div><ol>${tocItems.join("")}</ol></div>`;
    html += secHtml.join("");
    if (art.stub) {
      html += `<div class="stubbox">{{stub}} — this article is a stub. You can help Wikish by expanding it. Nobody will.</div>`;
    }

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
