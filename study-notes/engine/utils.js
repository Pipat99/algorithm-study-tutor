(function (global) {
  "use strict";

  const CTRL_KEYWORDS = new Set(["for", "while", "if", "elif", "else", "return", "break", "continue", "in", "pass"]);
  const DECL_KEYWORDS = new Set(["def", "class", "and", "or", "not", "is", "None", "True", "False"]);
  const BUILTIN_FNS = new Set(["len", "range", "print", "reversed", "int", "min", "max"]);
  const PY_TOKEN_RE = /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/gm;

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightPython(line) {
    const src = String(line || "");
    if (!src) return "";
    PY_TOKEN_RE.lastIndex = 0;
    let out = "";
    let cursor = 0;
    let prevIdent = "";
    let match;

    while ((match = PY_TOKEN_RE.exec(src)) !== null) {
      if (match.index > cursor) {
        const gap = src.slice(cursor, match.index);
        if (gap.trim()) prevIdent = "";
        out += esc(gap);
      }

      const [tok, isCmt, isStr, isNum, isIdent] = match;
      if (isCmt) {
        out += `<span class="tok-cmt">${esc(tok)}</span>`;
        prevIdent = "";
      } else if (isStr) {
        out += `<span class="tok-str">${esc(tok)}</span>`;
        prevIdent = "";
      } else if (isNum) {
        out += `<span class="tok-num">${esc(tok)}</span>`;
        prevIdent = "";
      } else if (isIdent) {
        let cls = "";
        if (prevIdent === "def") {
          cls = "tok-fn";
        } else if (prevIdent === "class") {
          cls = "tok-cls";
        } else if (CTRL_KEYWORDS.has(tok)) {
          cls = "tok-ctrl";
        } else if (DECL_KEYWORDS.has(tok)) {
          cls = "tok-kw";
        } else if (BUILTIN_FNS.has(tok)) {
          cls = "tok-fn";
        } else {
          let look = PY_TOKEN_RE.lastIndex;
          while (look < src.length && src[look] === " ") look++;
          if (src[look] === "(") cls = "tok-fn";
        }
        out += cls ? `<span class="${cls}">${esc(tok)}</span>` : esc(tok);
        prevIdent = tok;
      }
      cursor = PY_TOKEN_RE.lastIndex;
    }

    if (cursor < src.length) {
      out += esc(src.slice(cursor));
    }
    return out;
  }

  function highlightPythonBlock(code) {
    return String(code || "").split("\n").map(highlightPython).join("\n");
  }

  function makeArrayViz(label, arr, ptrs, states) {
    return {
      type: "array",
      title: `Objects: Array ${label}`,
      items: arr.slice(),
      pointers: ptrs || {},
      states: states || {}
    };
  }

  function makeConsoleViz(lines) {
    return {
      type: "console",
      title: "Console Output (print(L))",
      lines: lines.slice()
    };
  }

  function makeRangeStates(fromIdx, toIdx, stateName, extra) {
    const s = {};
    for (let idx = fromIdx; idx < toIdx; idx++) s[idx] = stateName;
    return Object.assign(s, extra || {});
  }

  global.AlgoUtils = {
    esc,
    highlightPython,
    highlightPythonBlock,
    makeArrayViz,
    makeConsoleViz,
    makeRangeStates
  };
})(window);
