(function (global) {
  "use strict";

  const STORAGE_KEY = "algo_tutor_progress_v1";
  const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

  let state = {
    solvedStages: {},
    starredStages: {},
    lastVisited: { chapterId: "unit-1", stageId: null }
  };

  function isPlainObject(val) {
    return Boolean(val) && typeof val === "object" && !Array.isArray(val);
  }

  function safeLoad() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (isPlainObject(parsed)) {
        if (isPlainObject(parsed.solvedStages)) {
          mergeBooleanMap(state.solvedStages, parsed.solvedStages);
        }
        if (isPlainObject(parsed.starredStages)) {
          mergeBooleanMap(state.starredStages, parsed.starredStages);
        }
        if (isPlainObject(parsed.lastVisited)) {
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

  function countTrue(mapObj, validIds) {
    if (!Array.isArray(validIds)) return Object.keys(mapObj).filter((k) => mapObj[k] === true).length;
    return validIds.reduce((acc, id) => acc + (mapObj[id] === true ? 1 : 0), 0);
  }

  function markSolved(stageId) {
    if (!stageId || UNSAFE_KEYS.has(stageId)) return;
    state.solvedStages[stageId] = true;
    safeSave();
  }

  function isSolved(stageId) {
    return Boolean(stageId && Object.prototype.hasOwnProperty.call(state.solvedStages, stageId) && state.solvedStages[stageId]);
  }

  function getSolvedCount(validIds) {
    return countTrue(state.solvedStages, validIds);
  }

  function toggleStar(stageId) {
    if (!stageId || UNSAFE_KEYS.has(stageId)) return false;
    const next = !isStarred(stageId);
    if (next) state.starredStages[stageId] = true;
    else delete state.starredStages[stageId];
    safeSave();
    return next;
  }

  function isStarred(stageId) {
    return Boolean(stageId && Object.prototype.hasOwnProperty.call(state.starredStages, stageId) && state.starredStages[stageId]);
  }

  function getStarredIds(validIds) {
    if (!Array.isArray(validIds)) return Object.keys(state.starredStages).filter((k) => state.starredStages[k] === true);
    return validIds.filter((id) => state.starredStages[id] === true);
  }

  function getStarredCount(validIds) {
    return countTrue(state.starredStages, validIds);
  }

  function setLastVisited(chapterId, stageId) {
    state.lastVisited = { chapterId, stageId };
    safeSave();
  }

  function getLastVisited() {
    return Object.assign({}, state.lastVisited);
  }

  function resetProgress() {
    state = {
      solvedStages: {},
      starredStages: {},
      lastVisited: { chapterId: "unit-1", stageId: null }
    };
    safeSave();
  }

  function exportJSON() {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      solvedStages: state.solvedStages,
      starredStages: state.starredStages,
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
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function mergeBooleanMap(target, incoming, validSet) {
    let added = 0;
    if (!isPlainObject(incoming)) return 0;
    for (const [k, v] of Object.entries(incoming)) {
      if (typeof k !== "string" || UNSAFE_KEYS.has(k) || v !== true) continue;
      if (validSet && !validSet.has(k)) continue;
      if (!target[k]) added++;
      target[k] = true;
    }
    return added;
  }

  function importJSON(text, validIds) {
    try {
      const parsed = JSON.parse(text);
      if (!isPlainObject(parsed) || !isPlainObject(parsed.solvedStages)) {
        return { ok: false, message: "รูปแบบไฟล์ JSON ไม่ถูกต้อง (ไม่พบ solvedStages)" };
      }
      const validSet = Array.isArray(validIds) ? new Set(validIds) : null;
      const addedSolved = mergeBooleanMap(state.solvedStages, parsed.solvedStages, validSet);
      const addedStars = mergeBooleanMap(state.starredStages, parsed.starredStages, validSet);
      if (isPlainObject(parsed.lastVisited) && typeof parsed.lastVisited.chapterId === "string") {
        state.lastVisited = {
          chapterId: parsed.lastVisited.chapterId,
          stageId: typeof parsed.lastVisited.stageId === "string" ? parsed.lastVisited.stageId : null
        };
      }
      safeSave();
      return { ok: true, message: `นำเข้าสำเร็จ (เพิ่มความคืบหน้า ${addedSolved} ด่าน, ติดดาว ${addedStars} ด่าน)` };
    } catch (_) {
      return { ok: false, message: "อ่านไฟล์ JSON ไม่ได้ กรุณาตรวจสอบไฟล์อีกครั้ง" };
    }
  }

  safeLoad();

  global.AlgoState = {
    markSolved,
    isSolved,
    getSolvedCount,
    toggleStar,
    isStarred,
    getStarredIds,
    getStarredCount,
    setLastVisited,
    getLastVisited,
    resetProgress,
    exportJSON,
    importJSON
  };
})(window);
