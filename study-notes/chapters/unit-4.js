(function (global) {
  "use strict";

  const { makeArrayViz, makeConsoleViz, makeRangeStates } = global.AlgoUtils;

  global.AlgoRegistry.registerChapter({
    id: "unit-4",
    number: 4,
    title: "บทที่ 4 Decrease-and-Conquer",
    shortTitle: "Unit 4: Decrease & Conquer",
    sourceFiles: [
      "บทที่ 4 Decrease-and-Conquer.pdf",
      "Exercise 3: Decrease-and-Conquer"
    ],
    scoreBadge: "Exercise 3 (4 ด่าน)",
    cheatSheet: [
      {
        title: "1. Decrease-and-Conquer มี 3 แบบ",
        text: "ลดทีละค่าคงที่ (Insertion Sort, a^n), ลดทีละตัวคูณคงที่ (Binary Search ตัดครึ่ง n/2), และลดขนาดไม่คงที่ (Euclid GCD, BST)"
      },
      {
        title: "2. Binary Search (Iterative vs Recursive) -> O(logn)",
        text: "ต้องเป็นลิสต์ที่เรียงลำดับแล้วเท่านั้น! ทุกครั้งที่เทียบ mid ถ้าไม่เจอจะตัดทิ้งครึ่งซ้ายหรือครึ่งขวาทั้งแผง จึงเหลือแค่ log2(n) รอบ",
        code: "mid = (low + high) // 2"
      },
      {
        title: "3. Insertion Sort -> Best Omega(n), Worst O(n^2)",
        text: "หยิบตัว key มาแทรกเข้าช่วงซ้ายที่เรียงแล้ว: ถ้าเรียงมาแล้ว (Best) ไม่เข้า while เลย = Omega(n) | ถ้ากลับหัว (Worst) เลื่อนขวาทุกตัว = O(n^2)"
      },
      {
        title: "4. Topological Sort (บนกราฟ DAG ไม่มีวงจร)",
        text: "ทำได้ 2 วิธี: (1) ตัดจุดที่เส้นเข้าเป็น 0 (in-degree = 0) ทีละจุด หรือ (2) เรียงกลับหลังลำดับ pop-off ของ DFS"
      }
    ],
    bigOGuide: {
      intro: "บทที่ 4 (Decrease-and-Conquer) ลดปัญหาใหญ่ให้เล็กลงทีละส่วนก่อนแก้: ถ้าลดทีละค่าคงที่ (เช่น Insertion Sort ลดทีละ 1) มักได้ O(n^2) ในกรณีแย่สุด แต่ถ้าลดทีละตัวคูณคงที่ (เช่น Binary Search ตัดทิ้งครึ่งหนึ่ง) จะได้ O(logn)",
      howToFindSteps: [
        "แยกรูปแบบการลดขนาด: ลดทีละ 1 (n - 1) จำนวนชั้นเป็น n | ลดทีละครึ่ง (n // 2) จำนวนชั้นเป็น log2(n)",
        "เทียบ Time vs Space ระหว่าง Loop กับ Recursive: แม้เวลาทำงาน Big-O จะเท่ากัน แต่ Recursive กินหน่วยความจำ Call Stack เพิ่มตามความลึกที่เรียกซ้ำ",
        "ดูเงื่อนไข while ใน Insertion Sort: Best Case ไม่เข้า while เลยทำแค่ n-1 รอบ (Omega(n)) ส่วน Worst Case ถอยหลังจนสุด (O(n^2))",
        "นับจุด V และเส้น E ใน Topological Sort: ตัดจุดเข้าเป็นศูนย์ V จุด และลดค่าเข้าเพื่อนบ้านรวม E เส้น = O(V + E)"
      ],
      entries: [
        {
          notation: "O(logn)",
          name: "Decrease by Constant Factor (Binary Search)",
          meaning: "ข้อมูลต้องเรียงแล้ว ทุกการเทียบตรงกลาง mid 1 ครั้ง จะตัดข้อมูลฝั่งที่ไม่ใช่ออกทั้งครึ่งหนึ่งทันที",
          howToSpot: "กำหนด low, high, mid = (low + high) // 2 แล้วปรับ low = mid + 1 หรือ high = mid - 1 (ช่วงค้นหาหดลงครึ่งต่อครึ่ง)",
          howToCompute: "T(n) = T(n/2) + 1 -> พื้นที่ค้นหาจาก n -> n/2 -> n/4 -> ... -> 1 ใช้ทั้งหมดไม่เกิน log2(n) + 1 ครั้ง -> O(logn)",
          exampleCode: "mid = (low + high) // 2\nif data[mid] < target:\n    low = mid + 1  # ตัดครึ่งซ้ายทิ้ง",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 1-2 Binary Search (Iterative & Recursive)"
        },
        {
          notation: "Space: O(1) vs O(logn)",
          name: "Loop vs Recursive Space Complexity",
          meaning: "ความแตกต่างสำคัญที่ชอบออกสอบ: เวลาของ Binary Search เป็น O(logn) ทั้งคู่ แต่พื้นที่หน่วยความจำ (Space) ไม่เท่ากัน",
          howToSpot: "ดูว่าโค้ดใช้ while low <= high (ตัวแปรชุดเดียวทับที่เดิม) หรือเรียก binary_search(..., low, mid-1) ซ้อนฟังก์ชัน",
          howToCompute: "แบบ Loop มีตัวแปรแค่ low, high, mid คงที่ -> Space = O(1) | แบบ Recursive เปิด Frame บน Call Stack ลึก log2(n) ชั้น -> Space = O(logn)",
          exampleCode: "return binary_search(data, target, mid + 1, high)\n# เปิด Frame ซ้อนลึก log2(n) ชั้น",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 1 และ ด่าน 2 (Exercise 3 ข้อ 1-2 — จุดเน้น!)"
        },
        {
          notation: "Omega(n) / O(n^2)",
          name: "Decrease by One (Insertion Sort)",
          meaning: "หยิบตัวที่ i ไปแทรกในโซนซ้ายที่เรียงแล้ว ถ้าเรียงมาดีอยู่แล้วไม่ต้องเลื่อนเลย (Omega(n)) ถ้าเรียงกลับหัวต้องเลื่อนทุกตัว (O(n^2))",
          howToSpot: "for i in range(1, n) ครอบ while j >= 0 and L[j] > key: เลื่อน L[j+1] = L[j]",
          howToCompute: "Best (เรียงแล้ว): while เป็นเท็จทุกครั้ง ทำ n-1 รอบ -> Omega(n) | Worst (เรียงกลับ): เลื่อน 1+2+...+(n-1) = n(n-1)/2 ครั้ง -> O(n^2)",
          exampleCode: "while j >= 0 and L[j] > key:\n    L[j + 1] = L[j]\n    j -= 1  # Best 0 รอบ, Worst i รอบ",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 3 insertion_sort (Exercise 3 ข้อ 3)"
        },
        {
          notation: "O(V + E)",
          name: "Topological Sort (บนกราฟ DAG)",
          meaning: "เรียงลำดับงานตามเงื่อนไขก่อนหลังบนกราฟมีทิศทางที่ไม่มีวงจร ใช้เวลาเป็นเชิงเส้นตามขนาดกราฟ",
          howToSpot: "ใช้ Queue (หรือ Stack ของ DFS) เก็บจุดที่ in-degree == 0 แล้วดึงออกทีละจุดพร้อมลด in-degree ของปลายทาง",
          howToCompute: "แต่ละจุด V เข้าและออกจาก Queue 1 ครั้ง และเส้นเชื่อม E แต่ละเส้นถูกลด degree เพียง 1 ครั้ง -> O(V + E)",
          exampleCode: "for v in adj[u]:\n    indegree[v] -= 1\n    if indegree[v] == 0: queue.append(v)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 4 Topological Sort (กราฟ C1..C5)"
        }
      ]
    },
    focusPoints: [
      {
        source: "Exercise 3 — Binary Search",
        stageId: "u4-binary-rec",
        topic: "พื้นที่ Call Stack ของ Binary Search แบบ Loop vs Recursive",
        commonTrap: "คิดว่าทั้งคู่ใช้ Space O(1) เท่ากัน",
        correctAnswer: "Loop: O(1) / Recursive: O(logn)",
        tip: "เวลาทำงานเป็น O(logn) ทั้งคู่ แต่แบบ Recursive ต้องเปิด Stack Frame ซ้อนกันลึกสุด log2(n) ชั้น"
      }
    ],
    stages: [
      {
        id: "u4-binary-iter",
        label: "ด่าน 1 — binary_search_iterative (Exercise 3 ข้อ 1)",
        posttestName: "Exercise 3 ข้อ 1: Binary Search (Iterative)",
        presets: [
          { id: "found", label: "หาเจอ (target = 7)", input: { data: [1, 3, 5, 7, 9, 11, 13], target: 7 } },
          { id: "miss", label: "หาไม่เจอ (target = 8)", input: { data: [1, 3, 5, 7, 9, 11, 13], target: 8 } }
        ],
        customInput: {
          type: "sorted-list-target",
          minLen: 2,
          maxLen: 10,
          mainLabel: "ลิสต์ (เรียงอัตโนมัติ):",
          extraLabel: "target:",
          placeholder: "เช่น 1, 3, 5, 7, 9, 11",
          extraPlaceholder: "เช่น 7"
        },
        getLines({ data, target }) {
          return [
            "def binary_search_iterative(data, target):",
            "    low = 0",
            "    high = len(data) - 1",
            "    while low <= high:",
            "        mid = (low + high) // 2",
            "        if data[mid] == target:",
            "            return True",
            "        elif data[mid] < target:",
            "            low = mid + 1",
            "        else:",
            "            high = mid - 1",
            "    return False",
            "",
            `data = [${data.join(", ")}]`,
            `ans = binary_search_iterative(data, ${target})`
          ];
        },
        buildTrace({ data, target }) {
          const n = data.length;
          let low = 0;
          let high = n - 1;
          let ops = 0;
          const steps = [];

          function windowStates(lo, hi, extra) {
            const s = {};
            for (let idx = 0; idx < n; idx++) if (idx < lo || idx > hi) s[idx] = "eliminated";
            return Object.assign(s, extra || {});
          }

          steps.push({ prev: null, next: 14, ops: 0, vars: {}, note: `สร้างลิสต์ที่เรียงแล้ว data (ความยาว ${n})` });
          steps.push({
            prev: 14, next: 15, ops: 0, vars: {},
            visuals: [makeArrayViz("data", data)],
            note: `เรียก binary_search_iterative(data, ${target})`
          });
          steps.push({
            prev: 15, next: 2, ops: 0, vars: { target, low, high },
            visuals: [makeArrayViz("data", data, { [low]: ["low"], [high]: ["high"] }, windowStates(low, high))],
            note: `กำหนดขอบเขตเริ่มต้น low = 0, high = ${high}`
          });

          let found = false;
          let lastLine = 2;
          while (low <= high) {
            const mid = Math.floor((low + high) / 2);
            ops++;
            const ptrs = {};
            ptrs[low] = (ptrs[low] || []).concat("low");
            ptrs[mid] = (ptrs[mid] || []).concat("mid");
            ptrs[high] = (ptrs[high] || []).concat("high");

            steps.push({
              prev: lastLine, next: 5, ops, vars: { target, low, mid, high },
              visuals: [makeArrayViz("data", data, ptrs, windowStates(low, high, { [mid]: "compare" }))],
              note: `จุดกึ่งกลาง mid = (${low}+${high})//2 = ${mid} -> เช็ค data[${mid}] = ${data[mid]}`
            });

            if (data[mid] === target) {
              found = true;
              steps.push({
                prev: 5, next: 7, ops, vars: { target, low, mid, high, return: "True" },
                visuals: [makeArrayViz("data", data, ptrs, windowStates(low, high, { [mid]: "found" }))],
                note: `เจอแล้ว! data[${mid}] == ${target} -> คืน True (ค้นแค่ ${ops} ครั้ง)`
              });
              lastLine = 7;
              break;
            } else if (data[mid] < target) {
              low = mid + 1;
              steps.push({
                prev: 5, next: 9, ops, vars: { target, low, mid, high },
                visuals: [makeArrayViz("data", data, {}, windowStates(low, high))],
                note: `${data[mid]} < ${target} -> ตัดครึ่งซ้ายทิ้งทั้งหมด! เลื่อน low = ${low}`
              });
              lastLine = 9;
            } else {
              high = mid - 1;
              steps.push({
                prev: 5, next: 11, ops, vars: { target, low, mid, high },
                visuals: [makeArrayViz("data", data, {}, windowStates(low, high))],
                note: `${data[mid]} > ${target} -> ตัดครึ่งขวาทิ้งทั้งหมด! เลื่อน high = ${high}`
              });
              lastLine = 11;
            }
          }

          if (!found) {
            steps.push({
              prev: lastLine, next: 12, ops, vars: { target, low, high, return: "False" },
              visuals: [makeArrayViz("data", data, {}, windowStates(1, 0))],
              note: `low (${low}) > high (${high}) แปลว่าไม่เหลือช่วงค้นหา -> คืน False`
            });
          }

          return { steps, summaryText: `n=${n} ตัดครึ่งเช็คไป ${ops} ครั้ง` };
        },
        quiz: {
          prompt: "Binary Search แบบ Loop ใช้เวลาค้นหาในลิสต์ขนาด n (กรณีแย่สุด) เท่าใด?",
          options: ["O(1)", "O(logn)", "O(n)", "O(nlogn)"],
          answer: "O(logn)",
          explain: "ทุก 1 การเปรียบเทียบจะตัดข้อมูลทิ้งครึ่งหนึ่งเสมอ จึงใช้เวลาเพียง O(logn)"
        }
      },
      {
        id: "u4-binary-rec",
        label: "ด่าน 2 — binary_search แบบ Recursive (Exercise 3 ข้อ 2)",
        posttestName: "Exercise 3 ข้อ 2: Binary Search (Recursive)",
        presets: [
          { id: "found", label: "หาเจอ (target = 11)", input: { data: [1, 3, 5, 7, 9, 11, 13], target: 11 } },
          { id: "miss", label: "หาไม่เจอ (target = 0)", input: { data: [1, 3, 5, 7, 9, 11, 13], target: 0 } }
        ],
        customInput: {
          type: "sorted-list-target",
          minLen: 2,
          maxLen: 10,
          mainLabel: "ลิสต์ (เรียงอัตโนมัติ):",
          extraLabel: "target:",
          placeholder: "เช่น 1, 3, 5, 7, 9, 11",
          extraPlaceholder: "เช่น 11"
        },
        getLines({ data, target }) {
          return [
            "def binary_search(data, target, low, high):",
            "    if low > high:",
            "        return False",
            "    mid = (low + high) // 2",
            "    if data[mid] == target:",
            "        return True",
            "    elif data[mid] < target:",
            "        return binary_search(data, target, mid + 1, high)",
            "    else:",
            "        return binary_search(data, target, low, mid - 1)",
            "",
            `data = [${data.join(", ")}]`,
            `ans = binary_search(data, ${target}, 0, len(data) - 1)`
          ];
        },
        buildTrace({ data, target }) {
          const n = data.length;
          const steps = [];
          const stack = [];
          let ops = 0;

          function stackViz(retVal) {
            return {
              type: "stack",
              mode: "stack",
              title: `Call Stack (ลึก ${stack.length} ชั้น)`,
              items: stack.map((f, idx) => ({
                label: `bs(..., low=${f.low}, high=${f.high})`,
                top: idx === stack.length - 1,
                returning: idx === stack.length - 1 && retVal !== undefined,
                meta: idx === stack.length - 1 && retVal !== undefined ? `คืน ${retVal}` : ""
              }))
            };
          }

          function windowStates(lo, hi, extra) {
            const s = {};
            for (let idx = 0; idx < n; idx++) if (idx < lo || idx > hi) s[idx] = "eliminated";
            return Object.assign(s, extra || {});
          }

          steps.push({ prev: null, next: 12, ops: 0, vars: {}, note: `สร้างลิสต์ data ขนาด ${n}` });
          steps.push({
            prev: 12, next: 13, ops: 0, vars: {},
            visuals: [makeArrayViz("data", data)],
            note: `เรียก binary_search(data, ${target}, 0, ${n - 1})`
          });

          function recurse(low, high, fromLine) {
            stack.push({ low, high });
            if (low > high) {
              steps.push({
                prev: fromLine, next: 3, ops, vars: { low, high, return: "False" },
                visuals: [makeArrayViz("data", data, {}, windowStates(1, 0)), stackViz("False")],
                note: `Base Case: low (${low}) > high (${high}) -> คืน False`
              });
              return false;
            }
            const mid = Math.floor((low + high) / 2);
            ops++;
            const ptrs = {};
            ptrs[low] = (ptrs[low] || []).concat("low");
            ptrs[mid] = (ptrs[mid] || []).concat("mid");
            ptrs[high] = (ptrs[high] || []).concat("high");

            steps.push({
              prev: fromLine, next: 5, ops, vars: { low, mid, high },
              visuals: [makeArrayViz("data", data, ptrs, windowStates(low, high, { [mid]: "compare" })), stackViz()],
              note: `mid = ${mid}, เช็ค data[${mid}] = ${data[mid]} เทียบกับ ${target}`
            });
            if (data[mid] === target) {
              steps.push({
                prev: 5, next: 6, ops, vars: { low, mid, high, return: "True" },
                visuals: [makeArrayViz("data", data, ptrs, windowStates(low, high, { [mid]: "found" })), stackViz("True")],
                note: `เจอ target ที่ index ${mid}! คืน True กลับขึ้นไปทุกชั้น`
              });
              return true;
            } else if (data[mid] < target) {
              steps.push({
                prev: 5, next: 8, ops, vars: { low, mid, high },
                visuals: [makeArrayViz("data", data, ptrs, windowStates(mid + 1, high)), stackViz()],
                note: `${data[mid]} < ${target} -> เรียกซ้ำฝั่งขวา (low = ${mid + 1})`
              });
              return recurse(mid + 1, high, 8);
            } else {
              steps.push({
                prev: 5, next: 10, ops, vars: { low, mid, high },
                visuals: [makeArrayViz("data", data, ptrs, windowStates(low, mid - 1)), stackViz()],
                note: `${data[mid]} > ${target} -> เรียกซ้ำฝั่งซ้าย (high = ${mid - 1})`
              });
              return recurse(low, mid - 1, 10);
            }
          }

          const res = recurse(0, n - 1, 13);
          steps.push({
            prev: res ? 6 : 3, next: 13, ops, vars: { ans: res ? "True" : "False" },
            visuals: [makeArrayViz("data", data), { type: "stack", mode: "stack", title: "Call Stack (จบ)", items: [] }],
            note: `จบการทำงาน ได้คำตอบ ${res ? "True" : "False"} (เรียกซ้ำลึก ${stack.length} ชั้น)`
          });

          return { steps, summaryText: `n=${n} เรียกซ้ำลึก ${stack.length} ชั้น` };
        },
        quiz: {
          prompt: "Binary Search แบบ Recursive ใช้พื้นที่ Call Stack (Space Complexity) เท่าใดเมื่อเทียบกับแบบ Loop?",
          options: [
            "Recursive ใช้ O(logn) / Loop ใช้ O(1)",
            "ทั้งคู่ใช้ O(1)",
            "Recursive ใช้ O(n) / Loop ใช้ O(logn)",
            "ทั้งคู่ใช้ O(n)"
          ],
          answer: "Recursive ใช้ O(logn) / Loop ใช้ O(1)",
          explain: "แบบ Recursive ต้องเปิด Stack Frame ซ้อนกันลึกสุด O(logn) ชั้น ส่วนแบบ Loop ใช้ตัวแปรแค่ low, mid, high = O(1)"
        }
      },
      {
        id: "u4-insertion-sort",
        label: "ด่าน 3 — insertion_sort(L) (Exercise 3 ข้อ 3)",
        posttestName: "Exercise 3 ข้อ 3: Insertion Sort",
        presets: [
          { id: "ex3", label: "Exercise 3 [5, 1, 4, 2, 8]", input: [5, 1, 4, 2, 8] },
          { id: "best", label: "Best [1, 2, 3, 4, 5]", input: [1, 2, 3, 4, 5] },
          { id: "worst", label: "Worst [5, 4, 3, 2, 1]", input: [5, 4, 3, 2, 1] }
        ],
        customInput: {
          type: "number-list",
          minLen: 2,
          maxLen: 8,
          placeholder: "เช่น 5, 1, 4, 2, 8"
        },
        getLines(arr) {
          return [
            "def insertion_sort(L):",
            "    for i in range(1, len(L)):",
            "        key = L[i]",
            "        j = i - 1",
            "        while j >= 0 and L[j] > key:",
            "            L[j + 1] = L[j]",
            "            j -= 1",
            "        L[j + 1] = key",
            "        print(L)",
            "",
            `L = [${arr.join(", ")}]`,
            "insertion_sort(L)"
          ];
        },
        buildTrace(inputArr) {
          const L = inputArr.slice();
          const n = L.length;
          const prints = [];
          let ops = 0;
          const steps = [];

          steps.push({ prev: null, next: 11, ops: 0, vars: {}, visuals: [makeConsoleViz(prints)], note: "เตรียมสร้างลิสต์ L" });
          steps.push({ prev: 11, next: 12, ops: 0, vars: {}, visuals: [makeArrayViz("L", L), makeConsoleViz(prints)], note: "เรียก insertion_sort(L)" });

          let lastLine = 12;
          for (let i = 1; i < n; i++) {
            const key = L[i];
            let j = i - 1;
            steps.push({
              prev: lastLine, next: 4, ops, vars: { i, key, j },
              visuals: [makeArrayViz("L", L, { [i]: ["i(key)"], [j]: ["j"] }, makeRangeStates(0, i, "sorted", { [i]: "active" })), makeConsoleViz(prints)],
              note: `รอบที่ ${i}: หยิบ key = L[${i}] (${key}) เตรียมแทรกเข้าด้านซ้าย`
            });
            lastLine = 4;

            while (j >= 0) {
              ops++;
              const gt = L[j] > key;
              steps.push({
                prev: lastLine, next: 5, ops, vars: { i, key, j },
                visuals: [makeArrayViz("L", L, { [j]: ["j"] }, makeRangeStates(0, i, "sorted", { [j]: gt ? "swap" : "compare" })), makeConsoleViz(prints)],
                note: gt ? `L[${j}] (${L[j]}) > key (${key}) -> เลื่อน ${L[j]} ไปทางขวา` : `L[${j}] (${L[j]}) <= key (${key}) -> หยุดเลื่อน! เจอที่แทรกแล้ว`
              });
              if (!gt) {
                lastLine = 5;
                break;
              }
              L[j + 1] = L[j];
              j--;
              steps.push({
                prev: 5, next: 7, ops, vars: { i, key, j },
                visuals: [makeArrayViz("L", L, j >= 0 ? { [j]: ["j"] } : {}, makeRangeStates(0, i + 1, "sorted")), makeConsoleViz(prints)],
                note: `เลื่อนขวาแล้วลด j เหลือ ${j}`
              });
              lastLine = 7;
            }

            L[j + 1] = key;
            steps.push({
              prev: lastLine, next: 8, ops, vars: { i, key, j },
              visuals: [makeArrayViz("L", L, { [j + 1]: ["แทรก"] }, makeRangeStates(0, i + 1, "sorted", { [j + 1]: "found" })), makeConsoleViz(prints)],
              note: `วาง key (${key}) ลงช่อง ${j + 1}`
            });
            prints.push(`[${L.join(", ")}]`);
            steps.push({
              prev: 8, next: 9, ops, vars: { i, key, j },
              visuals: [makeArrayViz("L", L, { [j + 1]: ["แทรก"] }, makeRangeStates(0, i + 1, "sorted")), makeConsoleViz(prints)],
              note: `print(L) จบรอบที่ ${i}`
            });
            lastLine = 9;
          }

          steps.push({
            prev: lastLine, next: 12, ops, vars: { n },
            visuals: [makeArrayViz("L", L, {}, makeRangeStates(0, n, "sorted")), makeConsoleViz(prints)],
            note: `เรียงเสร็จแล้ว! เปรียบเทียบใน while ไปทั้งหมด ${ops} ครั้ง`
          });
          return { steps, summaryText: `n=${n} เปรียบเทียบ ${ops} ครั้ง` };
        },
        quiz: {
          prompt: "Insertion Sort เมื่อข้อมูลเรียงจากน้อยไปมากอยู่แล้ว (Best Case) ใช้เวลาเท่าใด?",
          options: ["O(1)", "O(n)", "O(nlogn)", "O(n^2)"],
          answer: "O(n)",
          explain: "ลูป while เช็คแค่ 1 ครั้งแล้วไม่เข้าเลยในทุกรอบ i จึงทำงานรวมแค่ n-1 ครั้ง = O(n) (และถ้ากลับหัว = O(n^2))"
        }
      },
      {
        id: "u4-topo-sort",
        label: "ด่าน 4 — Topological Sort (ตัดจุดเข้าเป็น 0 บนกราฟ DAG)",
        posttestName: "บทที่ 4: Topological Sort (Source Removal)",
        presets: [
          { id: "dag", label: "กราฟ C1..C5 จากสไลด์บทที่ 4", input: "C1-C5" }
        ],
        customInput: null,
        getLines() {
          return [
            "def topo_sort(nodes, adj, indeg):",
            "    q = [u for u in nodes if indeg[u] == 0]",
            "    order = []",
            "    while q:",
            "        u = q.pop(0)",
            "        order.append(u)",
            "        for v in adj[u]:",
            "            indeg[v] -= 1",
            "            if indeg[v] == 0: q.append(v)",
            "    return order",
            "",
            'nodes = ["C1", "C2", "C3", "C4", "C5"]',
            'adj = {"C1":["C3"], "C2":["C3"], "C3":["C4","C5"], "C4":["C5"], "C5":[]}',
            'indeg = {"C1":0, "C2":0, "C3":2, "C4":1, "C5":2}',
            "ans = topo_sort(nodes, adj, indeg)"
          ];
        },
        buildTrace() {
          const layout = [
            { id: "C1", x: 70, y: 46 },
            { id: "C2", x: 70, y: 145 },
            { id: "C3", x: 175, y: 95 },
            { id: "C4", x: 280, y: 46 },
            { id: "C5", x: 280, y: 145 }
          ];
          const edgesDef = [
            { from: "C1", to: "C3" },
            { from: "C2", to: "C3" },
            { from: "C3", to: "C4" },
            { from: "C3", to: "C5" },
            { from: "C4", to: "C5" }
          ];
          const adj = { C1: ["C3"], C2: ["C3"], C3: ["C4", "C5"], C4: ["C5"], C5: [] };
          const indeg = { C1: 0, C2: 0, C3: 2, C4: 1, C5: 2 };
          const removed = new Set();
          const order = [];
          const q = ["C1", "C2"];
          const steps = [];
          let ops = 0;

          function dagViz(activeNode) {
            const nodes = layout.map((n) => ({
              id: n.id,
              x: n.x,
              y: n.y,
              badge: removed.has(n.id) ? "ตัดแล้ว" : `in:${indeg[n.id]}`,
              state: n.id === activeNode ? "active" : removed.has(n.id) ? "removed" : indeg[n.id] === 0 ? "queued" : "default"
            }));
            const edges = edgesDef.map((e) => ({
              from: e.from,
              to: e.to,
              state: removed.has(e.from) ? "removed" : e.from === activeNode ? "active" : "default"
            }));
            return { type: "graph", title: "DAG (Source Removal)", directed: true, width: 350, height: 195, nodes, edges, order: order.slice() };
          }

          steps.push({
            prev: null, next: 15, ops: 0, vars: { q: "[C1,C2]" },
            visuals: [dagViz(null)],
            note: "กำหนด nodes, adj, indeg แล้วเรียก topo_sort(...) (จุดเข้า 0 คือ C1, C2)"
          });

          let lastLine = 15;
          while (q.length > 0) {
            const u = q.shift();
            ops++;
            order.push(u);
            removed.add(u);
            const newlyZero = [];
            for (const v of adj[u]) {
              indeg[v]--;
              if (indeg[v] === 0) {
                q.push(v);
                newlyZero.push(v);
              }
            }
            const nextL = adj[u].length ? 8 : 5;
            steps.push({
              prev: lastLine, next: nextL, ops, vars: { u, q: `[${q.join(",")}]` },
              visuals: [dagViz(u)],
              note: `ตัดจุด ${u} และเส้นออกจาก ${u} -> ${newlyZero.length ? `${newlyZero.join(", ")} มี in-degree เหลือ 0 แล้ว!` : "อัปเดต in-degree เพื่อนบ้าน"}`
            });
            lastLine = nextL;
          }

          steps.push({
            prev: lastLine, next: 10, ops, vars: { return: `[${order.join(",")}]` },
            visuals: [dagViz(null)],
            note: `เรียงลำดับวิชา/งานครบแล้ว: ${order.join(" -> ")}`
          });
          return { steps, summaryText: `ตัดครบ 5 จุดตามลำดับบังคับก่อน-หลัง` };
        },
        quiz: {
          prompt: "Topological Sort สามารถทำได้กับกราฟชนิดใดเท่านั้น?",
          options: [
            "กราฟที่มีวงจร (Cyclic Graph)",
            "กราฟมีทิศทางและไม่มีวงจร (DAG)",
            "กราฟไม่มีทิศทางทุกชนิด",
            "กราฟที่มีโหนดเดียว"
          ],
          answer: "กราฟมีทิศทางและไม่มีวงจร (DAG)",
          explain: "ต้องเป็น Directed Acyclic Graph (DAG) เท่านั้น ถ้ามีวงจรจะหาจุดเริ่มต้นที่มี in-degree = 0 ไม่ได้"
        }
      }
    ]
  });
})(window);
