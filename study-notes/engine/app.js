(function (global) {
  "use strict";

  const { esc, highlightPythonBlock } = global.AlgoUtils;
  const registry = global.AlgoRegistry;
  const state = global.AlgoState;
  const stepper = global.AlgoStepper;

  if (!registry || !state || !stepper) return;

  const chapters = registry.getChapters();
  const last = state.getLastVisited();
  let activeView = last.chapterId && registry.getChapter(last.chapterId) ? last.chapterId : (chapters[0] ? chapters[0].id : "mistakes");
  let pendingStageId = last.stageId || null;
  let toastTimer = null;

  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const menuBtn = document.getElementById("mobile-menu-btn");
  const unitNav = document.getElementById("unit-nav");
  const mistakesNav = document.getElementById("nav-mistakes");
  const mainContent = document.getElementById("main-content");
  const exportBtn = document.getElementById("btn-export-json");
  const importBtn = document.getElementById("btn-import-json");
  const importInput = document.getElementById("input-import-json");
  const toastEl = document.getElementById("tools-toast");

  function showToast(msg, isOk) {
    if (!toastEl) return;
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.className = `toast-inline ${isOk ? "ok" : "err"}`;
    toastEl.hidden = false;
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
      toastTimer = null;
    }, 4000);
  }

  function setDrawerOpen(open) {
    if (!sidebar || !backdrop || !menuBtn) return;
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function updateProgressUI() {
    const allIds = registry.getAllStageIds();
    const total = allIds.length;
    const solved = state.getSolvedCount(allIds);
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

    const textEl = document.getElementById("overall-progress-text");
    const fillEl = document.getElementById("overall-progress-fill");
    const mistakeEl = document.getElementById("mistake-count");

    if (textEl) textEl.textContent = `${solved} / ${total} ด่าน (${pct}%)`;
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (mistakeEl) mistakeEl.textContent = String(registry.getAllMistakes().length);
  }

  function renderSidebar() {
    if (!unitNav) return;
    unitNav.innerHTML = chapters
      .map((ch) => {
        const ids = ch.stages.map((s) => s.id);
        const solvedCount = state.getSolvedCount(ids);
        const allDone = ids.length > 0 && solvedCount === ids.length;
        const active = activeView === ch.id ? "active" : "";
        return `
          <button class="nav-btn ${active}" data-view="${esc(ch.id)}" type="button">
            <span class="nav-btn-left">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h10" />
              </svg>
              <span class="nav-btn-title">${esc(ch.shortTitle || ch.title)}</span>
            </span>
            <span class="badge-count ${allDone ? "done" : ""}">${solvedCount}/${ids.length}</span>
          </button>
        `;
      })
      .join("");

    if (mistakesNav) {
      mistakesNav.classList.toggle("active", activeView === "mistakes");
    }
    updateProgressUI();
  }

  function renderMistakesView() {
    stepper.cleanup();
    const mistakes = registry.getAllMistakes();
    const cards = mistakes
      .map(
        (m) => `
          <article class="mistake-card">
            <div class="mistake-header">
              <strong>${esc(m.source)} — ${esc(m.topic)}</strong>
              <span class="pill primary">${esc(m.chapterTitle)}</span>
            </div>
            <div class="mistake-compare">
              <span class="pill danger">ที่เคยตอบ: ${esc(m.wrong)}</span>
              <span class="pill success">คำตอบที่ถูก: ${esc(m.right)}</span>
            </div>
            <div class="mistake-tip"><strong>จุดสังเกต:</strong> ${esc(m.tip)}</div>
            ${m.stageId ? `<button type="button" class="btn-outline jump-stage-btn" data-chapter="${esc(m.chapterId)}" data-stage="${esc(m.stageId)}">เปิดด่านนี้ฝึกทีละสเต็ป</button>` : ""}
          </article>
        `
      )
      .join("");

    mainContent.innerHTML = `
      <section class="hero-card">
        <div class="hero-meta">
          <span class="pill danger">Mistake Bank</span>
          <span class="pill primary">${mistakes.length} จุดที่ต้องระวัง</span>
        </div>
        <h2>คลังจุดที่เคยพลาดจาก Posttest</h2>
        <p style="margin:0; color: var(--text-muted);">รวมจุดที่เคยตอบผิดหรือสับสน พร้อมปุ่มกระโดดไปลองไล่โค้ดทีละสเต็ปในด่านนั้นทันที</p>
      </section>
      <div id="mistakes-list">${cards || `<div class="info-card">ยังไม่มีรายการจุดผิดพลาด</div>`}</div>
    `;

    const listEl = document.getElementById("mistakes-list");
    if (listEl) {
      listEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".jump-stage-btn");
        if (!btn) return;
        activeView = btn.dataset.chapter;
        pendingStageId = btn.dataset.stage;
        renderAll();
      });
    }
  }

  function renderChapterView(chapter) {
    const sourceChips = (chapter.sourceFiles || [])
      .map((f) => `<span class="source-chip">${esc(f)}</span>`)
      .join("");

    const cheatItems = (chapter.cheatSheet || [])
      .map(
        (item) => `
          <article class="cheat-item">
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.text)}</p>
            ${item.code ? `<div class="cheat-code">${highlightPythonBlock(item.code)}</div>` : ""}
          </article>
        `
      )
      .join("");

    const cheatSection = cheatItems
      ? `
        <details class="cheat-details">
          <summary class="cheat-summary">
            <span>สรุปสูตรลัดและจุดออกสอบ — บทที่ ${chapter.number} (${chapter.cheatSheet.length} หัวข้อ)</span>
            <svg class="icon cheat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div class="cheat-grid">${cheatItems}</div>
        </details>
      `
      : "";

    mainContent.innerHTML = `
      <section class="hero-card">
        <div class="hero-meta">
          <span class="pill primary">บทที่ ${chapter.number} จาก ${chapters.length}</span>
          <span class="pill success">${esc(chapter.scoreBadge || `${chapter.stages.length} ด่าน`)}</span>
        </div>
        <h2>${esc(chapter.title)}</h2>
        <div class="source-chips">${sourceChips}</div>
      </section>
      ${cheatSection}
      <div id="stepper-mount"></div>
    `;

    const currentIdx = chapters.findIndex((c) => c.id === chapter.id);
    const hasNext = currentIdx >= 0 && currentIdx < chapters.length - 1;

    stepper.mount(document.getElementById("stepper-mount"), {
      chapter,
      initialStageId: pendingStageId,
      state,
      visualizers: global.AlgoVisualizers,
      onSolved: () => renderSidebar(),
      onGoNextChapter: hasNext
        ? () => {
            activeView = chapters[currentIdx + 1].id;
            pendingStageId = null;
            renderAll();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        : null
    });
    pendingStageId = null;
  }

  function renderAll() {
    renderSidebar();
    if (activeView === "mistakes") {
      renderMistakesView();
    } else {
      const ch = registry.getChapter(activeView);
      if (ch) renderChapterView(ch);
      else renderMistakesView();
    }
  }

  if (unitNav) {
    unitNav.addEventListener("click", (e) => {
      const btn = e.target.closest(".nav-btn");
      if (!btn) return;
      activeView = btn.dataset.view;
      pendingStageId = null;
      setDrawerOpen(false);
      renderAll();
    });
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      const isOpen = sidebar && sidebar.classList.contains("open");
      setDrawerOpen(!isOpen);
    });
  }
  if (backdrop) {
    backdrop.addEventListener("click", () => setDrawerOpen(false));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawerOpen(false);
  });

  if (mistakesNav) {
    mistakesNav.addEventListener("click", () => {
      activeView = "mistakes";
      pendingStageId = null;
      setDrawerOpen(false);
      renderAll();
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      state.exportJSON();
      showToast("ดาวน์โหลดไฟล์ JSON สำรองความคืบหน้าแล้ว", true);
    });
  }

  if (importBtn && importInput) {
    importBtn.addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = state.importJSON(String(reader.result || ""));
        showToast(res.message, res.ok);
        importInput.value = "";
        if (res.ok) renderAll();
      };
      reader.readAsText(file);
    });
  }

  renderAll();
})(window);
