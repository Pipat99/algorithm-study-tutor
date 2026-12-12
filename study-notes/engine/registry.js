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
    return byId.get(id) || chapters[0] || null;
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

  global.AlgoRegistry = {
    registerChapter,
    getChapters,
    getChapter,
    getAllMistakes,
    getTotalStageCount
  };
})(window);
