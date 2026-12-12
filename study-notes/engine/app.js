(function (global) {
  "use strict";

  const { esc, highlightPythonBlock } = global.AlgoUtils;
  const registry = global.AlgoRegistry;
  const state = global.AlgoState;
  const stepper = global.AlgoStepper;

  if (!registry || !state || !stepper) return;

  const chapters = registry.getChapters();
  let activeView = chapters[0] ? chapters[0].id : "focus";
  let pendingStageId = null;
  let toastTimer = null;

  function resolveRouteFromHash() {
    const raw = (global.location.hash || "").replace(/^#/, "").trim();
    if (!raw) return null;
    if (raw === "focus") return { view: "focus", stageId: null };
    const parts = raw.split("/").filter(Boolean).map((p) => {
      try { return decodeURIComponent(p); } catch (_) { return p; }
    });
    if (!parts.length) return null;
    const ch = registry.getChapter(parts[0]);
    if (!ch) return null;
    const st = parts[1] && ch.stages.some((s) => s.id === parts[1]) ? parts[1] : null;
    return { view: ch.id, stageId: st };
  }

  function syncHash(view, stageId) {
    const target = view === "focus" ? "#focus" : stageId ? `#${view}/${stageId}` : `#${view}`;
    if (global.location.hash !== target && global.history && typeof global.history.replaceState === "function") {
      try {
        global.history.replaceState(null, "", target);
      } catch (_) {
        // Ignore history restrictions on sandboxed file:// origins
      }
    }
  }

  const hashRoute = resolveRouteFromHash();
  if (hashRoute) {
    activeView = hashRoute.view;
    pendingStageId = hashRoute.stageId;
  } else {
    const last = state.getLastVisited();
    if (last.chapterId && registry.getChapter(last.chapterId)) {
      activeView = last.chapterId;
      pendingStageId = last.stageId || null;
    }
  }

  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const menuBtn = document.getElementById("mobile-menu-btn");
  const unitNav = document.getElementById("unit-nav");
  const focusNav = document.getElementById("nav-focus");
  const mainContent = document.getElementById("main-content");
  const exportBtn = document.getElementById("btn-export-json");
  const importBtn = document.getElementById("btn-import-json");
  const resetBtn = document.getElementById("btn-reset-progress");
  const importInput = document.getElementById("input-import-json");
  const toastEl = document.getElementById("tools-toast");
  let resetPending = false;
  let resetConfirmTimer = null;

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
    const starred = state.getStarredCount(allIds);
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

    const textEl = document.getElementById("overall-progress-text");
    const fillEl = document.getElementById("overall-progress-fill");
    const focusBadge = document.getElementById("focus-count");

    if (textEl) textEl.textContent = `${solved} / ${total} ด่าน (${pct}%)`;
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (focusBadge) {
      focusBadge.textContent = String(starred);
      focusBadge.className = starred > 0 ? "badge-count starred" : "badge-count";
    }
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

    if (focusNav) {
      focusNav.classList.toggle("active", activeView === "focus");
    }
    updateProgressUI();
  }

  function renderFocusView() {
    stepper.cleanup();
    syncHash("focus", null);

    const allIds = registry.getAllStageIds();
    const starredIds = state.getStarredIds(allIds);
    const focusPoints = registry.getAllFocusPoints();

    const starredCards = starredIds
      .map((id) => {
        const found = registry.findStage(id);
        if (!found) return "";
        const { chapter, stage } = found;
        const solved = state.isSolved(stage.id);
        return `
          <article class="starred-card">
            <div class="starred-meta">
              <span class="pill primary">${esc(chapter.shortTitle || chapter.title)}</span>
              ${solved ? `<span class="pill success">ผ่านแล้ว</span>` : `<span class="pill warning">ติดดาวไว้ทบทวน</span>`}
            </div>
            <h3>${esc(stage.label)}</h3>
            <div class="starred-actions">
              <button type="button" class="btn-primary jump-stage-btn" data-chapter="${esc(chapter.id)}" data-stage="${esc(stage.id)}">เปิดฝึกด่านนี้</button>
              <button type="button" class="btn-outline unstar-btn" data-stage="${esc(stage.id)}">เอาดาวออก</button>
            </div>
          </article>
        `;
      })
      .join("");

    const starredSection = starredIds.length
      ? `<div class="starred-grid">${starredCards}</div>`
      : `
        <div class="info-card" style="margin-bottom: 20px;">
          <p class="step-note" style="margin-bottom: 4px;"><strong>ยังไม่มีด่านที่ติดดาวไว้</strong></p>
          <p style="margin: 0; color: var(--text-muted);">กดปุ่ม <strong>ติดดาว</strong> บนแถบเลือกด่านของบทใดก็ได้ เพื่อปักหมุดไว้กลับมาทบทวนตรงนี้ได้ทันที</p>
        </div>
      `;

    const focusCards = focusPoints
      .map(
        (fp) => `
          <article class="focus-card">
            <div class="focus-header">
              <strong>${esc(fp.source)} — ${esc(fp.topic)}</strong>
              <span class="pill primary">${esc(fp.chapterTitle)}</span>
            </div>
            <div class="focus-compare">
              <span class="pill warning">กับดักที่มักสับสน: ${esc(fp.commonTrap || "")}</span>
              <span class="pill success">คำตอบที่ถูกต้อง: ${esc(fp.correctAnswer || "")}</span>
            </div>
            <div class="focus-tip"><strong>ทริคจำไว:</strong> ${esc(fp.tip)}</div>
            ${fp.stageId ? `<button type="button" class="btn-outline jump-stage-btn" data-chapter="${esc(fp.chapterId)}" data-stage="${esc(fp.stageId)}">เปิดด่านนี้ฝึกทีละสเต็ป</button>` : ""}
          </article>
        `
      )
      .join("");

    mainContent.innerHTML = `
      <section class="hero-card">
        <div class="hero-meta">
          <span class="pill warning">Focus &amp; Bookmarks</span>
          <span class="pill primary">ติดดาว ${starredIds.length} ด่าน | จุดเน้น ${focusPoints.length} เรื่อง</span>
        </div>
        <h2>จุดที่เน้น และด่านที่คุณติดดาว</h2>
        <p style="margin:0; color: var(--text-muted);">รวมด่านที่คุณปักหมุดติดดาวไว้ทวนเอง คู่กับจุดเน้นสำคัญที่มักออกข้อสอบบ่อย</p>
      </section>

      <h3 class="section-heading">ด่านที่ติดดาวไว้ (${starredIds.length})</h3>
      <div id="starred-list">${starredSection}</div>

      <h3 class="section-heading">จุดเน้นสำคัญที่ออกสอบบ่อย (${focusPoints.length})</h3>
      <div id="focus-list">${focusCards || `<div class="info-card">ยังไม่มีรายการจุดเน้น</div>`}</div>
    `;

    mainContent.querySelectorAll(".jump-stage-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeView = btn.dataset.chapter;
        pendingStageId = btn.dataset.stage;
        renderAll();
      });
    });

    mainContent.querySelectorAll(".unstar-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.toggleStar(btn.dataset.stage);
        renderAll();
      });
    });
  }

  function renderCollapsibleDetails(summaryHtml, bodyHtml, extraClass) {
    return `
      <details class="cheat-details${extraClass ? ` ${extraClass}` : ""}">
        <summary class="cheat-summary">
          ${summaryHtml}
          <svg class="icon cheat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </summary>
        ${bodyHtml}
      </details>
    `;
  }

  function renderBigOGuide(chapter) {
    const guide = chapter && chapter.bigOGuide;
    const entries =
      guide && Array.isArray(guide.entries)
        ? guide.entries.filter((e) => e && typeof e === "object")
        : [];
    if (!entries.length) return "";

    const seenNotations = [];
    for (const entry of entries) {
      if (entry.notation && !seenNotations.includes(entry.notation)) {
        seenNotations.push(entry.notation);
      }
    }
    const notationsPreview = seenNotations.join(", ");

    const stepsHtml =
      Array.isArray(guide.howToFindSteps) && guide.howToFindSteps.length
        ? `
          <div class="bigo-steps-box">
            <h3>วิธีหา Big-O ในบทนี้ทีละขั้น</h3>
            <ol class="bigo-steps">
              ${guide.howToFindSteps.map((step) => `<li>${esc(String(step).replace(/^\s*\d+[.)]\s*/, ""))}</li>`).join("")}
            </ol>
          </div>
        `
        : "";

    const cardsHtml = entries
      .map((entry) => {
        const rowsHtml = [
          ["คืออะไร", entry.meaning],
          ["ดูยังไงในโค้ด", entry.howToSpot],
          ["วิธีหา / คำนวณ", entry.howToCompute]
        ]
          .filter((pair) => pair[1])
          .map(
            ([label, val]) => `
              <div class="bigo-row">
                <dt>${label}</dt>
                <dd>${esc(val)}</dd>
              </div>
            `
          )
          .join("");

        return `
          <article class="bigo-card">
            <div class="bigo-card-head">
              <span class="bigo-notation">${esc(entry.notation || "")}</span>
              <h3 class="bigo-name">${esc(entry.name || "")}</h3>
            </div>
            ${rowsHtml ? `<dl class="bigo-dl">${rowsHtml}</dl>` : ""}
            ${entry.exampleCode ? `<div class="cheat-code">${highlightPythonBlock(entry.exampleCode)}</div>` : ""}
            ${entry.chapterExample ? `<div class="bigo-example">${esc(entry.chapterExample)}</div>` : ""}
          </article>
        `;
      })
      .join("");

    const summaryHtml = `
      <span class="bigo-summary-text">
        <span>คู่มือ Big-O บทที่ ${esc(chapter.number)}: คืออะไร ดูยังไง และวิธีหา (${esc(entries.length)} รูปแบบ)</span>
        ${notationsPreview ? `<span class="bigo-summary-tags">${esc(notationsPreview)}</span>` : ""}
      </span>
    `;

    const bodyHtml = `
      <div class="bigo-body">
        ${guide.intro ? `<p class="bigo-intro">${esc(guide.intro)}</p>` : ""}
        ${stepsHtml}
        <div class="bigo-grid">${cardsHtml}</div>
      </div>
    `;

    return renderCollapsibleDetails(summaryHtml, bodyHtml, "bigo-details");
  }

  function renderCheatSheet(chapter) {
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

    if (!cheatItems) return "";

    return renderCollapsibleDetails(
      `<span>สรุปสูตรลัดและจุดออกสอบ — บทที่ ${esc(chapter.number)} (${esc(chapter.cheatSheet.length)} หัวข้อ)</span>`,
      `<div class="cheat-grid">${cheatItems}</div>`,
      ""
    );
  }

  function renderChapterView(chapter) {
    const sourceChips = (chapter.sourceFiles || [])
      .map((f) => `<span class="source-chip">${esc(f)}</span>`)
      .join("");

    const cheatSection = renderCheatSheet(chapter);
    const bigOSection = renderBigOGuide(chapter);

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
      ${bigOSection}
      <div id="stepper-mount"></div>
    `;

    const currentIdx = chapters.findIndex((c) => c.id === chapter.id);
    const hasNext = currentIdx >= 0 && currentIdx < chapters.length - 1;

    stepper.mount(document.getElementById("stepper-mount"), {
      chapter,
      initialStageId: pendingStageId,
      state,
      visualizers: global.AlgoVisualizers,
      onStateChange: () => renderSidebar(),
      onStageChange: (chId, stId) => syncHash(chId, stId),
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
    if (activeView === "focus") {
      renderFocusView();
    } else {
      const ch = registry.getChapter(activeView);
      if (ch) renderChapterView(ch);
      else renderFocusView();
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

  if (focusNav) {
    focusNav.addEventListener("click", () => {
      activeView = "focus";
      pendingStageId = null;
      setDrawerOpen(false);
      renderAll();
    });
  }

  global.addEventListener("hashchange", () => {
    setDrawerOpen(false);
    const r = resolveRouteFromHash();
    if (r) {
      activeView = r.view;
      pendingStageId = r.stageId;
    } else if (chapters[0]) {
      activeView = chapters[0].id;
      pendingStageId = null;
    }
    renderAll();
  });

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
        const res = state.importJSON(String(reader.result || ""), registry.getAllStageIds());
        showToast(res.message, res.ok);
        importInput.value = "";
        if (res.ok) renderAll();
      };
      reader.readAsText(file);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (!resetPending) {
        resetPending = true;
        resetBtn.textContent = "กดอีกครั้งเพื่อยืนยันล้างค่า";
        resetConfirmTimer = setTimeout(() => {
          resetPending = false;
          resetBtn.textContent = "ล้างความคืบหน้าทั้งหมด";
        }, 3500);
        return;
      }
      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      resetPending = false;
      resetBtn.textContent = "ล้างความคืบหน้าทั้งหมด";
      state.resetProgress();
      showToast("ล้างความคืบหน้าและดาวที่ติดไว้เรียบร้อยแล้ว", true);
      renderAll();
    });
  }

  renderAll();
})(window);
