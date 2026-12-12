(function (global) {
  "use strict";

  function makeArrayViz(label, arr, ptrs, states) {
    return {
      type: "array",
      title: `Objects: Array ${label}`,
      items: arr.slice(),
      pointers: ptrs || {},
      states: states || {}
    };
  }

  function makeConsoleViz(lines) {
    return {
      type: "console",
      title: "Console Output (print(L))",
      lines: lines.slice()
    };
  }

  global.AlgoRegistry.registerChapter({
    id: "unit-3",
    number: 3,
    title: "บทที่ 3 Brute Force & Exhaustive Search",
    shortTitle: "Unit 3: Brute Force & Sort",
    sourceFiles: [
      "บทที่ 3 Brute Force and Exhaustive Search.pdf",
      "Posttest 4: Exhaustive Search (18/20)"
    ],
    scoreBadge: "Posttest 4: 18/20",
    cheatSheet: [
      {
        title: "1. Selection Sort -> Omega(n^2) และ O(n^2) เสมอ!",
        text: "ต้องไล่หาค่าน้อยสุดในส่วนที่เหลือจนครบทุกตัวเสมอ ต่อให้เรียงมาแล้ว Best Case ก็ยังเปรียบเทียบ n(n-1)/2 ครั้ง = Omega(n^2) และ Worst Case = O(n^2)"
      },
      {
        title: "2. Bubble Sort แบบมี swapped -> Best Omega(n), Worst O(n^2)",
        text: "จุดที่เคยพลาดใน Posttest 4 ข้อ 4: ถ้าข้อมูลเรียงมาแล้ว (Best Case) รอบแรกไม่สลับเลย (swapped = False) จะ break หยุดทันทีใน n-1 ครั้ง = Omega(n) ส่วน Worst Case เรียงกลับหัว = O(n^2)",
        code: "if not swapped: break  # Best = Omega(n)"
      },
      {
        title: "3. String Matching -> O(mn)",
        text: "เอา Pattern ยาว m ไปวางเทียบทีละตำแหน่งบน Text ยาว n (ตั้งแต่ i = 0 ถึง n - m) กรณีแย่สุดเทียบซ้ำ m ตัวทุกตำแหน่ง = O(mn)"
      },
      {
        title: "4. DFS (Stack) vs BFS (Queue) & Exhaustive Search",
        text: "DFS ลุยลึกใช้ Stack | BFS กวาดทีละชั้นใช้ Queue | TSP มีเส้นทาง (n-1)!/2 -> O(n!) และ Knapsack 2^n แบบย่อย -> O(2^n)"
      }
    ],
    mistakes: [
      {
        source: "Posttest 4 — ข้อ 4",
        stageId: "u3-bubble-sort",
        topic: "Bubble Sort แบบมีตัวแปร swapped (Best vs Worst Case)",
        wrong: "Best: Omega(n^2), Worst: O(n)",
        right: "Best: Omega(n), Worst: O(n^2)",
        tip: "จำสลับกัน! กดสลับ Preset 'Best [0,1,2,3,4]' กับ 'Worst [4,3,2,1,0]' ในด่าน Bubble Sort แล้วดูจำนวน Ops เทียบกันจะจำแม่นทันที"
      }
    ],
    stages: [
      {
        id: "u3-selection-sort",
        label: "ด่าน 1 — selection_sort(L) (Posttest 4 ข้อ 1-2)",
        posttestName: "Posttest 4 ข้อ 1: Selection Sort",
        presets: [
          { id: "posttest", label: "Posttest [5, 1, 4, 2, 8]", input: [5, 1, 4, 2, 8] },
          { id: "best", label: "Best [0, 1, 2, 3, 4]", input: [0, 1, 2, 3, 4] },
          { id: "worst", label: "Worst [4, 3, 2, 1, 0]", input: [4, 3, 2, 1, 0] }
        ],
        customInput: {
          type: "number-list",
          minLen: 2,
          maxLen: 8,
          placeholder: "เช่น 5, 1, 4, 2, 8"
        },
        getLines(arr) {
          return [
            "def selection_sort(L):",
            "    n = len(L)",
            "    for i in range(n - 1):",
            "        min_idx = i",
            "        for j in range(i + 1, n):",
            "            if L[j] < L[min_idx]:",
            "                min_idx = j",
            "        L[i], L[min_idx] = L[min_idx], L[i]",
            "        print(L)",
            "",
            `L = [${arr.join(", ")}]`,
            "selection_sort(L)"
          ];
        },
        buildTrace(inputArr) {
          const L = inputArr.slice();
          const n = L.length;
          const prints = [];
          let ops = 0;
          const steps = [];

          function sortedStates(upto, extra) {
            const s = {};
            for (let idx = 0; idx < upto; idx++) s[idx] = "sorted";
            return Object.assign(s, extra || {});
          }

          steps.push({
            prev: null, next: 11, ops: 0, vars: {},
            visuals: [makeConsoleViz(prints)],
            note: "เตรียมสร้างลิสต์ L"
          });
          steps.push({
            prev: 11, next: 12, ops: 0, vars: {},
            visuals: [makeArrayViz("L", L), makeConsoleViz(prints)],
            note: "ได้ลิสต์ L แล้ว เรียก selection_sort(L)"
          });
          steps.push({
            prev: 12, next: 2, ops: 0, vars: { n },
            visuals: [makeArrayViz("L", L), makeConsoleViz(prints)],
            note: `เข้าสู่ฟังก์ชัน: ความยาวลิสต์ n = ${n}`
          });

          for (let i = 0; i < n - 1; i++) {
            let minIdx = i;
            steps.push({
              prev: i === 0 ? 2 : 9, next: 4, ops, vars: { n, i, min_idx: minIdx },
              visuals: [makeArrayViz("L", L, { [i]: ["i", "min"] }, sortedStates(i, { [i]: "active" })), makeConsoleViz(prints)],
              note: `รอบที่ ${i + 1}: สมมติตัวน้อยสุดอยู่ที่ i = ${i} (ค่า ${L[minIdx]})`
            });

            for (let j = i + 1; j < n; j++) {
              ops++;
              steps.push({
                prev: j === i + 1 ? 4 : 6, next: 6, ops, vars: { n, i, min_idx: minIdx, j },
                visuals: [makeArrayViz("L", L, { [i]: ["i"], [minIdx]: ["min"], [j]: ["j"] }, sortedStates(i, { [minIdx]: "active", [j]: "compare" })), makeConsoleViz(prints)],
                note: `เทียบ L[${j}] (${L[j]}) < L[${minIdx}] (${L[minIdx]}) -> ${L[j] < L[minIdx] ? "จริง!" : "เท็จ"}`
              });
              if (L[j] < L[minIdx]) {
                minIdx = j;
                steps.push({
                  prev: 6, next: 7, ops, vars: { n, i, min_idx: minIdx, j },
                  visuals: [makeArrayViz("L", L, { [i]: ["i"], [minIdx]: ["min", "j"] }, sortedStates(i, { [minIdx]: "active" })), makeConsoleViz(prints)],
                  note: `เจอตัวน้อยกว่า! ย้าย min_idx = ${minIdx} (${L[minIdx]})`
                });
              }
            }

            const tmp = L[i];
            L[i] = L[minIdx];
            L[minIdx] = tmp;
            steps.push({
              prev: 7, next: 8, ops, vars: { n, i, min_idx: minIdx },
              visuals: [makeArrayViz("L", L, { [i]: ["i"], [minIdx]: ["min"] }, sortedStates(i, { [i]: "swap", [minIdx]: "swap" })), makeConsoleViz(prints)],
              note: i === minIdx ? `ตำแหน่ง i=${i} น้อยสุดอยู่แล้ว (สลับกับตัวเอง)` : `สลับ L[${i}] กับ L[${minIdx}] -> ได้ ${L[i]} มาอยู่ช่อง ${i}`
            });

            prints.push(`[${L.join(", ")}]`);
            steps.push({
              prev: 8, next: 9, ops, vars: { n, i },
              visuals: [makeArrayViz("L", L, {}, sortedStates(i + 1)), makeConsoleViz(prints)],
              note: `print(L) จบรอบที่ ${i + 1}`
            });
          }

          steps.push({
            prev: 9, next: 12, ops, vars: { n },
            visuals: [makeArrayViz("L", L, {}, sortedStates(n)), makeConsoleViz(prints)],
            note: `เรียงเสร็จสมบูรณ์! รวมเปรียบเทียบ ${ops} ครั้ง (เท่ากันทั้ง Best และ Worst)`
          });
          return { steps, summaryText: `n=${n} เปรียบเทียบ ${ops} ครั้งเสมอ` };
        },
        quiz: {
          prompt: "Selection Sort มีประสิทธิภาพ Best Case และ Worst Case เป็นเท่าใด?",
          options: [
            "Best: Omega(n), Worst: O(n^2)",
            "Best: Omega(n^2), Worst: O(n^2)",
            "Best: Omega(1), Worst: O(n)",
            "Best: Omega(nlogn), Worst: O(n^2)"
          ],
          answer: "Best: Omega(n^2), Worst: O(n^2)",
          explain: "Selection Sort ไม่มีตัวหยุดกลางทาง ต่อให้ข้อมูลเรียงอยู่แล้วก็ต้องวนหา min_idx ครบ n(n-1)/2 ครั้งเสมอ"
        }
      },
      {
        id: "u3-bubble-sort",
        label: "ด่าน 2 — bubble_sort(L) มี swapped (Posttest 4 ข้อ 3-4 เคยพลาด!)",
        posttestName: "Posttest 4 ข้อ 3-4: Bubble Sort (Early Exit)",
        presets: [
          { id: "posttest", label: "Posttest [5, 1, 4, 2, 8]", input: [5, 1, 4, 2, 8] },
          { id: "best", label: "Best [0, 1, 2, 3, 4]", input: [0, 1, 2, 3, 4] },
          { id: "worst", label: "Worst [4, 3, 2, 1, 0]", input: [4, 3, 2, 1, 0] }
        ],
        customInput: {
          type: "number-list",
          minLen: 2,
          maxLen: 8,
          placeholder: "เช่น 5, 1, 4, 2, 8"
        },
        getLines(arr) {
          return [
            "def bubble_sort(L):",
            "    n = len(L)",
            "    for i in range(n - 1):",
            "        swapped = False",
            "        for j in range(n - 1 - i):",
            "            if L[j] > L[j + 1]:",
            "                L[j], L[j + 1] = L[j + 1], L[j]",
            "                swapped = True",
            "        print(L)",
            "        if not swapped:",
            "            break",
            "",
            `L = [${arr.join(", ")}]`,
            "bubble_sort(L)"
          ];
        },
        buildTrace(inputArr) {
          const L = inputArr.slice();
          const n = L.length;
          const prints = [];
          let ops = 0;
          const steps = [];

          function tailSortedStates(i, extra) {
            const s = {};
            for (let idx = n - i; idx < n; idx++) s[idx] = "sorted";
            return Object.assign(s, extra || {});
          }

          steps.push({ prev: null, next: 13, ops: 0, vars: {}, visuals: [makeConsoleViz(prints)], note: "เตรียมสร้างลิสต์ L" });
          steps.push({ prev: 13, next: 14, ops: 0, vars: {}, visuals: [makeArrayViz("L", L), makeConsoleViz(prints)], note: "เรียก bubble_sort(L)" });
          steps.push({ prev: 14, next: 2, ops: 0, vars: { n }, visuals: [makeArrayViz("L", L), makeConsoleViz(prints)], note: `ความยาว n = ${n}` });

          for (let i = 0; i < n - 1; i++) {
            let swapped = false;
            steps.push({
              prev: i === 0 ? 2 : 10, next: 4, ops, vars: { n, i, swapped: "False" },
              visuals: [makeArrayViz("L", L, {}, tailSortedStates(i)), makeConsoleViz(prints)],
              note: `รอบที่ ${i + 1}: ตั้ง swapped = False`
            });

            for (let j = 0; j < n - 1 - i; j++) {
              ops++;
              const needSwap = L[j] > L[j + 1];
              steps.push({
                prev: j === 0 ? 4 : 6, next: 6, ops, vars: { n, i, j, swapped: swapped ? "True" : "False" },
                visuals: [makeArrayViz("L", L, { [j]: ["j"], [j + 1]: ["j+1"] }, tailSortedStates(i, { [j]: "compare", [j + 1]: "compare" })), makeConsoleViz(prints)],
                note: `เทียบคู่ติดกัน ${L[j]} > ${L[j + 1]} -> ${needSwap ? "สลับ!" : "ไม่ต้องสลับ"}`
              });
              if (needSwap) {
                const tmp = L[j];
                L[j] = L[j + 1];
                L[j + 1] = tmp;
                swapped = true;
                steps.push({
                  prev: 6, next: 8, ops, vars: { n, i, j, swapped: "True" },
                  visuals: [makeArrayViz("L", L, { [j]: ["j"], [j + 1]: ["j+1"] }, tailSortedStates(i, { [j]: "swap", [j + 1]: "swap" })), makeConsoleViz(prints)],
                  note: `สลับแล้วและตั้ง swapped = True`
                });
              }
            }

            prints.push(`[${L.join(", ")}]`);
            steps.push({
              prev: 8, next: 9, ops, vars: { n, i, swapped: swapped ? "True" : "False" },
              visuals: [makeArrayViz("L", L, {}, tailSortedStates(i + 1)), makeConsoleViz(prints)],
              note: `print(L) จบรอบที่ ${i + 1}`
            });

            if (!swapped) {
              steps.push({
                prev: 9, next: 11, ops, vars: { n, i, swapped: "False" },
                visuals: [makeArrayViz("L", L, {}, tailSortedStates(n)), makeConsoleViz(prints)],
                note: `swapped ยังเป็น False! แปลว่าเรียงหมดแล้ว -> break ออกทันที!`
              });
              break;
            }
          }

          steps.push({
            prev: 11, next: 14, ops, vars: { n },
            visuals: [makeArrayViz("L", L, {}, tailSortedStates(n)), makeConsoleViz(prints)],
            note: `จบการทำงาน! เปรียบเทียบไปทั้งหมด ${ops} ครั้ง`
          });
          return { steps, summaryText: `n=${n} เปรียบเทียบ ${ops} ครั้ง` };
        },
        quiz: {
          prompt: "Bubble Sort ที่มีตัวเช็ค if not swapped: break มี Best Case และ Worst Case เป็นเท่าใด?",
          options: [
            "Best: Omega(n^2), Worst: O(n)",
            "Best: Omega(n), Worst: O(n^2)",
            "Best: Omega(1), Worst: O(n^2)",
            "Best: Omega(n), Worst: O(n)"
          ],
          answer: "Best: Omega(n), Worst: O(n^2)",
          explain: "Best Case (เรียงมาแล้ว) ตรวจรอบแรกไม่มีการสลับเลยก็ break ออกใน n-1 ครั้ง = Omega(n) | Worst Case (กลับหัว) = O(n^2)"
        }
      },
      {
        id: "u3-string-match",
        label: "ด่าน 3 — Brute Force String Matching",
        posttestName: "บทที่ 3: BruteForceStringMatch",
        presets: [
          { id: "found", label: "พบคำ (NOBODY / NOT)", input: { text: "NOBODY_NOTICED", pattern: "NOT" } },
          { id: "worst", label: "Worst Case (AAAAAB / AAB)", input: { text: "AAAAAAAB", pattern: "AAAB" } }
        ],
        customInput: {
          type: "text-pattern",
          mainLabel: "Text (T):",
          extraLabel: "Pattern (P):",
          placeholder: "เช่น ALGORITHMS",
          extraPlaceholder: "เช่น RIT"
        },
        getLines(input) {
          return [
            "def string_match(T, P):",
            "    n, m = len(T), len(P)",
            "    for i in range(n - m + 1):",
            "        j = 0",
            "        while j < m and P[j] == T[i + j]:",
            "            j += 1",
            "        if j == m:",
            "            return i",
            "    return -1",
            "",
            `T = "${input.text}"`,
            `P = "${input.pattern}"`,
            "pos = string_match(T, P)"
          ];
        },
        buildTrace({ text, pattern }) {
          const T = text.split("");
          const P = pattern.split("");
          const n = T.length;
          const m = P.length;
          let ops = 0;
          const steps = [];

          steps.push({ prev: null, next: 11, ops: 0, vars: {}, note: "สร้างข้อความหลัก T และคำค้นหา P" });
          steps.push({
            prev: 12, next: 13, ops: 0, vars: {},
            visuals: [makeArrayViz("T (Text)", T), makeArrayViz("P (Pattern)", P)],
            note: `เรียก string_match("${text}", "${pattern}")`
          });
          steps.push({
            prev: 13, next: 3, ops: 0, vars: { n, m },
            visuals: [makeArrayViz("T (Text)", T), makeArrayViz("P (Pattern)", P)],
            note: `เลื่อน i ได้ตั้งแต่ 0 ถึง ${n - m}`
          });

          let foundAt = -1;
          for (let i = 0; i <= n - m; i++) {
            let j = 0;
            steps.push({
              prev: i === 0 ? 3 : 5, next: 5, ops, vars: { i, j },
              visuals: [makeArrayViz("T (Text)", T, { [i]: ["i"] }, { [i]: "active" }), makeArrayViz("P (Pattern)", P, { 0: ["j"] }, { 0: "active" })],
              note: `วาง P เริ่มเทียบที่ตำแหน่ง i = ${i}`
            });
            while (j < m) {
              ops++;
              const match = P[j] === T[i + j];
              const tStates = {};
              const pStates = {};
              for (let k = 0; k < j; k++) {
                tStates[i + k] = "found";
                pStates[k] = "found";
              }
              tStates[i + j] = match ? "found" : "swap";
              pStates[j] = match ? "found" : "swap";

              steps.push({
                prev: 5, next: match ? 6 : 7, ops, vars: { i, j },
                visuals: [
                  makeArrayViz("T (Text)", T, { [i]: ["i"], [i + j]: ["i+j"] }, tStates),
                  makeArrayViz("P (Pattern)", P, { [j]: ["j"] }, pStates)
                ],
                note: match
                  ? `T[${i + j}] ('${T[i + j]}') == P[${j}] ('${P[j]}') -> ตรงกัน! เลื่อน j`
                  : `T[${i + j}] ('${T[i + j]}') != P[${j}] ('${P[j]}') -> ไม่ตรง! เลื่อน i ช่องถัดไป`
              });
              if (!match) break;
              j++;
            }
            if (j === m) {
              foundAt = i;
              const tWin = {};
              const pWin = {};
              for (let k = 0; k < m; k++) {
                tWin[i + k] = "found";
                pWin[k] = "found";
              }
              steps.push({
                prev: 7, next: 8, ops, vars: { i, j, return: i },
                visuals: [makeArrayViz("T (Text)", T, { [i]: ["match"] }, tWin), makeArrayViz("P (Pattern)", P, {}, pWin)],
                note: `j == m (${m})! พบคำที่ตำแหน่ง index ${i}`
              });
              break;
            }
          }

          if (foundAt === -1) {
            steps.push({
              prev: 7, next: 9, ops, vars: { return: -1 },
              visuals: [makeArrayViz("T (Text)", T), makeArrayViz("P (Pattern)", P)],
              note: `ไม่พบ Pattern ใน Text -> คืน -1 (เทียบไป ${ops} ครั้ง)`
            });
          }

          return { steps, summaryText: `n=${n}, m=${m} เทียบตัวอักษร ${ops} ครั้ง` };
        },
        quiz: {
          prompt: "Worst Case ของ Brute Force String Matching (ข้อความยาว n, คำค้นยาว m) คือเท่าใด?",
          options: ["O(n)", "O(m)", "O(mn)", "O(n^2)"],
          answer: "O(mn)",
          explain: "วางเทียบได้ประมาณ n ตำแหน่ง และแต่ละตำแหน่งอาจเทียบลึกสุด m ตัวอักษร (เช่น 'AAAAAB' กับ 'AAB') จึงเป็น O(mn)"
        }
      },
      {
        id: "u3-dfs-bfs",
        label: "ด่าน 4 — DFS (Stack) vs BFS (Queue) บนกราฟ",
        posttestName: "บทที่ 3: Graph Traversal (DFS & BFS)",
        presets: [
          { id: "dfs", label: "DFS (ใช้ Stack - ลุยลึก)", input: "DFS" },
          { id: "bfs", label: "BFS (ใช้ Queue - กวาดทีละชั้น)", input: "BFS" }
        ],
        customInput: null,
        getLines(mode) {
          if (mode === "DFS") {
            return [
              "def dfs(graph, start):",
              "    visited, stack = [], [start]",
              "    while stack:",
              "        v = stack.pop()",
              "        if v not in visited:",
              "            visited.append(v)",
              "            for u in reversed(graph[v]):",
              "                if u not in visited: stack.append(u)",
              "    return visited",
              "",
              'G = {"A":["B","C"], "B":["D","E"], "C":["E"], "D":[], "E":[]}',
              'order = dfs(G, "A")'
            ];
          }
          return [
            "def bfs(graph, start):",
            "    visited, queue = [start], [start]",
            "    while queue:",
            "        v = queue.pop(0)",
            "        for u in graph[v]:",
            "            if u not in visited:",
            "                visited.append(u)",
            "                queue.append(u)",
            "    return visited",
            "",
            'G = {"A":["B","C"], "B":["D","E"], "C":["E"], "D":[], "E":[]}',
            'order = bfs(G, "A")'
          ];
        },
        buildTrace(mode) {
          const baseNodes = [
            { id: "A", x: 170, y: 34 },
            { id: "B", x: 95, y: 98 },
            { id: "C", x: 245, y: 98 },
            { id: "D", x: 55, y: 162 },
            { id: "E", x: 170, y: 162 }
          ];
          const baseEdges = [
            { from: "A", to: "B" },
            { from: "A", to: "C" },
            { from: "B", to: "D" },
            { from: "B", to: "E" },
            { from: "C", to: "E" }
          ];
          const adj = { A: ["B", "C"], B: ["D", "E"], C: ["E"], D: [], E: [] };

          function graphViz(visited, activeId, frontier, activeEdge) {
            const vSet = new Set(visited);
            const fSet = new Set(frontier);
            const nodes = baseNodes.map((n) => ({
              id: n.id,
              x: n.x,
              y: n.y,
              state: n.id === activeId ? "active" : vSet.has(n.id) ? "visited" : fSet.has(n.id) ? "queued" : "default"
            }));
            const edges = baseEdges.map((e) => ({
              from: e.from,
              to: e.to,
              state: activeEdge && ((activeEdge[0] === e.from && activeEdge[1] === e.to) || (activeEdge[0] === e.to && activeEdge[1] === e.from)) ? "active" : "default"
            }));
            return { type: "graph", title: `Graph (${mode})`, directed: false, width: 340, height: 195, nodes, edges, order: visited.slice() };
          }

          const steps = [];
          let ops = 0;

          if (mode === "DFS") {
            const visited = [];
            const stack = ["A"];
            steps.push({
              prev: null, next: 12, ops: 0, vars: {},
              visuals: [graphViz(visited, null, stack), { type: "stack", mode: "stack", title: "Stack (LIFO)", items: [{ label: "A", top: true }] }],
              note: 'สร้างกราฟ G และเรียก dfs(G, "A")'
            });
            while (stack.length > 0) {
              const v = stack.pop();
              ops++;
              if (!visited.includes(v)) {
                visited.push(v);
                const pushNeighbors = adj[v].filter((u) => !visited.includes(u)).slice().reverse();
                for (const u of pushNeighbors) stack.push(u);
                steps.push({
                  prev: 4, next: 6, ops, vars: { v, visited: `[${visited.join(",")}]` },
                  visuals: [
                    graphViz(visited, v, stack),
                    {
                      type: "stack", mode: "stack", title: "Stack (หลังดึง " + v + " แล้วดันเพื่อนบ้าน)",
                      items: stack.map((x, idx) => ({ label: x, top: idx === stack.length - 1 }))
                    }
                  ],
                  note: `ดึง ${v} จากยอด Stack -> เยี่ยม ${v} แล้วดันเพื่อนบ้าน [${adj[v].join(",")}]`
                });
              }
            }
            steps.push({
              prev: 9, next: 12, ops, vars: { return: `[${visited.join(",")}]` },
              visuals: [graphViz(visited, null, []), { type: "stack", mode: "stack", title: "Stack (ว่างแล้ว)", items: [] }],
              note: `DFS เสร็จสิ้น! ลำดับคือ ${visited.join(" -> ")} (ลุยลึกทาง B ก่อนค่อยกลับมา C)`
            });
          } else {
            const visited = ["A"];
            const queue = ["A"];
            steps.push({
              prev: null, next: 12, ops: 0, vars: {},
              visuals: [graphViz(visited, "A", queue), { type: "stack", mode: "queue", title: "Queue (FIFO)", items: [{ label: "A", top: true }] }],
              note: 'สร้างกราฟ G และเรียก bfs(G, "A") โดยใส่ A เข้า Queue'
            });
            while (queue.length > 0) {
              const v = queue.shift();
              ops++;
              const added = [];
              for (const u of adj[v]) {
                if (!visited.includes(u)) {
                  visited.push(u);
                  queue.push(u);
                  added.push(u);
                }
              }
              steps.push({
                prev: 4, next: 8, ops, vars: { v, visited: `[${visited.join(",")}]` },
                visuals: [
                  graphViz(visited, v, queue),
                  {
                    type: "stack", mode: "queue", title: `Queue (หลังดึงหัวแถว ${v})`,
                    items: queue.map((x, idx) => ({ label: x, top: idx === 0 }))
                  }
                ],
                note: added.length ? `ดึง ${v} ออกหัวแถว -> พบเพื่อนบ้านใหม่ [${added.join(",")}] ต่อท้าย Queue` : `ดึง ${v} ออกหัวแถว (ไม่มีเพื่อนบ้านใหม่แล้ว)`
              });
            }
            steps.push({
              prev: 9, next: 12, ops, vars: { return: `[${visited.join(",")}]` },
              visuals: [graphViz(visited, null, []), { type: "stack", mode: "queue", title: "Queue (ว่างแล้ว)", items: [] }],
              note: `BFS เสร็จสิ้น! ลำดับคือ ${visited.join(" -> ")} (กวาดครบชั้น B, C ก่อนค่อยลง D, E)`
            });
          }
          return { steps, summaryText: `${mode} เดินครบ 5 จุด` };
        },
        quiz: {
          prompt: "โครงสร้างข้อมูลที่ใช้ใน DFS และ BFS คืออะไรตามลำดับ?",
          options: [
            "DFS ใช้ Queue / BFS ใช้ Stack",
            "DFS ใช้ Stack / BFS ใช้ Queue",
            "ทั้งคู่ใช้ Stack",
            "ทั้งคู่ใช้ Array เรียงลำดับ"
          ],
          answer: "DFS ใช้ Stack / BFS ใช้ Queue",
          explain: "DFS ลุยลึกใช้ Stack (เข้าหลังออกก่อน) ส่วน BFS กวาดทีละชั้นใช้ Queue (เข้าก่อนออกก่อน)"
        }
      }
    ]
  });
})(window);
