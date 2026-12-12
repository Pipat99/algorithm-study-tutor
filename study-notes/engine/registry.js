(function (global) {
  "use strict";

  const chapters = [];
  const byId = new Map();

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

  function validateChapter(chapter) {
    if (!chapter || typeof chapter !== "object") {
      throw new Error("Chapter must be an object.");
    }
    if (!chapter.id || typeof chapter.number !== "number" || !chapter.title || !Array.isArray(chapter.stages)) {
      throw new Error("Chapter missing required fields: id, number, title, stages.");
    }
    for (const s of chapter.stages) {
      if (!s || !s.id || !s.label || typeof s.getLines !== "function" || typeof s.buildTrace !== "function" || !s.quiz) {
        throw new Error(`Stage in ${chapter.id} missing required fields (id, label, getLines, buildTrace, quiz).`);
      }
    }
  }

  function registerChapter(chapter) {
    validateChapter(chapter);
    if (byId.has(chapter.id)) {
      const idx = chapters.findIndex((c) => c.id === chapter.id);
      chapters[idx] = chapter;
    } else {
      chapters.push(chapter);
    }
    byId.set(chapter.id, chapter);
    chapters.sort((a, b) => a.number - b.number);
  }

  function getChapters() {
    return chapters.slice();
  }

  function getChapter(id) {
    return byId.get(id) || null;
  }

  function getAllMistakes() {
    const list = [];
    for (const ch of chapters) {
      if (Array.isArray(ch.mistakes)) {
        for (const m of ch.mistakes) {
          list.push(Object.assign({ chapterId: ch.id, chapterTitle: ch.shortTitle || ch.title }, m));
        }
      }
    }
    return list;
  }

  function getTotalStageCount() {
    return chapters.reduce((sum, ch) => sum + ch.stages.length, 0);
  }

  function getAllStageIds() {
    const ids = [];
    for (const ch of chapters) {
      for (const s of ch.stages) ids.push(s.id);
    }
    return ids;
  }

  global.AlgoUtils = {
    esc,
    makeArrayViz,
    makeConsoleViz,
    makeRangeStates
  };

  global.AlgoRegistry = {
    registerChapter,
    getChapters,
    getChapter,
    getAllMistakes,
    getTotalStageCount,
    getAllStageIds
  };
})(window);
