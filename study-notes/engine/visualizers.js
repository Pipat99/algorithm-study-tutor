(function (global) {
  "use strict";

  const { esc } = global.AlgoUtils;
  let graphSeq = 0;

  function renderArray(viz) {
    const items = Array.isArray(viz.items) ? viz.items : [];
    const pointers = viz.pointers || {};
    const states = viz.states || {};
    const title = viz.title || (viz.label ? `Objects: Array ${viz.label}` : "Objects: Array");

    const cellsHtml = items
      .map((val, idx) => {
        const ptrs = Array.isArray(pointers[idx]) ? pointers[idx] : pointers[idx] ? [pointers[idx]] : [];
        const stateCls = states[idx] ? `state-${esc(states[idx])}` : "";
        const ptrHtml = ptrs.map((p) => `<span class="pointer-tag">${esc(p)}</span>`).join("");
        return `
          <div class="array-cell-wrap">
            <div class="pointer-tags">${ptrHtml}</div>
            <span class="array-idx">${idx}</span>
            <div class="array-cell ${stateCls}">${esc(val)}</div>
          </div>
        `;
      })
      .join("");

    return `
      <div class="viz-block">
        <div class="viz-title">${esc(title)}</div>
        <div class="array-strip">${cellsHtml}</div>
      </div>
    `;
  }

  function renderGrid(viz) {
    const n = Number(viz.n) || 0;
    const filledSet = new Set(Array.isArray(viz.filled) ? viz.filled : []);
    const active = viz.active || null;
    let cells = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const key = `${r},${c}`;
        const cls = key === active ? "active" : filledSet.has(key) ? "filled" : "";
        cells += `<span class="grid-cell ${cls}" aria-hidden="true"></span>`;
      }
    }
    return `
      <div class="viz-block">
        <div class="viz-title">${esc(viz.title || `พื้นที่การทำงาน (${filledSet.size} / ${n * n} ช่อง)`)}</div>
        <div class="grid-matrix" style="grid-template-columns: repeat(${n}, minmax(0, 1fr));">${cells}</div>
      </div>
    `;
  }

  function renderConsole(viz) {
    const lines = Array.isArray(viz.lines) ? viz.lines : [];
    const body = lines.length
      ? lines.map((line) => `<div class="console-line">${esc(line)}</div>`).join("")
      : `<div class="console-line console-empty">(ยังไม่มีผลลัพธ์ print)</div>`;
    return `
      <div class="viz-block">
        <div class="viz-title">${esc(viz.title || "Console Output (print)")}</div>
        <div class="console-box" aria-live="polite">${body}</div>
      </div>
    `;
  }

  function renderStack(viz) {
    const items = Array.isArray(viz.items) ? viz.items : [];
    const isQueue = viz.mode === "queue";
    const listCls = isQueue ? "queue-list" : "stack-list";
    const title = viz.title || (isQueue ? "Queue (FIFO)" : "Call Stack");

    const rows = items.length
      ? items
          .map((item) => {
            const cls = item.returning ? "returning" : item.top ? "top" : "";
            const meta = item.meta ? `<span class="stack-meta">${esc(item.meta)}</span>` : "";
            return `<div class="stack-item ${cls}"><span>${esc(item.label)}</span>${meta}</div>`;
          })
          .join("")
      : `<div class="viz-empty">(ว่าง)</div>`;

    return `
      <div class="viz-block">
        <div class="viz-title">${esc(title)}</div>
        <div class="${listCls}">${rows}</div>
      </div>
    `;
  }

  function renderTree(viz) {
    if (!viz.root) {
      return `
        <div class="viz-block">
          <div class="viz-title">${esc(viz.title || "Tree Diagram")}</div>
          <div class="viz-empty">(ต้นไม้ว่าง)</div>
        </div>
      `;
    }

    const nodes = [];
    const edges = [];
    let xCursor = 0;

    function measureDepth(node) {
      if (!node) return 0;
      return 1 + Math.max(measureDepth(node.left), measureDepth(node.right));
    }

    const depth = measureDepth(viz.root);
    const xStep = depth >= 4 ? 52 : 62;
    const yStep = 62;
    const padX = 32;
    const padY = 30;

    function layout(node, level) {
      if (!node) return null;
      const leftPos = layout(node.left, level + 1);
      const myIndex = xCursor++;
      const rightPos = layout(node.right, level + 1);

      const x = padX + myIndex * xStep;
      const y = padY + level * yStep;
      const entry = { node, x, y };
      nodes.push(entry);

      if (leftPos) edges.push({ from: entry, to: leftPos, active: Boolean(node.left.edgeActive) });
      if (rightPos) edges.push({ from: entry, to: rightPos, active: Boolean(node.right.edgeActive) });
      return entry;
    }

    layout(viz.root, 0);

    const width = Math.max(260, padX * 2 + Math.max(0, xCursor - 1) * xStep);
    const height = Math.max(130, padY * 2 + Math.max(0, depth - 1) * yStep);
    const radius = depth >= 4 ? 19 : 21;

    const edgesSvg = edges
      .map((e) => `<line class="${e.active ? "svg-edge-active" : "svg-edge"}" x1="${e.from.x}" y1="${e.from.y}" x2="${e.to.x}" y2="${e.to.y}" />`)
      .join("");

    const nodesSvg = nodes
      .map(({ node, x, y }) => {
        const st = esc(node.state || "default");
        return `
          <g>
            <circle class="svg-node-circle svg-node-${st}" cx="${x}" cy="${y}" r="${radius}" />
            <text class="svg-node-label svg-label-${st}" x="${x}" y="${y}" dominant-baseline="central" text-anchor="middle">${esc(node.label)}</text>
          </g>
        `;
      })
      .join("");

    const noteHtml = viz.caption ? `<div class="order-strip">${esc(viz.caption)}</div>` : "";

    return `
      <div class="viz-block">
        <div class="viz-title">${esc(viz.title || "Tree Diagram")}</div>
        <div class="svg-wrap">
          <svg class="svg-diagram" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(viz.title || "Tree Diagram")}">
            ${edgesSvg}
            ${nodesSvg}
          </svg>
        </div>
        ${noteHtml}
      </div>
    `;
  }

  function renderGraph(viz) {
    const nodes = Array.isArray(viz.nodes) ? viz.nodes : [];
    const edges = Array.isArray(viz.edges) ? viz.edges : [];
    const directed = Boolean(viz.directed);
    const width = viz.width || 360;
    const height = viz.height || 210;
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const markerId = `algo-graph-arrow-${++graphSeq}`;
    const r = 19;

    const defs = directed
      ? `<defs>
          <marker id="${markerId}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="var(--text-muted)" />
          </marker>
          <marker id="${markerId}-active" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="var(--primary-hover)" />
          </marker>
        </defs>`
      : "";

    const edgesSvg = edges
      .map((e) => {
        const u = nodeMap.get(e.from);
        const v = nodeMap.get(e.to);
        if (!u || !v) return "";
        const dx = v.x - u.x;
        const dy = v.y - u.y;
        const dist = Math.hypot(dx, dy) || 1;
        const x1 = u.x + (dx / dist) * r;
        const y1 = u.y + (dy / dist) * r;
        const x2 = v.x - (dx / dist) * (r + (directed ? 4 : 0));
        const y2 = v.y - (dy / dist) * (r + (directed ? 4 : 0));
        const edgeCls = e.state === "active" ? "svg-edge-active" : e.state === "removed" ? "svg-edge-removed" : "svg-edge";
        const marker = directed ? `marker-end="url(#${e.state === "active" ? markerId + "-active" : markerId})"` : "";
        return `<line class="${edgeCls}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${marker} />`;
      })
      .join("");

    const nodesSvg = nodes
      .map((n) => {
        const st = esc(n.state || "default");
        const sub = n.badge !== undefined
          ? `<text class="svg-sub-label" x="${n.x}" y="${n.y + 34}" text-anchor="middle">${esc(n.badge)}</text>`
          : "";
        return `
          <g>
            <circle class="svg-node-circle svg-node-${st}" cx="${n.x}" cy="${n.y}" r="${r}" />
            <text class="svg-node-label svg-label-${st}" x="${n.x}" y="${n.y}" dominant-baseline="central" text-anchor="middle">${esc(n.label || n.id)}</text>
            ${sub}
          </g>
        `;
      })
      .join("");

    const orderHtml = Array.isArray(viz.order)
      ? `<div class="order-strip">ลำดับผลลัพธ์: ${viz.order.length ? esc(viz.order.join(" -> ")) : "(ยังไม่เริ่ม)"}</div>`
      : "";

    return `
      <div class="viz-block">
        <div class="viz-title">${esc(viz.title || "Graph")}</div>
        <div class="svg-wrap">
          <svg class="svg-diagram" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(viz.title || "Graph")}">
            ${defs}
            ${edgesSvg}
            ${nodesSvg}
          </svg>
        </div>
        ${orderHtml}
      </div>
    `;
  }

  const RENDERERS = {
    array: renderArray,
    grid: renderGrid,
    console: renderConsole,
    stack: renderStack,
    tree: renderTree,
    graph: renderGraph
  };

  function render(container, visuals) {
    if (!container) return;
    if (!Array.isArray(visuals) || visuals.length === 0) {
      container.innerHTML = "";
      return;
    }

    const html = visuals
      .map((viz) => (RENDERERS[viz.type] ? RENDERERS[viz.type](viz) : ""))
      .join("");

    container.innerHTML = `<div class="viz-stack">${html}</div>`;
  }

  global.AlgoVisualizers = { render };
})(window);
