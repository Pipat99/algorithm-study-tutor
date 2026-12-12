(function (global) {
  "use strict";

  const STORAGE_KEY = "algo_tutor_progress_v1";

  let state = {
    solvedStages: {},
    lastVisited: { chapterId: "unit-1", stageId: null }
  };

  function safeLoad() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.solvedStages && typeof parsed.solvedStages === "object" && !Array.isArray(parsed.solvedStages)) {
          state.solvedStages = Object.assign({}, parsed.solvedStages);
        }
        if (parsed.lastVisited && typeof parsed.lastVisited === "object") {
          state.lastVisited = {
            chapterId: typeof parsed.lastVisited.chapterId === "string" ? parsed.lastVisited.chapterId : "unit-1",
            stageId: typeof parsed.lastVisited.stageId === "string" ? parsed.lastVisited.stageId : null
          };
        }
      }
    } catch (_) {
      // Ignore storage read restrictions
    }
  }

  function safeSave() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage write restrictions
    }
  }

  function markSolved(stageId) {
    if (!stageId) return;
    state.solvedStages[stageId] = true;
    safeSave();
  }

  function isSolved(stageId) {
    return Boolean(state.solvedStages[stageId]);
  }

  function getSolvedCount(stageIds) {
    if (!Array.isArray(stageIds)) return Object.keys(state.solvedStages).filter((k) => state.solvedStages[k]).length;
    return stageIds.reduce((acc, id) => acc + (state.solvedStages[id] ? 1 : 0), 0);
  }

  function setLastVisited(chapterId, stageId) {
    state.lastVisited = { chapterId, stageId };
    safeSave();
  }

  function getLastVisited() {
    return Object.assign({}, state.lastVisited);
  }

  function exportJSON() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      solvedStages: state.solvedStages,
      lastVisited: state.lastVisited
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `algo-progress-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function importJSON(text) {
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || typeof parsed.solvedStages !== "object" || Array.isArray(parsed.solvedStages)) {
        return { ok: false, message: "รูปแบบไฟล์ JSON ไม่ถูกต้อง (ไม่พบ solvedStages)" };
      }
      let added = 0;
      for (const [k, v] of Object.entries(parsed.solvedStages)) {
        if (typeof k === "string" && v === true) {
          if (!state.solvedStages[k]) added++;
          state.solvedStages[k] = true;
        }
      }
      if (parsed.lastVisited && typeof parsed.lastVisited.chapterId === "string") {
        state.lastVisited = {
          chapterId: parsed.lastVisited.chapterId,
          stageId: typeof parsed.lastVisited.stageId === "string" ? parsed.lastVisited.stageId : null
        };
      }
      safeSave();
      return { ok: true, message: `นำเข้าสำเร็จ (เพิ่มความคืบหน้า ${added} ด่าน)` };
    } catch (_) {
      return { ok: false, message: "อ่านไฟล์ JSON ไม่ได้ กรุณาตรวจสอบไฟล์อีกครั้ง" };
    }
  }

  safeLoad();

  global.AlgoState = {
    markSolved,
    isSolved,
    getSolvedCount,
    setLastVisited,
    getLastVisited,
    exportJSON,
    importJSON
  };
})(window);
