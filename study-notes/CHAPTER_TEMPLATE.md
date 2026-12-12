# คู่มือเพิ่มบทเรียนใหม่ (Chapter Plugin Template)

ระบบเว็บนี้ออกแบบแบบ **Modular Plugin** — การเพิ่มบทเรียนใหม่ (เช่น Unit 6: Divide-and-Conquer, Unit 7: Dynamic Programming, Unit 8: Greedy) ทำได้แค่ **2 ขั้นตอน** โดยไม่ต้องแก้โค้ดในโฟลเดอร์ `engine/`:

## ขั้นตอนที่ 1: สร้างไฟล์ `study-notes/chapters/unit-6.js`

```javascript
(function (global) {
  "use strict";

  const { makeArrayViz, makeConsoleViz, makeRangeStates } = global.AlgoUtils;

  global.AlgoRegistry.registerChapter({
    id: "unit-6",
    number: 6,
    title: "ชื่อบทเรียน (เช่น Divide-and-Conquer)",
    shortTitle: "Unit 6: Divide-and-Conquer",
    sourceFiles: ["ชื่อไฟล์สไลด์.pdf"],
    scoreBadge: "Posttest X",
    cheatSheet: [
      {
        title: "1. สรุปหลักการสำคัญ",
        text: "คำอธิบายสั้นๆ เน้นทำข้อสอบได้จริง",
        code: "ตัวอย่างโค้ดสั้นๆ (ไม่บังคับ)"
      }
    ],
    bigOGuide: {
      intro: "คำอธิบายภาพรวมวิธีมอง Big-O ของบทนี้ (ไม่บังคับ แต่แนะนำให้ใส่)",
      howToFindSteps: [
        "วิธีสังเกตและหาคำตอบ Big-O ทีละขั้น"
      ],
      entries: [
        {
          notation: "O(n)",
          name: "Linear Time",
          meaning: "ความหมายของ Big-O นี้",
          howToSpot: "จุดสังเกตในโค้ด",
          howToCompute: "วิธีคำนวณสรุปสูตร",
          exampleCode: "for i in range(n):\n    ops += 1",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 1"
        }
      ]
    },
    focusPoints: [
      {
        source: "Posttest X — ข้อ Y",
        stageId: "u6-stage-1",
        topic: "ชื่อหัวข้อจุดเน้น",
        commonTrap: "กับดักที่คนมักสับสน",
        correctAnswer: "คำตอบที่ถูกต้อง",
        tip: "ทริคจำสั้นๆ"
      }
    ],
    stages: [
      {
        id: "u6-stage-1",
        label: "ด่าน 1 — ชื่อด่าน",
        posttestName: "ที่มาของโจทย์",
        presets: [
          { id: "small", label: "n = 4", input: [8, 3, 2, 9] },
          { id: "large", label: "n = 6", input: [8, 3, 2, 9, 7, 1] }
        ],
        customInput: {
          type: "number-list", // "number-list" | "sorted-list-target" | "number-range" | "text-pattern" | "bst-op"
          minLen: 2,
          maxLen: 8,
          minVal: -999,
          maxVal: 999,
          placeholder: "เช่น 8, 3, 2, 9"
        },
        getLines(input) {
          return [
            "def example(L):",
            "    return len(L)",
            "",
            `L = [${input.join(", ")}]`,
            "ans = example(L)"
          ];
        },
        buildTrace(input) {
          return {
            steps: [
              {
                prev: null,       // เลขบรรทัดที่เพิ่งรัน (1-indexed) สำหรับลูกศรสีเขียว
                next: 4,          // เลขบรรทัดถัดไป (1-indexed) สำหรับลูกศรสีแดง
                ops: 0,           // จำนวนงานหลักสะสม
                vars: {},         // Frames ตัวแปรตอนนี้ เช่น { n: 4, i: 0 }
                note: "คำอธิบายทีละสเต็ป",
                visuals: [
                  makeArrayViz("L", input, { 0: ["i"] }, { 0: "active" })
                  // makeConsoleViz(["[1, 2, 3]"])
                  // { type: "stack", mode: "stack" | "queue", title: "Call Stack", items: [{ label: "f(4)", meta: "รอคำตอบ" }] }
                  // { type: "grid", n: 4, filled: ["0,0"], active: "0,0" }
                  // { type: "tree", title: "BST", root: { id: "1", label: "9", state: "active", left: ..., right: ... } }
                  // { type: "graph", directed: true, nodes: [...], edges: [...], order: ["C1"] }
                ]
              }
            ],
            summaryText: "ข้อความสรุปจำนวนรอบ/งานหลักเมื่อทายถูก"
          };
        },
        quiz: {
          prompt: "ทายซิ! โค้ดนี้ Big-O อะไร?",
          options: ["O(1)", "O(logn)", "O(n)", "O(nlogn)", "O(n^2)"],
          answer: "O(1)",
          explain: "คำอธิบายสั้นๆ เมื่อตอบถูก"
        }
      }
    ]
  });
})(window);
```

## ขั้นตอนที่ 2: โหลดไฟล์ใน `study-notes/index.html`

เพิ่ม `<script src="chapters/unit-6.js"></script>` ต่อท้ายไฟล์บทเรียนก่อน `<script src="engine/app.js"></script>` เพียง 1 บรรทัด เว็บจะสร้างเมนูบทที่ 6, นับความคืบหน้า, รองรับปุ่มติดดาว, และดึงจุดเน้นเข้าหน้า "จุดที่เน้น" ให้อัตโนมัติทันที
