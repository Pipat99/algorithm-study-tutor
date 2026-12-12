(function (global) {
  "use strict";

  const chapters = [];
  const byId = new Map();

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

  function findStage(stageId) {
    for (const ch of chapters) {
      const stage = ch.stages.find((s) => s.id === stageId);
      if (stage) return { chapter: ch, stage };
    }
    return null;
  }

  function getAllFocusPoints() {
    const list = [];
    for (const ch of chapters) {
      const points = Array.isArray(ch.focusPoints) ? ch.focusPoints : (Array.isArray(ch.mistakes) ? ch.mistakes : []);
      for (const fp of points) {
        list.push(Object.assign({ chapterId: ch.id, chapterTitle: ch.shortTitle || ch.title }, fp));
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

  global.AlgoRegistry = {
    registerChapter,
    getChapters,
    getChapter,
    findStage,
    getAllFocusPoints,
    getTotalStageCount,
    getAllStageIds
  };
})(window);
