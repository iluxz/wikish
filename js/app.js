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
  const VIEWS = ["landing-view", "article-view", "settings-view", "login-view", "domain-view", "updates-view", "history-view", "stats-view", "watchlist-view", "users-view", "quiz-view", "talk-view", "edit-view", "user-view", "admin-view", "special-view", "rules-view"];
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
  function drawLogo(canvas, seed, hue, letter, word, transparent) {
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
      if (!transparent) {
        ctx.fillStyle = `hsl(${hue}, 60%, 45%)`;
        ctx.fillRect(0, 0, w, w);
      }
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
      if (!transparent) {
        const g = ctx.createLinearGradient(0, 0, w, w);
        g.addColorStop(0, `hsl(${hue}, 65%, 50%)`);
        g.addColorStop(1, `hsl(${hue2}, 70%, 38%)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, w);
      }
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
      if (transparent) {
        // white letter needs an outline to survive a transparent bg
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(0,0,0,0.75)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = serif(w * 0.52);
        ctx.strokeText(L, w / 2, w / 2);
      }
      center(L, serif(w * 0.52), "#fff");
      ctx.shadowBlur = 0;
    } else if (style === 2) {
      // wordmark — clean field, full word, underline bar
      if (transparent) {
        // favicon variant: just the initial + bar, no tiny unreadable word
        ctx.font = serif(w * 0.55);
        ctx.fillStyle = `hsl(${hue}, 55%, 35%)`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(L, w / 2, w / 2 - 4);
        ctx.fillStyle = `hsl(${hue2}, 70%, 50%)`;
        ctx.fillRect(w * 0.2, w / 2 + w * 0.2, w * 0.6, 6);
        return;
      }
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
      if (!transparent) {
        ctx.fillStyle = `hsl(${hue}, 30%, 20%)`;
        ctx.fillRect(0, 0, w, w);
      }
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
      if (!transparent) {
        ctx.fillStyle = `hsl(${hue2}, 35%, 16%)`;
        ctx.fillRect(0, 0, w, w);
      }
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
      if (!transparent) {
        for (let i = 0; i < stripes; i++) {
          ctx.fillStyle = i % 2
            ? `hsl(${hue}, 70%, 55%)`
            : `hsl(${hue2}, 70%, 45%)`;
          ctx.fillRect(0, (w / stripes) * i, w, w / stripes + 1);
        }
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

  // infobox "photo" — a procedural canvas snapshot of the subject,
  // style depends on the article type (portrait, skyline, stage, plate...)
  function drawPhoto(canvas, seed, hue, type) {
    const rng = PRNG.makeRng(String(seed) + "photo");
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const sky = (c1, c2) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    const ground = (y, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(0, y, w, h - y);
    };

    if (type === "person") {
      sky(`hsl(${hue}, 40%, 82%)`, `hsl(${hue}, 45%, 62%)`);
      ctx.fillStyle = `hsl(${hue}, 35%, 25%)`;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 1.12, w * 0.34, h * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.36, w * 0.17, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "town" || type === "transit" || type === "sportsclub") {
      sky(`hsl(${(hue + 200) % 360}, 50%, 76%)`, `hsl(${(hue + 200) % 360}, 60%, 88%)`);
      ground(h * 0.7, `hsl(${hue}, 35%, 42%)`);
      const n = rng.int(4, 7);
      for (let i = 0; i < n; i++) {
        const bw = rng.int(14, 34);
        const bh = rng.int(20, 62);
        ctx.fillStyle = `hsl(${hue}, 30%, ${rng.int(25, 45)}%)`;
        ctx.fillRect(rng.int(0, w - bw), h * 0.7 - bh, bw, bh);
      }
      if (type === "transit") {
        ctx.strokeStyle = "#ddd";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.86);
        ctx.lineTo(w, h * 0.8);
        ctx.stroke();
      }
      if (type === "sportsclub") {
        ctx.strokeStyle = `hsl(${hue}, 60%, 72%)`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2, h * 1.1, w * 0.45, Math.PI, 0);
        ctx.stroke();
      }
    } else if (type === "band") {
      sky("#111", "#333");
      ctx.fillStyle = `hsla(${hue}, 80%, 70%, 0.35)`;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w * 0.15, h);
      ctx.lineTo(w * 0.85, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#000";
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(rng.int(0, w), h - 8, rng.int(6, 12), Math.PI, 0);
        ctx.fill();
      }
    } else if (type === "food") {
      sky(`hsl(${hue}, 35%, 72%)`, `hsl(${hue}, 40%, 56%)`);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w * 0.36, h * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ccc";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = `hsl(${(hue + 40) % 360}, 65%, 50%)`;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w * 0.2, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "software" || type === "os") {
      sky("#2a2d31", "#1a1c1f");
      ctx.fillStyle = "#f0f0f0";
      ctx.fillRect(w * 0.12, h * 0.15, w * 0.76, h * 0.7);
      ctx.fillStyle = `hsl(${hue}, 60%, 50%)`;
      ctx.fillRect(w * 0.12, h * 0.15, w * 0.76, 16);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "#c8ccd1";
        ctx.fillRect(w * 0.16, h * 0.32 + i * 14, (w * rng.int(30, 60)) / 100, 6);
      }
    } else if (type === "appliance" || type === "videogame") {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `hsl(${hue}, 20%, 86%)`);
      g.addColorStop(1, `hsl(${hue}, 25%, 66%)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = `hsl(${hue}, 55%, 45%)`;
      ctx.fillRect(w * 0.35, h * 0.25, w * 0.3, h * 0.5);
      ctx.fillStyle = `hsl(${hue}, 60%, 72%)`;
      ctx.fillRect(w * 0.38, h * 0.3, w * 0.24, h * 0.14);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.78, w * 0.22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // abstract poster: internet / holiday / cult / conspiracy
      sky(`hsl(${hue}, 55%, 50%)`, `hsl(${(hue + 120) % 360}, 60%, 35%)`);
      const shapes = rng.int(5, 9);
      for (let i = 0; i < shapes; i++) {
        ctx.fillStyle = `hsla(${rng.int(0, 360)}, 70%, 60%, 0.5)`;
        ctx.beginPath();
        ctx.arc(rng.int(0, w), rng.int(0, h), rng.int(8, 30), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fff";
      ctx.font = "bold 42px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(rng.int(10, 99)), w / 2, h / 2);
    }
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }

  function render(word, rev) {
    const art = Article.build(word);
    currentWord = word;
    currentRev = rev || 0;
    setActiveTab("article");
    // navigating away stops any music and any recitation
    if (typeof SONG !== "undefined") SONG.stop();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    if (talkTimer) {
      clearInterval(talkTimer);
      talkTimer = null;
    }

    // revision time travel: older revisions render sparser and older
    let revNote = null;
    if (currentRev > 0) {
      const h = HISTORY.build(word, null);
      const r = h.revs[currentRev];
      if (r) {
        art.sections = art.sections.slice(0, Math.max(1, art.sections.length - currentRev));
        art.lead = art.lead.split(". ")[0] + ".";
        revNote = r;
      } else {
        currentRev = 0;
      }
    }
    document.title = art.title + " - Wikish";
    $("#article-title").textContent = art.title;
    // watch toggle lives next to the title
    let wb = document.getElementById("watch-btn");
    if (!wb) {
      wb = document.createElement("button");
      wb.id = "watch-btn";
      wb.className = "watch-btn";
      wb.type = "button";
      $("#article-title").insertAdjacentElement("afterend", wb);
      wb.addEventListener("click", toggleWatch);
    }
    updateWatchBtn();

    // quality chip: gold star for featured articles, silver for good ones
    const rt = Article.rating(word);
    const oldChip = document.getElementById("quality-chip");
    if (oldChip) oldChip.remove();
    if (rt.isFA || rt.isGA) {
      const chip = document.createElement("span");
      chip.id = "quality-chip";
      chip.className = rt.isFA ? "qchip qchip-fa" : "qchip qchip-ga";
      chip.textContent = rt.isFA ? "★ featured article" : "good article";
      chip.title = rt.isFA ? "rated FA — the best this wiki can do" : "rated GA — suspiciously competent";
      $("#article-title").insertAdjacentElement("afterend", chip);
    }
    // achievement tracking: every generated article counts, presets collect
    if (typeof ACH !== "undefined") {
      ACH.trackView(art.word, !!art.isPreset, typeof PRESETS !== "undefined" ? Object.keys(PRESETS).length : 10);
    }

    // infobox
    const ib = art.infobox;
    // infobox rows: presets bring their own real-info rows, everyone else
    // gets per-type base rows from the generator (corporate set for orgs,
    // born/years-active for people — no CEO on a person) + type extras
    const baseRows = ib.presetRows
      ? ib.presetRows
      : [["Type", ib.type]].concat(
          ib.base || [
            ["Founded", String(ib.founded)],
            ["Founder(s)", ib.founder],
            ["Headquarters", ib.hq],
            ["CEO", ib.ceo],
            ["Revenue", ib.revenue],
            ["Employees", ib.employees.toLocaleString()],
          ]
        );
    const midRows = ib.presetRows ? [] : ib.extras || [];
    const endRows = ib.presetRows || ib.fateRow === false ? [] : [["Fate", ib.fate]];
    const rowHtml = (arr) =>
      arr
        .map((r) => `<tr><th>${escapeHtml(String(r[0]))}</th><td>${escapeHtml(String(r[1]))}</td></tr>`)
        .join("");
    $("#infobox").innerHTML = `
      <table class="ib-table">
        <tr><td colspan="2" class="ib-logo"><canvas id="logo" width="140" height="140"></canvas></td></tr>
        <tr><td colspan="2" class="ib-photo"><canvas id="photo" width="244" height="140"></canvas><div class="ib-caption">${escapeHtml(ib.photoCaption || "")}</div></td></tr>
        ${rowHtml(baseRows)}
        ${rowHtml(midRows)}
        ${rowHtml(endRows)}
        <tr><th>Website</th><td><a href="#">${escapeHtml(ib.website)}</a></td></tr>
      </table>`;
    drawLogo($("#logo"), ib.logoSeed, ib.color, ib.letter, ib.word);
    drawPhoto($("#photo"), ib.logoSeed, ib.color, art.presetPhoto || art.type);

    // lead + sections
    let html = "";
    if (revNote) {
      html +=
        `<div class="mstab rev-banner">You are viewing revision #${currentRev} from ${escapeHtml(revNote.date)} — “${escapeHtml(revNote.summary)}”. ` +
        `<a href="?q=${encodeURIComponent(word)}">return to the latest</a></div>`;
    }
    if (art.banner) html += `<div class="mstab">${escapeHtml(art.banner)}</div>`;
    // page protection: ~1 in 6 articles is locked down, and the log lies
    const prot = currentRev === 0 && !art.isPreset ? Article.protection(word) : null;
    if (prot) {
      html +=
        `<div class="mstab prot-banner">🔒 <b>Semi-protected page</b> — currently protected due to ` +
        `${escapeHtml(prot.reason)} (escalated by ${escapeHtml(prot.by)}). ` +
        `<a href="#" class="prot-log">view protection log</a></div>`;
    }
    if (art.isPreset) {
      html += `<div class="mstab preset-note">📋 preset article — hand-written facts, cursed presentation. the generator had nothing to do with this one.</div>`;
    }
    if (art.hatnote) html += `<p class="hatnote">${art.hatnote}</p>`;
    html += `<p class="pron">${escapeHtml(art.pron)}</p>`;
    html += `<p class="lead">${art.lead}</p>`;
    // did you know — trivia from the article's own facts (never contradicts)
    if (art.dyk && art.dyk.length) {
      html +=
        `<div class="dyk"><div class="dyk-title">Did you know</div><ul>` +
        art.dyk.map((f) => `<li>${escapeHtml(f)}</li>`).join("") +
        `</ul></div>`;
    }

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
    // toc lives in the left rail (v6 layout) — keeps the #toc id for styles/anchors
    const tocRail = document.getElementById("toc-rail");
    if (tocRail) tocRail.innerHTML = `<div id="toc"><div class="toc-title">Contents</div><ol>${tocItems.join("")}</ol></div>`;
    // song player: the article makes its own beats (click = user-initiated audio)
    // presets keep their real-info dignity — no surprise soundtracks
    if (art.type === "song" && !art.isPreset) {
      const sm = SONG.meta(word);
      html +=
        `<div class="songplayer">` +
        `<button class="song-btn" type="button">▶ play</button>` +
        `<button class="song-mute" type="button" title="mute">🔊</button>` +
        `<span class="song-title">${escapeHtml(art.title)}</span>` +
        `<span class="song-meta">${sm.bpm} BPM · ${escapeHtml(sm.key)}</span>` +
        `</div>`;
    }
    // sponsored content + generated animated figure (shared with domain view)
    html += adBoxHtml(art.word);
    if (!art.isPreset && PRNG.makeRng("figchance:" + art.word).chance(0.5)) {
      html += figHtml(word);
    }
    html += secHtml.join("");
    if (art.stub) {
      html += `<div class="stubbox">This article is a stub. You can help Wikish by expanding it. Nobody will.</div>`;
    }
    // page views: counted on this device, labeled honestly
    let viewcountHtml = "";
    if (currentRev === 0) {
      try {
        const PV_KEY = "wikish-pageviews";
        const pvs = JSON.parse(localStorage.getItem(PV_KEY) || "{}");
        const pvKey = normalizeWord(word);
        pvs[pvKey] = (pvs[pvKey] || 0) + 1;
        localStorage.setItem(PV_KEY, JSON.stringify(pvs));
        const n = pvs[pvKey];
        viewcountHtml =
          `<div class="mstab viewcount">👁 <b>${n.toLocaleString()}</b> view${n === 1 ? "" : "s"} of this page` +
          ` (counted on this device — the cloud watches quietly)</div>`;
      } catch (e) {}
    }
    html += viewcountHtml;

    currentEditorNote = art.editorNote;
    $("#content").innerHTML = html + `<p class="editnote">${escapeHtml(loggedByline())}</p>`;
    hideViewsExcept("article-view");

    // URL sync
    const url = new URL(location);
    url.searchParams.set("q", word);
    if (currentRev > 0) url.searchParams.set("rev", currentRev);
    else url.searchParams.delete("rev");
    history.replaceState(null, "", url);

    // sandbox: a test page whose edits never count as edits
    if (isSandboxWord(word)) {
      const sb = loadSandbox();
      if (tocRail) tocRail.innerHTML = ""; // raw wikitext page: no generated contents
      $("#content").innerHTML =
        `<div class="mstab sandbox-banner">🧪 <b>Sandbox</b> — test edits live here. they do not count as edits, do not appear in recent changes, and do not touch statistics. vandalize responsibly.</div>` +
        WIKITEXT.parse(sb && sb.text ? sb.text : SANDBOX_START) +
        `<p class="editnote">nothing on this page has ever happened.</p>`;
    } else {
      // local edits win: your words replace the generated ones on this device
      const ed = getEdit(word);
      if (ed) {
        if (tocRail) tocRail.innerHTML = ""; // your local edit replaces the generated page
        $("#content").innerHTML =
          `<div class="mstab">You are viewing YOUR local edit of this article. It exists only on this device, forever.</div>` +
          WIKITEXT.parse(ed.text) +
          viewcountHtml +
          `<p class="editnote">This page was last edited by ${escapeHtml(ed.by)} at ${escapeHtml(ed.ts)}. Revert from the edit tab.</p>`;
      }
    }

    // categories are pages: click one to open its listing
    document.querySelectorAll("#content .cat[data-cat]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showCategory(a.dataset.cat);
      });
    });

    // click the pronunciation to hear it (browser TTS, user-initiated only)
    const pronEl = document.querySelector("#content .pron");
    if (pronEl) {
      pronEl.classList.add("pron-click");
      pronEl.title = "click to hear it (you will regret it)";
      pronEl.addEventListener("click", () => {
        try {
          if (!("speechSynthesis" in window)) {
            toast("your browser refuses to speak. honestly, fair.");
            return;
          }
          window.speechSynthesis.cancel();
          const u2 = new SpeechSynthesisUtterance(art.title);
          u2.rate = 0.85;
          u2.pitch = 0.6;
          window.speechSynthesis.speak(u2);
          toast('pronouncing "' + art.title + '" (badly)');
        } catch (e) {
          toast("the pronunciation escaped.");
        }
      });
    }

    // song player wiring: play/stop + mute toggle (mute before testing, always)
    const songBtn = document.querySelector("#content .song-btn");
    if (songBtn) {
      const muteBtn = document.querySelector("#content .song-mute");
      let muted = false;
      songBtn.addEventListener("click", () => {
        if (SONG.isPlaying(word)) {
          SONG.stop();
          songBtn.textContent = "▶ play";
        } else {
          SONG.play(word);
          songBtn.textContent = "⏸ stop";
          toast("now playing: " + art.title + " (generated live from the word \"" + word + "\")");
        }
      });
      if (muteBtn) {
        muteBtn.addEventListener("click", () => {
          muted = !muted;
          SONG.setMuted(muted);
          muteBtn.textContent = muted ? "🔇" : "🔊";
          toast(muted ? "muted. the beat continues in your heart." : "unmuted. brace yourself.");
        });
      }
    }

    // lyrics section: TTS reader, quotes extracted from the rendered prose
    // (insert FIRST — the handler below queries for this button)
    const lyricsSection = Array.from(document.querySelectorAll("#content .section")).find(
      (s) => ((s.querySelector(".mw-headline") || {}).textContent || "") === "Lyrics"
    );
    if (lyricsSection) {
      const text = lyricsSection.textContent;
      const lines = [...new Set((text.match(/[\u201c"]([^\u201c\u201d"]{8,})[\u201d"]/g) || []).map((m) => m.slice(1, -1)))];
      const ttsBtn = document.createElement("button");
      ttsBtn.className = "lyrics-tts";
      ttsBtn.type = "button";
      ttsBtn.textContent = "🔊 read the lyrics";
      ttsBtn.dataset.lines = JSON.stringify(lines);
      lyricsSection.insertBefore(ttsBtn, lyricsSection.querySelector("p"));
    }

    // lyrics TTS: speak the quoted lyric lines, one after another
    const lyricsBtn = document.querySelector("#content .lyrics-tts");
    if (lyricsBtn) {
      lyricsBtn.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) {
          toast("this browser refuses to sing. honestly, fair.");
          return;
        }
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
          lyricsBtn.textContent = "🔊 read the lyrics";
          return;
        }
        const lines = JSON.parse(lyricsBtn.dataset.lines || "[]");
        if (!lines.length) {
          toast("no lyrics extracted. the song refuses to be read.");
          return;
        }
        lyricsBtn.textContent = "🔇 stop reading";
        toast("reciting the lyrics. with feeling.");
        lines.forEach((line, i) => {
          const u = new SpeechSynthesisUtterance(line);
          u.rate = 0.92;
          u.pitch = 1.05;
          u.onend = () => {
            if (i === lines.length - 1) lyricsBtn.textContent = "🔊 read the lyrics";
          };
          window.speechSynthesis.speak(u);
        });
      });
    }

    // sponsored ad: first click scolds, second click frees you
    wireAdBox(document.querySelector("#content"));
    // protection log — naturally, it is also protected
    const protLog = document.querySelector("#content .prot-log");
    if (protLog) {
      protLog.addEventListener("click", (e) => {
        e.preventDefault();
        toast("the protection log is protected. you should have seen this coming.");
      });
    }
    kerfCheck();
  }

  // ---------- article of the day (date-seeded: everyone gets the same one) ----------
  function aotdBox() {
    const a = Article.aotd();
    const art = Article.build(a.word);
    const box = document.createElement("div");
    box.className = "aotd";
    box.innerHTML =
      `<div class="aotd-label">★ featured article of the day · ${a.key}</div>` +
      `<a class="aotd-link" href="?q=${encodeURIComponent(a.word)}">${escapeHtml(art.title)}</a>` +
      `<p class="aotd-snippet">${escapeHtml(art.lead.replace(/<[^>]*>/g, "").slice(0, 170))}…</p>` +
      `<p class="aotd-hint">seeded by the date — everyone reading this today gets the same cursed article</p>`;
    document.getElementById("landing-view").appendChild(box);
  }

  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // re-garble whatever was just rendered while kerfuffle is on (+ confetti)
  function kerfCheck() {
    if (typeof KERF !== "undefined" && KERF.active()) {
      KERF.decorate();
      KERF.burst(10);
    }
  }

  // ---------- admin: the legal department ----------
  // access is account-bound now: server flag (me().admin) or the local
  // seed/grant store. the old passphrase path is gone for good.
  const adminState = { server: false };

  function adminAllowed(u) {
    if (!u) return false;
    if (adminState.server) return true;
    return RULES.isAdminLocal(u.name);
  }

  // bans do NOT log you out: the ban screen is the punishment. the session
  // stays alive (account button keeps your name), actions get refused
  // server-side + by client pre-checks. the only logout is the explicit
  // "use a different account" button on the ban screen.

  function fmtBanWhen(rec) {
    if (!rec.exp) return "permanent";
    const left = rec.exp - Date.now();
    if (left <= 0) return "expired";
    const days = Math.ceil(left / 86400000);
    return new Date(rec.exp).toISOString().slice(0, 10) + " · " + (days <= 1 ? "<1d left" : days + "d left");
  }

  function openAdmin(word) {
    const u = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
    $("#search-input").value = "";
    if (!adminAllowed(u)) {
      toast("that panel opens for allowlisted accounts only now — the passphrase era is over. don't ask.");
      return;
    }
    updateAdmin();
    hideViewsExcept("admin-view");
    toast("admin panel open. the void is watching.");
    window.scrollTo(0, 0);
    adminRefresh();
  }

  // issue a ban: always to the local book (works offline), plus the cloud
  // copy when a backend answers
  async function adminIssueBan(name, rule, reason, duration) {
    const clean = String(name || "").trim().slice(0, 32);
    if (!clean) return false;
    if (RULES.localBan(clean)) {
      toast(clean + " is already in the book.");
      return false;
    }
    // mirror the server: admins don't get banned, they get revoked
    if (RULES.isAdminLocal(clean) && !adminState.server) {
      toast("admins don't get banned — revoke the flag first. the legal department eats its own.");
      return false;
    }
    const u = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
    const rec = RULES.addLocalBan({
      name: clean,
      rule: rule || "manual",
      reason: String(reason || "terms of service violation").slice(0, 200),
      by: u ? u.name : "admin",
      at: Date.now(),
      exp: duration === "permanent" ? 0 : Date.now() + (RULES.DURATIONS[duration] || 0),
    });
    const r = await Backend.adminPost({ action: "ban", name: clean, rule: rec.rule, reason: rec.reason, duration: duration || "permanent" });
    toast(r && r.error ? "local ban set — cloud said: " + r.error : "ban issued · " + RULES.banMessage(rec));
    return true;
  }

  async function adminRefresh() {
    const banList = document.getElementById("admin-ban-list");
    const flagList = document.getElementById("admin-flag-list");
    const adminList = document.getElementById("admin-admin-list");
    if (!banList) return;
    const esc = escapeHtml;
    const [rb, rf, ra] = await Promise.all([Backend.adminGet("bans"), Backend.adminGet("flags"), Backend.adminGet("admins")]);

    // bans: cloud book first (authoritative), then local-only entries
    const cloud = (rb && rb.bans) || [];
    const seen = new Set(cloud.map((b) => String(b.name).toLowerCase()));
    const bans = cloud.concat(RULES.localBans().filter((b) => !seen.has(String(b.name).toLowerCase())));
    banList.innerHTML = bans.length
      ? bans
          .map(
            (b) =>
              `<div class="admin-flag-row"><div class="admin-info"><strong>${esc(b.name)}</strong>` +
              `<span class="admin-desc">${esc(b.reason || "tos")} · rule: ${esc(b.rule || "?")} · by ${esc(b.by || "?")} · ${esc(fmtBanWhen(b))}</span></div>` +
              `<button class="mini-btn" data-lift="${esc(b.name)}">lift</button></div>`
          )
          .join("")
      : `<span class="admin-empty">no active bans. the streets are calm.</span>`;

    // review queue: cloud flags + local flags, deduped by content
    const cf = (rf && rf.flags) || [];
    const seenF = new Set(cf.map((f) => f.by + "|" + f.rule + "|" + String(f.text).slice(0, 60)));
    const flags = cf.concat(RULES.localFlags().filter((f) => !seenF.has(f.by + "|" + f.rule + "|" + String(f.text).slice(0, 60))));
    flagList.innerHTML = flags.length
      ? flags
          .map(
            (f) =>
              `<div class="admin-flag-row"><div class="admin-info"><strong>${esc(f.by)}</strong>` +
              `<span class="admin-desc">[${esc(f.kind || "?")} · ${esc(f.rule || "?")}] “${esc(String(f.text).slice(0, 140))}”</span></div>` +
              `<span class="admin-flag-actions">` +
              `<button class="mini-btn" data-flagact="1day" data-id="${esc(f.id)}" data-by="${esc(f.by)}" data-rule="${esc(f.rule || "manual")}">1d</button>` +
              `<button class="mini-btn" data-flagact="3days" data-id="${esc(f.id)}" data-by="${esc(f.by)}" data-rule="${esc(f.rule || "manual")}">3d</button>` +
              `<button class="mini-btn" data-flagact="week" data-id="${esc(f.id)}" data-by="${esc(f.by)}" data-rule="${esc(f.rule || "manual")}">1w</button>` +
              `<button class="mini-btn" data-flagact="permanent" data-id="${esc(f.id)}" data-by="${esc(f.by)}" data-rule="${esc(f.rule || "manual")}">term</button>` +
              `<button class="mini-btn" data-flagact="dismiss" data-id="${esc(f.id)}">dismiss</button>` +
              `</span></div>`
          )
          .join("")
      : `<span class="admin-empty">queue is empty. the ai has seen nothing suspicious.</span>`;

    // admins: cloud list when there is one, else seed + local grants
    let admins;
    if (ra && ra.admins) admins = ra.admins;
    else {
      admins = RULES.ADMIN_SEED.slice();
      for (const s of RULES.localAdmins()) {
        if (!admins.some((a) => a.toLowerCase() === String(s).toLowerCase())) admins.push(s);
      }
    }
    adminList.innerHTML = admins.length
      ? admins
          .map((a) => {
            const seed = RULES.ADMIN_SEED.some((s) => s.toLowerCase() === String(a).toLowerCase());
            return (
              `<div class="admin-flag-row"><div class="admin-info"><strong>${esc(a)}</strong>` +
              `<span class="admin-desc">${seed ? "seed account — revoke lives in RULES.ADMIN_SEED" : "granted"}</span></div>` +
              (seed ? "" : `<button class="mini-btn" data-revoke="${esc(a)}">revoke</button>`) +
              `</div>`
            );
          })
          .join("")
      : `<span class="admin-empty">nobody. the department is a chair.</span>`;
  }

  function updateAdmin() {
    const btn = document.getElementById("kerfuffle-btn");
    if (!btn) return;
    const on = typeof KERF !== "undefined" && KERF.active();
    const day = new Date().getDay();
    btn.classList.remove("kerf-on", "kerf-armed");
    if (on) {
      btn.textContent = "kerfuffle: ON — click to end";
      btn.classList.add("kerf-on");
    } else {
      btn.textContent = "kerfuffle: armed — click to engage";
      btn.classList.add("kerf-armed");
    }
    const stats = document.getElementById("admin-stats");
    if (stats) {
      stats.textContent =
        "today: " + DAY_NAMES[day] +
        " · kerfuffle: " + (on ? "ENGAGED" : "dormant") +
        " · local bans: " + RULES.localBans().length +
        " · ai flags queued: " + RULES.localFlags().length +
        " · bread reserves: classified";
    }
  }

  // ---------- rules / terms of service page ----------
  function showRules() {
    const esc = escapeHtml;
    const meanings = {
      "1day": "a cooling-off period. the classic first strike.",
      "3days": "the wikish ai's favorite length. also what manual bans default to.",
      week: "for stuff that made the review queue go quiet.",
      permanent: "termination — the account is dead and the name stays taken.",
    };
    const ladder = Object.keys(RULES.DURATION_LABELS)
      .map(
        (k) =>
          `<tr><td><b>${esc(RULES.DURATION_LABELS[k])}</b></td><td>${esc(meanings[k] || "")}</td></tr>`
      )
      .join("");
    const ruleSections = RULES.RULE_LIST.map(
      (r, i) =>
        `<div class="section"><h2><span class="mw-headline">${i + 1}. ${esc(r.title)}</span></h2><p>${esc(r.body)}</p></div>`
    ).join("");
    $("#rules-view").innerHTML =
      `<h1>Wikish Rules</h1>` +
      `<p class="admin-sub">the terms of service, in plain cursed english.</p>` +
      `<p class="lead">${esc(RULES.page.intro)}</p>` +
      ruleSections +
      `<div class="section"><h2><span class="mw-headline">The ban ladder</span></h2>` +
      `<table class="hist-table"><tr><th>length</th><th>what it means</th></tr>${ladder}</table>` +
      `<p>${esc(RULES.page.lockdown)}</p></div>` +
      `<div class="section"><h2><span class="mw-headline">Who enforces this</span></h2>` +
      RULES.page.enforcement.map((p) => `<p>${esc(p)}</p>`).join("") +
      `</div>` +
      `<div class="section"><h2><span class="mw-headline">Appeals</span></h2><p>${esc(RULES.page.appeals)}</p></div>` +
      `<p class="editnote">last reviewed by nobody. the ai works for free and the humans are scarce.</p>`;
    hideViewsExcept("rules-view");
    window.scrollTo(0, 0);
  }

  // ---------- ban screen: full lockout gets a real page, not a silent logout ----------
  function showBanScreen(rec) {
    const el = document.getElementById("ban-screen");
    if (!el || !rec) return;
    const setText = (id, v) => {
      const n = document.getElementById(id);
      if (n) n.textContent = v;
    };
    setText("ban-name", rec.name || "this account");
    setText("ban-reason", rec.reason || "terms of service violation");
    const ruleDef = (RULES.RULE_LIST || []).find((r) => r.id === rec.rule);
    setText(
      "ban-rule",
      ruleDef ? ruleDef.title : rec.rule === "manual" ? "manual ban (terms of service)" : rec.rule || "terms of service"
    );
    setText("ban-by", rec.by || "the void");
    setText(
      "ban-until",
      rec.exp > 0
        ? "until " + new Date(rec.exp).toISOString().slice(0, 10)
        : rec.exp === 0
          ? "permanent — this name is dead"
          : "see the reason above"
    );
    // fill the inline rules (so a locked-out reader can see them without
    // navigating anywhere the login gate would cover)
    const list = document.getElementById("ban-rulelist");
    if (list) {
      list.innerHTML = (RULES.RULE_LIST || [])
        .map((r) => "<li><strong>" + escapeHtml(r.title) + "</strong>" + escapeHtml(r.body) + "</li>")
        .join("");
    }
    const ladder = document.getElementById("ban-ladder-mini");
    if (ladder) {
      ladder.innerHTML = Object.keys(RULES.DURATION_LABELS || {})
        .map((k) => "<span>" + escapeHtml(RULES.DURATION_LABELS[k]) + "</span>")
        .join("");
    }
    const rulesBtn = document.getElementById("ban-rules");
    const rulesBody = document.getElementById("ban-rules-body");
    if (rulesBtn && rulesBody) {
      rulesBody.classList.add("hidden");
      rulesBtn.textContent = "read the rules ↓";
    }
    el.classList.remove("hidden");
  }

  function hideBanScreen() {
    const el = document.getElementById("ban-screen");
    if (el) el.classList.add("hidden");
  }

  function wireBanScreen() {
    const sw = document.getElementById("ban-switch");
    if (sw) {
      sw.addEventListener("click", () => {
        // the ONE place a ban ends a session: an explicit choice by the user
        hideBanScreen();
        if (typeof Auth !== "undefined" && Auth.currentUser && Auth.currentUser()) {
          Auth.forget();
          Auth.set(null);
          if (window.WikishApp.renderAccountBtn) window.WikishApp.renderAccountBtn();
          refreshByline();
        }
        if (window.WikishApp.syncGate) window.WikishApp.syncGate();
        const u = document.getElementById("gate-username");
        if (u) u.focus();
      });
    }
    // rules open INLINE — the login gate would cover the rules view, and a
    // banned/locked-out reader has to be able to read what they broke
    const rl = document.getElementById("ban-rules");
    const body = document.getElementById("ban-rules-body");
    if (rl && body) {
      rl.addEventListener("click", () => {
        body.classList.toggle("hidden");
        const open = !body.classList.contains("hidden");
        rl.textContent = open ? "hide the rules ↑" : "read the rules ↓";
      });
    }
  }

  function refreshEmergency() {
    const emerg = document.getElementById("emergency-btn");
    if (!emerg) return;
    const on = typeof KERF !== "undefined" && KERF.active();
    emerg.textContent = on ? "🛑 EMERGENCY: stop kerfuffle" : "🚨 EMERGENCY: start kerfuffle";
    emerg.classList.toggle("kerf-live", on);
  }

  function wireAdmin() {
    const btn = document.getElementById("kerfuffle-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        if (KERF.active()) {
          KERF.disable();
          toast("kerfuffle ended. reality restored.");
          setTimeout(() => location.reload(), 700);
          updateAdmin();
          refreshEmergency();
          return;
        }
        KERF.enable();
        bumpStat("kerfuffle");
        toast("MAXIMUM KERFUFFLE ENGAGED. good luck out there.");
        updateAdmin();
        refreshEmergency();
      });
    }

    // ban form
    const banForm = document.getElementById("admin-ban-form");
    if (banForm) {
      banForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("admin-ban-name").value;
        const reason = document.getElementById("admin-ban-reason").value;
        const duration = document.getElementById("admin-ban-dur").value;
        const ok = await adminIssueBan(name, "manual", reason, duration);
        if (ok) {
          document.getElementById("admin-ban-name").value = "";
          document.getElementById("admin-ban-reason").value = "";
          adminRefresh();
        }
      });
    }

    // lift buttons (ban list)
    const banList = document.getElementById("admin-ban-list");
    if (banList) {
      banList.addEventListener("click", async (e) => {
        const t = e.target.closest("[data-lift]");
        if (!t) return;
        const name = t.getAttribute("data-lift");
        RULES.liftLocalBan(name);
        const r = await Backend.adminPost({ action: "unban", name: name });
        toast("lifted " + name + (r && r.error ? " (local only: " + r.error + ")" : "") + ".");
        adminRefresh();
      });
    }

    // review queue: ban-by-duration + dismiss
    const flagList = document.getElementById("admin-flag-list");
    if (flagList) {
      flagList.addEventListener("click", async (e) => {
        const t = e.target.closest("[data-flagact]");
        if (!t) return;
        const act = t.getAttribute("data-flagact");
        const id = t.getAttribute("data-id");
        if (act === "dismiss") {
          RULES.resolveLocalFlag(id);
          const r = await Backend.adminPost({ action: "resolve", id: id });
          toast("dismissed from the queue." + (r && r.error ? " (local only)" : ""));
          adminRefresh();
          return;
        }
        const by = t.getAttribute("data-by");
        const rule = t.getAttribute("data-rule");
        const ok = await adminIssueBan(by, rule, "wikish ai flag upheld: " + rule, act);
        if (ok) {
          RULES.resolveLocalFlag(id);
          await Backend.adminPost({ action: "resolve", id: id });
          adminRefresh();
        }
      });
    }

    // admins: grant form + revoke buttons
    const grantForm = document.getElementById("admin-grant-form");
    if (grantForm) {
      grantForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = (document.getElementById("admin-grant-name").value || "").trim();
        if (!name) return;
        RULES.addLocalAdmin(name);
        const r = await Backend.adminPost({ action: "grant", name: name });
        toast(r && r.error ? "granted locally — cloud said: " + r.error : name + " is now in the legal department.");
        document.getElementById("admin-grant-name").value = "";
        adminRefresh();
      });
    }
    const adminList = document.getElementById("admin-admin-list");
    if (adminList) {
      adminList.addEventListener("click", async (e) => {
        const t = e.target.closest("[data-revoke]");
        if (!t) return;
        const name = t.getAttribute("data-revoke");
        RULES.removeLocalAdmin(name);
        const r = await Backend.adminPost({ action: "revoke", name: name });
        toast("revoked " + name + (r && r.error ? " (local only: " + r.error + ")" : "") + ".");
        adminRefresh();
      });
    }
  }

  function search(word) {
    word = (word || "").trim();
    if (!word) return;
    if (/^admin:/i.test(word)) {
      openAdmin(word);
      return;
    }
    // User:foo — the wiki way to look someone up (footer has the directory)
    if (/^user:/i.test(word)) {
      showUser(word.replace(/^user:\s*/i, ""));
      return;
    }
    // Special:Foo — the wiki's back rooms
    if (/^special:/i.test(word)) {
      showSpecial(word.replace(/^special:\s*/i, ""));
      return;
    }
    bumpStat("searches");
    if (isDomainish(word)) {
      showDomain(word);
      return;
    }
    render(word);
    window.scrollTo(0, 0);
  }

  // ---------- page history (repurposed tab: real fake revisions) ----------
  function showHistory() {
    if (!currentWord) {
      toast("no article, no history. nothing has happened here yet.");
      return;
    }
    const u = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
    const h = HISTORY.build(currentWord, u ? u.name : null);
    // mutable copy — reverting vandalism REWRITES history (new revisions
    // appear at the top, just like a real edit war)
    const revs = h.revs.map((r, i) => Object.assign({ id: "r" + i }, r));
    const reverted = {};
    let liveN = 0;
    let wars = 0;
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    function nowStamp() {
      const d = new Date();
      return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    }

    function paint() {
      let html =
        `<h1>${escapeHtml(h.title)}: revision history</h1>` +
        `<p class="talk-stat">${escapeHtml(h.stat)}</p>` +
        `<table class="hist-table"><tr><th></th><th>date</th><th>user</th><th>size</th><th>summary</th><th></th></tr>`;
      revs.forEach((r, i) => {
        html +=
          `<tr class="${r.current ? "hist-current" : ""}${r.vandal ? " hist-vandal" : ""}${r.winner ? " hist-good" : ""}">` +
          `<td><span class="hist-dot">${r.current ? "●" : "○"}</span>${r.current ? ' <span class="hist-cur">latest</span>' : ""}</td>` +
          `<td>${escapeHtml(r.date)}</td>` +
          `<td><a href="#" class="talk-user">${escapeHtml(r.user)}</a></td>` +
          `<td>${r.size.toLocaleString()} B (${r.delta >= 0 ? "+" : ""}${r.delta})</td>` +
          `<td>${escapeHtml(r.summary)}${r.vandal ? ' <span class="hist-vandtag">(vandalism)</span>' : ""}${r.minor ? ' <span class="hist-minor">(minor)</span>' : ""}</td>` +
          `<td class="hist-actions">` +
          (r.current
            ? '<span class="hist-latest">current</span>'
            : `<a href="?q=${encodeURIComponent(currentWord)}&rev=${i}">view as of</a>`) +
          (i < revs.length - 1 ? ` <a href="#" class="hist-diff" data-rev="${r.id}">diff</a>` : "") +
          (r.vandal && reverted[r.id]
            ? ' <span class="hist-revert done">reverted</span>'
            : r.vandal
              ? ` <a href="#" class="hist-revert" data-rev="${r.id}">revert</a>`
              : "") +
          `</td>` +
          `</tr>`;
      });
      html += `</table><p class="edit-hint">diff compares this revision with the one before it — green in, red out, word by word. the revert button is still not decorative.</p>`;
      const view = document.getElementById("history-view");
      view.innerHTML = html;
      view.querySelectorAll(".talk-user").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          showUser(a.textContent.trim());
        });
      });
      view.querySelectorAll("a.hist-revert").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          doRevert(a.dataset.rev);
        });
      });
      view.querySelectorAll("a.hist-diff").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          showDiff(a.dataset.rev);
        });
      });
    }

    // ---------- the diff panel: this revision vs the one before it ----------
    function showDiff(id) {
      const i = revs.findIndex((r) => r.id === id);
      if (i < 0 || i >= revs.length - 1) return;
      const newer = revs[i];
      const older = revs[i + 1];
      const rows = HISTORY.diff(
        HISTORY.revText(currentWord, i + 1, older),
        HISTORY.revText(currentWord, i, newer)
      );

      const esc = escapeHtml;
      const segs = (arr) =>
        (arr || [])
          .map((s) => (s.mark === "del" ? `<del>${esc(s.t)}</del>` : s.mark === "ins" ? `<ins>${esc(s.t)}</ins>` : esc(s.t)))
          .join("");
      let body = "";
      for (const row of rows) {
        if (row.kind === "same") {
          body += `<div class="dl">${esc(row.text)}</div><div class="dr">${esc(row.text)}</div>`;
        } else if (row.kind === "del") {
          body += `<div class="dl"><del>${esc(row.text)}</del></div><div class="dr"></div>`;
        } else if (row.kind === "ins") {
          body += `<div class="dl"></div><div class="dr"><ins>${esc(row.text)}</ins></div>`;
        } else {
          body += `<div class="dl">${segs(row.old)}</div><div class="dr">${segs(row.new)}</div>`;
        }
      }
      const meta = (r, side) =>
        `<div class="diff-meta ${side}"><b>${side === "old" ? "older" : "newer"}</b> ` +
        `${esc(r.date)} · <a href="#" class="talk-user">${esc(r.user)}</a> · ${esc(r.summary)}` +
        `${r.vandal ? ' <span class="hist-vandtag">(vandalism)</span>' : ""}</div>`;

      const view = document.getElementById("history-view");
      const prev = view.querySelector(".diffbox");
      if (prev) prev.remove();
      const box = document.createElement("div");
      box.className = "diffbox";
      box.innerHTML =
        `<div class="diff-head"><span>difference: ${esc(older.date)} → ${esc(newer.date)}</span>` +
        `<button class="diff-close" type="button">close</button></div>` +
        `<div class="diff-cols">${meta(older, "old")}${meta(newer, "new")}</div>` +
        `<div class="diff-body">${body}</div>` +
        `<div class="diff-legend"><ins>added</ins> · <del>removed</del> · generated from this revision pair, word level</div>`;
      view.insertBefore(box, view.firstChild);
      box.querySelector(".diff-close").addEventListener("click", () => box.remove());
      box.querySelectorAll(".talk-user").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          showUser(a.textContent.trim());
        });
      });
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    // revert = a NEW current revision, and the vandal always answers.
    // escalation: they undo your undo → they get worse → admin steps in.
    function doRevert(id) {
      const target = revs.find((r) => r.id === id);
      if (!target || reverted[id]) return;
      reverted[id] = true;
      const vandal = target.user;
      const me = u ? u.name : "you";
      const bump = () => revs.forEach((r) => (r.current = false));
      bump();
      revs.unshift({
        id: "live" + ++liveN,
        current: true,
        vandal: false,
        winner: true,
        date: nowStamp(),
        user: me,
        size: Math.max(200, target.size + target.delta),
        delta: -target.delta,
        minor: false,
        summary: "reverted vandalism by " + vandal,
      });
      toast("reverted. the page is safe... for now.");
      paint();
      setTimeout(() => {
        wars++;
        bump();
        if (wars >= 3) {
          revs.unshift({
            id: "live" + ++liveN,
            current: true,
            vandal: false,
            winner: true,
            date: nowStamp(),
            user: "NeutralityPolice",
            size: revs[0].size + 12,
            delta: 0,
            minor: false,
            summary: "blocked " + vandal + " — edit war over",
          });
          paint();
          toast("NeutralityPolice has entered the chat. " + vandal + " is banned. edit war won.");
          if (typeof ACH !== "undefined") ACH.unlock("vandal-slayer");
          return;
        }
        revs.unshift({
          id: "live" + ++liveN,
          current: true,
          vandal: true,
          date: nowStamp(),
          user: vandal,
          size: Math.max(200, revs[0].size - 400),
          delta: -400,
          minor: false,
          summary: wars === 1 ? "rvv rvv rvv (undo of your undo)" : "undid your revert. undid your life.",
        });
        paint();
        toast(vandal + " reverted your revert. edit war #" + wars + ".");
      }, 1400);
    }

    paint();
    hideViewsExcept("history-view");
    setActiveTab("history");
    kerfCheck();
    window.scrollTo(0, 0);
  }

  // ---------- local stats (your real numbers, the void's fake ones) ----------
  const STATS_KEY = "wikish-stats";
  function loadStats() {
    try {
      return JSON.parse(localStorage.getItem(STATS_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }
  function bumpStat(k) {
    const s = loadStats();
    s[k] = (s[k] || 0) + 1;
    if (!s.first) s.first = new Date().toISOString();
    s.last = new Date().toISOString();
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  async function showStats() {
    const s = loadStats();
    const days = s.first ? Math.max(1, Math.ceil((Date.now() - new Date(s.first)) / 86400000)) : 1;
    const rows = [
      ["visits", s.visits || 0],
      ["pages generated", s.searches || 0],
      ["domains looked up", s.domains || 0],
      ["talk pages read", s.talks || 0],
      ["edits saved locally", s.edits || 0],
      ["quiz completions", s.quiz || 0],
      ["kerfuffle engagements", s.kerfuffle || 0],
      ["days since first visit", days],
    ];
    const g = await Backend.getGlobalStats();
    const platform = g
      ? "cloudflare pages (backend online)"
      : "github pages (static mode — the void keeps no server here)";
    const globals = [
      ["platform", platform],
      ["articles in existence (theoretical)", "8,589,934,592"],
      ["active editors", "you, plus three (3) bots"],
      ["article of the day served", "today, exactly once, to everyone"],
      ["bread reserves", "classified"],
      ["uptime", "one (1) day and counting"],
      ["jr sessions stuck mid-task today", "2 (both recovered by the same guy)"],
    ];
    let html =
      "<h1>Wikish statistics</h1>" +
      '<p class="domain-sub">your numbers are real (localStorage). the global ones are aspirational — unless the cloud says otherwise.</p>' +
      '<h2 class="domain-h2">Yours</h2><table class="domain-table">';
    for (const r of rows) html += `<tr><th>${escapeHtml(r[0])}</th><td>${escapeHtml(String(r[1]))}</td></tr>`;
    html += '</table><h2 class="domain-h2">Site-wide (fabricated with confidence)</h2><table class="domain-table">';
    for (const r of globals) html += `<tr><th>${escapeHtml(r[0])}</th><td>${escapeHtml(r[1])}</td></tr>`;
    html += "</table>";
    if (g) {
      html +=
        '<h2 class="domain-h2">Real numbers (cloud, not fabricated)</h2><table class="domain-table">' +
        `<tr><th>real visits</th><td>${g.visits}</td></tr>` +
        `<tr><th>real domain lookups</th><td>${g.lookups}</td></tr>` +
        `<tr><th>real talk posts</th><td>${g.talks}</td></tr>` +
        "</table>";
    }
    document.getElementById("stats-view").innerHTML = html;
    hideViewsExcept("stats-view");
    kerfCheck();
    window.scrollTo(0, 0);
  }

  // ---------- watchlist (pages that never change, watched anyway) ----------
  const WATCH_KEY = "wikish-watch";
  function loadWatch() {
    try {
      return JSON.parse(localStorage.getItem(WATCH_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }
  function saveWatch(m) {
    try {
      localStorage.setItem(WATCH_KEY, JSON.stringify(m));
    } catch (e) {}
  }

  function updateWatchBtn() {
    document.querySelectorAll(".watch-btn").forEach((btn) => {
      if (!currentWord) return;
      const on = !!loadWatch()[normalizeWord(currentWord)];
      btn.textContent = on ? "★ watching" : "☆ watch";
      btn.classList.toggle("watching", on);
    });
  }

  function showWatchlist() {
    const w = loadWatch();
    const keys = Object.keys(w);
    const dayKey = new Date().toDateString();
    let html =
      "<h1>Your watchlist</h1>" +
      `<p class="domain-sub">${
        keys.length
          ? keys.length + " page" + (keys.length === 1 ? "" : "s") + " watched. the 'new edits' are lies — pages here never change."
          : "nothing watched yet. star an article to track its non-existent edits."
      }</p>`;
    if (keys.length) {
      html += '<table class="domain-table"><tr><th>page</th><th>watched since</th><th>status</th><th></th></tr>';
      for (const k of keys) {
        const rng = PRNG.makeRng("watch:" + k + dayKey);
        const fake = rng.int(1, 7);
        html +=
          `<tr><td><a href="?q=${encodeURIComponent(k)}">${escapeHtml(Article.titleCase(k))}</a></td>` +
          `<td>${escapeHtml(w[k].since || "unknown")}</td>` +
          `<td class="watch-lie">${fake} new edit${fake === 1 ? "" : "s"} (a lie)</td>` +
          `<td><button class="watch-remove" data-w="${escapeHtml(k)}" type="button">unwatch</button></td></tr>`;
      }
      html += "</table>";
    }
    const view = document.getElementById("watchlist-view");
    view.innerHTML = html;
    view.querySelectorAll(".watch-remove").forEach((b) => {
      b.addEventListener("click", () => {
        const m = loadWatch();
        delete m[b.dataset.w];
        saveWatch(m);
        toast("unwatched. it will never know.");
        showWatchlist();
      });
    });
    hideViewsExcept("watchlist-view");
    kerfCheck();
    window.scrollTo(0, 0);
  }

  // ---------- personality quiz: which wikish article are you ----------
  function showQuiz() {
    const qs = CORPUS.quiz;
    let idx = 0;
    const answers = [];
    const view = document.getElementById("quiz-view");
    const As = ["bread", "filing", "mango", "void", "sideways", "liquidation", "tophat", "reactor", "objection", "pixel", "cursed", "bureau", "loaf", "fax", "hostile"];
    const Bs = ["corporation", "incident", "engine", "syndicate", "protocol", "foundation", "alliance", "paradox", "accord", "catastrophe", "institute", "directive", "machine", "number"];

    function renderQ() {
      if (idx >= qs.length) {
        finish();
        return;
      }
      const q = qs[idx];
      let html =
        "<h1>Which wikish article are you?</h1>" +
        `<p class="domain-sub">question ${idx + 1} of ${qs.length} — answer honestly, it doesn't matter, the void decides.</p>` +
        `<div class="quiz-progress">${"█".repeat(idx)}${"░".repeat(qs.length - idx)}</div>` +
        `<div class="quiz-q">${escapeHtml(q.q)}</div><div class="quiz-opts">`;
      q.a.forEach((opt, i) => {
        html += `<button class="quiz-opt" data-i="${i}" type="button">${escapeHtml(opt)}</button>`;
      });
      html += "</div>";
      view.innerHTML = html;
      view.querySelectorAll(".quiz-opt").forEach((b) => {
        b.addEventListener("click", () => {
          answers.push(parseInt(b.dataset.i, 10));
          idx++;
          renderQ();
        });
      });
      hideViewsExcept("quiz-view");
      kerfCheck();
      window.scrollTo(0, 0);
    }

    function finish() {
      // every answer contributes: base-4 number → picks both word halves
      const n = answers.reduce((a, v) => a * 4 + v, 0);
      const word = As[n % As.length] + " " + Bs[Math.floor(n / As.length) % Bs.length];
      bumpStat("quiz");
      const art = Article.build(word);
      view.innerHTML =
        `<h1>You are: ${escapeHtml(art.title)}</h1>` +
        '<p class="domain-sub">the quiz has spoken. the quiz is never wrong. the quiz is also never right.</p>' +
        `<p class="lead quiz-lead">${art.lead}</p>` +
        '<div class="quiz-btns"><button id="quiz-open" type="button">open full article</button><button id="quiz-again" type="button">retake</button></div>';
      view.querySelector("#quiz-open").addEventListener("click", () => search(word));
      view.querySelector("#quiz-again").addEventListener("click", () => showQuiz());
      hideViewsExcept("quiz-view");
      kerfCheck();
      window.scrollTo(0, 0);
    }

    renderQ();
  }

  // ---------- update log (footer link) ----------
  function showUpdates() {
    let html =
      "<h1>Update log</h1>" +
      '<p class="domain-sub">every change, newest first. wikish has existed for one (1) day and already has this log.</p>';
    for (const e of UPDATES) {
      html +=
        `<div class="upd-entry"><div class="upd-head">` +
        `<span class="upd-v">v${escapeHtml(String(e.v))}</span>` +
        `<span class="upd-title">${escapeHtml(e.title)}</span>` +
        `<span class="upd-date">${escapeHtml(e.date)}</span>` +
        `</div><ul>` +
        e.items.map((i) => `<li>${escapeHtml(i)}</li>`).join("") +
        `</ul></div>`;
    }
    html += '<p class="edit-hint">this log is maintained by nobody and read by fewer.</p>';
    document.getElementById("updates-view").innerHTML = html;
    hideViewsExcept("updates-view");
    kerfCheck();
    window.scrollTo(0, 0);
  }

  // ---------- domain lookup (cursed whois) ----------
  let currentDomain = null;

  function isDomainish(s) {
    return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(s) && !/\s/.test(s);
  }

  function domainHtml(r) {
    const rows = [
      ["Domain name", r.domain],
      ["Registrar", r.registrar],
      ["Registered", r.registered],
      ["Expires", r.expires],
      ["Status", r.status],
      ["Owner", r.owner],
      ["Organization", r.org],
      ["IP address", r.ip],
      ["Name servers", r.nameServers.join(", ")],
      ["TLS certificate", r.tls],
      ["Domain health", r.health],
      ["Abuse contact", r.abuse],
    ];
    let h = '<div class="domain-card"><table class="domain-table">';
    for (const row of rows) {
      h += `<tr><th>${escapeHtml(row[0])}</th><td>${escapeHtml(row[1])}</td></tr>`;
    }
    h += "</table></div>";
    h += '<h2 class="domain-h2">DNS records</h2><table class="domain-dns"><tr><th>Type</th><th>Value</th></tr>';
    for (const rec of r.records) {
      h += `<tr><td>${escapeHtml(rec[0])}</td><td>${escapeHtml(rec[1])}</td></tr>`;
    }
    h += "</table>";
    h += `<p class="domain-note">${escapeHtml(r.note)}</p>`;
    h += `<p class="domain-queried">${escapeHtml(r.queried)}</p>`;
    return h;
  }

  function doLookup(raw) {
    const d = String(raw || "").trim().toLowerCase();
    if (!d || !isDomainish(d)) {
      toast(d ? '"' + d + '" is not a domain. that is a cry for help.' : "enter a domain first.");
      return;
    }
    currentDomain = d;
    // the domain becomes "the current page": talk/history/edit/watch all
    // now operate on it (they take any string, domains included)
    currentWord = d;
    currentRev = 0;
    bumpStat("domains");
    Backend.bumpServer("lookups");
    const r = DOMAIN.lookup(d);
    const result = document.getElementById("domain-result");
    if (!result) return;
    let html = `<button class="watch-btn" type="button"></button>`;
    html += domainHtml(r);
    html += adBoxHtml(d);
    if (PRNG.makeRng("figchance:" + d).chance(0.5)) html += figHtml(d);
    result.innerHTML = html;
    wireAdBox(result);
    wireWatch(result);
    updateWatchBtn();
    const url = new URL(location);
    url.searchParams.delete("q");
    url.searchParams.set("d", d);
    history.replaceState(null, "", url);
    kerfCheck();
  }

  function showDomain(prefill) {
    const d = prefill || currentDomain || "";
    $("#domain-view").innerHTML =
      "<h1>Domain lookup</h1>" +
      '<p class="domain-sub">whois, but the registry lies. every domain has a record here — all of them cursed.</p>' +
      '<form id="domain-form" class="domain-form">' +
      '<input id="domain-input" type="text" placeholder="example.com" autocomplete="off" value="' +
      escapeHtml(d) +
      '">' +
      '<button type="submit">lookup</button>' +
      "</form>" +
      '<div id="domain-result"></div>';
    hideViewsExcept("domain-view");
    setActiveTab("domain");
    kerfCheck();
    window.scrollTo(0, 0);
    $("#domain-form").addEventListener("submit", (e) => {
      e.preventDefault();
      doLookup($("#domain-input").value);
    });
    if (d) doLookup(d);
  }

  // ---------- talk pages ----------
  let currentWord = null;
  let currentRev = 0;
  let talkTimer = null;

  function setActiveTab(k) {
    document.querySelectorAll(".tab").forEach((t) =>
      t.classList.toggle("active", t.dataset.tab === k)
    );
  }

  function threadHtml(th) {
    let h = `<div class="talk-thread"><h2>${escapeHtml(th.title)}</h2>`;
    for (const p of th.posts) {
      h +=
        `<div class="talk-post" style="margin-left:${p.indent * 26}px">` +
        `<p>${escapeHtml(p.text)}</p>` +
        `<p class="talk-sig">— <a href="#" class="talk-user">${escapeHtml(p.user)}</a> ` +
        `(<a href="#" class="talk-user">talk</a>) · ${escapeHtml(p.stamp)}</p>` +
        `</div>`;
    }
    return h + "</div>";
  }

  function showTalk() {
    if (!currentWord) {
      toast("talk pages are for articles that exist (allegedly). open one first.");
      return;
    }
    bumpStat("talks");
    // Auth is a script-scoped const (js/auth.js), NOT window.Auth — bare
    // identifier is the only correct access from here
    const u = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
    const title = Article.titleCase(currentWord);
    const rt = Article.rating(currentWord);
    const assess =
      `<div class="assess ${rt.isFA ? "assess-fa" : rt.isGA ? "assess-ga" : ""}">` +
      `<span class="assess-badge">${rt.isFA ? "★" : escapeHtml(rt.cls)}</span>` +
      `<span>This article is rated <b>${rt.isFA ? "featured" : escapeHtml(rt.cls) + "-class"}</b> on wikish's quality scale.` +
      (rt.tags.length
        ? ` tagged: ${rt.tags.map(escapeHtml).join(", ")}.`
        : " no issues. suspicious.") +
      `</span></div>`;
    let html =
      `<h1>Talk:${escapeHtml(title)}</h1>` +
      assess +
      `<p class="talk-stat" id="talk-stat">consulting the community…</p>` +
      `<div class="talk-comment">` +
      `<textarea id="talk-input" placeholder="sign your comment with ~~~~" ${u ? "" : "disabled"}></textarea>` +
      `<div class="talk-btns"><button id="talk-post" ${u ? "" : "disabled"}>post</button>` +
      `<button id="talk-sign" ${u ? "" : "disabled"} title="insert your signature">~~~~</button></div>` +
      `<p class="talk-hint">${u ? "posting as " + escapeHtml(u.name) + " — ~~~~ expands to your signature" : "log in to comment — reading is free, obviously"}</p>` +
      `</div>` +
      `<div class="talk-archives">` +
      `<h2>Archives</h2>` +
      `<p class="arch-list"><a href="#" data-arch="1">Archive 1</a> · <a href="#" data-arch="2">Archive 2</a> · <a href="#" data-arch="3">Archive 3</a></p>` +
      `<p class="arch-note">old discussions are frozen here, like dinosaurs. archives are read-only.</p>` +
      `</div>`;
    $("#talk-view").innerHTML = html;
    // archive links — frozen threads, seeded per article + archive number
    $("#talk-view").querySelectorAll("[data-arch]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        renderTalkArchive(+a.dataset.arch);
      });
    });

    // community messages ONLY — no generated threads anymore. the void
    // leaves the talking to actual people.
    const commDiv = document.createElement("div");
    commDiv.className = "talk-thread talk-community";
    commDiv.innerHTML = '<h2>From the community</h2><p class="talk-empty">consulting the cloud…</p>';
    $("#talk-view").insertBefore(commDiv, $("#talk-view .talk-comment"));

    function renderCommunity(res) {
      const msgs = res.messages;
      const stat = document.getElementById("talk-stat");
      if (stat) {
        const users = new Set(msgs.map((m) => m.user));
        stat.textContent = msgs.length
          ? `${msgs.length} message${msgs.length === 1 ? "" : "s"} · ${users.size} participant${users.size === 1 ? "" : "s"} · ${Backend.online ? "synced via cloud" : "local only"}`
          : "no messages yet — the community is quiet.";
      }
      if (!msgs.length) {
        commDiv.innerHTML =
          '<h2>From the community</h2><p class="talk-empty">nobody has spoken here yet. the cloud is quiet, the void is quieter.</p>';
        return;
      }
      commDiv.innerHTML =
        "<h2>From the community</h2>" +
        msgs
          .map(
            (m) =>
              `<div class="talk-post">` +
              (m.text || "")
                .split(/\n+/)
                .map((line) => {
                  const isSig = /^— /.test(line.trim());
                  return `<p${isSig ? ' class="talk-sigline"' : ""}>${escapeHtml(line)}</p>`;
                })
                .join("") +
              `<p class="talk-sig"><canvas class="talk-pfp" width="16" height="16" data-av-name="${escapeHtml(m.user)}"></canvas> — <a href="#" class="talk-user">${escapeHtml(m.user)}</a>` +
              `${Backend.online ? ' <span class="talk-cloud">(cloud)</span>' : " (local)"}` +
              ` · ${escapeHtml(new Date(m.ts).toLocaleString())}</p></div>`
          )
          .join("");
      Avatars.paintAll(commDiv);
      commDiv.querySelectorAll(".talk-user").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          showUser(a.textContent.trim());
        });
      });
    }
    Backend.getTalk(currentWord).then(renderCommunity);
    // real-time-ish: poll every20s while someone is staring at this page
    if (talkTimer) clearInterval(talkTimer);
    talkTimer = setInterval(() => {
      const tv = document.getElementById("talk-view");
      if (!tv || tv.classList.contains("hidden")) {
        clearInterval(talkTimer);
        talkTimer = null;
        return;
      }
      Backend.getTalk(currentWord).then(renderCommunity);
    }, 20000);

    const post = $("#talk-post");
    if (post && u) {
      post.addEventListener("click", async () => {
        const v = $("#talk-input").value.trim();
        if (!v) {
          toast("empty comment. bold strategy.");
          return;
        }
        // ~~~~ expands to a signature, wiki-style; a missing one gets appended
        const sig = "— " + u.name + " (" + new Date().toLocaleString() + ")";
        const body = /~{4,}/.test(v) ? v.replace(/~{4,}/g, sig) : v + "\n\n" + sig;
        // the wikish ai reads this before the server ever does
        const verdict = RULES.score(body, "talk");
        if (verdict.level === "ban") {
          const rec = RULES.addLocalBan({
            name: u.name,
            rule: verdict.rule,
            reason: "wikish ai caught: " + verdict.hit,
            by: "wikish ai",
            at: Date.now(),
            exp: Date.now() + RULES.DURATIONS["3days"],
          });
          toast("the wikish ai banned that. " + RULES.banMessage(rec));
          showBanScreen(rec);
          return;
        }
        post.disabled = true;
        const res = await Backend.postTalk(currentWord, u.name, body);
        post.disabled = false;
        if (res && res.error === "session") {
          toast("your session expired — log out and back in to post.");
          return;
        }
        if (res && res.error === "banned") {
          // the server-side ai got there first — stay logged in, face the screen
          toast(res.msg || "the wikish ai banned that account.");
          showBanScreen(res.ban || { name: u.name, reason: res.msg || "banned", by: "the void", exp: -1 });
          return;
        }
        // offline posts get queued locally; online the server queues its own copy
        if (verdict.level === "flag" && res && res.local) {
          RULES.addLocalFlag({ by: u.name, text: body.slice(0, 200), rule: verdict.rule, kind: "talk", at: Date.now() });
        }
        $("#talk-input").value = "";
        if (!(res && res.local)) Backend.bumpServer("talks");
        toast(
          verdict.level === "flag"
            ? "posted — but the wikish ai flagged it for review."
            : res && res.local
              ? "saved locally — the server didn't take it. try again in a bit."
              : "posted. the cloud has heard you."
        );
        Backend.getTalk(currentWord).then(renderCommunity);
        if (typeof ACH !== "undefined") ACH.unlock("talk-post");
      });
    }
    // sign button: drops ~~~~ into the box for the lazy (all of us)
    const signBtn = document.getElementById("talk-sign");
    if (signBtn && u) {
      signBtn.addEventListener("click", () => {
        const ta = document.getElementById("talk-input");
        if (!ta) return;
        ta.focus();
        ta.value += (ta.value && !/\s$/.test(ta.value) ? " " : "") + "~~~~";
      });
    }
    hideViewsExcept("talk-view");
    setActiveTab("talk");
    kerfCheck();
    window.scrollTo(0, 0);
  }

  // ---------- talk archives: frozen seeded threads, read-only forever ----------
  function renderTalkArchive(n) {
    if (!currentWord) return;
    const rng = PRNG.makeRng("arch:" + normalizeWord(currentWord) + ":" + n);
    const AU = (typeof HISTORY !== "undefined" && HISTORY.USERS) || ["BreadEnjoyer87"];
    const THREADS = [
      "is anyone else seeing this? the bread line is NOT cited anywhere",
      "reverting that edit again. third time this week.",
      "i think the founder section is fine actually, leave it alone",
      "can we talk about the doors claim? source? SOURCE?",
      "nominate for featured article. fight me in the parking lot",
      "this talk page has more effort than the article itself",
      "reminder: sign your posts with ~~~~ (i am not doing this for you)",
      'the CEO is listed as "Nobody" — honestly, accurate',
      "someone added {{citation needed}} to the TITLE",
      "archiving this because nobody was reading it (including me)",
      "i came back from 2019 to say this article was better then",
      "whoever reverted me: i remember your face",
      "petition to rename this article. no reason. vibes only",
    ];
    const count = rng.int(4, 8);
    const posts = [];
    for (let i = 0; i < count; i++) {
      const who = rng.pick(AU);
      const text = rng.pick(THREADS).replace("{N}", String(rng.int(2, 90)));
      const stamp =
        rng.int(1, 28) + " " + rng.pick(["Jan", "Mar", "May", "Jul", "Sep", "Nov"]) +
        " " + (2016 + n * 2 + rng.int(0, 2)) + ", " +
        String(rng.int(0, 23)).padStart(2, "0") + ":" + String(rng.int(0, 59)).padStart(2, "0");
      posts.push(
        `<div class="talk-post"><p>${escapeHtml(text)}</p>` +
        `<p class="talk-sig"><canvas class="talk-pfp" width="16" height="16" data-av-name="${escapeHtml(who)}"></canvas> — <a href="#" class="talk-user">${escapeHtml(who)}</a> · ${escapeHtml(stamp)}</p></div>`
      );
    }
    $("#talk-view").innerHTML =
      `<h1>Talk:${escapeHtml(Article.titleCase(currentWord))} — Archive ${n}</h1>` +
      `<div class="mstab arch-banner">🗄 you are viewing an archived discussion (${count} posts, frozen). it is read-only, like your opinions.</div>` +
      `<div class="talk-thread talk-archive">${posts.join("")}</div>` +
      `<p class="arch-back"><a href="#" id="arch-back">← back to the current talk page</a></p>`;
    Avatars.paintAll($("#talk-view"));
    $("#talk-view").querySelectorAll(".talk-user").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showUser(a.textContent.trim());
      });
    });
    document.getElementById("arch-back").addEventListener("click", (e) => {
      e.preventDefault();
      showTalk();
    });
    window.scrollTo(0, 0);
  }

  // ---------- shared per-page furniture (articles + domains use these) ----------
  function adBoxHtml(seedWord) {
    const rng = PRNG.makeRng("ad:" + seedWord);
    // occasional full-width display banner — the "real ad" look, no close
    // button because billboards don't have one (and it's eternal anyway)
    if (rng.chance(0.35)) {
      const b = rng.pick(CORPUS.adbrands);
      return (
        `<div class="adbanner" style="background:${b.bg};color:${b.fg}">` +
        `<span class="adbanner-tag">ad</span>` +
        `<div class="adbanner-slogan">${escapeHtml(b.slogan)}</div>` +
        `<div class="adbanner-brand">${escapeHtml(b.brand)}</div>` +
        `<div class="adbanner-sub">${escapeHtml(b.tag)}</div>` +
        `</div>`
      );
    }
    return (
      `<div class="adbox"><span class="ad-tag">sponsored</span>` +
      `<span class="ad-text">${escapeHtml(rng.pick(CORPUS.ads))}</span>` +
      `<button class="ad-close" type="button" title="no">×</button></div>`
    );
  }

  function figHtml(word) {
    const fig = GIFGEN.build(word);
    return (
      `<figure class="artfig"><div class="artfig-box">${fig.svg}</div>` +
      `<figcaption>${escapeHtml(fig.caption)}</figcaption></figure>`
    );
  }

  function wireAdBox(root) {
    const btn = root && root.querySelector(".ad-close");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const box = btn.closest(".adbox");
      if (!box) return;
      if (!box.dataset.warned) {
        box.dataset.warned = "1";
        toast("the ad cannot be closed. it is eternal.");
      } else {
        box.remove();
        toast("the ad is gone. it will be back. they always come back.");
      }
    });
  }

  // watch toggle shared by article header + domain header
  function toggleWatch() {
    if (!currentWord) return;
    const m = loadWatch();
    const k = normalizeWord(currentWord);
    if (m[k]) {
      delete m[k];
      toast("unwatched. it will never know.");
    } else {
      m[k] = { since: new Date().toLocaleDateString() };
      toast("watched. it can't change, but now you'll check.");
      if (typeof ACH !== "undefined") ACH.bumpWatch();
    }
    saveWatch(m);
    updateWatchBtn();
  }

  function wireWatch(root) {
    if (!root) return;
    root.querySelectorAll(".watch-btn").forEach((b) => {
      if (b.dataset.wired) return;
      b.dataset.wired = "1";
      b.addEventListener("click", toggleWatch);
    });
  }

  // ---------- local edits (localStorage, your device, forever) ----------
  const EDIT_KEY = "wikish-edits";
  // ---------- sandbox: a test page whose edits never count as edits ----------
  // separate key on purpose — RecentChanges and stats read wikish-edits only,
  // so sandbox writing is structurally invisible to them
  const SANDBOX_KEY = "wikish-sandbox";
  const SANDBOX_START = [
    "# your sandbox",
    "",
    "this is your sandbox. edits here **do not count** — nothing is recorded as an edit, nothing appears in recent changes, statistics remain pure.",
    "",
    "## markup you can use",
    "",
    "# heading",
    "## subheading",
    "",
    "**bold text**, *italic text*, `code`, ~~probably wrong~~",
    "",
    "- a list item",
    "- another list item",
    "",
    "1. ordered",
    "2. entries",
    "",
    "[[bread]] links to an article. == like this == also opens a section.",
    "",
    "> blockquotes are allowed. single line breaks survive too.",
    "",
    "----",
    "",
    "type anything. save it. clear it. it is yours and it means nothing.",
  ].join("\n");
  function loadSandbox() {
    try {
      return JSON.parse(localStorage.getItem(SANDBOX_KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function saveSandbox(text) {
    try {
      localStorage.setItem(SANDBOX_KEY, JSON.stringify({ text, ts: new Date().toLocaleString() }));
    } catch (e) {}
  }
  function isSandboxWord(w) {
    return normalizeWord(w) === "sandbox";
  }
  function loadEdits() {
    try {
      return JSON.parse(localStorage.getItem(EDIT_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }
  function saveEdits(m) {
    localStorage.setItem(EDIT_KEY, JSON.stringify(m));
    // multiplayer: sync diffs this map against the last known state and pushes
    // the change (or the revert) to the shared store — see js/sync.js
    if (typeof SYNC !== "undefined") SYNC.onSaved(m);
  }
  function getEdit(word) {
    return loadEdits()[normalizeWord(word)] || null;
  }
  function normalizeWord(w) {
    return String(w == null ? "" : w).trim().toLowerCase();
  }

  // the article as plain editable text (lead + == sections ==)
  // serialize generated HTML back into editable markup: [[links]] and
  // inline styling survive the edit round trip instead of being flattened
  // to plain text by textContent
  function htmlToWikitext(html) {
    const div = document.createElement("div");
    div.innerHTML = String(html == null ? "" : html);
    div.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      const m = /[?&]q=([^&#]*)/.exec(href);
      const target = m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : a.textContent.trim();
      const label = a.textContent.trim();
      const serial = target === label ? "[[" + target + "]]" : "[[" + target + "|" + label + "]]";
      a.replaceWith(document.createTextNode(serial));
    });
    div.querySelectorAll("strong,b").forEach((el) => el.replaceWith(document.createTextNode("**" + el.textContent + "**")));
    div.querySelectorAll("em,i").forEach((el) => el.replaceWith(document.createTextNode("*" + el.textContent + "*")));
    div.querySelectorAll("code").forEach((el) => el.replaceWith(document.createTextNode("`" + el.textContent + "`")));
    div.querySelectorAll("del,s").forEach((el) => el.replaceWith(document.createTextNode("~~" + el.textContent + "~~")));
    return div.textContent;
  }

  function articlePlain(word) {
    const a = Article.build(word);
    const parts = [/<[a-z]/i.test(a.lead) ? htmlToWikitext(a.lead) : a.lead];
    for (const s of a.sections) {
      if (s.isCategories || !s.title) continue;
      const div = document.createElement("div");
      div.innerHTML = s.html.join(" ");
      const ps = Array.from(div.querySelectorAll("p")).map((p) =>
        /<[a-z]/i.test(p.innerHTML) ? htmlToWikitext(p.innerHTML) : p.textContent
      );
      parts.push("== " + s.title + " ==\n" + ps.join("\n\n"));
    }
    return parts.join("\n\n");
  }

  function showEdit() {
    if (!currentWord) {
      toast("nothing to edit. the void does not accept submissions.");
      return;
    }
    const sandbox = isSandboxWord(currentWord);
    const ed = getEdit(currentWord);
    const sb = loadSandbox();
    const art = Article.build(currentWord);
    const initial = sandbox
      ? sb && sb.text
        ? sb.text
        : SANDBOX_START
      : ed
        ? ed.text
        : articlePlain(currentWord);
    $("#edit-view").innerHTML =
      `<h1>Edit: ${escapeHtml(art.title)}</h1>` +
      `<p class="edit-hint">${
        sandbox
          ? "sandbox mode — saving here changes the sandbox only. it is never counted, logged, or remembered as an edit."
          : ed
            ? "you have local edits on this page — below is YOUR version"
            : "editing generates nothing; your words replace the generated ones on THIS device only"
      }</p>` +
      `<p class="edit-syntax">markup: <code># heading</code> · <code>== section ==</code> · <code>**bold**</code> · <code>*italic*</code> · <code>\`code\`</code> · <code>~~strike~~</code> · <code>- list</code> · <code>1. ordered</code> · <code>[[article]]</code> · <code>&gt; quote</code> · <code>----</code></p>` +
      `<textarea id="edit-area">${escapeHtml(initial)}</textarea>` +
      `<div class="edit-btns">` +
      `<button id="edit-save">${sandbox ? "save sandbox" : "save locally"}</button>` +
      `<button id="edit-revert" ${
        sandbox ? (sb ? "" : "disabled") : ed ? "" : "disabled"
      }>${sandbox ? "clear sandbox" : "revert to generated"}</button>` +
      `<span class="edit-meta">${
        sandbox
          ? sb
            ? "last touched " + escapeHtml(sb.ts)
            : "pristine — nothing written yet"
          : ed
            ? "saved by " + escapeHtml(ed.by) + " · " + escapeHtml(ed.ts)
            : "no local edits yet"
      }</span>` +
      `</div>`;
    hideViewsExcept("edit-view");
    setActiveTab("edit");
    kerfCheck();
    window.scrollTo(0, 0);

    $("#edit-save").addEventListener("click", () => {
      const text = $("#edit-area").value;
      if (!text.trim()) {
        toast("empty edit. bold strategy, wrong direction.");
        return;
      }
      if (sandbox) {
        // deliberately NO bumpStat, NO achievement: sandbox is invisible
        saveSandbox(text);
        toast("sandbox saved. it counts for nothing, as intended.");
        render(currentWord);
        setActiveTab("article");
        return;
      }
      const u = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
      // the wikish ai reads edits too — local store first, so offline mode
      // is covered even when no server ever sees this text
      const verdict = RULES.score(text, "edit");
      if (verdict.level === "ban") {
        const rec = RULES.addLocalBan({
          name: u ? u.name : "anonymous coward",
          rule: verdict.rule,
          reason: "wikish ai caught edit: " + verdict.hit,
          by: "wikish ai",
          at: Date.now(),
          exp: Date.now() + RULES.DURATIONS["3days"],
        });
        toast("the wikish ai rejected that edit. " + RULES.banMessage(rec));
        showBanScreen(rec);
        return;
      }
      const map = loadEdits();
      map[normalizeWord(currentWord)] = {
        text,
        by: u ? u.name : "anonymous coward",
        ts: new Date().toLocaleString(),
      };
      saveEdits(map);
      if (verdict.level === "flag") {
        RULES.addLocalFlag({
          by: u ? u.name : "anonymous coward",
          text: text.slice(0, 200),
          rule: verdict.rule,
          kind: "edit",
          at: Date.now(),
        });
      }
      bumpStat("edits");
      if (typeof ACH !== "undefined") ACH.unlock("first-edit");
      toast(
        verdict.level === "flag"
          ? "saved locally — and flagged for review by the wikish ai."
          : "saved locally. it exists now, on this device, forever."
      );
      render(currentWord);
      setActiveTab("article");
    });
    $("#edit-revert").addEventListener("click", () => {
      if (sandbox) {
        try {
          localStorage.removeItem(SANDBOX_KEY);
        } catch (e) {}
        toast("sandbox cleared. a fresh start for fresh mistakes.");
        render(currentWord);
        setActiveTab("article");
        return;
      }
      const map = loadEdits();
      delete map[normalizeWord(currentWord)];
      saveEdits(map);
      toast("edit reverted. the generated timeline has been restored.");
      render(currentWord);
      setActiveTab("article");
    });
  }

  // ---------- user pages ----------
  const USER_BIOS = [
    "Known for showing up exactly when the article needs a citation.",
    "Has read this page {N} times and learned nothing each time.",
    "Blocked once for the bread incident. Appeals pending since {Y}.",
    "Officially a {adj} contributor, unofficially a menace.",
    "Most active at 3am, like all the good editors.",
  ];

  function showUser(name) {
    const rng = PRNG.makeRng("user:" + String(name).toLowerCase().trim());
    const u = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
    const isSelf = u && u.name === name;
    const map = loadEdits();
    const mine = Object.keys(map).filter((k) => map[k].by === name);
    // NPC identity: a named editor's ONE true bio beats the generic random line
    const npcBios = typeof HISTORY !== "undefined" && HISTORY.NPC_BIOS ? HISTORY.NPC_BIOS : {};
    const npcBio = npcBios[name] || npcBios[String(name).toLowerCase()] ||
      Object.keys(npcBios).filter((k) => k.toLowerCase() === String(name).toLowerCase()).map((k) => npcBios[k])[0] || null;
    const isNpc = !!npcBio;
    // their REAL shared edit count when the server has one (npcs edit for real now)
    const sharedEdits =
      typeof SYNC !== "undefined" && SYNC.isReady()
        ? SYNC.rc().filter((e) => String(e.by) === name).length
        : 0;
    const fill = (s) =>
      s
        .replace(/\{N\}/g, String(rng.int(2, 900)))
        .replace(/\{Y\}/g, String(rng.int(2014, 2026)))
        .replace(/\{adj\}/g, rng.pick(CORPUS.types[0].adj));
    const contribs = [];
    const As = ["bread", "filing", "mango", "void", "sideways", "liquidation", "tophat", "reactor", "objection", "pixel", "cursed", "bureau", "loaf", "fax", "hostile"];
    const Bs = ["corporation", "incident", "engine", "syndicate", "protocol", "foundation", "alliance", "paradox", "accord", "catastrophe", "institute", "directive", "machine", "number"];
    const n = isSelf && mine.length ? mine.length : rng.int(3, 6);
    for (let i = 0; i < n; i++) {
      contribs.push(isSelf && mine.length ? mine[i] : rng.pick(As) + " " + rng.pick(Bs));
    }
    // badges: YOUR user page shows real achievements, everyone else's
    // keeps the generated ones (nobody can prove they didn't earn those)
    const badges =
      isSelf && typeof ACH !== "undefined" && ACH.badges().length
        ? ACH.badges()
        : rng.sample(
            ["verified (self-certified)", "bread-adjacent", "frequent flyer", "talk page veteran", "definitely not three raccoons"],
            rng.int(2, 3)
          );

    let html =
      `<h1>User:${escapeHtml(name)}</h1>` +
      `<div class="user-card">` +
      `<canvas class="user-avatar" width="84" height="84" data-av-name="${escapeHtml(name)}"></canvas>` +
      `<div class="user-info">` +
      `<p class="user-name">${escapeHtml(name)} ${isSelf ? '<span class="user-you">(that is you)</span>' : isNpc ? '<span class="user-you">(wikish native)</span>' : ""}</p>` +
      `<p class="user-bio">${escapeHtml(npcBio || fill(rng.pick(USER_BIOS)))}</p>` +
      `<p class="user-stats">${isNpc ? "wikish native" : "member since " + rng.int(2014, 2026)} · ${isSelf && mine.length ? mine.length + " local edit" + (mine.length === 1 ? "" : "s") : sharedEdits ? sharedEdits + " shared edit" + (sharedEdits === 1 ? "" : "s") : rng.int(3, 842) + " edits"} · ${sharedEdits && !isSelf ? "active in the rc log" : "last seen " + rng.pick(["in the void", "on a talk page", "at3am", "nowhere good"])}</p>` +
      (() => {
        // moderation stats — deterministic, and nobody can prove you didn't
        // earn every single one of them. no fake ban counts anymore: the
        // ban book is real now (user pages never render it, but a random
        // "0 bans / currently banned" line was lying either way)
        const mr = PRNG.makeRng("mod:" + String(name).toLowerCase().trim());
        const rollbacks = mr.int(0, 240);
        const blocks = mr.int(0, 12);
        return (
          `<p class="user-mods">moderation: <span class="mod-rb">${rollbacks} rollback${rollbacks === 1 ? "" : "s"}</span>` +
          ` · <span class="mod-bl">${blocks} block${blocks === 1 ? "" : "s"}</span>` +
          `</p>`
        );
      })() +
      `<p class="user-badges">${badges.map((b) => `<span class="ach-chip">${escapeHtml(b)}</span>`).join("")}</p>` +
      `</div></div>` +
      `<h2 class="user-h2">Contributions</h2>` +
      `<ul class="user-contribs">` +
      contribs
        .map((c) => `<li><a href="?q=${encodeURIComponent(c)}">${escapeHtml(c)}</a></li>`)
        .join("") +
      `</ul>` +
      `<p class="user-actions"><a href="#" class="user-contribs-link">view all contributions →</a></p>` +
      (isSelf
        ? `<p class="edit-hint">your local edits live in this browser only. clearing site data sets you free (and deletes everything).</p>`
        : `<p class="edit-hint">this user page was generated on the spot, like everything else here.</p>`);
    $("#user-view").innerHTML = html;
    Avatars.paintAll($("#user-view"));
    const contribLink = $("#user-view .user-contribs-link");
    if (contribLink) {
      contribLink.addEventListener("click", (e) => {
        e.preventDefault();
        showSpecial("contributions/" + name);
      });
    }
    hideViewsExcept("user-view");
    kerfCheck();
    window.scrollTo(0, 0);
    // links inside user page navigate normally (?q=), but keep tab honest
    setActiveTab("article");
  }

  // ---------- user lookup (footer): find each other ----------
  let userDir = [];

  function userRowHtml(name, since) {
    return (
      `<button type="button" class="user-row" data-user="${escapeHtml(name)}">` +
      `<canvas width="24" height="24" data-av-name="${escapeHtml(name)}"></canvas>` +
      `<span class="user-row-name">${escapeHtml(name)}</span>` +
      `<span class="user-row-since">member since ${escapeHtml(since || "the beginning of time")}</span>` +
      `</button>`
    );
  }

  function renderUserList(q) {
    const box = document.getElementById("user-list");
    if (!box) return;
    const query = String(q || "").toLowerCase().trim();
    const hits = userDir.filter((u) => u.name.toLowerCase().indexOf(query) >= 0);
    if (!hits.length) {
      box.innerHTML = query
        ? `<p class="talk-empty">no account named “${escapeHtml(q)}” — but their page exists anyway. this is a wiki: pages appear when you believe in them.</p>` +
          `<button type="button" class="user-row" id="user-fake-open"><span class="user-row-name">view User:${escapeHtml(q)} anyway →</span></button>`
        : '<p class="talk-empty">nobody has registered yet. the cloud is quiet. the void is louder.</p>';
      const fake = document.getElementById("user-fake-open");
      if (fake) fake.addEventListener("click", () => showUser(q));
      return;
    }
    box.innerHTML = hits.map((u) => userRowHtml(u.name, u.since)).join("");
    box.querySelectorAll(".user-row").forEach((b) =>
      b.addEventListener("click", () => showUser(b.dataset.user))
    );
    Avatars.paintAll(box);
  }

  async function showUsers() {
    const html =
      "<h1>User lookup</h1>" +
      '<p class="domain-sub">every account on wikish, straight from the cloud. click one to inspect them. typing a name that does not exist still works — this is a wiki, pages appear when you believe in them.</p>' +
      '<div class="talk-comment"><input id="users-filter-input" type="text" placeholder="filter by name, or type one and hit enter to visit"></div>' +
      '<div class="user-list" id="user-list"><p class="talk-empty">knocking on the cloud…</p></div>';
    document.getElementById("users-view").innerHTML = html;
    hideViewsExcept("users-view");
    setActiveTab("users");
    kerfCheck();
    window.scrollTo(0, 0);
    const box = document.getElementById("users-filter-input");
    box.addEventListener("input", () => renderUserList(box.value));
    box.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const v = box.value.trim();
        if (v) showUser(v);
      }
    });
    const res = typeof Backend !== "undefined" && Backend.getUsers ? await Backend.getUsers() : null;
    userDir = res && res.users ? res.users : [];
    renderUserList(box.value);
    if (!res) toast("the cloud did not answer — showing nobody. offline mode strikes again.");
  }

  function randomWord() {
    const rng = PRNG.makeRng(String(Date.now()));
    const a = ["bread", "filing", "mango", "void", "sideways", "liquidation", "tophat", "reactor", "objection", "pixel", "cursed", "bureau", "loaf", "fax", "hostile"];
    const b = ["corporation", "incident", "engine", "syndicate", "protocol", "foundation", "alliance", "paradox", "accord", "catastrophe", "institute", "directive"];
    return rng.pick(a) + " " + rng.pick(b);
  }

  // ---------- special pages: RecentChanges, WantedPages, LonelyPages, WhatLinksHere ----------
  function showSpecial(page, arg) {
    page = String(page || "index").trim();
    // Special:Contributions/SomeEditor — everything after the slash is the
    // arg, extracted BEFORE lowercasing so usernames keep their casing
    let slug = arg;
    if (page.indexOf("/") >= 0) {
      const parts = page.split("/");
      page = parts[0];
      if (parts[1]) slug = parts[1].trim();
    }
    page = page.toLowerCase().replace(/\s+/g, "");
    if (page === "random" || page === "randompage") {
      search(randomWord());
      return;
    }
    if (page === "sandbox") {
      // the sandbox is a real page with the edit tab — send it through search
      search("sandbox");
      return;
    }
    if (page === "whatlinkshere" && !arg && !currentWord) {
      toast("open an article first — \"what links here\" needs a \"here\".");
      return;
    }
    const view = document.getElementById("special-view");
    const nav =
      `<div class="special-nav"><span>special pages:</span> ` +
      SPECIAL.PAGES.map((p) => `<a href="#" data-sp="${p.id}">${p.label}</a>`).join(" · ") +
      `</div>`;
    let h1 = "Special:" + page;
    let body = "";

    if (page === "recentchanges" || page === "rc") {
      h1 = "Special:RecentChanges";
      const rows = SPECIAL.recentChanges();
      body =
        `<p class="special-desc">the recent activity across wikish — your real local edits first, then deterministic site-wide chaos. same chaos for everyone, per day.</p>` +
        `<div class="rc-list">` +
        rows
          .map(
            (r) =>
              `<div class="rc-row${r.vandal ? " rc-vandal" : ""}${r.local ? " rc-local" : ""}">` +
              `<span class="rc-time">${escapeHtml(r.local ? r.ts || "just now" : SPECIAL.fmtAgo(r.minsAgo))}</span> ` +
              `<a href="?q=${encodeURIComponent(r.title)}">${escapeHtml(Article.titleCase(r.title))}</a> ` +
              `<span class="rc-user">(<a href="#" class="rc-ulink">${escapeHtml(r.user)}</a>)</span> ` +
              `<span class="rc-delta ${r.delta < 0 ? "rc-neg" : "rc-pos"}">${r.delta >= 0 ? "+" : ""}${r.delta.toLocaleString()}</span> ` +
              `<span class="rc-sum">${escapeHtml(r.summary)}</span>` +
              `${r.minor ? ' <span class="rc-minor">(minor)</span>' : ""}` +
              `${r.vandal ? ' <span class="hist-vandtag">(vandalism)</span>' : ""}` +
              `${r.shared ? ' <span class="rc-localtag">(shared)</span>' : ""}` +
              `${r.local ? ' <span class="rc-localtag">(this device)</span>' : ""}</div>`
          )
          .join("") +
        `</div>`;
    } else if (page === "vandalboard" || page === "vandal") {
      h1 = "Special:VandalBoard";
      const rows = SPECIAL.vandalBoard();
      body =
        `<p class="special-desc">the articles taking the most damage, ranked. counters live on the server — they survive reverts, reboots and bad decisions.</p>` +
        (rows.length
          ? `<ul class="special-list">` +
            rows
              .map(
                (r, i) =>
                  `<li><span class="wl-count">#${i + 1}</span> <a href="?q=${encodeURIComponent(r.title)}">${escapeHtml(Article.titleCase(r.title))}</a> <span class="rc-delta rc-neg">${r.count} hit${r.count === 1 ? "" : "s"}</span></li>`
              )
              .join("") +
            `</ul>`
          : `<p class="special-desc">no shared vandalism yet. the counters start when the first bad edit lands — local ones don't count, only the ones the server saw.</p>`);
    } else if (page === "wantedpages" || page === "wanted") {
      h1 = "Special:WantedPages";
      const rows = SPECIAL.wantedPages();
      body =
        `<p class="special-desc">pages that get linked constantly and written never. here everything eventually exists — these just have not been clicked yet.</p>` +
        `<ul class="special-list">` +
        rows
          .map(
            (r) =>
              `<li><a href="?q=${encodeURIComponent(r.title.split(" ")[0])}" class="redlink">${escapeHtml(r.title)}</a> ` +
              `<span class="wl-count">${r.links} link${r.links === 1 ? "" : "s"}</span></li>`
          )
          .join("") +
        `</ul>`;
    } else if (page === "lonelypages" || page === "lonely") {
      h1 = "Special:LonelyPages";
      const rows = SPECIAL.lonelyPages();
      body =
        `<p class="special-desc">orphan pages — nothing links to them, and the feeling is mutual.</p>` +
        `<ul class="special-list">` +
        rows
          .map(
            (r) =>
              `<li><a href="?q=${encodeURIComponent(r.title.split(" ")[0])}">${escapeHtml(r.title)}</a> ` +
              `<span class="wl-count">orphan since ${r.since}</span><br><span class="lonely-reason">${escapeHtml(r.reason)}</span></li>`
          )
          .join("") +
        `</ul>`;
    } else if (page === "whatlinkshere" || page === "wlh") {
      const t = arg || currentWord;
      if (!t) {
        toast("open an article first — \"what links here\" needs a \"here\".");
        return;
      }
      h1 = "Special:WhatLinksHere";
      body =
        `<p class="special-desc">scanning the corpus for links to <b>${escapeHtml(Article.titleCase(t))}</b>… ` +
        `<span id="wlh-progress">warming up the scanner</span></p>` +
        `<div id="wlh-results" class="special-list"><p class="talk-empty">the scanner samples ~300 articles per run — the other 8.5 billion were on lunch.</p></div>`;
      setTimeout(() => startWlh(t), 40);
    } else if (page === "specialpages" || page === "index" || page === "special") {
      h1 = "Special:SpecialPages";
      body =
        `<p class="special-desc">all special pages. they are special because nobody generated them — a refreshing change.</p>` +
        `<ul class="special-list">` +
        SPECIAL.PAGES.map((p) => `<li><a href="#" data-sp="${p.id}">${p.label}</a> — ${escapeHtml(p.desc)}</li>`).join("") +
        `</ul>`;
    } else if (page === "contributions" || page === "contribs") {
      const u0 = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
      const who = slug || (u0 ? u0.name : null) || HISTORY.USERS[0];
      h1 = "Special:Contributions";
      const rows = SPECIAL.contributions(who);
      body =
        `<p class="special-desc">every edit by <b>${escapeHtml(who)}</b> — real device edits first (if any), then the deterministic record. nobody can prove which is which.</p>` +
        `<div class="rc-list">` +
        rows
          .map(
            (r) =>
              `<div class="rc-row${r.vandal ? " rc-vandal" : ""}${r.local ? " rc-local" : ""}">` +
              `<span class="rc-time">${escapeHtml(r.local ? r.ts || "just now" : SPECIAL.fmtAgo(r.minsAgo))}</span> ` +
              `<a href="?q=${encodeURIComponent(r.title)}">${escapeHtml(Article.titleCase(r.title))}</a> ` +
              `<span class="rc-delta ${r.delta < 0 ? "rc-neg" : "rc-pos"}">${r.delta >= 0 ? "+" : ""}${r.delta.toLocaleString()}</span> ` +
              `<span class="rc-sum">${escapeHtml(r.summary)}</span>` +
              `${r.minor ? ' <span class="rc-minor">(minor)</span>' : ""}` +
              `${r.vandal ? ' <span class="hist-vandtag">(vandalism)</span>' : ""}` +
              `${r.local ? ' <span class="rc-localtag">(this device)</span>' : ""}</div>`
          )
          .join("") +
        `</div>` +
        `<p class="edit-hint">tip: type Special:Contributions/SomeEditor in the search box — the user pages link here too.</p>`;
    } else {
      body = `<p class="special-desc">this special page is so special it does not exist. impressive, really.</p>`;
    }

    view.innerHTML = `<h1>${escapeHtml(h1)}</h1>${body}${nav}`;
    hideViewsExcept("special-view");
    document.title = h1 + " - Wikish";
    window.scrollTo(0, 0);
    view.querySelectorAll("[data-sp]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showSpecial(a.dataset.sp, currentWord);
      });
    });
    view.querySelectorAll(".rc-ulink").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showUser(a.textContent.trim());
      });
    });
  }

  // ---------- category pages: click a category, get its members ----------
  function showCategory(name) {
    const view = document.getElementById("special-view");
    const nav =
      `<div class="special-nav"><span>special pages:</span> ` +
      SPECIAL.PAGES.map((p) => `<a href="#" data-sp="${p.id}">${p.label}</a>`).join(" · ") +
      `</div>`;
    const members = SPECIAL.categoryMembers(name);
    const body =
      `<p class="special-desc">articles filed under <b>${escapeHtml(name)}</b> — a deterministic sample: the same members for everyone, forever. membership is decided by vibes and a seed.</p>` +
      `<ul class="special-list cat-list">` +
      members
        .map(
          (m) =>
            `<li><a href="?q=${encodeURIComponent(m.word)}">${escapeHtml(m.title)}</a> ` +
            `<span class="wl-count">${m.pages.toLocaleString()} page view${m.pages === 1 ? "" : "s"}</span>` +
            `<br><span class="cat-snippet">${escapeHtml(m.snippet)}</span></li>`
        )
        .join("") +
      `</ul>`;
    const h1 = "Category:" + name;
    view.innerHTML = `<h1>${escapeHtml(h1)}</h1>${body}${nav}`;
    hideViewsExcept("special-view");
    document.title = h1 + " - Wikish";
    window.scrollTo(0, 0);
    view.querySelectorAll("[data-sp]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        showSpecial(a.dataset.sp, currentWord);
      });
    });
  }

  // the backlink scan: chunked so the progress counter actually paints
  function startWlh(t) {
    const prog = document.getElementById("wlh-progress");
    const res = document.getElementById("wlh-results");
    if (!res) return; // navigated away before the scanner started
    SPECIAL.whatLinksHere(
      t,
      (done, total) => {
        const p = document.getElementById("wlh-progress");
        if (p) p.textContent = done + " / " + total + " articles scanned";
      },
      (hits, total) => {
        const r = document.getElementById("wlh-results");
        if (!r) return;
        if (!hits.length) {
          r.innerHTML =
            `<p class="talk-empty">nothing links to ${escapeHtml(Article.titleCase(t))}. ` +
            `it is an island — sad, self-sufficient, alone.</p>`;
          return;
        }
        r.innerHTML =
          `<p class="wlh-stat">${hits.length} page${hits.length === 1 ? "" : "s"} link here ` +
          `(sampled ${total} of 8,589,934,592 articles):</p><ul>` +
          hits
            .map((h) => `<li><a href="?q=${encodeURIComponent(h.word)}">${escapeHtml(h.title)}</a></li>`)
            .join("") +
          `</ul>`;
      }
    );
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
    bumpStat("visits");
    if (typeof ACH !== "undefined") ACH.trackDay();
    // cloud probe: on cloudflare pages this lights up the real backend;
    // on github pages it404s quietly and everything stays localStorage
    Backend.init().then((ok) => {
      if (ok) {
        Backend.bumpServer("visits");
        // beta purge guard: if the server doesn't know this session anymore,
        // the local login dies too — everyone meets the gate and re-registers
        Backend.me().then((r) => {
          if (r && r.ok === true && r.admin) adminState.server = true;
          if (r && r.ok === false) {
            const u = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
            if (u && r.banned) {
              // a ban is not a logout: stay signed in as yourself and face
              // the screen. every action is refused server-side anyway.
              toast(r.error || "that account is banned.");
              showBanScreen(r.ban || { name: u.name, reason: r.error || "banned", by: "the void", exp: -1 });
              return;
            }
            if (u) {
              Auth.forget();
              Auth.set(null);
              if (window.WikishApp.renderAccountBtn) window.WikishApp.renderAccountBtn();
              refreshByline();
              if (window.WikishApp.syncGate) window.WikishApp.syncGate();
              toast("beta purge: the old accounts are gone. create a fresh one — the names are open again.");
            }
          }
        });
      }
    });

    // login gate — polite popup, the whole site is locked until sign-in.
    // runs on EVERY load; also re-locks when you log out (auth.js calls syncGate)
    const gate = document.getElementById("login-gate");
    // gate defaults to REGISTER (arrivals are new here); flips on refusal
    let gateMode = "register";
    function setGateMode(m) {
      gateMode = m;
      const gbtn = document.getElementById("gate-submit");
      if (gbtn) gbtn.textContent = m === "register" ? "create account, politely" : "log in, politely";
      const glink = document.getElementById("gate-mode");
      if (glink) glink.textContent = m === "register" ? "already have an account? log in" : "first time? create an account";
      const gpw = document.getElementById("gate-password");
      if (gpw) gpw.placeholder = m === "register" ? "pick a password (permanent, sorry)" : "your password";
    }
    const gateModeLink = document.getElementById("gate-mode");
    if (gateModeLink) {
      gateModeLink.addEventListener("click", (e) => {
        e.preventDefault();
        setGateMode(gateMode === "register" ? "login" : "register");
        document.getElementById("gate-username").focus();
      });
    }
    setGateMode("register");
    // the toast also renders above the gate now (z-index), but failures
    // get written into the card too — otherwise a refused submit looks
    // exactly like a dead button
    const GATE_FINE_DEFAULT = "names are unique here — nobody gets to be you.";
    function setGateFine(msg) {
      const el = gate && gate.querySelector(".gate-fine");
      if (el) el.textContent = msg;
    }

    function syncGate() {
      if (!gate) return;
      const user = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
      gate.classList.toggle("hidden", !!user);
      document.body.classList.toggle("gate-locked", !user);
      if (!user) {
        setGateFine(GATE_FINE_DEFAULT);
        // polite focus: land on the name field, don't steal passwords we don't have
        setTimeout(() => {
          const el = document.getElementById("gate-username");
          if (el && document.activeElement !== el) el.focus();
        }, 50);
      }
    }
    window.WikishApp.syncGate = syncGate;
    syncGate();

    // a ban on boot: stay logged in, face the screen (no logout)
    const bootU = typeof Auth !== "undefined" && Auth.currentUser ? Auth.currentUser() : null;
    if (bootU) {
      const bb = RULES.localBan(bootU.name);
      if (bb) {
        toast(RULES.banMessage(bb));
        showBanScreen(bb);
      }
    }

    const gateForm = document.getElementById("gate-form");
    if (gateForm) {
      gateForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        setGateFine(GATE_FINE_DEFAULT);
        const name = Auth.sanitizeName(document.getElementById("gate-username").value);
        if (!name) {
          toast("a name, please. the door is polite but it does have standards.");
          document.getElementById("gate-username").focus();
          return;
        }
        const gatePw = document.getElementById("gate-password").value;

        // full lockout: a banned name gets no session, local or cloud
        const lban = RULES.localBan(name);
        if (lban) {
          const banMsg = RULES.banMessage(lban);
          toast(banMsg);
          setGateFine(banMsg);
          showBanScreen(lban);
          document.getElementById("gate-password").value = "";
          return;
        }

        // server first: register refuses taken names, login refuses unknown ones
        const res = await Backend.account(gateMode, name, gatePw);
        if (res && res.ok === false) {
          toast(res.msg + (res.msg.indexOf("no account") >= 0 ? " switched you to sign up." : res.msg.indexOf("taken") >= 0 ? " switched you to log in." : ""));
          setGateFine(res.msg || "the door said no.");
          if (res.banned) showBanScreen(res.ban || { name: name, reason: res.msg || "banned", by: "the void", exp: -1 });
          setGateMode(res.msg.indexOf("no account") >= 0 ? "register" : "login");
          document.getElementById("gate-password").value = "";
          return;
        }
        if (res && res.ok && res.admin) adminState.server = true;

        const prev = Auth.load();
        const u = {
          name,
          since:
            res && res.since
              ? res.since
              : prev && prev.name === name && prev.since
                ? prev.since
                : new Date().toISOString().slice(0, 10),
          session: Auth.sessionId(),
        };
        Auth.set(u);
        Auth.persist(u);
        document.getElementById("gate-password").value = "";
        if (window.WikishApp.renderAccountBtn) window.WikishApp.renderAccountBtn();
        refreshByline();
        syncGate();
        if (!res) {
          toast("signed in locally — offline mode, verified by nobody.");
        } else if (res.created) {
          toast("account created. that name is yours now, " + name + ". sorry again about the door.");
        } else {
          toast("welcome in, " + name + ". sorry again about the door.");
        }
      });
    }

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
      setActiveTab("article");
      currentWord = null;
      const url = new URL(location);
      url.searchParams.delete("q");
      url.searchParams.delete("d");
      history.replaceState(null, "", url);
      document.title = "Wikish";
    });
    document.querySelectorAll(".tab").forEach((t) => {
      t.addEventListener("click", (e) => {
        e.preventDefault();
        const k = t.dataset.tab;
        if (k === "article") {
          // back from settings, login, talk or admin if any is open
          const overlayOpen = ["settings-view", "login-view", "talk-view", "admin-view", "domain-view", "updates-view", "history-view", "stats-view", "watchlist-view", "users-view", "quiz-view", "rules-view"].some(
            (id) => {
              const el = document.getElementById(id);
              return el && !el.classList.contains("hidden");
            }
          );
          if (overlayOpen) {
            showPreviousView();
            setActiveTab("article");
          }
          return;
        }
        if (k === "history") {
          showHistory();
          return;
        }
        if (k === "domain") {
          showDomain();
          return;
        }
        if (k === "users") {
          showUsers();
          return;
        }
        if (k === "talk") {
          showTalk();
          return;
        }
        if (k === "edit") {
          showEdit();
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

    // update log (footer)
    const updatesLink = document.getElementById("updates-link");
    if (updatesLink) {
      updatesLink.addEventListener("click", (e) => {
        e.preventDefault();
        showUpdates();
      });
    }

    // rules & bans (footer)
    const rulesLink = document.getElementById("rules-link");
    if (rulesLink) {
      rulesLink.addEventListener("click", (e) => {
        e.preventDefault();
        showRules();
      });
    }

    // statistics + watchlist (footer)
    const statsLink = document.getElementById("stats-link");
    if (statsLink) {
      statsLink.addEventListener("click", (e) => {
        e.preventDefault();
        showStats();
      });
    }
    const watchLink = document.getElementById("watchlist-link");
    if (watchLink) {
      watchLink.addEventListener("click", (e) => {
        e.preventDefault();
        showWatchlist();
      });
    }

    // special pages (footer)
    const specialLink = document.getElementById("special-link");
    if (specialLink) {
      specialLink.addEventListener("click", (e) => {
        e.preventDefault();
        showSpecial("index");
      });
    }
    // what links here — a real backlink check now, not a toast joke
    const wlhLink = document.getElementById("wlh-link");
    if (wlhLink) {
      wlhLink.addEventListener("click", (e) => {
        e.preventDefault();
        if (currentWord) showSpecial("whatlinkshere", currentWord);
        else toast("open an article first — \"what links here\" needs a \"here\".");
      });
    }

    // personality quiz (landing)
    const quizLink = document.getElementById("quiz-link");
    if (quizLink) {
      quizLink.addEventListener("click", (e) => {
        e.preventDefault();
        showQuiz();
      });
    }

    // cookie banner — cursed consent, shown once ever
    try {
      if (!localStorage.getItem("wikish-cookies")) {
        const bar = document.createElement("div");
        bar.id = "cookie-bar";
        bar.innerHTML =
          '<span class="cookie-txt">🍪 wikish uses cookies. mostly bread cookies. we will not explain further.</span>' +
          '<button id="cookie-accept" type="button">accept</button>' +
          '<button id="cookie-reject" type="button">reject</button>' +
          '<button id="cookie-manage" type="button">manage</button>';
        document.body.appendChild(bar);
        bar.querySelector("#cookie-accept").addEventListener("click", () => {
          try { localStorage.setItem("wikish-cookies", "accepted"); } catch (e) {}
          bar.remove();
          toast("cookies accepted. the bread thanks you.");
        });
        bar.querySelector("#cookie-reject").addEventListener("click", () => {
          try { localStorage.setItem("wikish-cookies", "rejected"); } catch (e) {}
          bar.remove();
          toast("rejected. we kept them anyway.");
        });
        bar.querySelector("#cookie-manage").addEventListener("click", () => {
          toast("cookie settings: all cookies, all bread, no regrets. this is the only setting.");
        });
      }
    } catch (e) {}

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

    // article of the day (date-seeded)
    aotdBox();

    // admin panel + kerfuffle mode
    wireAdmin();
    wireBanScreen();
    kerfCheck();

    // emergency kerfuffle shutdown — public (no admin passcode) but only
    // exists on tuesdays. toggles kerfuffle both ways.
    const emerg = document.getElementById("emergency-btn");
    if (emerg) {
      if (new Date().getDay() === 2) {
        emerg.classList.remove("hidden");
        refreshEmergency();
      }
      emerg.addEventListener("click", () => {
        if (KERF.active()) {
          KERF.disable();
          toast("EMERGENCY SHUTDOWN ENGAGED. reality restored.");
          setTimeout(() => location.reload(), 700);
        } else {
          KERF.enable();
          bumpStat("kerfuffle");
          toast("emergency restart. kerfuffle is back — no admin required.");
        }
        refreshEmergency();
        updateAdmin();
      });
    }

    // deep link (?d=domain or ?q=article, optional &rev=N time travel)
    const params = new URL(location).searchParams;
    const dq = params.get("d");
    const q = params.get("q");
    const rev = parseInt(params.get("rev") || "0", 10);
    if (dq) {
      showDomain(dq);
    } else if (q) {
      $("#search-input").value = q;
      if (rev > 0) render(q, rev);
      else search(q);
    }
  }

  // small API for js/auth.js (toast + view juggling + byline refresh)
  window.WikishApp = { toast, hideViewsExcept, showPreviousView, refreshByline };

  document.addEventListener("DOMContentLoaded", init);
})();
