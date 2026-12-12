(function (global) {
  "use strict";

  global.AlgoRegistry.registerChapter({
    id: "unit-2",
    number: 2,
    title: "บทที่ 2 การพิสูจน์ & การเรียกซ้ำ (Recursion)",
    shortTitle: "Unit 2: Recursion & พิสูจน์",
    sourceFiles: [
      "Lecture 3 บทที่ 4 การเรียกซ้ำ.pdf",
      "พิสูจน์.pdf"
    ],
    scoreBadge: "4 ด่าน (Call Stack + Tree)",
    cheatSheet: [
      {
        title: "1. โครงสร้างหลักของ Recursion มี 2 ส่วน",
        text: "Base Case (จุดหยุด ไม่เรียกซ้ำแล้ว) และ Recursive Case (ลดขนาดปัญหาแล้วเรียกตัวเอง) ถ้าไม่มี Base Case จะเกิด Infinite Recursion ทันที"
      },
      {
        title: "2. Linear Recursion: factorial(n), linear_sum",
        text: "เรียกตัวเองทีละ 1 ครั้งแบบลด n ลง 1 -> สมการเวียนเกิด T(n) = T(n-1) + 1 -> แก้ได้เป็น O(n) (Call Stack สูง n ชั้น)",
        code: "if n == 0: return 1\nreturn n * factorial(n - 1)"
      },
      {
        title: "3. Fast Power (ลดทีละครึ่ง n // 2) -> O(logn)",
        text: "แทนที่จะคูณ x ไป n รอบ ให้คำนวณ partial = power(x, n // 2) แค่ครั้งเดียว แล้วค่อยยกกำลังสอง ทำแค่ log2(n) ชั้น!",
        code: "partial = power(x, n // 2)\nresult = partial * partial"
      },
      {
        title: "4. Binary Recursion (bad_fibonacci vs good_fibonacci)",
        text: "bad_fibonacci เรียกตัวเอง 2 กิ่งซ้ำไปซ้ำมา จน Recursion Tree บานเป็น O(2^n) แต่ good_fibonacci คืนค่าคู่ (a+b, a) จึงเรียกครั้งเดียวต่อชั้น = O(n)"
      },
      {
        title: "5. สรุปผลการพิสูจน์สมการเวียนเกิด (จากไฟล์ พิสูจน์.pdf)",
        text: "ใช้ Backward Substitution & Recursion Tree พิสูจน์ได้: Binary Search = Theta(logn) | Mergesort = Theta(nlogn) | Quicksort = Best Theta(nlogn), Worst Theta(n^2)"
      }
    ],
    bigOGuide: {
      intro: "บทที่ 2 วัด Big-O จากฟังก์ชันเรียกตัวเอง (Recursion) โดยเปลี่ยนโค้ดเป็นสมการเวียนเกิด T(n) แล้วแก้หาความสูงของ Call Stack กับจำนวนโหนดทั้งหมดใน Recursion Tree",
      howToFindSteps: [
        "หา Base Case ให้เจอก่อน: เช่น ถ้า n == 0 หยุดทำทันที เขียนเป็น T(0) = 1 หรือ T(1) = 1",
        "ตั้งสมการเวียนเกิด T(n): ดูว่าใน 1 ฟังก์ชันเรียกตัวเองกี่ครั้ง (กิ่ง) และขนาดข้อมูลลดลงอย่างไร (เช่น n - 1 หรือ n // 2) บวกงานนอกการเรียกซ้ำ",
        "แก้สมการด้วย Backward Substitution หรือวาด Recursion Tree: แทนค่า T(n-1), T(n-2) หรือ T(n/2), T(n/4) ลงไปจนถึง Base Case แล้วบวกงานรวม",
        "แยก Time กับ Space (Call Stack): ความลึกสุดของ Call Stack คือ Space Complexity ส่วนจำนวนโหนด x งานต่อโหนดคือ Time Complexity"
      ],
      entries: [
        {
          notation: "O(logn)",
          name: "Halving Recursion (ลดขนาดทีละครึ่ง)",
          meaning: "แต่ละชั้นลดขนาดปัญหาเหลือครึ่งเดียวและเรียกซ้ำเพียงกิ่งเดียว จึงทำลึกแค่ log2(n) ชั้น",
          howToSpot: "โค้ดคำนวณ sub = func(..., n // 2) เพียงครั้งเดียวแล้วค่อยนำผลมาใช้ต่อ (ห้ามเรียก func(..., n // 2) สองรอบในบรรทัดเดียวกัน)",
          howToCompute: "T(n) = T(n/2) + 1 -> แทนค่าลง k ชั้นเหลือ T(n / 2^k) + k -> จบเมื่อ n / 2^k = 1 ได้ k = log2(n) -> O(logn)",
          exampleCode: "partial = power(x, n // 2)\nresult = partial * partial  # เรียก 1 ครั้ง -> O(logn)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 2 power(x, n) และ Binary Search ในไฟล์พิสูจน์.pdf"
        },
        {
          notation: "O(n)",
          name: "Linear Recursion (ลดทีละ 1 เรียก 1 กิ่ง)",
          meaning: "เรียกตัวเองลึกลงทีละ 1 ขั้นแบบสายตรง ไม่แตกกิ่งซ้ำ จึงทำงาน n+1 ครั้ง และใช้ Call Stack ลึก O(n)",
          howToSpot: "ใน 1 รอบเรียก func(n - 1) แค่ 1 ครั้ง (หรือคืนค่าคู่ (a, b) อย่าง good_fibonacci แทนการเรียก 2 กิ่ง)",
          howToCompute: "T(n) = T(n - 1) + 1 -> แทนค่าถอยหลัง n ครั้ง = T(0) + n -> O(n) (และ Space = O(n))",
          exampleCode: "def factorial(n):\n    if n == 0: return 1\n    return n * factorial(n - 1)  # T(n-1) + 1",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 1 factorial(n) และ ด่าน 4 good_fibonacci(n)"
        },
        {
          notation: "O(nlogn)",
          name: "Divide & Merge Recurrence (แบ่ง 2 กิ่ง + งานชั้นละ n)",
          meaning: "แบ่งข้อมูลครึ่งหนึ่งแล้วเรียกซ้ำทั้ง 2 ฝั่ง (เช่น Mergesort) พร้อมทำงานระดับ n ในการรวมผลแต่ละชั้น",
          howToSpot: "สมการเวียนเกิดรูป T(n) = 2T(n/2) + n หรือกรณีเฉลี่ย/ดีสุดของ Quicksort ที่แบ่งซ้ายขวาสมดุล",
          howToCompute: "Recursion Tree สูง log2(n) ชั้น แต่ละชั้นมีงานรวมกัน (2^k) * (n / 2^k) = n -> รวม log2(n) ชั้น = Theta(nlogn)",
          exampleCode: "# Mergesort Recurrence:\n# T(n) = 2 * T(n // 2) + n -> Theta(nlogn)",
          chapterExample: "ตัวอย่างในบทนี้: การพิสูจน์ Mergesort และ Quicksort (Best Case) ในไฟล์ พิสูจน์.pdf"
        },
        {
          notation: "O(2^n)",
          name: "Binary / Exponential Recursion (แตกกิ่ง 2 เท่า)",
          meaning: "ขนาดข้อมูลโตขึ้นอีกแค่ 1 งานจะคูณ 2 เท่า ใช้กับ n แค่ 40-50 ก็ค้างแล้วเพราะคำนวณกิ่งเดิมซ้ำมหาศาล",
          howToSpot: "ในฟังก์ชันเดียวเรียกตัวเอง 2 ครั้งแบบขนาดลดทีละค่าคงที่ เช่น f(n - 1) + f(n - 2) หรือเรียก power(x, n - 1) ซ้ำ 2 รอบ (ต่างจาก 2 * T(n // 2) + 1 ที่ได้ O(n))",
          howToCompute: "T(n) = T(n-1) + T(n-2) + 1 -> Recursion Tree สูง n ชั้น แต่ละชั้นแตกกิ่งราว 2 เท่า -> 1 + 2 + 4 + ... + 2^n = O(2^n)",
          exampleCode: "def bad_fib(n):\n    if n <= 1: return n\n    return bad_fib(n - 1) + bad_fib(n - 2)  # O(2^n)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 3 bad_fibonacci(n) (จุดเน้นเทียบกับ ด่าน 4)"
        }
      ]
    },
    focusPoints: [
      {
        source: "Lecture 3 — Fibonacci",
        stageId: "u2-bad-fib",
        topic: "Binary Recursion (bad_fibonacci) vs Linear (good_fibonacci)",
        commonTrap: "O(n^2) หรือ O(n)",
        correctAnswer: "bad: O(2^n) / good: O(n)",
        tip: "เปิดดู Recursion Tree ในด่าน 3 จะเห็นการแตกกิ่ง 2 เท่าซ้ำไปเรื่อยๆ จนเป็น O(2^n) ต่างจากด่าน 4 ที่คืนค่าคู่ทำให้เหลือ O(n)"
      }
    ],
    stages: [
      {
        id: "u2-factorial",
        label: "ด่าน 1 — factorial(n): ดู Call Stack ไหลลงและคืนค่ากลับ",
        posttestName: "Lecture 3: Linear Recursion (factorial)",
        presets: [
          { id: "small", label: "n = 3", input: 3 },
          { id: "large", label: "n = 5", input: 5 }
        ],
        customInput: {
          type: "number-range",
          min: 1,
          max: 6,
          placeholder: "1-6"
        },
        getLines(n) {
          return [
            "def factorial(n):",
            "    if n == 0:",
            "        return 1",
            "    else:",
            "        return n * factorial(n - 1)",
            "",
            `ans = factorial(${n})`
          ];
        },
        buildTrace(n) {
          const steps = [];
          let ops = 0;
          const stack = [];

          function formatStack(retMap) {
            return stack.map((val, idx) => ({
              label: `factorial(${val})`,
              top: idx === stack.length - 1,
              returning: Boolean(retMap && retMap[val] !== undefined),
              meta: retMap && retMap[val] !== undefined ? `คืนค่า ${retMap[val]}` : "รอผล"
            }));
          }

          steps.push({
            prev: null, next: 7, ops: 0, vars: {},
            visuals: [{ type: "stack", mode: "stack", title: "Call Stack", items: [] }],
            note: `เริ่มที่บรรทัด 7: เรียก factorial(${n})`
          });

          for (let k = n; k >= 0; k--) {
            stack.push(k);
            ops++;
            steps.push({
              prev: k === n ? 7 : 5, next: 2, ops, vars: { n: k },
              visuals: [{ type: "stack", mode: "stack", title: `Call Stack (ลึก ${stack.length} ชั้น)`, items: formatStack() }],
              note: `เปิด Frame ใหม่: factorial(${k}) -> เช็ค Base Case n == 0`
            });
            if (k === 0) {
              steps.push({
                prev: 2, next: 3, ops, vars: { n: 0, return: 1 },
                visuals: [{ type: "stack", mode: "stack", title: "Call Stack (เจอ Base Case!)", items: formatStack({ 0: 1 }) }],
                note: "n == 0 เป็นจริง! คืนค่า 1 กลับขึ้นไปชั้นบน"
              });
            } else {
              steps.push({
                prev: 2, next: 5, ops, vars: { n: k },
                visuals: [{ type: "stack", mode: "stack", title: "Call Stack", items: formatStack() }],
                note: `ยังไม่ถึง 0 -> ต้องรอผลจาก factorial(${k - 1}) ก่อน`
              });
            }
          }

          let acc = 1;
          let lastLine = 3;
          for (let k = 1; k <= n; k++) {
            stack.pop();
            acc = k * acc;
            const retObj = {};
            retObj[k] = acc;
            const nextL = k === n ? 7 : 5;
            steps.push({
              prev: lastLine, next: nextL, ops, vars: { n: k, return: acc },
              visuals: [{ type: "stack", mode: "stack", title: "Call Stack (กำลังคำนวณย้อนกลับ)", items: formatStack(retObj) }],
              note: `ชั้น factorial(${k}) ได้คำตอบแล้ว: ${k} x ${acc / k} = ${acc}`
            });
            lastLine = nextL;
          }
          stack.pop();
          if (n > 0) {
            steps[steps.length - 1].vars = { ans: acc };
            steps[steps.length - 1].visuals = [{ type: "stack", mode: "stack", title: "Call Stack (ว่างแล้ว)", items: [] }];
            steps[steps.length - 1].note = `เสร็จสมบูรณ์! ans = ${acc} (ความลึก Stack = n+1 ชั้น)`;
          }

          return { steps, summaryText: `n=${n} เรียกฟังก์ชันทั้งหมด ${ops} ครั้ง (O(n))` };
        },
        quiz: {
          prompt: "factorial(n) แบบเรียกซ้ำมี Time Complexity เท่าใด?",
          options: ["O(1)", "O(logn)", "O(n)", "O(n^2)"],
          answer: "O(n)",
          explain: "ลด n ลงทีละ 1 จนถึง 0 จึงเกิดการเรียกฟังก์ชัน n+1 ชั้น (T(n) = T(n-1) + 1) ได้ O(n)"
        }
      },
      {
        id: "u2-fast-power",
        label: "ด่าน 2 — power(x, n) แบบแบ่งครึ่ง n // 2",
        posttestName: "Lecture 3: Fast Recursive Power",
        presets: [
          { id: "small", label: "power(2, 4)", input: 4 },
          { id: "large", label: "power(2, 13)", input: 13 }
        ],
        customInput: {
          type: "number-range",
          min: 1,
          max: 16,
          mainLabel: "เลขชี้กำลัง n:",
          placeholder: "1-16"
        },
        getLines(n) {
          return [
            "def power(x, n):",
            "    if n == 0:",
            "        return 1",
            "    partial = power(x, n // 2)",
            "    result = partial * partial",
            "    if n % 2 == 1:",
            "        result *= x",
            "    return result",
            "",
            `ans = power(2, ${n})`
          ];
        },
        buildTrace(n) {
          const x = 2;
          const steps = [];
          let ops = 0;
          const chain = [];
          let cur = n;
          while (cur >= 0) {
            chain.push(cur);
            if (cur === 0) break;
            cur = Math.floor(cur / 2);
          }

          function stackItems(activeLen, returningVal) {
            return chain.slice(0, activeLen).map((exp, idx) => ({
              label: `power(2, ${exp})`,
              top: idx === activeLen - 1,
              returning: idx === activeLen - 1 && returningVal !== undefined,
              meta: idx === activeLen - 1 && returningVal !== undefined ? `คืน ${returningVal}` : `n // 2 -> ${Math.floor(exp / 2)}`
            }));
          }

          steps.push({
            prev: null, next: 10, ops: 0, vars: {},
            visuals: [{ type: "stack", mode: "stack", title: "Call Stack", items: [] }],
            note: `เริ่มเรียก power(2, ${n})`
          });

          for (let idx = 0; idx < chain.length; idx++) {
            const exp = chain[idx];
            ops++;
            steps.push({
              prev: idx === 0 ? 10 : 4, next: exp === 0 ? 3 : 4, ops, vars: { x, n: exp },
              visuals: [{ type: "stack", mode: "stack", title: `Call Stack (ลึก ${idx + 1} ชั้น)`, items: stackItems(idx + 1) }],
              note: exp === 0 ? "ถึง Base Case n == 0! คืนค่า 1" : `ลด n ลงครึ่งหนึ่ง: เรียก power(2, ${Math.floor(exp / 2)})`
            });
          }

          let val = 1;
          let lastLine = 3;
          for (let idx = chain.length - 2; idx >= 0; idx--) {
            const exp = chain[idx];
            const partial = val;
            val = partial * partial;
            if (exp % 2 === 1) val *= x;
            steps.push({
              prev: lastLine, next: 5, ops, vars: { n: exp, partial, result: partial * partial },
              visuals: [{ type: "stack", mode: "stack", title: "Call Stack (คูณยกกำลังกลับ)", items: stackItems(idx + 1) }],
              note: `power(2, ${exp}): partial * partial = ${partial * partial}`
            });
            if (exp % 2 === 1) {
              steps.push({
                prev: 5, next: 7, ops, vars: { n: exp, partial, result: val },
                visuals: [{ type: "stack", mode: "stack", title: "Call Stack (คูณเพิ่ม x เพราะเลขคี่)", items: stackItems(idx + 1, val) }],
                note: `${exp} เป็นเลขคี่ -> คูณเพิ่มอีก 2 ได้ ${val}`
              });
              lastLine = 7;
            } else {
              lastLine = 5;
            }
            steps.push({
              prev: lastLine, next: 8, ops, vars: { n: exp, result: val },
              visuals: [{ type: "stack", mode: "stack", title: "Call Stack", items: stackItems(idx + 1, val) }],
              note: `power(2, ${exp}) คืนค่า ${val}`
            });
            lastLine = 8;
          }

          steps.push({
            prev: lastLine, next: 10, ops, vars: { ans: val },
            visuals: [{ type: "stack", mode: "stack", title: "Call Stack (จบ)", items: [] }],
            note: `ได้คำตอบ 2^${n} = ${val} โดยเรียกฟังก์ชันแค่ ${ops} ครั้ง!`
          });

          return { steps, summaryText: `n=${n} เรียกแค่ ${ops} ครั้ง` };
        },
        quiz: {
          prompt: "power(x, n) ที่แบ่ง n // 2 แบบเรียกครั้งเดียวต่อชั้น มี Big-O เท่าใด?",
          options: ["O(1)", "O(logn)", "O(n)", "O(2^n)"],
          answer: "O(logn)",
          explain: "ลด n ลงครึ่งหนึ่งทุกรอบและเก็บค่า partial ไว้ใช้ซ้ำ ไม่ได้เรียก 2 ครั้ง จึงทำแค่ O(logn)"
        }
      },
      {
        id: "u2-bad-fib",
        label: "ด่าน 3 — bad_fibonacci(n): ต้นไม้เรียกซ้ำซ้อน O(2^n)",
        posttestName: "Lecture 3: Binary Recursion (bad_fibonacci)",
        presets: [
          { id: "small", label: "n = 3", input: 3 },
          { id: "large", label: "n = 4", input: 4 }
        ],
        customInput: {
          type: "number-range",
          min: 2,
          max: 5,
          placeholder: "2-5"
        },
        getLines(n) {
          return [
            "def bad_fibonacci(n):",
            "    if n <= 1:",
            "        return n",
            "    else:",
            "        return bad_fibonacci(n-2) + bad_fibonacci(n-1)",
            "",
            `ans = bad_fibonacci(${n})`
          ];
        },
        buildTrace(n) {
          let nodeCounter = 0;
          function makeTree(k) {
            const id = String(++nodeCounter);
            if (k <= 1) return { id, k, label: `f(${k})`, state: "default", left: null, right: null, val: k };
            const left = makeTree(k - 2);
            const right = makeTree(k - 1);
            return { id, k, label: `f(${k})`, state: "default", left, right, val: left.val + right.val };
          }
          const fullTree = makeTree(n);

          function cloneWithStates(node, activeId, doneSet) {
            if (!node) return null;
            let state = "default";
            if (node.id === activeId) state = "active";
            else if (doneSet.has(node.id)) state = node.k <= 1 ? "base" : "visited";
            return {
              id: node.id,
              label: node.label,
              state,
              edgeActive: node.id === activeId,
              left: cloneWithStates(node.left, activeId, doneSet),
              right: cloneWithStates(node.right, activeId, doneSet)
            };
          }

          const steps = [];
          const doneSet = new Set();
          let ops = 0;

          steps.push({
            prev: null, next: 7, ops: 0, vars: {},
            visuals: [{ type: "tree", title: "Recursion Tree (ดูการแตกกิ่งซ้ำ!)", root: cloneWithStates(fullTree, null, doneSet) }],
            note: `เริ่มเรียก bad_fibonacci(${n})`
          });

          let lastLine = 7;
          function walk(node) {
            ops++;
            const nextL = node.k <= 1 ? 3 : 5;
            steps.push({
              prev: lastLine, next: nextL, ops, vars: { n: node.k },
              visuals: [{ type: "tree", title: `Recursion Tree (เรียกไปแล้ว ${ops} ครั้ง)`, root: cloneWithStates(fullTree, node.id, doneSet) }],
              note: node.k <= 1
                ? `ถึง Base Case f(${node.k}) -> คืนค่า ${node.val}`
                : `f(${node.k}) แตก 2 กิ่ง! ต้องหา f(${node.k - 2}) และ f(${node.k - 1})`
            });
            lastLine = nextL;
            if (node.left) walk(node.left);
            if (node.right) walk(node.right);
            doneSet.add(node.id);
          }

          walk(fullTree);
          steps.push({
            prev: lastLine, next: 7, ops, vars: { ans: fullTree.val },
            visuals: [{ type: "tree", title: `Recursion Tree เสร็จสิ้น (เรียกทั้งหมด ${ops} ครั้ง)`, root: cloneWithStates(fullTree, null, doneSet) }],
            note: `จบ! ได้ fib(${n}) = ${fullTree.val} แต่ต้องเรียกซ้ำไปมากถึง ${ops} ครั้ง!`
          });
          return { steps, summaryText: `n=${n} เรียกบานเป็น ${ops} ครั้ง` };
        },
        quiz: {
          prompt: "bad_fibonacci(n) ที่เรียกตัวเอง 2 กิ่งซ้ำๆ มี Big-O เท่าใด?",
          options: ["O(n)", "O(nlogn)", "O(n^2)", "O(2^n)"],
          answer: "O(2^n)",
          explain: "ทุกชั้นแตกกิ่งออกเป็น 2 เท่าและคำนวณค่าเดิมซ้ำไปเรื่อยๆ จึงช้าระดับ Exponential = O(2^n)"
        }
      },
      {
        id: "u2-good-fib",
        label: "ด่าน 4 — good_fibonacci(n): คืนคู่ (a+b, a) ลดเหลือ O(n)",
        posttestName: "Lecture 3: Linear Recursion (good_fibonacci)",
        presets: [
          { id: "small", label: "n = 4", input: 4 },
          { id: "large", label: "n = 6", input: 6 }
        ],
        customInput: {
          type: "number-range",
          min: 1,
          max: 8,
          placeholder: "1-8"
        },
        getLines(n) {
          return [
            "def good_fibonacci(n):",
            "    if n <= 1:",
            "        return (n, 0)",
            "    else:",
            "        (a, b) = good_fibonacci(n - 1)",
            "        return (a + b, a)",
            "",
            `ans = good_fibonacci(${n})`
          ];
        },
        buildTrace(n) {
          const steps = [];
          let ops = 0;
          const stack = [];

          function stackItems(retTuple) {
            return stack.map((k, idx) => ({
              label: `good_fib(${k})`,
              top: idx === stack.length - 1,
              returning: idx === stack.length - 1 && Boolean(retTuple),
              meta: idx === stack.length - 1 && retTuple ? `คืน (${retTuple[0]}, ${retTuple[1]})` : "รอ (a, b)"
            }));
          }

          steps.push({
            prev: null, next: 8, ops: 0, vars: {},
            visuals: [{ type: "stack", mode: "stack", title: "Call Stack (เรียกเป็นเส้นตรง)", items: [] }],
            note: `เริ่มเรียก good_fibonacci(${n})`
          });

          let lastLine = 8;
          for (let k = n; k >= 1; k--) {
            stack.push(k);
            ops++;
            const nextL = k === 1 ? 3 : 5;
            steps.push({
              prev: lastLine, next: nextL, ops, vars: { n: k },
              visuals: [{ type: "stack", mode: "stack", title: `Call Stack (ลึก ${stack.length} ชั้น)`, items: stackItems() }],
              note: k === 1 ? "ถึง Base Case n == 1 -> คืน (1, 0)" : `เรียกแค่ตัวเดียว: good_fibonacci(${k - 1}) (ไม่แตกกิ่ง!)`
            });
            lastLine = nextL;
          }

          let a = 1;
          let b = 0;
          for (let k = 2; k <= n; k++) {
            stack.pop();
            const prevA = a;
            const prevB = b;
            const nextA = prevA + prevB;
            const nextB = prevA;
            a = nextA;
            b = nextB;
            steps.push({
              prev: lastLine, next: 6, ops, vars: { n: k, a: prevA, b: prevB, return: `(${a}, ${b})` },
              visuals: [{ type: "stack", mode: "stack", title: "Call Stack (คืนค่าคู่ขึ้นไป)", items: stackItems([a, b]) }],
              note: `ชั้น n=${k}: ได้ (a+b, a) = (${a}, ${b})`
            });
            lastLine = 6;
          }
          stack.pop();
          steps.push({
            prev: lastLine, next: 8, ops, vars: { ans: `(${a}, ${b})` },
            visuals: [{ type: "stack", mode: "stack", title: "Call Stack (จบ)", items: [] }],
            note: `เสร็จ! ได้ (${a}, ${b}) โดยเรียกฟังก์ชันเพียง ${ops} ครั้ง (เทียบกับ bad_fibonacci ที่บาน!)`
          });
          return { steps, summaryText: `n=${n} เรียกแค่ ${ops} ครั้ง` };
        },
        quiz: {
          prompt: "good_fibonacci(n) ที่คืนค่าเป็นคู่ (a+b, a) มี Big-O เท่าใด?",
          options: ["O(1)", "O(logn)", "O(n)", "O(2^n)"],
          answer: "O(n)",
          explain: "แต่ละชั้นเรียกตัวเองแค่ 1 ครั้ง (Linear Recursion) จาก n ลงไปถึง 1 จึงใช้เวลาเพียง O(n)"
        }
      }
    ]
  });
})(window);
