(function (global) {
  "use strict";

  const { makeArrayViz } = global.AlgoUtils;

  global.AlgoRegistry.registerChapter({
    id: "unit-1",
    number: 1,
    title: "บทที่ 1 บทนำ & Algorithm Efficiency (Big-O)",
    shortTitle: "Unit 1: บทนำ & Big-O",
    sourceFiles: [
      "บทที่ 1 บทนำ.pdf",
      "Lecture 2.1 Algorithm Analysis.pdf",
      "Lecture 2.2 Fundamentals of the Analysis of Algorithm Efficiency.pdf",
      "Posttest 1: Algorithm Efficiency"
    ],
    scoreBadge: "Posttest 1 (10 ด่าน)",
    cheatSheet: [
      {
        title: "1. สรุปบทที่ 1 บทนำ (แค่พอเข้าใจ)",
        text: "Algorithm คือลำดับคำสั่งที่ไม่กำกวม (Input -> Output และต้องหยุดได้) เช่น Euclid หา ห.ร.ม. gcd(m, n) = gcd(n, m mod n) และตะแกรง Sieve หาจำนวนเฉพาะที่วนแค่ถึง floor(sqrt(n))"
      },
      {
        title: "2. ลูปเดียว หรือเดินทีละ 2 -> O(n)",
        text: "range(0, n, 2) เดินแค่ n/2 รอบ แต่ Big-O ตัดค่าคงที่ 1/2 ทิ้ง จึงยังคงเป็น O(n)",
        code: "for j in range(0, n, 2):  # O(n)"
      },
      {
        title: "3. ลูปต่อกัน (บวก) vs ลูปซ้อนกัน (คูณ)",
        text: "ลูปต่อกันทำ n + n = 2n -> O(n) | ลูปซ้อนกัน 2 ชั้น -> O(n^2) | ลูปซ้อนเลขคงที่ range(25) -> 25n -> O(n)",
        code: "for i in range(n): for j in range(25):  # O(n)"
      },
      {
        title: "4. หารครึ่ง // 2 -> O(logn) และระวังตัวครอบ!",
        text: "while j >= 1: j = j // 2 อยู่เดี่ยวๆ ได้ O(logn) แต่ถ้าโดนครอบด้วย for i in range(n) ต้องจับคูณกันเป็น O(nlogn) (ข้อ 12)",
        code: "for i in range(n):\n    while j >= 1: j = j // 2  # O(nlogn)"
      },
      {
        title: "5. ลูปสามเหลี่ยม range(i+1) -> O(n^2)",
        text: "รอบในวิ่ง 1 + 2 + ... + n = n(n+1)/2 รอบ = พื้นที่ครึ่งสี่เหลี่ยม 0.5n^2 Big-O ตัด 0.5 ทิ้ง ตอบ O(n^2) เสมอ (ข้อ 3, 11)",
        code: "for i in range(n):\n    for j in range(i+1):  # O(n^2)"
      },
      {
        title: "6. Best Case vs Worst Case ดูที่ return กลางลูป",
        text: "มี return กลางลูป (findNeg, linearSearch): Best = O(1), Worst = O(n) | ไม่มีทางออกกลางลูป (findSmallest): Best = O(n), Worst = O(n)"
      }
    ],
    bigOGuide: {
      intro: "Big-O ของบทที่ 1 ใช้วัดว่าเมื่อขนาดข้อมูล n ใหญ่ขึ้น จำนวนรอบการทำงานหลัก (Basic Operation) ในโค้ดวนลูปโตเร็วขึ้นแบบไหน โดยสนใจพฤติกรรมระยะยาวเมื่อ n ใหญ่มาก ไม่สนค่าคงที่ย่อยๆ",
      howToFindSteps: [
        "หา Basic Operation: มองหาคำสั่งที่ถูกรันบ่อยที่สุดในลูปชั้นในสุด (เช่น การเปรียบเทียบ intList[i] < 0 หรือบวก total += 1)",
        "เขียนสูตรนับจำนวนรอบ T(n): ลูปเรียงต่อกันจับบวก (T1 + T2) | ลูปซ้อนกันจับคูณ (นอก x ใน) | ลูปสามเหลี่ยมใช้สูตร 1+2+...+n = n(n+1)/2",
        "ตัดค่าคงที่และพจน์ที่โตช้ากว่าทิ้ง: เช่น 2n + 3 -> O(n), 0.5n^2 + 0.5n -> O(n^2), 25n -> O(n)",
        "แยก Best Case กับ Worst Case: เช็กว่าในลูปมี return หรือ break ออกก่อนครบหรือไม่ ถ้ามีและหยุดได้ตั้งแต่รอบแรก Best จะเป็น O(1)"
      ],
      entries: [
        {
          notation: "O(1)",
          name: "Constant Time (เวลาคงที่)",
          meaning: "ใช้เวลาทำงานคงที่เสมอ ไม่ว่าข้อมูล n จะมี 4 ตัวหรือ 1,000,000 ตัว จำนวนคำสั่งก็ไม่เพิ่มตาม n",
          howToSpot: "เป็นคำสั่งเดี่ยว (กำหนดค่า คำนวณ อ่านค่าจาก index) ที่ไม่อยู่ในลูปขึ้นกับ n หรืออยู่ในลูปที่มี return หยุดตั้งแต่รอบแรกใน Best Case",
          howToCompute: "นับได้ค่าคงที่ เช่น T(n) = 1 หรือ 3 -> ตัดค่าคงที่เหลือ O(1)",
          exampleCode: "if intList[0] < 0:\n    return 0  # หยุดทันทีใน 1 ก้าว",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 1 findNeg (Best Case เมื่อตัวแรกติดลบ)"
        },
        {
          notation: "O(logn)",
          name: "Logarithmic Time (หารครึ่งทุกก้าว)",
          meaning: "ทำงานเร็วมาก เมื่อข้อมูลโตขึ้น 2 เท่า จะเพิ่มรอบทำงานขึ้นอีกเพียง 1 รอบเท่านั้น",
          howToSpot: "ตัวแปรคุมลูปถูกหารครึ่งทุกรอบ (i = i // 2) หรือคูณสองทุกรอบ (i = i * 2) เพื่อวิ่งจาก n ลงมาหา 1 หรือ 1 ไป n",
          howToCompute: "ตั้งสมการลดครึ่งทีละชั้น: หลังทำ k รอบ ค่าเหลือ n / (2^k) = 1 -> 2^k = n -> k = log2(n) -> O(logn)",
          exampleCode: "while i >= 1:\n    i = i // 2  # ลดทีละครึ่ง -> O(logn)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 6 ข้อ 5 (i = i // 2)"
        },
        {
          notation: "O(n)",
          name: "Linear Time (เวลาเชิงเส้น)",
          meaning: "จำนวนงานเพิ่มตามสัดส่วนตรงกับ n ถ้าข้อมูลใหญ่ขึ้น 2 เท่า เวลาก็เพิ่มราว 2 เท่า",
          howToSpot: "มีลูปเดียววิ่งผ่านข้อมูลถึง n (range(n)), เดินทีละ 2 (range(0, n, 2)), ลูปเดี่ยวเรียงต่อกันไม่ซ้อน หรือลูป n ซ้อนลูปเลขคงที่ (range(25))",
          howToCompute: "รวมรอบเป็น n, n/2, 2n หรือ 25n -> ตัดสัมประสิทธิ์ค่าคงที่ด้านหน้าออกทั้งหมด เหลือ O(n)",
          exampleCode: "for j in range(0, n, 2):\n    total += 1  # n/2 รอบ -> O(n)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 1 (Worst Case), ด่าน 2, ด่าน 3, ด่าน 4, ด่าน 5 (findSmallest)"
        },
        {
          notation: "O(nlogn)",
          name: "Linearithmic Time (เชิงเส้นคูณลอการิทึม)",
          meaning: "เร็วกว่ากำลังสองมากๆ มักเกิดจากการทำลูปหารครึ่ง (logn) ซ้ำทั้งหมด n รอบ",
          howToSpot: "ระวังจุดหลอกในข้อสอบ: มี for i in range(n) ด้านนอก ครอบ while j >= 1: j = j // 2 ด้านใน",
          howToCompute: "ลูปนอกทำ n รอบ x ลูปในทำ log2(n) รอบ -> จับคูณกันได้ T(n) = n * log2(n) -> O(nlogn)",
          exampleCode: "for i in range(n):\n    j = n\n    while j >= 1:\n        j = j // 2  # n * log2(n)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 7 ข้อ 12 (จุดเน้น!)"
        },
        {
          notation: "O(n^2)",
          name: "Quadratic Time (เวลาแบบกำลังสอง)",
          meaning: "จำนวนงานโตตามพื้นที่สี่เหลี่ยม (n x n) ถ้า n เพิ่ม 10 เท่า งานจะเพิ่ม 100 เท่า",
          howToSpot: "ลูปซ้อน 2 ชั้นที่วิ่งขึ้นกับ n ทั้งคู่ ทั้งแบบสี่เหลี่ยม (range(n) ซ้อน range(n)) และแบบสามเหลี่ยม (range(i+1) หรือ range(i+1, n))",
          howToCompute: "สี่เหลี่ยมได้ n * n = n^2 | สามเหลี่ยมได้ 1+2+...+n = n(n+1)/2 = 0.5n^2 + 0.5n -> ตัด 0.5 และ +0.5n ทิ้ง -> O(n^2)",
          exampleCode: "for i in range(n):\n    for j in range(i + 1):\n        ops += 1  # n(n+1)/2 -> O(n^2)",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 8 ข้อ 13 (n x n) และ ด่าน 9 ข้อ 11 (ลูปสามเหลี่ยม — จุดเน้น!)"
        },
        {
          notation: "O(n^3)",
          name: "Cubic Time (เวลาแบบกำลังสาม)",
          meaning: "จำนวนงานโตตามปริมาตร (n x n x n) โตเร็วมาก ใช้กับ n ขนาดใหญ่จะช้าลงทันที",
          howToSpot: "ลูป 3 ชั้นซ้อนกัน (i, j, k) ที่ทุกชั้นต่างขึ้นกับ n และไม่มี break ตัดจบก่อน",
          howToCompute: "จับจำนวนรอบทั้ง 3 ชั้นคูณกัน: n * n * n = n^3 -> O(n^3)",
          exampleCode: "for i in range(n):\n    for j in range(n):\n        for k in range(n):\n            ops += 1  # n^3",
          chapterExample: "ตัวอย่างในบทนี้: ด่าน 10 ข้อ 8 (3 ลูปซ้อน)"
        }
      ]
    },
    focusPoints: [
      {
        source: "Posttest 1 — ข้อ 11",
        stageId: "u1-q11-triangle",
        topic: "ลูปซ้อนสามเหลี่ยม range(i+1)",
        commonTrap: "O(n)",
        correctAnswer: "O(n^2)",
        tip: "ลองดูตารางในด่านนี้: ลูปในวิ่ง 1+2+...+n = n(n+1)/2 ช่อง เป็นรูปสามเหลี่ยม (ครึ่งสี่เหลี่ยม) ดีกรี 2 เสมอ"
      },
      {
        source: "Posttest 1 — ข้อ 12",
        stageId: "u1-q12-nlogn",
        topic: "ลูป n ครอบลูปหารครึ่ง (j //= 2)",
        commonTrap: "O(logn)",
        correctAnswer: "O(nlogn)",
        tip: "เจอ j //= 2 อย่าเพิ่งรีบตอบ O(logn) ให้เช็คข้างบนก่อนว่ามี for i in range(n) ครอบอยู่ไหม ถ้ามีต้องคูณกัน"
      }
    ],
    stages: [
      {
        id: "u1-q2-findneg",
        label: "ด่าน 1 — ข้อ 2: findNeg (Best O(1) vs Worst O(n))",
        posttestName: "Posttest 1 ข้อ 2: findNeg",
        presets: [
          { id: "best-4", label: "Best n=4 (ติดลบตัวแรก)", input: [-12, 50, 4, 67] },
          { id: "best-8", label: "Best n=8 (ติดลบตัวแรก)", input: [-12, 50, 4, 67, 39, 22, 43, 2] },
          { id: "worst-4", label: "Worst n=4 (ไม่มีติดลบ)", input: [72, 4, 90, 56] }
        ],
        customInput: {
          type: "number-list",
          minLen: 2,
          maxLen: 8,
          placeholder: "เช่น -12, 50, 4, 67"
        },
        getLines(arr) {
          return [
            "def findNeg(intList):",
            "    n = len(intList)",
            "    for i in range(n):",
            "        if intList[i] < 0:",
            "            return i",
            "    return None",
            "",
            `L = [${arr.join(", ")}]`,
            "p = findNeg(L)"
          ];
        },
        buildTrace(arr) {
          const n = arr.length;
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 8, ops: 0, vars: {}, note: "เริ่มที่บรรทัด 8: เตรียมสร้างลิสต์ L" });
          steps.push({
            prev: 8, next: 9, ops: 0, vars: {},
            visuals: [makeArrayViz("L", arr)],
            note: "สร้างลิสต์ L แล้ว บรรทัดถัดไปเรียก findNeg(L)"
          });
          steps.push({
            prev: 9, next: 2, ops: 0, vars: {},
            visuals: [makeArrayViz("L / intList", arr)],
            note: "เข้าสู่ฟังก์ชัน findNeg(intList)"
          });
          steps.push({
            prev: 2, next: 3, ops: 0, vars: { n },
            visuals: [makeArrayViz("L / intList", arr)],
            note: `นับความยาวได้ n = ${n}`
          });

          let foundIdx = -1;
          let lastLine = 3;
          for (let i = 0; i < n; i++) {
            steps.push({
              prev: lastLine, next: 4, ops, vars: { n, i },
              visuals: [makeArrayViz("L / intList", arr, { [i]: ["i"] }, { [i]: "compare" })],
              note: `รอบ i = ${i}: กำลังเช็ค intList[${i}] = ${arr[i]} < 0`
            });
            ops++;
            if (arr[i] < 0) {
              foundIdx = i;
              steps.push({
                prev: 4, next: 5, ops, vars: { n, i },
                visuals: [makeArrayViz("L / intList", arr, { [i]: ["i"] }, { [i]: "found" })],
                note: `เจอ ${arr[i]} < 0! กำลัง return ${i}`
              });
              steps.push({
                prev: 5, next: 9, ops, vars: { n, i, return: i },
                visuals: [makeArrayViz("L / intList", arr, { [i]: ["i"] }, { [i]: "found" })],
                note: `ส่งค่า ${i} กลับไปที่ p แล้วออกทันที (ไม่ตรวจช่องที่เหลือ)`
              });
              break;
            }
            lastLine = 4;
          }
          if (foundIdx === -1) {
            steps.push({
              prev: lastLine, next: 6, ops, vars: { n },
              visuals: [makeArrayViz("L / intList", arr)],
              note: `ตรวจครบ ${n} ตัวไม่เจอเลขติดลบ กำลัง return None`
            });
            steps.push({
              prev: 6, next: 9, ops, vars: { n, return: "None" },
              visuals: [makeArrayViz("L / intList", arr)],
              note: `ส่ง None กลับไปที่ p (กรณี Worst Case เช็คครบ ${ops} ครั้ง)`
            });
          }
          const summaryText = foundIdx === 0
            ? `Best Case: เช็คแค่ ${ops} ครั้งแม้ n=${n}`
            : `Worst/รอบนี้: เช็ค ${ops} ครั้ง (n=${n})`;
          return { steps, summaryText };
        },
        quiz: {
          prompt: "Best Case และ Worst Case ของ findNeg คือ Big-O อะไรตามลำดับ?",
          options: [
            "Best: O(1), Worst: O(n)",
            "Best: O(n), Worst: O(n)",
            "Best: O(1), Worst: O(1)",
            "Best: O(logn), Worst: O(n)"
          ],
          answer: "Best: O(1), Worst: O(n)",
          explain: "มี return i กลางลูป: Best (ตัวแรกติดลบ) จบใน 1 ครั้ง = O(1) | Worst (ไม่มีเลขติดลบ) ต้องวนครบ n ตัว = O(n)"
        }
      },
      {
        id: "u1-q1-even",
        label: "ด่าน 2 — ข้อ 1: เดินทีละ 2 (step 2)",
        posttestName: "Posttest 1 ข้อ 1",
        presets: [
          { id: "small", label: "n = 4", input: [10, 20, 30, 40] },
          { id: "large", label: "n = 8", input: [10, 20, 30, 40, 50, 60, 70, 80] }
        ],
        customInput: {
          type: "number-list",
          minLen: 2,
          maxLen: 8,
          placeholder: "เช่น 10, 20, 30, 40"
        },
        getLines(arr) {
          return [
            "def algorithm(S):",
            "    n = len(S)",
            "    total = 0",
            "    for j in range(0, n, 2):",
            "        total += S[j]",
            "    return total",
            "",
            `S = [${arr.join(", ")}]`,
            "res = algorithm(S)"
          ];
        },
        buildTrace(arr) {
          const n = arr.length;
          let total = 0;
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 8, ops: 0, vars: {}, note: "เตรียมสร้างลิสต์ S" });
          steps.push({
            prev: 8, next: 9, ops: 0, vars: {},
            visuals: [makeArrayViz("S", arr)],
            note: "ได้ลิสต์ S แล้ว เรียก algorithm(S)"
          });
          steps.push({
            prev: 9, next: 2, ops: 0, vars: {},
            visuals: [makeArrayViz("S", arr)],
            note: "เข้าสู่ฟังก์ชัน algorithm(S)"
          });
          steps.push({
            prev: 2, next: 3, ops: 0, vars: { n },
            visuals: [makeArrayViz("S", arr)],
            note: `ได้ความยาว n = ${n}`
          });
          steps.push({
            prev: 3, next: 4, ops: 0, vars: { n, total: 0 },
            visuals: [makeArrayViz("S", arr)],
            note: "ตั้งค่าเริ่มต้น total = 0"
          });
          let lastLine = 4;
          for (let j = 0; j < n; j += 2) {
            steps.push({
              prev: lastLine, next: 5, ops, vars: { n, total, j },
              visuals: [makeArrayViz("S", arr, { [j]: ["j"] }, { [j]: "active" })],
              note: `j กระโดดทีละ 2 -> ตอนนี้ j = ${j}`
            });
            total += arr[j];
            ops++;
            const nextL = j + 2 < n ? 4 : 6;
            steps.push({
              prev: 5, next: nextL, ops, vars: { n, total, j },
              visuals: [makeArrayViz("S", arr, { [j]: ["j"] }, { [j]: "found" })],
              note: `บวก S[${j}] (${arr[j]}) เข้า total ได้ ${total}`
            });
            lastLine = nextL;
          }
          steps.push({
            prev: 6, next: 9, ops, vars: { n, total, return: total },
            visuals: [makeArrayViz("S", arr)],
            note: `จบลูป! คืนค่า ${total} (รวมทำงาน ${ops} รอบ = n/2)`
          });
          return { steps, summaryText: `n=${n} ทำไป ${ops} รอบ (n/2)` };
        },
        quiz: {
          prompt: "ทายซิ! โค้ดเดินทีละ 2 (range(0, n, 2)) ได้ Big-O อะไร?",
          options: ["O(1)", "O(logn)", "O(n)", "O(n^2)"],
          answer: "O(n)",
          explain: "เดิน n/2 รอบ พอ n เพิ่ม 2 เท่า งานก็เพิ่ม 2 เท่า Big-O ตัดตัวคูณ 1/2 ทิ้ง เหลือ O(n)"
        }
      },
      {
        id: "u1-q4-seq",
        label: "ด่าน 3 — ข้อ 4: 2 ลูปต่อกัน ไม่ซ้อน",
        posttestName: "Posttest 1 ข้อ 4",
        presets: [
          { id: "small", label: "n = 3", input: 3 },
          { id: "large", label: "n = 6", input: 6 }
        ],
        customInput: {
          type: "number-range",
          min: 1,
          max: 10,
          placeholder: "1-10"
        },
        getLines(n) {
          return [
            "def function(n):",
            "    count = 0",
            "    for i in range(n):",
            "        count += 1",
            "    for j in range(n):",
            "        count += 1",
            "    return count",
            "",
            `function(${n})`
          ];
        },
        buildTrace(n) {
          let count = 0;
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 9, ops: 0, vars: {}, note: `เรียก function(${n})` });
          steps.push({ prev: 9, next: 2, ops: 0, vars: { n }, note: `เข้าสู่ฟังก์ชันด้วย n = ${n}` });
          steps.push({ prev: 2, next: 3, ops: 0, vars: { n, count: 0 }, note: "ตั้ง count = 0 แล้วเริ่มลูปแรก" });
          let lastLine = 3;
          for (let i = 0; i < n; i++) {
            steps.push({ prev: lastLine, next: 4, ops, vars: { n, count, i }, note: `ลูปแรก: i = ${i}` });
            count++;
            ops++;
            lastLine = i + 1 < n ? 3 : 5;
            steps.push({ prev: 4, next: lastLine, ops, vars: { n, count, i }, note: `นับ count = ${count}` });
          }
          for (let j = 0; j < n; j++) {
            steps.push({ prev: lastLine, next: 6, ops, vars: { n, count, j }, note: `ลูปสอง (ต่อจากลูปแรก ไม่ได้ซ้อน): j = ${j}` });
            count++;
            ops++;
            lastLine = j + 1 < n ? 5 : 7;
            steps.push({ prev: 6, next: lastLine, ops, vars: { n, count, j }, note: `นับ count = ${count}` });
          }
          steps.push({ prev: 7, next: 9, ops, vars: { n, count, return: count }, note: `จบทั้ง 2 ลูป รวม n + n = ${ops} รอบ` });
          return { steps, summaryText: `n=${n} ทำไป ${ops} รอบ (2n)` };
        },
        quiz: {
          prompt: "2 ลูปเรียงต่อกัน (ไม่ได้ซ้อนกัน) ได้ Big-O อะไร?",
          options: ["O(1)", "O(n)", "O(nlogn)", "O(n^2)"],
          answer: "O(n)",
          explain: "ลูปไม่ซ้อนกันจับบวกได้ n + n = 2n ตัดค่าคงที่ 2 ทิ้ง เหลือ O(n)"
        }
      },
      {
        id: "u1-q6-const",
        label: "ด่าน 4 — ข้อ 6: ลูปซ้อนค่าคงที่ range(25)",
        posttestName: "Posttest 1 ข้อ 6",
        presets: [
          { id: "small", label: "n = 2", input: 2 },
          { id: "large", label: "n = 4", input: 4 }
        ],
        customInput: {
          type: "number-range",
          min: 1,
          max: 8,
          placeholder: "1-8"
        },
        getLines(n) {
          return [
            "def function(n):",
            "    count = 0",
            "    for i in range(n):",
            "        for j in range(25):",
            "            count += 1",
            "    return count",
            "",
            `function(${n})`
          ];
        },
        buildTrace(n) {
          let count = 0;
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 8, ops: 0, vars: {}, note: `เรียก function(${n})` });
          steps.push({ prev: 8, next: 2, ops: 0, vars: { n }, note: `เข้าฟังก์ชัน n = ${n}, ลูปในวิ่งคงที่ 25 รอบ` });
          steps.push({ prev: 2, next: 3, ops: 0, vars: { n, count: 0 }, note: "ตั้ง count = 0" });
          let lastLine = 3;
          for (let i = 0; i < n; i++) {
            steps.push({ prev: lastLine, next: 4, ops, vars: { n, count, i }, note: `ลูปนอก i = ${i} (จะวนลูปใน 25 รอบ)` });
            lastLine = 4;
            for (let j = 0; j < 25; j++) {
              count++;
              ops++;
              if (j === 0 || j === 1 || j === 24) {
                const nextL = j < 24 ? 4 : (i + 1 < n ? 3 : 6);
                steps.push({
                  prev: 5, next: nextL, ops, vars: { n, count, i, j },
                  note: j === 24 ? `จบลูปในของ i=${i} (ครบ 25 รอบ, count=${count})` : `i=${i}, j=${j} -> count=${count}`
                });
                lastLine = nextL;
              }
            }
          }
          steps.push({ prev: 6, next: 8, ops, vars: { n, count, return: count }, note: `จบ! รวม ${n} x 25 = ${ops} รอบ` });
          return { steps, summaryText: `n=${n} ทำไป ${ops} รอบ (25n)` };
        },
        quiz: {
          prompt: "ลูป n รอบ ซ้อนกับลูปใน range(25) ได้ Big-O อะไร?",
          options: ["O(1)", "O(n)", "O(nlogn)", "O(n^2)"],
          answer: "O(n)",
          explain: "ลูปในล็อกตายตัว 25 รอบไม่ขึ้นกับ n รวมเป็น 25n รอบ ตัดค่าคงที่ 25 ทิ้ง เหลือ O(n)"
        }
      },
      {
        id: "u1-q14-smallest",
        label: "ด่าน 5 — ข้อ 14: findSmallest (ไม่มี return กลางลูป)",
        posttestName: "Posttest 1 ข้อ 14 (Best & Worst Case)",
        presets: [
          { id: "small", label: "n = 4 (น้อยสุดตัวแรก)", input: [2, 10, 51, 18] },
          { id: "large", label: "n = 8 (น้อยสุดตัวแรก)", input: [2, 10, 51, 18, 4, 31, 13, 9] }
        ],
        customInput: {
          type: "number-list",
          minLen: 2,
          maxLen: 8,
          placeholder: "เช่น 2, 10, 51, 18"
        },
        getLines(arr) {
          return [
            "def findSmallest(theValues):",
            "    n = len(theValues)",
            "    smallest = theValues[0]",
            "    for i in range(1, n):",
            "        if theValues[i] < smallest:",
            "            smallest = theValues[i]",
            "    return smallest",
            "",
            `theValues = [${arr.join(", ")}]`,
            "ans = findSmallest(theValues)"
          ];
        },
        buildTrace(arr) {
          const n = arr.length;
          let smallest = arr[0];
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 9, ops: 0, vars: {}, note: "เตรียมสร้างลิสต์ theValues" });
          steps.push({
            prev: 9, next: 10, ops: 0, vars: {},
            visuals: [makeArrayViz("theValues", arr)],
            note: "ได้ลิสต์ theValues แล้ว เรียก findSmallest(theValues)"
          });
          steps.push({
            prev: 10, next: 2, ops: 0, vars: {},
            visuals: [makeArrayViz("theValues", arr)],
            note: "เข้าฟังก์ชัน findSmallest"
          });
          steps.push({
            prev: 2, next: 3, ops: 0, vars: { n },
            visuals: [makeArrayViz("theValues", arr, { 0: ["smallest"] }, { 0: "found" })],
            note: `ได้ n = ${n}, ตั้ง smallest = ช่องแรก (${arr[0]})`
          });
          steps.push({
            prev: 3, next: 4, ops: 0, vars: { n, smallest },
            visuals: [makeArrayViz("theValues", arr, { 0: ["smallest"] }, { 0: "found" })],
            note: "เริ่มวน i ตั้งแต่ 1 ถึง n-1"
          });
          let lastLine = 4;
          for (let i = 1; i < n; i++) {
            steps.push({
              prev: lastLine, next: 5, ops, vars: { n, smallest, i },
              visuals: [makeArrayViz("theValues", arr, { [i]: ["i"] }, { [i]: "compare" })],
              note: `เช็ค i = ${i} (ถึงตัวแรกน้อยสุดแล้วก็ออกกลางคันไม่ได้)`
            });
            ops++;
            if (arr[i] < smallest) {
              steps.push({
                prev: 5, next: 6, ops, vars: { n, smallest, i },
                visuals: [makeArrayViz("theValues", arr, { [i]: ["i"] }, { [i]: "active" })],
                note: `${arr[i]} < ${smallest} เป็นจริง! กำลังอัปเดต smallest`
              });
              smallest = arr[i];
              lastLine = 6;
            } else {
              lastLine = 5;
            }
          }
          steps.push({
            prev: lastLine, next: 7, ops, vars: { n, smallest, return: smallest },
            visuals: [makeArrayViz("theValues", arr)],
            note: `จบ! ต้องวนครบจนสุดลิสต์ (${ops} รอบ = n-1) ถึงค่อย return`
          });
          return { steps, summaryText: `n=${n} เช็คครบ ${ops} ครั้ง (n-1)` };
        },
        quiz: {
          prompt: "Best Case ของ findSmallest (เมื่อค่าน้อยสุดอยู่ช่องแรกแล้ว) คือ Big-O อะไร?",
          options: ["O(1)", "O(logn)", "O(n)", "O(n^2)"],
          answer: "O(n)",
          explain: "ไม่มี return กลางลูป! จึงต้องวนเทียบให้ครบทุกตัวจนสุดลิสต์ทั้ง Best Case และ Worst Case = O(n)"
        }
      },
      {
        id: "u1-q5-logn",
        label: "ด่าน 6 — ข้อ 5: หารครึ่ง i = i // 2",
        posttestName: "Posttest 1 ข้อ 5",
        presets: [
          { id: "small", label: "n = 8", input: 8 },
          { id: "large", label: "n = 16", input: 16 }
        ],
        customInput: {
          type: "number-range",
          min: 2,
          max: 64,
          placeholder: "2-64"
        },
        getLines(n) {
          return [
            "def function(n):",
            "    count = 0",
            "    i = n",
            "    while i >= 1:",
            "        count += 1",
            "        i = i // 2",
            "    return count",
            "",
            `function(${n})`
          ];
        },
        buildTrace(n) {
          let count = 0;
          let i = n;
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 9, ops: 0, vars: {}, note: `เรียก function(${n})` });
          steps.push({ prev: 9, next: 2, ops: 0, vars: { n }, note: `เข้าฟังก์ชัน ด้วย n = ${n}` });
          steps.push({ prev: 2, next: 3, ops: 0, vars: { n, count: 0 }, note: "ตั้ง count = 0" });
          steps.push({ prev: 3, next: 4, ops: 0, vars: { n, count: 0, i }, note: `กำหนด i = ${i} แล้วเช็คเงื่อนไข while` });

          while (i >= 1) {
            steps.push({ prev: 4, next: 5, ops, vars: { n, count, i }, note: `เงื่อนไข ${i} >= 1 เป็นจริง -> เพิ่ม count` });
            count++;
            ops++;
            steps.push({ prev: 5, next: 6, ops, vars: { n, count, i }, note: `count = ${count} แล้วเตรียมหาร i ครึ่งหนึ่ง` });
            i = Math.floor(i / 2);
            steps.push({ prev: 6, next: 4, ops, vars: { n, count, i }, note: `หารครึ่งแล้ว! ตอนนี้ i = ${i} (กลับไปเช็ค while)` });
          }

          steps.push({ prev: 4, next: 7, ops, vars: { n, count, i }, note: `เงื่อนไข ${i} >= 1 เป็นเท็จ -> ออกจาก while` });
          steps.push({ prev: 7, next: 9, ops, vars: { n, count, i, return: count }, note: `คืนค่า ${count} (ทำไปแค่ ${ops} รอบ)` });
          return { steps, summaryText: `n=${n} ทำไปแค่ ${ops} รอบ` };
        },
        quiz: {
          prompt: "ลูปที่ลดค่า i ลงครึ่งหนึ่งทุกรอบ (i = i // 2) ได้ Big-O อะไร?",
          options: ["O(1)", "O(logn)", "O(n)", "O(nlogn)"],
          answer: "O(logn)",
          explain: "สังเกตว่าจาก n=8 เพิ่มเป็น n=16 (2 เท่า) จำนวนรอบเพิ่มแค่ +1 (4 -> 5 รอบ) นี่คือ O(logn)"
        }
      },
      {
        id: "u1-q12-nlogn",
        label: "ด่าน 7 — ข้อ 12 (จุดเน้น!): ลูป n ครอบหารครึ่ง",
        posttestName: "Posttest 1 ข้อ 12 (จุดเน้นข้อสอบ)",
        presets: [
          { id: "small", label: "n = 4", input: 4 },
          { id: "large", label: "n = 8", input: 8 }
        ],
        customInput: {
          type: "number-range",
          min: 2,
          max: 10,
          placeholder: "2-10"
        },
        getLines(n) {
          return [
            "def function(n):",
            "    count = 0",
            "    for i in range(n):",
            "        j = n",
            "        while j >= 1:",
            "            count += 1",
            "            j = j // 2",
            "    return count",
            "",
            `function(${n})`
          ];
        },
        buildTrace(n) {
          let count = 0;
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 10, ops: 0, vars: {}, note: `เรียก function(${n})` });
          steps.push({ prev: 10, next: 2, ops: 0, vars: { n }, note: `เข้าฟังก์ชัน n = ${n}` });
          steps.push({ prev: 2, next: 3, ops: 0, vars: { n, count: 0 }, note: `มีลูปนอก for i in range(${n}) ครอบ while j //= 2 อยู่` });

          let lastLine = 3;
          for (let i = 0; i < n; i++) {
            let j = n;
            steps.push({ prev: lastLine, next: 4, ops, vars: { n, count, i }, note: `ลูปนอกรอบ i = ${i} -> กำลังตั้ง j = ${n}` });
            steps.push({ prev: 4, next: 5, ops, vars: { n, count, i, j }, note: `j = ${j} เริ่มเช็ค while` });
            while (j >= 1) {
              steps.push({ prev: 5, next: 6, ops, vars: { n, count, i, j }, note: `i=${i}, j=${j} >= 1 -> นับ count` });
              count++;
              ops++;
              steps.push({ prev: 6, next: 7, ops, vars: { n, count, i, j }, note: `count = ${count}, เตรียมหาร j ครึ่งหนึ่ง` });
              j = Math.floor(j / 2);
              steps.push({ prev: 7, next: 5, ops, vars: { n, count, i, j }, note: `หารครึ่งแล้ว j = ${j}` });
            }
            lastLine = 5;
          }

          steps.push({ prev: lastLine, next: 8, ops, vars: { n, count }, note: `จบลูปนอกครบ ${n} รอบแล้ว` });
          steps.push({ prev: 8, next: 10, ops, vars: { n, count, return: count }, note: `คืนค่า ${count} (ลูปนอก ${n} x ลูปในหารครึ่ง = ${ops} รอบ)` });
          return { steps, summaryText: `n=${n} ทำไป ${ops} รอบ` };
        },
        quiz: {
          prompt: "ลูปนอก n รอบ ครอบลูปในที่หารครึ่ง (j // 2) ได้ Big-O อะไร?",
          options: ["O(logn)", "O(n)", "O(nlogn)", "O(n^2)"],
          answer: "O(nlogn)",
          explain: "ห้ามมองแค่ j // 2 แล้วตอบ O(logn)! ต้องจับ นอก (n) x ใน (logn) = O(nlogn)"
        }
      },
      {
        id: "u1-q13-square",
        label: "ด่าน 8 — ข้อ 13: ลูปซ้อนสี่เหลี่ยม (n x n)",
        posttestName: "Posttest 1 ข้อ 13",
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
            "def function(n):",
            "    count = 0",
            "    for i in range(n):",
            "        for j in range(n):",
            "            count += 1",
            "    return count",
            "",
            `function(${n})`
          ];
        },
        buildTrace(n) {
          let count = 0;
          let ops = 0;
          const filled = [];
          const steps = [];
          steps.push({
            prev: null, next: 8, ops: 0, vars: {},
            visuals: [{ type: "grid", n, filled: [], active: null }],
            note: `เรียก function(${n})`
          });
          steps.push({
            prev: 8, next: 3, ops: 0, vars: { n, count: 0 },
            visuals: [{ type: "grid", n, filled: [], active: null }],
            note: `ตาราง ${n} x ${n}: กำลังเติมเต็มรูปสี่เหลี่ยม`
          });
          let lastLine = 3;
          for (let i = 0; i < n; i++) {
            steps.push({
              prev: lastLine, next: 4, ops, vars: { n, count, i },
              visuals: [{ type: "grid", n, filled: filled.slice(), active: null }],
              note: `แถว i = ${i}: วิ่ง j ครบทุกช่อง (${n} ช่อง)`
            });
            lastLine = 4;
            for (let j = 0; j < n; j++) {
              steps.push({
                prev: lastLine, next: 5, ops, vars: { n, count, i, j },
                visuals: [{ type: "grid", n, filled: filled.slice(), active: `${i},${j}` }],
                note: `กำลังนับช่อง (${i},${j})`
              });
              count++;
              ops++;
              filled.push(`${i},${j}`);
              const nextL = j + 1 < n ? 4 : (i + 1 < n ? 3 : 6);
              steps.push({
                prev: 5, next: nextL, ops, vars: { n, count, i, j },
                visuals: [{ type: "grid", n, filled: filled.slice(), active: `${i},${j}` }],
                note: `ช่อง (${i},${j}) -> count = ${count}`
              });
              lastLine = nextL;
            }
          }
          steps.push({
            prev: 6, next: 8, ops, vars: { n, count, return: count },
            visuals: [{ type: "grid", n, filled: filled.slice(), active: null }],
            note: `เต็มตารางสี่เหลี่ยม ${n}x${n} = ${ops} รอบ`
          });
          return { steps, summaryText: `n=${n} ทำไป ${ops} รอบ (n^2)` };
        },
        quiz: {
          prompt: "ลูปซ้อน 2 ชั้นที่วิ่งถึง n ทั้งคู่ ได้ Big-O อะไร?",
          options: ["O(n)", "O(nlogn)", "O(n^2)", "O(n^3)"],
          answer: "O(n^2)",
          explain: "เกิดพื้นที่สี่เหลี่ยม n x n รอบ (เช่น n=3 ทำ 9, n=5 ทำ 25) จึงเป็น O(n^2)"
        }
      },
      {
        id: "u1-q11-triangle",
        label: "ด่าน 9 — ข้อ 11 (จุดเน้น!): ลูปสามเหลี่ยม range(i+1)",
        posttestName: "Posttest 1 ข้อ 11 (จุดเน้นข้อสอบ)",
        presets: [
          { id: "small", label: "n = 4", input: 4 },
          { id: "large", label: "n = 6", input: 6 }
        ],
        customInput: {
          type: "number-range",
          min: 1,
          max: 7,
          placeholder: "1-7"
        },
        getLines(n) {
          return [
            "def function(n):",
            "    count = 0",
            "    for i in range(n):",
            "        for j in range(i+1):",
            "            count += 1",
            "    return count",
            "",
            `function(${n})`
          ];
        },
        buildTrace(n) {
          let count = 0;
          let ops = 0;
          const filled = [];
          const steps = [];
          steps.push({
            prev: null, next: 8, ops: 0, vars: {},
            visuals: [{ type: "grid", n, filled: [], active: null }],
            note: `เรียก function(${n})`
          });
          steps.push({
            prev: 8, next: 3, ops: 0, vars: { n, count: 0 },
            visuals: [{ type: "grid", n, filled: [], active: null }],
            note: "สังเกตรูปตารางด้านขวา! ลูปนี้เติมครึ่งหนึ่งของสี่เหลี่ยม = รูปสามเหลี่ยม"
          });
          let lastLine = 3;
          for (let i = 0; i < n; i++) {
            steps.push({
              prev: lastLine, next: 4, ops, vars: { n, count, i },
              visuals: [{ type: "grid", n, filled: filled.slice(), active: null }],
              note: `แถว i = ${i}: วิ่ง j แค่ 0..${i} (${i + 1} ช่อง)`
            });
            lastLine = 4;
            for (let j = 0; j <= i; j++) {
              steps.push({
                prev: lastLine, next: 5, ops, vars: { n, count, i, j },
                visuals: [{ type: "grid", n, filled: filled.slice(), active: `${i},${j}` }],
                note: `กำลังนับช่อง (${i},${j})`
              });
              count++;
              ops++;
              filled.push(`${i},${j}`);
              const nextL = j < i ? 4 : (i + 1 < n ? 3 : 6);
              steps.push({
                prev: 5, next: nextL, ops, vars: { n, count, i, j },
                visuals: [{ type: "grid", n, filled: filled.slice(), active: `${i},${j}` }],
                note: `(${i},${j}) -> count = ${count}`
              });
              lastLine = nextL;
            }
          }
          steps.push({
            prev: 6, next: 8, ops, vars: { n, count, return: count },
            visuals: [{ type: "grid", n, filled: filled.slice(), active: null }],
            note: `จบ! ได้รูปสามเหลี่ยม = ครึ่งสี่เหลี่ยม n x n (${ops} รอบ)`
          });
          return { steps, summaryText: `n=${n} ทำไป ${ops} รอบ = n(n+1)/2` };
        },
        quiz: {
          prompt: "ลูปซ้อนแบบสามเหลี่ยม for j in range(i+1) ได้ Big-O อะไร?",
          options: ["O(n)", "O(nlogn)", "O(n^2)", "O(n^3)"],
          answer: "O(n^2)",
          explain: "พื้นที่สามเหลี่ยมคือครึ่งหนึ่งของสี่เหลี่ยม = 0.5n^2 + 0.5n ซึ่ง Big-O ตัด 0.5 ทิ้ง จึงเป็น O(n^2) ไม่ใช่ O(n)"
        }
      },
      {
        id: "u1-q8-triple",
        label: "ด่าน 10 — ข้อ 8: ลูปซ้อน 3 ชั้น (i, j, k)",
        posttestName: "Posttest 1 ข้อ 8",
        presets: [
          { id: "small", label: "n = 2", input: 2 },
          { id: "large", label: "n = 4", input: 4 }
        ],
        customInput: {
          type: "number-range",
          min: 1,
          max: 5,
          placeholder: "1-5"
        },
        getLines(n) {
          const A = Array.from({ length: n }, (_, i) => i + 1);
          const B = Array.from({ length: n }, (_, i) => (i === 0 ? n * 2 : 1));
          return [
            "def algorithm(A, B):",
            "    n = len(A)",
            "    count = 0",
            "    for i in range(n):",
            "        total = 0",
            "        for j in range(n):",
            "            for k in range(1+j):",
            "                total += A[k]",
            "        if B[i] == total:",
            "            count += 1",
            "    return count",
            "",
            `A = [${A.join(", ")}]`,
            `B = [${B.join(", ")}]`,
            "ans = algorithm(A, B)"
          ];
        },
        buildTrace(n) {
          const A = Array.from({ length: n }, (_, i) => i + 1);
          const B = Array.from({ length: n }, (_, i) => (i === 0 ? n * 2 : 1));
          let count = 0;
          let ops = 0;
          const steps = [];
          steps.push({ prev: null, next: 13, ops: 0, vars: {}, note: "เตรียมสร้างลิสต์ A" });
          steps.push({
            prev: 13, next: 14, ops: 0, vars: {},
            visuals: [makeArrayViz("A", A)],
            note: "สร้าง A แล้ว เตรียมสร้างลิสต์ B"
          });
          steps.push({
            prev: 14, next: 15, ops: 0, vars: {},
            visuals: [makeArrayViz("A", A)],
            note: `ได้ A และ B=[${B.join(", ")}] แล้ว เรียก algorithm(A, B)`
          });
          steps.push({
            prev: 15, next: 4, ops: 0, vars: { n, count: 0 },
            visuals: [makeArrayViz("A", A)],
            note: `ลูปซ้อน 3 ชั้น: i (${n} รอบ) x j (${n} รอบ) x k (1+j รอบ)`
          });
          let lastLine = 4;
          for (let i = 0; i < n; i++) {
            let total = 0;
            steps.push({
              prev: lastLine, next: 5, ops, vars: { n, count, i, total },
              visuals: [makeArrayViz("A", A)],
              note: `ลูปนอก i = ${i} -> รีเซ็ต total = 0`
            });
            lastLine = 5;
            for (let j = 0; j < n; j++) {
              for (let k = 0; k <= j; k++) {
                total += A[k];
                ops++;
                if (n <= 3 || k === j) {
                  steps.push({
                    prev: lastLine, next: 8, ops, vars: { n, count, i, j, k, total },
                    visuals: [makeArrayViz("A", A, { [k]: ["k"] }, { [k]: "active" })],
                    note: `i=${i}, j=${j}, k=${k}: บวก A[${k}] -> งานสะสม = ${ops}`
                  });
                  lastLine = 8;
                }
              }
            }
            steps.push({
              prev: lastLine, next: 9, ops, vars: { n, count, i, total },
              visuals: [makeArrayViz("A", A)],
              note: `เช็ค B[${i}] (${B[i]}) == total (${total})`
            });
            if (B[i] === total) {
              count++;
              steps.push({
                prev: 9, next: 10, ops, vars: { n, count, i, total },
                visuals: [makeArrayViz("A", A)],
                note: `ตรงกัน! เพิ่ม count = ${count}`
              });
              lastLine = 10;
            } else {
              lastLine = 9;
            }
          }
          steps.push({
            prev: lastLine, next: 11, ops, vars: { n, count },
            visuals: [makeArrayViz("A", A)],
            note: `จบลูปนอกครบ ${n} รอบ`
          });
          steps.push({
            prev: 11, next: 15, ops, vars: { n, count, return: count },
            visuals: [makeArrayViz("A", A)],
            note: `คืนค่า ${count} (รวมทำงาน ${ops} ครั้ง)`
          });
          return { steps, summaryText: `n=${n} ทำไป ${ops} รอบ` };
        },
        quiz: {
          prompt: "ลูปซ้อน 3 ชั้นแบบนี้ได้ Big-O อะไร?",
          options: ["O(n)", "O(n^2)", "O(n^3)", "O(2^n)"],
          answer: "O(n^3)",
          explain: "ข้างใน 2 ชั้น (j กับ k) คือ O(n^2) พอครอบด้วยลูป i อีก n รอบ -> n x n^2 = O(n^3)"
        }
      }
    ]
  });
})(window);
