(function (global) {
  "use strict";

  const { esc, highlightPython } = global.AlgoUtils;
  let activeTimer = null;
  let activeKeyHandler = null;

  function parseNumberList(raw, bounds) {
    const minLen = bounds.minLen || 2;
    const maxLen = bounds.maxLen || 8;
    const minVal = bounds.minVal ?? -999;
    const maxVal = bounds.maxVal ?? 999;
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

  function parseBoundedInt(raw, min, max, label) {
    const trimmed = String(raw || "").trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return { ok: false, error: `กรุณากรอกค่า ${label} เป็นจำนวนเต็ม` };
    }
    const val = Number(trimmed);
    if (val < min || val > max) {
      return { ok: false, error: `ค่า ${label} ต้องอยู่ระหว่าง ${min} ถึง ${max}` };
    }
    return { ok: true, value: val };
  }

  const INPUT_ADAPTERS = {
    "number-list": {
      format: (_, input) => ({ main: Array.isArray(input) ? input.join(", ") : "", extra: "" }),
      parse: (spec, mainVal) => parseNumberList(mainVal, spec),
      isCompactMain: false,
      needsExtra: false
    },
    "sorted-list-target": {
      format: (_, input) => ({ main: Array.isArray(input.data) ? input.data.join(", ") : "", extra: String(input.target ?? "") }),
      parse: (spec, mainVal, extraVal) => {
        const listRes = parseNumberList(mainVal, spec);
        if (!listRes.ok) return listRes;
        const targetRes = parseBoundedInt(extraVal, -999, 999, "target");
        if (!targetRes.ok) return targetRes;
        return {
          ok: true,
          value: { data: listRes.value.slice().sort((a, b) => a - b), target: targetRes.value }
        };
      },
      isCompactMain: false,
      needsExtra: true
    },
    "number-range": {
      format: (_, input) => ({ main: String(input), extra: "" }),
      parse: (spec, mainVal) => parseBoundedInt(mainVal, spec.min ?? 1, spec.max ?? 12, "n"),
      isCompactMain: true,
      needsExtra: false
    },
    "text-pattern": {
      format: (_, input) => ({ main: String(input.text || ""), extra: String(input.pattern || "") }),
      parse: (_, mainVal, extraVal) => {
        const text = String(mainVal || "").trim();
        const pattern = String(extraVal || "").trim();
        if (text.length < 2 || text.length > 18) return { ok: false, error: "ข้อความหลัก (T) ต้องยาว 2 ถึง 18 ตัวอักษร" };
        if (pattern.length < 1 || pattern.length > 8) return { ok: false, error: "คำที่ค้นหา (P) ต้องยาว 1 ถึง 8 ตัวอักษร" };
        if (pattern.length > text.length) return { ok: false, error: "คำที่ค้นหา (P) ต้องไม่ยาวกว่าข้อความหลัก (T)" };
        return { ok: true, value: { text, pattern } };
      },
      isCompactMain: false,
      needsExtra: true
    },
    "bst-op": {
      format: (_, input) => ({ main: String(typeof input === "number" ? input : (input && input.k !== undefined ? input.k : "")), extra: "" }),
      parse: (_, mainVal, __, currentInput) => {
        const res = parseBoundedInt(mainVal, -99, 999, "k");
        if (!res.ok) return res;
        if (currentInput && typeof currentInput === "object" && Array.isArray(currentInput.treeArr)) {
          return { ok: true, value: { treeArr: currentInput.treeArr.slice(), k: res.value } };
        }
        return res;
      },
      isCompactMain: true,
      needsExtra: false
    }
  };

  function cleanup() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    if (activeKeyHandler) {
      document.removeEventListener("keydown", activeKeyHandler);
      activeKeyHandler = null;
    }
  }

  function starIconSvg(filled) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z" /></svg>`;
  }

  function mount(container, config) {
    cleanup();
    if (!container || !config || !config.chapter) return;

    const { chapter, initialStageId, onStateChange, onStageChange, onGoNextChapter } = config;
    const stateApi = config.state || global.AlgoState;
    const vizApi = config.visualizers || global.AlgoVisualizers;
    const stages = chapter.stages || [];
    if (!stages.length) {
      container.innerHTML = `<div class="info-card">ยังไม่มีด่านในบทนี้</div>`;
      return;
    }

    let stageIdx = Math.max(0, stages.findIndex((s) => s.id === initialStageId));
    let presetIdx = 0;
    let customActive = false;
    let currentInput = stages[stageIdx].presets && stages[stageIdx].presets.length
      ? JSON.parse(JSON.stringify(stages[stageIdx].presets[0].input))
      : null;
    let stepIdx = 0;
    let speedMs = 520;
    let chosenAnswer = null;
    let model = buildModel();

    function buildModel() {
      const stage = stages[stageIdx];
      const inputCopy = JSON.parse(JSON.stringify(currentInput));
      return {
        stage,
        lines: stage.getLines(inputCopy),
        trace: stage.buildTrace(JSON.parse(JSON.stringify(currentInput)))
      };
    }

    function stopTimerAndSync() {
      if (activeTimer) {
        clearInterval(activeTimer);
        activeTimer = null;
      }
      const btnPlay = document.getElementById("btn-play");
      if (btnPlay) btnPlay.textContent = "Play";
    }

    function renderCustomForm(stage) {
      const spec = stage.customInput;
      if (!spec) return "";
      const adapter = INPUT_ADAPTERS[spec.type];
      if (!adapter && typeof spec.parse !== "function") return "";

      const defaults = adapter ? adapter.format(spec, currentInput) : { main: "", extra: "" };
      const needsExtra = adapter ? adapter.needsExtra : Boolean(spec.extraLabel);
      const compactCls = adapter && adapter.isCompactMain ? "custom-input-sm" : "";
      const mainLabel = spec.mainLabel || (spec.type === "number-range" ? "ค่า n:" : spec.type === "bst-op" ? "ค่า k:" : "Input:");
      const extraLabel = spec.extraLabel || "target:";

      return `
        <form class="custom-bar" id="custom-input-form" novalidate>
          <label for="custom-main">${esc(mainLabel)}</label>
          <input id="custom-main" class="custom-input ${compactCls}" type="text" value="${esc(defaults.main)}" placeholder="${esc(spec.placeholder || "")}" />
          ${needsExtra ? `
            <label for="custom-extra">${esc(extraLabel)}</label>
            <input id="custom-extra" class="custom-input custom-input-sm" type="text" value="${esc(defaults.extra)}" placeholder="${esc(spec.extraPlaceholder || "")}" />
          ` : ""}
          <button class="btn-outline" type="submit">รัน Input นี้</button>
          <div id="custom-error" class="custom-error" hidden></div>
        </form>
      `;
    }

    function formatStageOptionText(s) {
      const starMark = stateApi && stateApi.isStarred(s.id) ? "[*] " : "";
      const solvedMark = stateApi && stateApi.isSolved(s.id) ? "[ผ่าน] " : "";
      return `${starMark}${solvedMark}${s.label}`;
    }

    function renderShell() {
      const stage = model.stage;
      const stageOptionsHtml = stages
        .map((s, idx) => `<option value="${idx}" ${idx === stageIdx ? "selected" : ""}>${esc(formatStageOptionText(s))}</option>`)
        .join("");

      const isStarred = stateApi ? stateApi.isStarred(stage.id) : false;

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
              <button type="button" id="btn-star-stage" class="btn-star ${isStarred ? "is-starred" : ""}" aria-pressed="${isStarred ? "true" : "false"}">
                ${starIconSvg(isStarred)}
                <span id="star-btn-label">${isStarred ? "ติดดาวแล้ว" : "ติดดาว"}</span>
              </button>
              <div class="preset-group" id="preset-group">
                <span class="preset-label">ตัวอย่าง:</span>
                ${presetsHtml}
              </div>
            </div>
            ${renderCustomForm(stage)}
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
                <span class="line-text">${highlightPython(line)}</span>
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
      if (vizRoot && vizApi) {
        vizApi.render(vizRoot, st.visuals || []);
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

    function switchStage(newIdx) {
      stopTimerAndSync();
      stageIdx = newIdx;
      presetIdx = 0;
      customActive = false;
      chosenAnswer = null;
      currentInput = stages[stageIdx].presets && stages[stageIdx].presets.length
        ? JSON.parse(JSON.stringify(stages[stageIdx].presets[0].input))
        : null;
      stepIdx = 0;
      model = buildModel();
      if (stateApi) {
        stateApi.setLastVisited(chapter.id, stages[stageIdx].id);
      }
      if (typeof onStageChange === "function") {
        onStageChange(chapter.id, stages[stageIdx].id);
      }
      renderShell();
    }

    function applyQuizResult(chosen) {
      const stage = model.stage;
      chosenAnswer = chosen;
      const ok = chosen === stage.quiz.answer;

      document.querySelectorAll("#quiz-options .quiz-opt-btn").forEach((btn) => {
        const v = btn.dataset.opt;
        btn.classList.remove("correct", "wrong");
        if (v === chosen) btn.classList.add(ok ? "correct" : "wrong");
      });

      if (ok && stateApi) {
        stateApi.markSolved(stage.id);
        const sel = document.getElementById("stage-select");
        if (sel && sel.options[stageIdx]) {
          sel.options[stageIdx].textContent = formatStageOptionText(stage);
        }
        if (typeof onStateChange === "function") onStateChange();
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
        if (nextStageBtn) nextStageBtn.addEventListener("click", () => switchStage(stageIdx + 1));
        const nextChapBtn = document.getElementById("btn-go-next-chapter");
        if (nextChapBtn) nextChapBtn.addEventListener("click", () => onGoNextChapter());
      } else {
        fb.innerHTML = `<strong>ยังไม่ตรงกับ ${esc(chosen)}</strong> — ลองสลับตัวอย่างหรือกด <strong>&gt;|</strong> ดูจำนวนงานหลัก (Ops) และพฤติกรรมของโค้ดเทียบกันครับ`;
      }
    }

    function bindEvents() {
      cleanup();

      const stageSel = document.getElementById("stage-select");
      if (stageSel) {
        stageSel.addEventListener("change", () => switchStage(Number(stageSel.value)));
      }

      const starBtn = document.getElementById("btn-star-stage");
      if (starBtn && stateApi) {
        starBtn.addEventListener("click", () => {
          const stage = model.stage;
          const nowStarred = stateApi.toggleStar(stage.id);
          starBtn.classList.toggle("is-starred", nowStarred);
          starBtn.setAttribute("aria-pressed", nowStarred ? "true" : "false");
          starBtn.innerHTML = `${starIconSvg(nowStarred)}<span id="star-btn-label">${nowStarred ? "ติดดาวแล้ว" : "ติดดาว"}</span>`;
          if (stageSel && stageSel.options[stageIdx]) {
            stageSel.options[stageIdx].textContent = formatStageOptionText(stage);
          }
          if (typeof onStateChange === "function") onStateChange();
        });
      }

      const presetGroup = document.getElementById("preset-group");
      if (presetGroup) {
        presetGroup.addEventListener("click", (e) => {
          const btn = e.target.closest(".preset-btn");
          if (!btn) return;
          stopTimerAndSync();
          presetIdx = Number(btn.dataset.preset);
          customActive = false;
          currentInput = JSON.parse(JSON.stringify(model.stage.presets[presetIdx].input));
          stepIdx = 0;
          model = buildModel();
          renderShell();
        });
      }

      const customForm = document.getElementById("custom-input-form");
      if (customForm) {
        customForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const spec = model.stage.customInput;
          const mainEl = document.getElementById("custom-main");
          const extraEl = document.getElementById("custom-extra");
          const errEl = document.getElementById("custom-error");
          const mainVal = mainEl ? mainEl.value : "";
          const extraVal = extraEl ? extraEl.value : "";

          const adapter = spec ? INPUT_ADAPTERS[spec.type] : null;
          const parsed = typeof spec.parse === "function"
            ? spec.parse(mainVal, extraVal, currentInput)
            : adapter
              ? adapter.parse(spec, mainVal, extraVal, currentInput)
              : { ok: false, error: "ไม่รู้จักชนิด Input" };

          if (!parsed.ok) {
            if (errEl) {
              errEl.textContent = parsed.error;
              errEl.hidden = false;
            }
            return;
          }
          if (errEl) errEl.hidden = true;
          stopTimerAndSync();
          customActive = true;
          currentInput = JSON.parse(JSON.stringify(parsed.value));
          stepIdx = 0;
          model = buildModel();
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

      if (btnFirst) btnFirst.addEventListener("click", () => { stopTimerAndSync(); stepIdx = 0; renderStep(); });
      if (btnPrev) btnPrev.addEventListener("click", () => { stopTimerAndSync(); if (stepIdx > 0) { stepIdx--; renderStep(); } });
      if (btnNext) btnNext.addEventListener("click", () => { stopTimerAndSync(); if (stepIdx < model.trace.steps.length - 1) { stepIdx++; renderStep(); } });
      if (btnLast) btnLast.addEventListener("click", () => { stopTimerAndSync(); stepIdx = model.trace.steps.length - 1; renderStep(); });
      if (slider) {
        slider.addEventListener("input", () => {
          stopTimerAndSync();
          stepIdx = Number(slider.value);
          renderStep();
        });
      }

      function startTimer() {
        if (stepIdx >= model.trace.steps.length - 1) stepIdx = 0;
        activeTimer = setInterval(() => {
          if (stepIdx < model.trace.steps.length - 1) {
            stepIdx++;
            renderStep();
          } else {
            stopTimerAndSync();
          }
        }, speedMs);
        const btn = document.getElementById("btn-play");
        if (btn) btn.textContent = "Pause";
      }

      if (speedSel) {
        speedSel.addEventListener("change", () => {
          speedMs = Number(speedSel.value);
          if (activeTimer) {
            stopTimerAndSync();
            startTimer();
          }
        });
      }

      if (btnPlay) {
        btnPlay.addEventListener("click", () => {
          if (activeTimer) stopTimerAndSync();
          else startTimer();
        });
      }

      const quizOpts = document.getElementById("quiz-options");
      if (quizOpts) {
        quizOpts.addEventListener("click", (e) => {
          const btn = e.target.closest(".quiz-opt-btn");
          if (btn) applyQuizResult(btn.dataset.opt);
        });
      }

      if (chosenAnswer) {
        applyQuizResult(chosenAnswer);
      }

      activeKeyHandler = (e) => {
        const tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "ArrowLeft") {
          stopTimerAndSync();
          if (stepIdx > 0) { stepIdx--; renderStep(); }
        } else if (e.key === "ArrowRight") {
          stopTimerAndSync();
          if (stepIdx < model.trace.steps.length - 1) { stepIdx++; renderStep(); }
        }
      };
      document.addEventListener("keydown", activeKeyHandler);
    }

    if (stateApi) {
      stateApi.setLastVisited(chapter.id, stages[stageIdx].id);
    }
    if (typeof onStageChange === "function") {
      onStageChange(chapter.id, stages[stageIdx].id);
    }
    renderShell();
  }

  global.AlgoStepper = { mount, cleanup };
})(window);
