(function (global) {
  "use strict";

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderArray(viz) {
    const items = Array.isArray(viz.items) ? viz.items : [];
    const pointers = viz.pointers || {};
    const states = viz.states || {};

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
        <div class="viz-title">${esc(viz.title || "Objects: Array")}</div>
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
      : `<div class="console-line" style="color: var(--text-muted);">(ยังไม่มีผลลัพธ์ print)</div>`;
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
            const meta = item.meta ? `<span style="font-size:0.78rem; color: var(--text-muted);">${esc(item.meta)}</span>` : "";
            return `<div class="stack-item ${cls}"><span>${esc(item.label)}</span>${meta}</div>`;
          })
          .join("")
      : `<div style="font-size:0.84rem; color: var(--text-muted);">(ว่าง)</div>`;

    return `
      <div class="viz-block">
        <div class="viz-title">${esc(title)}</div>
        <div class="${listCls}">${rows}</div>
      </div>
    `;
  }

  function getTreeNodePalette(state) {
    switch (state) {
      case "active":
        return { fill: "#1D4ED8", stroke: "#1E40AF", text: "#FFFFFF" };
      case "found":
      case "inserted":
      case "base":
        return { fill: "#E9F7EE", stroke: "#15803D", text: "#15803D" };
      case "deleted":
        return { fill: "#FDECEC", stroke: "#B91C1C", text: "#B91C1C" };
      case "predecessor":
      case "compare":
        return { fill: "#FEF4DC", stroke: "#B45309", text: "#1F1D1A" };
      case "visited":
        return { fill: "#E8EFFD", stroke: "#1D4ED8", text: "#1F1D1A" };
      default:
        return { fill: "#FFFDF8", stroke: "#C9BCA3", text: "#1F1D1A" };
    }
  }

  function renderTree(viz) {
    if (!viz.root) {
      return `
        <div class="viz-block">
          <div class="viz-title">${esc(viz.title || "Tree Diagram")}</div>
          <div style="font-size:0.84rem; color: var(--text-muted);">(ต้นไม้ว่าง)</div>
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
    const xStep = depth >= 4 ? 44 : 54;
    const yStep = 56;
    const padX = 28;
    const padY = 26;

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

    const width = Math.max(240, padX * 2 + Math.max(0, xCursor - 1) * xStep);
    const height = Math.max(120, padY * 2 + Math.max(0, depth - 1) * yStep);
    const radius = depth >= 4 ? 16 : 18;

    const edgesSvg = edges
      .map((e) => {
        const stroke = e.active ? "#1D4ED8" : "#C9BCA3";
        const sw = e.active ? "2.6" : "1.8";
        return `<line x1="${e.from.x}" y1="${e.from.y}" x2="${e.to.x}" y2="${e.to.y}" stroke="${stroke}" stroke-width="${sw}" />`;
      })
      .join("");

    const nodesSvg = nodes
      .map(({ node, x, y }) => {
        const p = getTreeNodePalette(node.state);
        const fontSize = String(node.label).length > 5 ? 11 : 12;
        return `
          <g>
            <circle cx="${x}" cy="${y}" r="${radius}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="2" />
            <text x="${x}" y="${y + 4}" text-anchor="middle" font-family="Consolas, monospace" font-size="${fontSize}" font-weight="700" fill="${p.text}">${esc(node.label)}</text>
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
    const width = viz.width || 340;
    const height = viz.height || 195;
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const markerId = "algo-graph-arrow";
    const r = 17;

    const defs = directed
      ? `<defs>
          <marker id="${markerId}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#595247" />
          </marker>
          <marker id="${markerId}-active" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#1D4ED8" />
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
        const stroke = e.state === "active" ? "#1D4ED8" : e.state === "removed" ? "#E4DAC7" : "#9E917A";
        const sw = e.state === "active" ? "2.8" : "1.8";
        const dash = e.state === "removed" ? 'stroke-dasharray="4 3"' : "";
        const marker = directed ? `marker-end="url(#${e.state === "active" ? markerId + "-active" : markerId})"` : "";
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" ${dash} ${marker} />`;
      })
      .join("");

    const nodesSvg = nodes
      .map((n) => {
        let fill = "#FFFDF8";
        let stroke = "#C9BCA3";
        let text = "#1F1D1A";
        if (n.state === "active") {
          fill = "#1D4ED8";
          stroke = "#1E40AF";
          text = "#FFFFFF";
        } else if (n.state === "visited" || n.state === "done") {
          fill = "#E9F7EE";
          stroke = "#15803D";
          text = "#15803D";
        } else if (n.state === "queued") {
          fill = "#FEF4DC";
          stroke = "#B45309";
          text = "#1F1D1A";
        } else if (n.state === "removed") {
          fill = "#F3ECE0";
          stroke = "#E4DAC7";
          text = "#595247";
        }
        const sub = n.badge !== undefined
          ? `<text x="${n.x}" y="${n.y + 29}" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#595247">${esc(n.badge)}</text>`
          : "";
        return `
          <g>
            <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" />
            <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-family="Consolas, monospace" font-size="12" font-weight="700" fill="${text}">${esc(n.label || n.id)}</text>
            ${sub}
          </g>
        `;
      })
      .join("");

    const orderHtml = Array.isArray(viz.order)
      ? `<div class="order-strip">ลำดับผลลัพธ์: ${viz.order.length ? esc(viz.order.join(" → ")) : "(ยังไม่เริ่ม)"}</div>`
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

  function render(container, visuals) {
    if (!container) return;
    if (!Array.isArray(visuals) || visuals.length === 0) {
      container.innerHTML = "";
      return;
    }

    const html = visuals
      .map((viz) => {
        switch (viz.type) {
          case "array":
            return renderArray(viz);
          case "grid":
            return renderGrid(viz);
          case "console":
            return renderConsole(viz);
          case "stack":
            return renderStack(viz);
          case "tree":
            return renderTree(viz);
          case "graph":
            return renderGraph(viz);
          default:
            return "";
        }
      })
      .join("");

    container.innerHTML = `<div class="viz-stack">${html}</div>`;
  }

  global.AlgoVisualizers = { render };
})(window);
