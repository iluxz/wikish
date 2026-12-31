// wikish wikitext-lite — parses the edit box markup into HTML.
// contract: ESCAPE FIRST, decorate after. every byte of user text goes
// through esc() before any tag is built, so nothing can inject markup.
// pure + DOM-free so the smoke test can exercise it directly.
const WIKITEXT = (function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // inline markup, applied to ALREADY-ESCAPED text:
  //   [[Article]] / [[Article|label]]  -> wiki link
  //   **bold**  *italic*  `code`  ~~strike~~
  function inline(s) {
    return s
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, target, label) {
        const t = target.trim();
        const text = (label || target).trim();
        return '<a href="?q=' + encodeURIComponent(t) + '">' + text + "</a>";
      })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>")
      .replace(/(^|[^~])~~([^~\n]+)~~(?!~)/g, "$1<del>$2</del>")
      .replace(/`([^`\n]+)`/g, "<code>$1</code>");
  }

  // whole-document parse: blocks split on blank lines, EXCEPT heading lines
  // which are always their own block. articlePlain prefills
  // "== History ==\nparagraph" with a single newline, and the old
  // blank-line-only split saw one two-line block, skipped the heading
  // regex and rendered "== History ==" as literal text.
  function parse(text) {
    const src = String(text == null ? "" : text);
    if (!src.trim()) return "";
    const blocks = [];
    let cur = [];
    const flush = () => {
      if (cur.length) blocks.push(cur);
      cur = [];
    };
    for (const line of src.split("\n")) {
      const isHeading =
        /^(#{1,4})\s+\S/.test(line) || (/^==\s*\S/.test(line) && /==\s*$/.test(line));
      if (isHeading) {
        flush();
        blocks.push([line]);
        continue;
      }
      if (!line.trim()) {
        flush();
        continue;
      }
      cur.push(line);
    }
    flush();

    const out = [];

    for (const lines of blocks) {
      const single = lines.length === 1;
      const first = lines[0];

      // # Heading / ## Heading ... -> h2..h5 (one level down, wiki-style)
      const h = single ? first.match(/^(#{1,4})\s+(.+)$/) : null;
      if (h) {
        const lvl = Math.min(5, h[1].length + 1);
        out.push("<h" + lvl + ">" + inline(esc(h[2].trim())) + "</h" + lvl + ">");
        continue;
      }

      // == Section == -> h2 with the same headline span the generator uses
      const sec = single ? first.match(/^==\s*(.+?)\s*==$/) : null;
      if (sec) {
        out.push('<h2><span class="mw-headline">' + inline(esc(sec[1])) + "</span></h2>");
        continue;
      }

      // ---- -> rule
      if (single && /^-{4,}$/.test(first.trim())) {
        out.push("<hr>");
        continue;
      }

      // > quote lines
      if (lines.every((l) => /^>\s?/.test(l))) {
        out.push(
          "<blockquote>" +
            lines.map((l) => inline(esc(l.replace(/^>\s?/, "")))).join("<br>") +
            "</blockquote>"
        );
        continue;
      }

      // - / * bullets
      if (lines.every((l) => /^[-*]\s+/.test(l))) {
        out.push(
          "<ul>" +
            lines.map((l) => "<li>" + inline(esc(l.replace(/^[-*]\s+/, ""))) + "</li>").join("") +
            "</ul>"
        );
        continue;
      }

      // 1. / 1) numbered
      if (lines.every((l) => /^\d+[.)]\s+/.test(l))) {
        out.push(
          "<ol>" +
            lines.map((l) => "<li>" + inline(esc(l.replace(/^\d+[.)]\s+/, ""))) + "</li>").join("") +
            "</ol>"
        );
        continue;
      }

      // plain paragraph, single newlines become <br>
      out.push("<p>" + lines.map((l) => inline(esc(l))).join("<br>") + "</p>");
    }

    return out.join("\n");
  }

  return { parse, esc, inline };
})();
