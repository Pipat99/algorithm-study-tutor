(function (global) {
  "use strict";

  let activeTimer = null;
  let activeKeyHandler = null;

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cloneValue(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function stopPlayback() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  function cleanup() {
    stopPlayback();
    if (activeKeyHandler) {
      document.removeEventListener("keydown", activeKeyHandler);
      activeKeyHandler = null;
    }
  }

  function parseNumberList(raw, minLen, maxLen, minVal, maxVal) {
    const parts = String(raw || "")
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length < minLen || parts.length > maxLen) {
      return { ok: false, error: `กรุณาใส่ตัวเลข ${minLen} ถึง ${maxLen} ตัว (คั่นด้วยจุลภาคหรือเว้นวรรค)` };
    }
    const nums = [];
    for (const p of parts) {
      if (!/^-?\d+$/.test(p)) {
        return { ok: false, error: `"${p}" ไม่ใช่จำนวนเต็ม กรุณากรอกเฉพาะตัวเลข` };
      }
      const n = Number(p);
      if (n < minVal || n > maxVal) {
        return { ok: false, error: `ตัวเลขต้องอยู่ระหว่าง ${minVal} ถึง ${maxVal}` };
      }
      nums.push(n);
    }
    return { ok: true, value: nums };
  }

  function parseCustomInput(spec, listVal, extraVal) {
    if (!spec) return { ok: false, error: "ด่านนี้ไม่รองรับ Custom Input" };

    if (spec.type === "number-list") {
      return parseNumberList(listVal, spec.minLen || 2, spec.maxLen || 8, spec.minVal ?? -999, spec.maxVal ?? 999);
    }

    if (spec.type === "sorted-list-target") {
      const parsedList = parseNumberList(listVal, spec.minLen || 2, spec.maxLen || 10, -999, 999);
      if (!parsedList.ok) return parsedList;
      if (!/^-?\d+$/.test(String(extraVal || "").trim())) {
        return { ok: false, error: "กรุณาใส่ค่า target เป็นจำนวนเต็ม" };
      }
      const sorted = parsedList.value.slice().sort((a, b) => a - b);
      const target = Number(String(extraVal).trim());
      return { ok: true, value: { data: sorted, target } };
    }

    if (spec.type === "number-range") {
      const raw = String(listVal || "").trim();
      if (!/^-?\d+$/.test(raw)) {
        return { ok: false, error: "กรุณากรอกจำนวนเต็ม" };
      }
      const n = Number(raw);
      const min = spec.min ?? 1;
      const max = spec.max ?? 12;
      if (n < min || n > max) {
        return { ok: false, error: `ค่า n ต้องอยู่ระหว่าง ${min} ถึง ${max} เพื่อไม่ให้สเต็ปยาวเกินไป` };
      }
      return { ok: true, value: n };
    }

    if (spec.type === "text-pattern") {
      const text = String(listVal || "").trim();
      const pattern = String(extraVal || "").trim();
      if (text.length < 2 || text.length > 18) {
        return { ok: false, error: "ข้อความหลัก (T) ต้องยาว 2 ถึง 18 ตัวอักษร" };
      }
      if (pattern.length < 1 || pattern.length > 8) {
        return { ok: false, error: "คำที่ค้นหา (P) ต้องยาว 1 ถึง 8 ตัวอักษร" };
      }
      if (pattern.length > text.length) {
        return { ok: false, error: "คำที่ค้นหา (P) ต้องไม่ยาวกว่าข้อความหลัก (T)" };
      }
      return { ok: true, value: { text, pattern } };
    }

    if (spec.type === "bst-op") {
      const raw = String(listVal || "").trim();
      if (!/^-?\d+$/.test(raw)) {
        return { ok: false, error: "กรุณากรอกค่า k เป็นจำนวนเต็ม" };
      }
      const k = Number(raw);
      if (k < -99 || k > 999) {
        return { ok: false, error: "ค่า k ต้องอยู่ระหว่าง -99 ถึง 999" };
      }
      return { ok: true, value: k };
    }

    return { ok: false, error: "ไม่รู้จักชนิด Input" };
  }

  function formatInputForCustomField(spec, input) {
    if (!spec || input === undefined) return { main: "", extra: "" };
    if (spec.type === "number-list") return { main: Array.isArray(input) ? input.join(", ") : "", extra: "" };
    if (spec.type === "sorted-list-target") {
      return { main: Array.isArray(input.data) ? input.data.join(", ") : "", extra: String(input.target ?? "") };
    }
    if (spec.type === "number-range") return { main: String(input), extra: "" };
    if (spec.type === "text-pattern") return { main: String(input.text || ""), extra: String(input.pattern || "") };
    if (spec.type === "bst-op") return { main: String(input.k ?? input), extra: "" };
    return { main: "", extra: "" };
  }

  function mount(container, config) {
    cleanup();
    if (!container || !config || !config.chapter) return;

    const { chapter, initialStageId, onSolved, onGoNextChapter } = config;
    const stages = chapter.stages || [];
    if (!stages.length) {
      container.innerHTML = `<div class="info-card">ยังไม่มีด่านในบทนี้</div>`;
      return;
    }

    let stageIdx = Math.max(0, stages.findIndex((s) => s.id === initialStageId));
    let presetIdx = 0;
    let customActive = false;
    let currentInput = cloneValue(stages[stageIdx].presets[0].input);
    let stepIdx = 0;
    let speedMs = 520;
    let chosenAnswer = null;

    function getCurrentStage() {
      return stages[stageIdx];
    }

    function buildCurrentModel() {
      const stage = getCurrentStage();
      const lines = stage.getLines(cloneValue(currentInput));
      const trace = stage.buildTrace(cloneValue(currentInput));
      return { stage, lines, trace };
    }

    let model = buildCurrentModel();

    function renderCustomInputHtml(stage) {
      if (!stage.customInput) return "";
      const spec = stage.customInput;
      const defaults = formatInputForCustomField(spec, currentInput);
      const needsSecond = spec.type === "sorted-list-target" || spec.type === "text-pattern";
      const mainLabel = spec.mainLabel || (spec.type === "number-range" ? "ค่า n:" : spec.type === "bst-op" ? "ค่า k:" : spec.type === "text-pattern" ? "T:" : "Input:");
      const extraLabel = spec.extraLabel || (spec.type === "sorted-list-target" ? "target:" : "P:");

      return `
        <form class="custom-bar" id="custom-input-form" novalidate>
          <label for="custom-main">${esc(mainLabel)}</label>
          <input id="custom-main" class="custom-input ${spec.type === "number-range" || spec.type === "bst-op" ? "custom-input-sm" : ""}" type="text" value="${esc(defaults.main)}" placeholder="${esc(spec.placeholder || "")}" />
          ${needsSecond ? `
            <label for="custom-extra">${esc(extraLabel)}</label>
            <input id="custom-extra" class="custom-input custom-input-sm" type="text" value="${esc(defaults.extra)}" placeholder="${esc(spec.extraPlaceholder || "")}" />
          ` : ""}
          <button class="btn-outline" type="submit">รัน Input นี้</button>
          <div id="custom-error" class="custom-error" hidden></div>
        </form>
      `;
    }

    function renderShell() {
      const stage = model.stage;
      const stageOptionsHtml = stages
        .map((s, idx) => {
          const solvedMark = global.AlgoState && global.AlgoState.isSolved(s.id) ? "[ผ่าน] " : "";
          return `<option value="${idx}" ${idx === stageIdx ? "selected" : ""}>${esc(solvedMark + s.label)}</option>`;
        })
        .join("");

      const presetsHtml = (stage.presets || [])
        .map((p, idx) => {
          const active = !customActive && idx === presetIdx ? "active" : "";
          return `<button type="button" class="preset-btn ${active}" data-preset="${idx}">${esc(p.label)}</button>`;
        })
        .join("");

      const quizOptionsHtml = (stage.quiz.options || [])
        .map((opt) => `<button type="button" class="quiz-opt-btn" data-opt="${esc(opt)}">${esc(opt)}</button>`)
        .join("");

      container.innerHTML = `
        <div class="stepper-shell">
          <div class="stage-toolbar">
            <div class="stage-row">
              <label for="stage-select" class="sr-only">เลือกด่าน</label>
              <select id="stage-select" class="stage-select">${stageOptionsHtml}</select>
              <div class="preset-group">
                <span class="preset-label">ตัวอย่าง:</span>
                ${presetsHtml}
              </div>
            </div>
            ${renderCustomInputHtml(stage)}
          </div>

          <div class="tutor-grid">
            <section class="code-panel" aria-label="โค้ด Python ตัวเต็ม">
              <div class="panel-header">
                <span class="panel-title">${esc(stage.posttestName || stage.label)}</span>
                <span class="arrow-legend">
                  <span><span class="arrow-prev" aria-hidden="true">→</span> เพิ่งทำ</span>
                  <span><span class="arrow-next" aria-hidden="true">→</span> บรรทัดถัดไป</span>
                </span>
              </div>
              <div class="code-body" id="code-body"></div>
            </section>

            <section class="state-column" aria-label="สถานะการทำงาน">
              <div class="info-card">
                <div class="ops-row">
                  <span class="info-label">งานหลักที่ทำไปแล้ว (Ops)</span>
                  <span class="ops-value" id="ops-value">0</span>
                </div>
                <p class="step-note" id="step-note"></p>
              </div>

              <div class="info-card">
                <div class="info-label">Frames (ตัวแปรตอนนี้)</div>
                <div class="frames-list" id="frames-list"></div>
              </div>

              <div id="visualizers-root"></div>
            </section>
          </div>

          <div class="playback-bar" role="region" aria-label="ควบคุมการเดินโค้ด">
            <div class="playback-buttons">
              <button type="button" class="btn-outline" id="btn-first" aria-label="ไปสเต็ปแรก">|&lt;</button>
              <button type="button" class="btn-outline" id="btn-prev">&lt; Prev</button>
              <button type="button" class="btn-primary" id="btn-next">Next &gt;</button>
              <button type="button" class="btn-outline" id="btn-play">Play</button>
              <button type="button" class="btn-outline" id="btn-last" aria-label="ไปสเต็ปสุดท้าย">&gt;|</button>
              <label for="speed-select" class="sr-only">ความเร็ว</label>
              <select id="speed-select" class="speed-select">
                <option value="900" ${speedMs === 900 ? "selected" : ""}>0.5x</option>
                <option value="520" ${speedMs === 520 ? "selected" : ""}>1x</option>
                <option value="240" ${speedMs === 240 ? "selected" : ""}>2x</option>
              </select>
            </div>
            <div class="scrubber-wrap">
              <label for="step-slider" class="sr-only">เลื่อนสเต็ป</label>
              <input id="step-slider" class="scrubber" type="range" min="0" max="${Math.max(0, model.trace.steps.length - 1)}" value="0" />
              <span class="step-readout" id="step-readout">Step 1 / 1</span>
            </div>
          </div>

          <section class="quiz-bar" aria-label="คำถามเช็คความเข้าใจ">
            <div class="quiz-top">
              <span class="quiz-prompt">${esc(stage.quiz.prompt)}</span>
              <div class="quiz-options" id="quiz-options">${quizOptionsHtml}</div>
            </div>
            <div id="quiz-feedback" class="quiz-feedback" hidden></div>
          </section>
        </div>
      `;

      bindEvents();
      renderStep();
    }

    function renderStep() {
      const steps = model.trace.steps;
      const st = steps[stepIdx] || steps[0];

      const codeBody = document.getElementById("code-body");
      if (codeBody) {
        codeBody.innerHTML = model.lines
          .map((line, i) => {
            const lineNum = i + 1;
            const isPrev = st.prev === lineNum;
            const isNext = st.next === lineNum;
            const arrow = isNext
              ? `<span class="arrow-next" aria-hidden="true">→</span>`
              : isPrev
                ? `<span class="arrow-prev" aria-hidden="true">→</span>`
                : `<span aria-hidden="true">&nbsp;</span>`;
            return `
              <div class="code-line ${isNext ? "is-next" : ""}">
                <span class="line-num">${lineNum}</span>
                <span class="line-arrow">${arrow}</span>
                <span class="line-text">${esc(line)}</span>
              </div>
            `;
          })
          .join("");
      }

      const opsEl = document.getElementById("ops-value");
      const noteEl = document.getElementById("step-note");
      if (opsEl) opsEl.textContent = String(st.ops ?? 0);
      if (noteEl) noteEl.textContent = st.note || "";

      const framesEl = document.getElementById("frames-list");
      if (framesEl) {
        const entries = Object.entries(st.vars || {});
        framesEl.innerHTML = entries.length
          ? entries
              .map(([k, v]) => `<span class="frame-chip ${k === "return" ? "is-return" : ""}">${esc(k)} = ${esc(v)}</span>`)
              .join("")
          : `<span class="info-label" style="font-weight: 400;">(ยังไม่ได้ประกาศตัวแปรในฟังก์ชัน)</span>`;
      }

      const vizRoot = document.getElementById("visualizers-root");
      if (vizRoot && global.AlgoVisualizers) {
        global.AlgoVisualizers.render(vizRoot, st.visuals || []);
      }

      const slider = document.getElementById("step-slider");
      const readout = document.getElementById("step-readout");
      const btnFirst = document.getElementById("btn-first");
      const btnPrev = document.getElementById("btn-prev");
      const btnNext = document.getElementById("btn-next");
      const btnLast = document.getElementById("btn-last");

      if (slider) slider.value = String(stepIdx);
      if (readout) readout.textContent = `Step ${stepIdx + 1} / ${steps.length}`;
      if (btnFirst) btnFirst.disabled = stepIdx === 0;
      if (btnPrev) btnPrev.disabled = stepIdx === 0;
      if (btnNext) btnNext.disabled = stepIdx >= steps.length - 1;
      if (btnLast) btnLast.disabled = stepIdx >= steps.length - 1;
    }

    function updatePlayButton() {
      const btnPlay = document.getElementById("btn-play");
      if (btnPlay) btnPlay.textContent = activeTimer ? "Pause" : "Play";
    }

    function stopAndSyncPlay() {
      stopPlayback();
      updatePlayButton();
    }

    function switchStage(newIdx) {
      stopAndSyncPlay();
      stageIdx = newIdx;
      presetIdx = 0;
      customActive = false;
      chosenAnswer = null;
      currentInput = cloneValue(stages[stageIdx].presets[0].input);
      stepIdx = 0;
      model = buildCurrentModel();
      if (global.AlgoState) {
        global.AlgoState.setLastVisited(chapter.id, stages[stageIdx].id);
      }
      renderShell();
    }

    function applyQuizResult(chosen) {
      const stage = model.stage;
      chosenAnswer = chosen;
      const ok = chosen === stage.quiz.answer;

      document.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
        const v = btn.dataset.opt;
        btn.classList.remove("correct", "wrong");
        if (v === chosen) {
          btn.classList.add(ok ? "correct" : "wrong");
        }
      });

      if (ok && global.AlgoState) {
        global.AlgoState.markSolved(stage.id);
        const sel = document.getElementById("stage-select");
        if (sel && sel.options[stageIdx]) {
          sel.options[stageIdx].textContent = `[ผ่าน] ${stage.label}`;
        }
        if (typeof onSolved === "function") onSolved(stage.id);
      }

      const fb = document.getElementById("quiz-feedback");
      if (!fb) return;
      fb.hidden = false;
      fb.className = `quiz-feedback ${ok ? "ok" : "err"}`;

      if (ok) {
        const nextHtml = stageIdx < stages.length - 1
          ? `<button type="button" id="btn-go-next-stage" class="next-stage-btn">ไปด่านถัดไป →</button>`
          : typeof onGoNextChapter === "function"
            ? `<button type="button" id="btn-go-next-chapter" class="next-stage-btn">ไปบทถัดไป →</button>`
            : "";

        const summary = model.trace.summaryText ? ` [${esc(model.trace.summaryText)}]` : "";
        fb.innerHTML = `<strong>ถูกต้อง (${esc(stage.quiz.answer)})</strong> — ${esc(stage.quiz.explain)}${summary}${nextHtml}`;

        const nextStageBtn = document.getElementById("btn-go-next-stage");
        if (nextStageBtn) {
          nextStageBtn.addEventListener("click", () => switchStage(stageIdx + 1));
        }
        const nextChapBtn = document.getElementById("btn-go-next-chapter");
        if (nextChapBtn) {
          nextChapBtn.addEventListener("click", () => onGoNextChapter());
        }
      } else {
        fb.innerHTML = `<strong>ยังไม่ตรงกับ ${esc(chosen)}</strong> — ลองสลับตัวอย่างหรือกด <strong>&gt;|</strong> ดูจำนวนงานหลัก (Ops) และพฤติกรรมของโค้ดเทียบกันครับ`;
      }
    }

    function bindEvents() {
      const stageSel = document.getElementById("stage-select");
      if (stageSel) {
        stageSel.addEventListener("change", () => switchStage(Number(stageSel.value)));
      }

      document.querySelectorAll(".preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          stopAndSyncPlay();
          presetIdx = Number(btn.dataset.preset);
          customActive = false;
          currentInput = cloneValue(model.stage.presets[presetIdx].input);
          stepIdx = 0;
          model = buildCurrentModel();
          renderShell();
        });
      });

      const customForm = document.getElementById("custom-input-form");
      if (customForm) {
        customForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const mainEl = document.getElementById("custom-main");
          const extraEl = document.getElementById("custom-extra");
          const errEl = document.getElementById("custom-error");
          const parsed = parseCustomInput(model.stage.customInput, mainEl ? mainEl.value : "", extraEl ? extraEl.value : "");
          if (!parsed.ok) {
            if (errEl) {
              errEl.textContent = parsed.error;
              errEl.hidden = false;
            }
            return;
          }
          if (errEl) errEl.hidden = true;
          stopAndSyncPlay();
          customActive = true;
          currentInput = cloneValue(parsed.value);
          stepIdx = 0;
          model = buildCurrentModel();
          renderShell();
        });
      }

      const btnFirst = document.getElementById("btn-first");
      const btnPrev = document.getElementById("btn-prev");
      const btnNext = document.getElementById("btn-next");
      const btnLast = document.getElementById("btn-last");
      const btnPlay = document.getElementById("btn-play");
      const speedSel = document.getElementById("speed-select");
      const slider = document.getElementById("step-slider");

      if (btnFirst) btnFirst.addEventListener("click", () => { stopAndSyncPlay(); stepIdx = 0; renderStep(); });
      if (btnPrev) btnPrev.addEventListener("click", () => { stopAndSyncPlay(); if (stepIdx > 0) { stepIdx--; renderStep(); } });
      if (btnNext) btnNext.addEventListener("click", () => { stopAndSyncPlay(); if (stepIdx < model.trace.steps.length - 1) { stepIdx++; renderStep(); } });
      if (btnLast) btnLast.addEventListener("click", () => { stopAndSyncPlay(); stepIdx = model.trace.steps.length - 1; renderStep(); });
      if (slider) {
        slider.addEventListener("input", () => {
          stopAndSyncPlay();
          stepIdx = Number(slider.value);
          renderStep();
        });
      }

      if (speedSel) {
        speedSel.addEventListener("change", () => {
          speedMs = Number(speedSel.value);
          if (activeTimer) {
            stopPlayback();
            startTimer();
          }
        });
      }

      function startTimer() {
        if (stepIdx >= model.trace.steps.length - 1) stepIdx = 0;
        activeTimer = setInterval(() => {
          if (stepIdx < model.trace.steps.length - 1) {
            stepIdx++;
            renderStep();
          } else {
            stopAndSyncPlay();
          }
        }, speedMs);
        updatePlayButton();
      }

      if (btnPlay) {
        btnPlay.addEventListener("click", () => {
          if (activeTimer) {
            stopAndSyncPlay();
          } else {
            startTimer();
          }
        });
      }

      document.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => applyQuizResult(btn.dataset.opt));
      });

      if (chosenAnswer) {
        applyQuizResult(chosenAnswer);
      }

      activeKeyHandler = (e) => {
        const tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "ArrowLeft") {
          stopAndSyncPlay();
          if (stepIdx > 0) { stepIdx--; renderStep(); }
        } else if (e.key === "ArrowRight") {
          stopAndSyncPlay();
          if (stepIdx < model.trace.steps.length - 1) { stepIdx++; renderStep(); }
        }
      };
      document.addEventListener("keydown", activeKeyHandler);
    }

    if (global.AlgoState) {
      global.AlgoState.setLastVisited(chapter.id, stages[stageIdx].id);
    }
    renderShell();
  }

  global.AlgoStepper = { mount, cleanup };
})(window);
