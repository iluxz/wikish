// wikish auth — cursed local account sign-in
// intentionally fake but polished: it LOOKS like a login, the jokes write themselves.
// state lives in localStorage ("wikish-user"), same pattern as "wikish-theme".
const Auth = (function () {
  const KEY = "wikish-user";

  // mirror of app.js escapeHtml — usernames must never break rendering or inject html
  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  }

  // strip control chars + cap length. escapeHtml handles the html side of things.
  function sanitizeName(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x1f\x7f]/g, "")
      .trim()
      .slice(0, 24);
  }

  // "encryption": base64, then reversed. a flex, not a security measure.
  function jokeHash(pw) {
    const bytes = new TextEncoder().encode(String(pw == null ? "" : pw));
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    let b64;
    try {
      b64 = btoa(bin);
    } catch (e) {
      b64 = bin;
    }
    return b64.split("").reverse().join("");
  }

  function jokeUnhash(h) {
    try {
      const bin = atob(String(h).split("").reverse().join(""));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    } catch (e) {
      return "??? (the encryption fought back)";
    }
  }

  function sessionId() {
    return "wk_" + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  }

  let user = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const u = JSON.parse(raw);
      if (!u || typeof u.name !== "string" || !u.name.trim()) return null;
      return u;
    } catch (e) {
      return null;
    }
  }

  function persist(u) {
    try {
      localStorage.setItem(KEY, JSON.stringify(u));
    } catch (e) {}
  }

  function forget() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
  }

  // avatar: colored circle + first letter, hue seeded from the name so it never changes
  function drawAvatar(canvas, name) {
    if (!canvas || !canvas.getContext) return;
    const rng = PRNG.makeRng(String(name).toLowerCase());
    const hue = rng.int(0, 359);
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${hue}, 62%, 46%)`;
    ctx.fill();
    ctx.font = `bold ${Math.round(Math.min(w, h) * 0.55)}px Georgia, serif`;
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(name).trim().charAt(0).toUpperCase(), w / 2, h / 2 + 1);
  }

  return {
    KEY, escapeHtml, sanitizeName, jokeHash, jokeUnhash, sessionId,
    drawAvatar, load, persist, forget,
    currentUser: () => user,
    set: (u) => { user = u; },
  };
})();

// ---------- login / account UI wiring ----------
// needs app.js's toast + view helpers, but only at click time (both init on
// DOMContentLoaded, and WikishApp is assigned while app.js is still parsing).
(function () {
  const $ = (s) => document.querySelector(s);
  let prevView = "landing-view";
  let hashShown = false;
  let authMode = "login"; // "login" | "register" — names are unique server-side

  function setAuthMode(m) {
    authMode = m;
    const btn = $("#login-form .login-submit");
    if (btn) btn.textContent = m === "register" ? "create account" : "log in";
    const hint = $(".login-hint");
    if (hint) {
      hint.textContent =
        m === "register"
          ? "the first password you pick is the real one — forever"
          : "the password you signed up with (it was probably 'password')";
    }
    const link = $("#login-mode-link");
    if (link) link.textContent = m === "register" ? "already have an account? log in" : "no account yet? create one";
    const title = $("#login-title");
    if (title && !Auth.currentUser()) title.textContent = m === "register" ? "Create account" : "Log in";
  }

  function app() { return window.WikishApp || {}; }
  function toast(msg) { const a = app(); if (a.toast) a.toast(msg); }
  function refreshByline() { const a = app(); if (a.refreshByline) a.refreshByline(); }

  function visibleView() {
    for (const id of ["settings-view", "article-view", "landing-view"]) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains("hidden")) return id;
    }
    return "landing-view";
  }

  function renderButton() {
    const btn = $("#account-btn");
    const u = Auth.currentUser();
    if (u) {
      btn.innerHTML =
        '<canvas class="acct-avatar" width="18" height="18"></canvas><span class="acct-name"></span>';
      btn.querySelector(".acct-name").textContent = u.name; // textContent, no injection possible
      Auth.drawAvatar(btn.querySelector("canvas"), u.name);
      btn.title = "logged in as " + u.name + ". probably.";
    } else {
      btn.textContent = "log in";
      btn.title = "log in — any password works and we both know it";
    }
  }

  function formatDate(iso) {
    // parse YYYY-MM-DD as a LOCAL date — `new Date("2026-12-20")` is UTC midnight,
    // which renders as the previous day in every timezone behind UTC
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
    const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(iso);
    if (isNaN(d.getTime())) return "the beginning of time";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }

  function resetHash() {
    hashShown = false;
    const u = Auth.currentUser();
    $("#account-hash").textContent = (u && u.pwHash) || "(we didn't even save it)";
    $("#account-decrypt").textContent = "decrypt";
  }

  function renderLoginPanel() {
    const u = Auth.currentUser();
    $("#login-title").textContent = u ? "Your account" : "Log in";
    $("#login-form-wrap").classList.toggle("hidden", !!u);
    $("#account-wrap").classList.toggle("hidden", !u);
    if (u) {
      $("#account-name").textContent = u.name;
      Auth.drawAvatar($("#account-avatar"), u.name);
      $("#account-since").textContent = "member since " + formatDate(u.since);
      $("#account-session").textContent = u.session || "wk_expired(???)";
      resetHash();
    } else {
      $("#login-password").value = "";
      setAuthMode("login");
    }
  }

  function openLogin() {
    prevView = visibleView();
    renderLoginPanel();
    const a = app();
    if (a.hideViewsExcept) a.hideViewsExcept("login-view");
    window.scrollTo(0, 0);
    if (!Auth.currentUser()) setTimeout(() => $("#login-username").focus(), 0);
  }

  function closeLogin() {
    const a = app();
    if (a.hideViewsExcept) a.hideViewsExcept(prevView);
  }

  function init() {
    Auth.set(Auth.load());
    renderButton();
    // the login gate (app.js) needs a way to refresh this button after
    // its own sign-in, and needs to re-lock the site on logout
    if (window.WikishApp) {
      window.WikishApp.renderAccountBtn = renderButton;
    }

    $("#account-btn").addEventListener("click", () => {
      if (!$("#login-view").classList.contains("hidden")) closeLogin();
      else openLogin();
    });

    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = Auth.sanitizeName($("#login-username").value);
      if (!name) {
        toast("username required. even we have standards, apparently.");
        $("#login-username").focus();
        return;
      }
      const loginPw = $("#login-password").value;
      const remembered = $("#login-remember").checked;

      // server first: register refuses taken names, login refuses unknown
      // ones / wrong passwords. offline (null) = fall back to local session.
      const res = await Backend.account(authMode, name, loginPw);
      if (res && res.ok === false) {
        toast(res.msg + (res.msg.indexOf("no account") >= 0 ? " switched you to sign up." : res.msg.indexOf("taken") >= 0 ? " switched you to log in." : ""));
        if (res.msg.indexOf("no account") >= 0) setAuthMode("register");
        else if (res.msg.indexOf("taken") >= 0) setAuthMode("login");
        $("#login-password").value = "";
        return;
      }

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
        pwHash: Auth.jokeHash(loginPw),
      };
      Auth.set(u);
      Auth.persist(u);
      $("#login-password").value = "";
      renderButton();
      refreshByline();
      if (!res) {
        toast("signed in locally — offline mode, verified by nobody.");
      } else if (res.created) {
        toast("account created, " + name + ". that name is yours now, server-wide." + (remembered ? "" : " (remember me was off. we remembered anyway.)"));
      } else {
        toast("welcome back, " + name + ". nobody missed you." + (remembered ? "" : " (remember me was off. we remembered anyway.)"));
      }
      closeLogin();
    });

    $("#login-mode-link").addEventListener("click", (e) => {
      e.preventDefault();
      setAuthMode(authMode === "login" ? "register" : "login");
      $("#login-username").focus();
    });

    $("#logout-btn").addEventListener("click", () => {
      const name = Auth.currentUser() ? Auth.currentUser().name : "you";
      Auth.forget();
      Auth.set(null);
      renderButton();
      refreshByline();
      renderLoginPanel(); // same view, back to the form
      // locked again: bring the polite gate back
      if (window.WikishApp && window.WikishApp.syncGate) window.WikishApp.syncGate();
      toast("logged out, " + name + ". your account has been archived in the void. (there is no void.)");
    });

    $("#account-decrypt").addEventListener("click", () => {
      const u = Auth.currentUser();
      if (!u) return;
      hashShown = !hashShown;
      $("#account-hash").textContent = hashShown
        ? (Auth.jokeUnhash(u.pwHash) || "(empty. bold.)")
        : (u.pwHash || "(we didn't even save it)");
      $("#account-decrypt").textContent = hashShown ? "re-encrypt" : "decrypt";
      toast(
        hashShown
          ? "decrypted in 0.00 seconds. the security industry has been notified."
          : "re-encrypted. nobody is fooled."
      );
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
