(function (global) {
  "use strict";

  const { makeArrayViz, makeConsoleViz, makeRangeStates } = global.AlgoUtils;

  global.AlgoRegistry.registerChapter({
    id: "unit-3",
    number: 3,
    title: "บทที่ 3 Brute Force & Exhaustive Search",
    shortTitle: "Unit 3: Brute Force & Sort",
    sourceFiles: [
      "บทที่ 3 Brute Force and Exhaustive Search.pdf",
      "Posttest 4: Exhaustive Search"
    ],
    scoreBadge: "Posttest 4 (4 ด่าน)",
    cheatSheet: [
      {
        title: "1. Selection Sort -> Omega(n^2) และ O(n^2) เสมอ!",
        text: "ต้องไล่หาค่าน้อยสุดในส่วนที่เหลือจนครบทุกตัวเสมอ ต่อให้เรียงมาแล้ว Best Case ก็ยังเปรียบเทียบ n(n-1)/2 ครั้ง = Omega(n^2) และ Worst Case = O(n^2)"
      },
      {
        title: "2. Bubble Sort แบบมี swapped -> Best Omega(n), Worst O(n^2)",
        text: "จุดเน้นสำคัญใน Posttest 4 ข้อ 4: ถ้าข้อมูลเรียงมาแล้ว (Best Case) รอบแรกไม่สลับเลย (swapped = False) จะ break หยุดทันทีใน n-1 ครั้ง = Omega(n) ส่วน Worst Case เรียงกลับหัว = O(n^2)",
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
    bigOGuide: {
      intro: "บทที่ 3 เน้นวิธีลองตรงไปตรงมา (Brute Force) และลองให้ครบทุกทางเลือก (Exhaustive Search) จุดสำคัญคือแยกสัญลักษณ์ O (แย่สุด), Omega (ดีสุด), Theta (เท่ากัน) และดูตัวแปรคู่ เช่น (m, n) หรือ (V, E)",
      howToFindSteps: [
        "แยกสัญลักษณ์ข้อสอบให้ขาด: O คือขอบเขตบน (Worst Case) | Omega คือขอบเขตล่าง (Best Case) | Theta คือกรณีที่ Best กับ Worst โตเท่ากัน",
        "เช็กว่ามีตัวหยุดก่อนกำหนด (Early Exit) ไหม: เช่น Bubble Sort ที่มีตัวแปร swapped จะหยุดทันทีในรอบแรกถ้าเรียงอยู่แล้ว ทำให้ Best เป็น Omega(n)",
        "ดูจำนวนตัวแปรอินพุต: ถ้ามีทั้ง Text ยาว n กับ Pattern ยาว m คำตอบจะเป็น O(mn) | ถ้าเป็นกราฟให้ดูทั้งจุดยอด V และเส้นเชื่อม E",
        "นับ Search Space สำหรับ Exhaustive Search: ถ้าเป็นสับเซตเลือก/ไม่เลือกได้ 2^n แบบ ถ้าเป็นการเรียงสับเปลี่ยนได้ n! แบบ"
      ],
      entries: [
        {
          notation: "Omega(n) / O(n^2)",
          name: "Adaptive Loop (Bubble Sort ที่มี swapped)",
          meaning: "กรณีดีสุด (เรียงแล้ว) เดินตรวจแค่ 1 รอบก็รู้และหยุดเลย (Omega(n)) แต่กรณีแย่สุด (เรียงกลับหัว) ต้องสลับซ้อน 2 ชั้น (O(n^2))",
          howToSpot: "ลูปซ้อน 2 ชั้นที่มีการตั้ง swapped = False ก่อนเข้าลูปใน แล้วเช็ก if not swapped: break หลังจบรอบนอก",
          howToCompute: "Best: ทำลูปใน n - 1 ครั้งแล้ว break -> Omega(n) | Worst: ทำ (n-1) + (n-2) + ... + 1 = n(n-1)/2 ครั้ง -> O(n^2)",
          exampleCode: "if not swapped:\n    break  # เรียงแล้วหยุดทันที -> Omega(n)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 2 bubble_sort (จุดเน้น Posttest 4 ข้อ 4)"
        },
        {
          notation: "Theta(n^2)",
          name: "Fixed Quadratic (Selection Sort)",
          meaning: "ต่อให้ข้อมูลเรียงมาสวยงามแล้ว ก็ยังต้องไล่เทียบหาค่าน้อยสุดจนจบทุกรอบ ไม่เร็วขึ้นใน Best Case",
          howToSpot: "ลูปซ้อน 2 ชั้นที่ไม่มี if/break ออกจากลูปกลางทาง (เช่น Selection Sort หา min_idx จนจบ range(i+1, n) เสมอ)",
          howToCompute: "ทั้ง Best และ Worst เปรียบเทียบ (n-1) + (n-2) + ... + 1 = n(n-1)/2 ครั้งเท่ากันเป๊ะ -> Best = Omega(n^2), Worst = O(n^2) หรือ Theta(n^2)",
          exampleCode: "for i in range(n - 1):\n    for j in range(i + 1, n):\n        if L[j] < L[min_idx]: min_idx = j",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 1 selection_sort (Posttest 4 ข้อ 1-2)"
        },
        {
          notation: "O(mn)",
          name: "Two-Variable Matching (String Matching)",
          meaning: "ขนาดงานขึ้นกับความยาวของทั้งข้อความหลัก (n) และคำค้นหา (m) คูณกัน",
          howToSpot: "มีลูปนอกเลื่อนตำแหน่งวาง i in range(n - m + 1) และลูปใน while j < m เทียบทีละตัวอักษร",
          howToCompute: "กรณีแย่สุด (เช่น Text='AAAAAAAB', Pattern='AAB') แต่ละจุดวางต้องเทียบพลาดที่ตัวสุดท้ายเสมอ: (n - m + 1) * m -> O(mn)",
          exampleCode: "for i in range(n - m + 1):\n    j = 0\n    while j < m and text[i + j] == pat[j]:\n        j += 1  # แย่สุด m รอบต่อ 1 i",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 3 string_match (Brute Force String Matching)"
        },
        {
          notation: "O(V + E)",
          name: "Graph Traversal (DFS & BFS)",
          meaning: "เดินสำรวจกราฟให้ครบทุกจุดยอด V และตรวจตามเส้นเชื่อม E ทั้งหมดอย่างละไม่เกิน 1-2 ครั้ง",
          howToSpot: "ใช้ Adjacency List เก็บเพื่อนบ้านของแต่ละโหนด โดย DFS ใช้ Stack และ BFS ใช้ Queue ร่วมกับเซต visited",
          howToCompute: "แวะทุกจุดยอดใช้ V และไล่เช็กเพื่อนบ้านตามทุกเส้นเชื่อมใช้ E -> รวมเป็น O(V + E) (ถ้าใช้ Adjacency Matrix จะเป็น O(V^2))",
          exampleCode: "while queue:\n    u = queue.pop(0)  # เยี่ยมทุกจุด V\n    for v in graph[u]: ...  # เช็กเส้น E",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 4 DFS (Stack) vs BFS (Queue)"
        },
        {
          notation: "O(2^n) / O(n!)",
          name: "Exhaustive Search (Knapsack & TSP)",
          meaning: "ลองสร้างทุกคำตอบที่เป็นไปได้แล้วเลือกคำตอบที่ดีที่สุด โตเร็วแบบเลขชี้กำลังหรือแฟกทอเรียล",
          howToSpot: "ปัญหาเลือกสับเซต (Knapsack 0/1: แต่ละชิ้นเลือก หยิบ หรือ ไม่หยิบ) หรือปัญหาจัดลำดับเส้นทางครบทุกเมือง (TSP)",
          howToCompute: "Knapsack มี 2 ทางเลือกต่อ 1 ชิ้น รวม 2 x 2 x ... x 2 = 2^n -> O(2^n) | TSP ล็อกจุดเริ่มแล้วสลับเมืองที่เหลือได้ (n-1)!/2 -> O(n!)",
          exampleCode: "# Knapsack: 2^n subsets -> O(2^n)\n# TSP: (n - 1)! // 2 tours -> O(n!)",
          chapterExample: "ตัวอย่างในบทนี้: โจทย์ Exhaustive Search (TSP & Knapsack) ในสไลด์บทที่ 3"
        }
      ]
    },
    focusPoints: [
      {
        source: "Posttest 4 — ข้อ 4",
        stageId: "u3-bubble-sort",
        topic: "Bubble Sort แบบมีตัวแปร swapped (Best vs Worst Case)",
        commonTrap: "สลับเป็น Best: Omega(n^2), Worst: O(n)",
        correctAnswer: "Best: Omega(n), Worst: O(n^2)",
        tip: "ลองสลับ Preset 'Best [0, 1, 2, 3, 4]' กับ 'Worst [4, 3, 2, 1, 0]' ในด่าน Bubble Sort แล้วดูจำนวน Ops เทียบกันจะจำแม่นทันที"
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

          steps.push({ prev: null, next: 11, ops: 0, vars: {}, visuals: [makeConsoleViz(prints)], note: "เตรียมสร้างลิสต์ L" });
          steps.push({ prev: 11, next: 12, ops: 0, vars: {}, visuals: [makeArrayViz("L", L), makeConsoleViz(prints)], note: "ได้ลิสต์ L แล้ว เรียก selection_sort(L)" });
          steps.push({ prev: 12, next: 2, ops: 0, vars: { n }, visuals: [makeArrayViz("L", L), makeConsoleViz(prints)], note: `เข้าสู่ฟังก์ชัน: ความยาวลิสต์ n = ${n}` });

          let lastLine = 2;
          for (let i = 0; i < n - 1; i++) {
            let minIdx = i;
            steps.push({
              prev: lastLine, next: 4, ops, vars: { n, i, min_idx: minIdx },
              visuals: [makeArrayViz("L", L, { [i]: ["i", "min"] }, makeRangeStates(0, i, "sorted", { [i]: "active" })), makeConsoleViz(prints)],
              note: `รอบที่ ${i + 1}: สมมติตัวน้อยสุดอยู่ที่ i = ${i} (ค่า ${L[minIdx]})`
            });
            lastLine = 4;

            for (let j = i + 1; j < n; j++) {
              ops++;
              steps.push({
                prev: lastLine, next: 6, ops, vars: { n, i, min_idx: minIdx, j },
                visuals: [makeArrayViz("L", L, { [i]: ["i"], [minIdx]: ["min"], [j]: ["j"] }, makeRangeStates(0, i, "sorted", { [minIdx]: "active", [j]: "compare" })), makeConsoleViz(prints)],
                note: `เทียบ L[${j}] (${L[j]}) < L[${minIdx}] (${L[minIdx]}) -> ${L[j] < L[minIdx] ? "จริง!" : "เท็จ"}`
              });
              if (L[j] < L[minIdx]) {
                minIdx = j;
                steps.push({
                  prev: 6, next: 7, ops, vars: { n, i, min_idx: minIdx, j },
                  visuals: [makeArrayViz("L", L, { [i]: ["i"], [minIdx]: ["min", "j"] }, makeRangeStates(0, i, "sorted", { [minIdx]: "active" })), makeConsoleViz(prints)],
                  note: `เจอตัวน้อยกว่า! ย้าย min_idx = ${minIdx} (${L[minIdx]})`
                });
                lastLine = 7;
              } else {
                lastLine = 6;
              }
            }

            const tmp = L[i];
            L[i] = L[minIdx];
            L[minIdx] = tmp;
            steps.push({
              prev: lastLine, next: 8, ops, vars: { n, i, min_idx: minIdx },
              visuals: [makeArrayViz("L", L, { [i]: ["i"], [minIdx]: ["min"] }, makeRangeStates(0, i, "sorted", { [i]: "swap", [minIdx]: "swap" })), makeConsoleViz(prints)],
              note: i === minIdx ? `ตำแหน่ง i=${i} น้อยสุดอยู่แล้ว (สลับกับตัวเอง)` : `สลับ L[${i}] กับ L[${minIdx}] -> ได้ ${L[i]} มาอยู่ช่อง ${i}`
            });

            prints.push(`[${L.join(", ")}]`);
            steps.push({
              prev: 8, next: 9, ops, vars: { n, i },
              visuals: [makeArrayViz("L", L, {}, makeRangeStates(0, i + 1, "sorted")), makeConsoleViz(prints)],
              note: `print(L) จบรอบที่ ${i + 1}`
            });
            lastLine = 9;
          }

          steps.push({
            prev: lastLine, next: 12, ops, vars: { n },
            visuals: [makeArrayViz("L", L, {}, makeRangeStates(0, n, "sorted")), makeConsoleViz(prints)],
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
        label: "ด่าน 2 — bubble_sort(L) มี swapped (Posttest 4 ข้อ 3-4 จุดเน้น!)",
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

          steps.push({ prev: null, next: 13, ops: 0, vars: {}, visuals: [makeConsoleViz(prints)], note: "เตรียมสร้างลิสต์ L" });
          steps.push({ prev: 13, next: 14, ops: 0, vars: {}, visuals: [makeArrayViz("L", L), makeConsoleViz(prints)], note: "เรียก bubble_sort(L)" });
          steps.push({ prev: 14, next: 2, ops: 0, vars: { n }, visuals: [makeArrayViz("L", L), makeConsoleViz(prints)], note: `ความยาว n = ${n}` });

          let lastLine = 2;
          for (let i = 0; i < n - 1; i++) {
            let swapped = false;
            steps.push({
              prev: lastLine, next: 4, ops, vars: { n, i, swapped: "False" },
              visuals: [makeArrayViz("L", L, {}, makeRangeStates(n - i, n, "sorted")), makeConsoleViz(prints)],
              note: `รอบที่ ${i + 1}: ตั้ง swapped = False`
            });
            lastLine = 4;

            for (let j = 0; j < n - 1 - i; j++) {
              ops++;
              const needSwap = L[j] > L[j + 1];
              steps.push({
                prev: lastLine, next: 6, ops, vars: { n, i, j, swapped: swapped ? "True" : "False" },
                visuals: [makeArrayViz("L", L, { [j]: ["j"], [j + 1]: ["j+1"] }, makeRangeStates(n - i, n, "sorted", { [j]: "compare", [j + 1]: "compare" })), makeConsoleViz(prints)],
                note: `เทียบคู่ติดกัน ${L[j]} > ${L[j + 1]} -> ${needSwap ? "สลับ!" : "ไม่ต้องสลับ"}`
              });
              if (needSwap) {
                const prevSwapped = swapped;
                const tmp = L[j];
                L[j] = L[j + 1];
                L[j + 1] = tmp;
                swapped = true;
                steps.push({
                  prev: 6, next: 7, ops, vars: { n, i, j, swapped: prevSwapped ? "True" : "False" },
                  visuals: [makeArrayViz("L", L, { [j]: ["j"], [j + 1]: ["j+1"] }, makeRangeStates(n - i, n, "sorted", { [j]: "swap", [j + 1]: "swap" })), makeConsoleViz(prints)],
                  note: `สลับค่า L[${j}] กับ L[${j + 1}]`
                });
                steps.push({
                  prev: 7, next: 8, ops, vars: { n, i, j, swapped: "True" },
                  visuals: [makeArrayViz("L", L, { [j]: ["j"], [j + 1]: ["j+1"] }, makeRangeStates(n - i, n, "sorted", { [j]: "swap", [j + 1]: "swap" })), makeConsoleViz(prints)],
                  note: "ตั้ง swapped = True"
                });
                lastLine = 8;
              } else {
                lastLine = 6;
              }
            }

            prints.push(`[${L.join(", ")}]`);
            steps.push({
              prev: lastLine, next: 9, ops, vars: { n, i, swapped: swapped ? "True" : "False" },
              visuals: [makeArrayViz("L", L, {}, makeRangeStates(n - i - 1, n, "sorted")), makeConsoleViz(prints)],
              note: `print(L) จบรอบที่ ${i + 1}`
            });
            steps.push({
              prev: 9, next: 10, ops, vars: { n, i, swapped: swapped ? "True" : "False" },
              visuals: [makeArrayViz("L", L, {}, makeRangeStates(n - i - 1, n, "sorted")), makeConsoleViz(prints)],
              note: `เช็ค if not swapped (swapped = ${swapped ? "True" : "False"})`
            });

            if (!swapped) {
              steps.push({
                prev: 10, next: 11, ops, vars: { n, i, swapped: "False" },
                visuals: [makeArrayViz("L", L, {}, makeRangeStates(0, n, "sorted")), makeConsoleViz(prints)],
                note: "swapped ยังเป็น False! แปลว่าเรียงหมดแล้ว -> break ออกทันที!"
              });
              lastLine = 11;
              break;
            }
            lastLine = 10;
          }

          steps.push({
            prev: lastLine, next: 14, ops, vars: { n },
            visuals: [makeArrayViz("L", L, {}, makeRangeStates(0, n, "sorted")), makeConsoleViz(prints)],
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
          { id: "worst", label: "Worst Case (AAAAAAAB / AAAB)", input: { text: "AAAAAAAB", pattern: "AAAB" } }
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
            `T = ${JSON.stringify(input.text)}`,
            `P = ${JSON.stringify(input.pattern)}`,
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

          steps.push({ prev: null, next: 11, ops: 0, vars: {}, note: "สร้างข้อความหลัก T" });
          steps.push({
            prev: 11, next: 12, ops: 0, vars: {},
            visuals: [makeArrayViz("T (Text)", T)],
            note: "สร้างคำค้นหา P"
          });
          steps.push({
            prev: 12, next: 13, ops: 0, vars: {},
            visuals: [makeArrayViz("T (Text)", T), makeArrayViz("P (Pattern)", P)],
            note: `เรียก string_match(T, P)`
          });
          steps.push({
            prev: 13, next: 3, ops: 0, vars: { n, m },
            visuals: [makeArrayViz("T (Text)", T), makeArrayViz("P (Pattern)", P)],
            note: `เลื่อน i ได้ตั้งแต่ 0 ถึง ${n - m}`
          });

          let foundAt = -1;
          let lastLine = 3;
          for (let i = 0; i <= n - m; i++) {
            let j = 0;
            steps.push({
              prev: lastLine, next: 4, ops, vars: { i },
              visuals: [makeArrayViz("T (Text)", T, { [i]: ["i"] }, { [i]: "active" }), makeArrayViz("P (Pattern)", P, { 0: ["j"] }, { 0: "active" })],
              note: `วาง P เริ่มเทียบที่ตำแหน่ง i = ${i} -> ตั้ง j = 0`
            });
            lastLine = 4;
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
                prev: lastLine, next: 5, ops, vars: { i, j },
                visuals: [
                  makeArrayViz("T (Text)", T, { [i]: ["i"], [i + j]: ["i+j"] }, tStates),
                  makeArrayViz("P (Pattern)", P, { [j]: ["j"] }, pStates)
                ],
                note: match
                  ? `T[${i + j}] ('${T[i + j]}') == P[${j}] ('${P[j]}') -> ตรงกัน! เลื่อน j`
                  : `T[${i + j}] ('${T[i + j]}') != P[${j}] ('${P[j]}') -> ไม่ตรง! ออกจาก while`
              });
              if (!match) {
                lastLine = 5;
                break;
              }
              j++;
              steps.push({
                prev: 5, next: 6, ops, vars: { i, j },
                visuals: [
                  makeArrayViz("T (Text)", T, { [i]: ["i"], [i + j - 1]: ["match"] }, tStates),
                  makeArrayViz("P (Pattern)", P, { [j - 1]: ["match"] }, pStates)
                ],
                note: `j เพิ่มเป็น ${j}`
              });
              lastLine = 6;
            }
            steps.push({
              prev: lastLine, next: 7, ops, vars: { i, j },
              visuals: [makeArrayViz("T (Text)", T, { [i]: ["i"] }), makeArrayViz("P (Pattern)", P)],
              note: `เช็ค if j == m (${j} == ${m})`
            });
            lastLine = 7;
            if (j === m) {
              foundAt = i;
              const tWin = makeRangeStates(i, i + m, "found");
              const pWin = makeRangeStates(0, m, "found");
              steps.push({
                prev: 7, next: 8, ops, vars: { i, j, return: i },
                visuals: [makeArrayViz("T (Text)", T, { [i]: ["match"] }, tWin), makeArrayViz("P (Pattern)", P, {}, pWin)],
                note: `j == m (${m})! พบคำที่ตำแหน่ง index ${i}`
              });
              steps.push({
                prev: 8, next: 13, ops, vars: { pos: i },
                visuals: [makeArrayViz("T (Text)", T, { [i]: ["match"] }, tWin), makeArrayViz("P (Pattern)", P, {}, pWin)],
                note: `ส่งค่า ${i} กลับไปที่ pos`
              });
              break;
            }
          }

          if (foundAt === -1) {
            steps.push({
              prev: lastLine, next: 9, ops, vars: { return: -1 },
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

          function graphViz(visited, activeId, frontier) {
            const vSet = new Set(visited);
            const fSet = new Set(frontier);
            const nodes = baseNodes.map((n) => ({
              id: n.id,
              x: n.x,
              y: n.y,
              state: n.id === activeId ? "active" : vSet.has(n.id) ? "visited" : fSet.has(n.id) ? "queued" : "default"
            }));
            const edges = baseEdges.map((e) => ({ from: e.from, to: e.to, state: "default" }));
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
            let lastLine = 12;
            while (stack.length > 0) {
              const v = stack.pop();
              ops++;
              if (!visited.includes(v)) {
                visited.push(v);
                const pushNeighbors = adj[v].filter((u) => !visited.includes(u)).slice().reverse();
                for (const u of pushNeighbors) stack.push(u);
                const nextL = pushNeighbors.length ? 8 : 3;
                steps.push({
                  prev: lastLine, next: nextL, ops, vars: { v, visited: `[${visited.join(",")}]` },
                  visuals: [
                    graphViz(visited, v, stack),
                    {
                      type: "stack", mode: "stack", title: "Stack (หลังดึง " + v + ")",
                      items: stack.map((x, idx) => ({ label: x, top: idx === stack.length - 1 }))
                    }
                  ],
                  note: pushNeighbors.length
                    ? `ดึง ${v} จากยอด Stack -> เยี่ยม ${v} แล้วดันเพื่อนบ้าน [${adj[v].join(",")}]`
                    : `ดึง ${v} จากยอด Stack -> เยี่ยม ${v} (ไม่มีเพื่อนบ้านใหม่แล้ว)`
                });
                lastLine = nextL;
              }
            }
            steps.push({
              prev: lastLine, next: 9, ops, vars: { return: `[${visited.join(",")}]` },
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
            let lastLine = 12;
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
              const nextL = added.length ? 8 : 3;
              steps.push({
                prev: lastLine, next: nextL, ops, vars: { v, visited: `[${visited.join(",")}]` },
                visuals: [
                  graphViz(visited, v, queue),
                  {
                    type: "stack", mode: "queue", title: `Queue (หลังดึงหัวแถว ${v})`,
                    items: queue.map((x, idx) => ({ label: x, top: idx === 0 }))
                  }
                ],
                note: added.length ? `ดึง ${v} ออกหัวแถว -> พบเพื่อนบ้านใหม่ [${added.join(",")}] ต่อท้าย Queue` : `ดึง ${v} ออกหัวแถว (ไม่มีเพื่อนบ้านใหม่แล้ว)`
              });
              lastLine = nextL;
            }
            steps.push({
              prev: lastLine, next: 9, ops, vars: { return: `[${visited.join(",")}]` },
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
