(function (global) {
  "use strict";

  function makeArrayViz(label, arr, ptrs, states) {
    return {
      type: "array",
      title: `Objects: Array ${label}`,
      items: arr,
      pointers: ptrs || {},
      states: states || {}
    };
  }

  global.AlgoRegistry.registerChapter({
    id: "unit-1",
    number: 1,
    title: "บทที่ 1 บทนำ & Algorithm Efficiency (Big-O)",
    shortTitle: "Unit 1: บทนำ & Big-O",
    sourceFiles: [
      "บทที่ 1 บทนำ.pdf",
      "Lecture 2.1 Algorithm Analysis.pdf",
      "Lecture 2.2 Fundamentals of the Analysis of Algorithm Efficiency.pdf",
      "Posttest 1: Algorithm Efficiency (13/15)"
    ],
    scoreBadge: "Posttest 1: 13/15",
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
    mistakes: [
      {
        source: "Posttest 1 — ข้อ 11",
        stageId: "u1-q11-triangle",
        topic: "ลูปซ้อนสามเหลี่ยม range(i+1)",
        wrong: "O(n)",
        right: "O(n^2)",
        tip: "ลองดูตารางในด่านนี้: ลูปในวิ่ง 1+2+...+n = n(n+1)/2 ช่อง เป็นรูปสามเหลี่ยม (ครึ่งสี่เหลี่ยม) ดีกรี 2 เสมอ"
      },
      {
        source: "Posttest 1 — ข้อ 12",
        stageId: "u1-q12-nlogn",
        topic: "ลูป n ครอบลูปหารครึ่ง (j //= 2)",
        wrong: "O(logn)",
        right: "O(nlogn)",
        tip: "เจอ j //= 2 อย่าเพิ่งรีบตอบ O(logn) ให้เช็คข้างบนก่อนว่ามี for i in range(n) ครอบอยู่ไหม ถ้ามีต้องคูณกัน"
      }
    ],
    stages: [
      {
        id: "u1-q2-findneg",
        label: "ด่าน 1 — ข้อ 2: findNeg (Best Case)",
        posttestName: "Posttest 1 ข้อ 2 (Best Case)",
        presets: [
          { id: "small", label: "n = 4 (ติดลบตัวแรก)", input: [-12, 50, 4, 67] },
          { id: "large", label: "n = 8 (ติดลบตัวแรก)", input: [-12, 50, 4, 67, 39, 22, 43, 2] }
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
          for (let i = 0; i < n; i++) {
            steps.push({
              prev: i === 0 ? 3 : 4, next: 4, ops, vars: { n, i },
              visuals: [makeArrayViz("L / intList", arr, { [i]: ["i"] }, { [i]: "compare" })],
              note: `รอบ i = ${i}: กำลังเช็ค intList[${i}] = ${arr[i]} < 0`
            });
            ops++;
            if (arr[i] < 0) {
              foundIdx = i;
              steps.push({
                prev: 4, next: 5, ops, vars: { n, i, return: i },
                visuals: [makeArrayViz("L / intList", arr, { [i]: ["i"] }, { [i]: "found" })],
                note: `เจอ ${arr[i]} < 0! ทำ return ${i} ออกทันทีโดยไม่ตรวจช่องที่เหลือ`
              });
              break;
            }
          }
          if (foundIdx === -1) {
            steps.push({
              prev: 4, next: 6, ops, vars: { n, return: "None" },
              visuals: [makeArrayViz("L / intList", arr)],
              note: `ตรวจครบ ${n} ตัวไม่เจอเลขติดลบ จึง return None (กรณี Worst Case)`
            });
          }
          const bestCaseNote = foundIdx === 0
            ? `เช็คแค่ ${ops} ครั้งแม้ n=${n}`
            : `รอบนี้เช็ค ${ops} ครั้ง (Worst Case เมื่อไม่มีเลขติดลบตรงต้นลิสต์)`;
          return { steps, summaryText: bestCaseNote };
        },
        quiz: {
          prompt: "Best Case ของ findNeg เมื่อเลขติดลบอยู่ช่องแรกคือ Big-O อะไร?",
          options: ["O(1)", "O(logn)", "O(n)", "O(n^2)"],
          answer: "O(1)",
          explain: "มี return i อยู่กลางลูป พอเจอตัวแรกติดลบก็จบเลย ไม่ว่าลิสต์จะยาว 4 หรือ 1,000,000 ตัว ก็เช็คแค่ 1 ครั้ง"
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
          for (let j = 0; j < n; j += 2) {
            steps.push({
              prev: j === 0 ? 4 : 5, next: 5, ops, vars: { n, total, j },
              visuals: [makeArrayViz("S", arr, { [j]: ["j"] }, { [j]: "active" })],
              note: `j กระโดดทีละ 2 -> j = ${j}`
            });
            total += arr[j];
            ops++;
            steps.push({
              prev: 5, next: j + 2 < n ? 4 : 6, ops, vars: { n, total, j },
              visuals: [makeArrayViz("S", arr, { [j]: ["j"] }, { [j]: "found" })],
              note: `บวก S[${j}] (${arr[j]}) เข้า total ได้ ${total}`
            });
          }
          steps.push({
            prev: 6, next: 9, ops, vars: { n, total, return: total },
            visuals: [makeArrayViz("S", arr)],
            note: `จบลูป! รวมทำงาน ${ops} รอบ (ประมาณ n/2)`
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
          for (let i = 0; i < n; i++) {
            steps.push({ prev: i === 0 ? 3 : 4, next: 4, ops, vars: { n, count, i }, note: `ลูปแรก: i = ${i}` });
            count++;
            ops++;
            steps.push({ prev: 4, next: i + 1 < n ? 3 : 5, ops, vars: { n, count, i }, note: `นับ count = ${count}` });
          }
          for (let j = 0; j < n; j++) {
            steps.push({ prev: j === 0 ? 5 : 6, next: 6, ops, vars: { n, count, j }, note: `ลูปสอง (ต่อจากลูปแรก ไม่ได้ซ้อน): j = ${j}` });
            count++;
            ops++;
            steps.push({ prev: 6, next: j + 1 < n ? 5 : 7, ops, vars: { n, count, j }, note: `นับ count = ${count}` });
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
          for (let i = 0; i < n; i++) {
            steps.push({ prev: i === 0 ? 3 : 5, next: 4, ops, vars: { n, count, i }, note: `ลูปนอก i = ${i} (จะวนลูปใน 25 รอบ)` });
            for (let j = 0; j < 25; j++) {
              count++;
              ops++;
              if (j === 0 || j === 1 || j === 24) {
                const nextL = j < 24 ? 4 : (i + 1 < n ? 3 : 6);
                steps.push({
                  prev: 5, next: nextL, ops, vars: { n, count, i, j },
                  note: j === 24 ? `จบลูปในของ i=${i} (ครบ 25 รอบ, count=${count})` : `i=${i}, j=${j} -> count=${count}`
                });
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
        label: "ด่าน 5 — ข้อ 14: findSmallest (Best Case)",
        posttestName: "Posttest 1 ข้อ 14 (ไม่มี return กลางลูป)",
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
          for (let i = 1; i < n; i++) {
            steps.push({
              prev: i === 1 ? 4 : 5, next: 5, ops, vars: { n, smallest, i },
              visuals: [makeArrayViz("theValues", arr, { [i]: ["i"] }, { [i]: "compare" })],
              note: `เช็ค i = ${i} (แม้ตัวแรกน้อยสุดแล้วก็ออกกลางคันไม่ได้)`
            });
            ops++;
            if (arr[i] < smallest) {
              smallest = arr[i];
              steps.push({
                prev: 5, next: 6, ops, vars: { n, smallest, i },
                visuals: [makeArrayViz("theValues", arr, { [i]: ["i", "new"] }, { [i]: "active" })],
                note: `${arr[i]} น้อยกว่า -> อัปเดต smallest = ${smallest}`
              });
            }
          }
          steps.push({
            prev: 5, next: 7, ops, vars: { n, smallest, return: smallest },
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
          steps.push({ prev: 9, next: 3, ops: 0, vars: { n, count: 0 }, note: `ตั้ง count = 0 และ i = ${n}` });
          while (i >= 1) {
            steps.push({ prev: ops === 0 ? 3 : 6, next: 4, ops, vars: { n, count, i }, note: `เช็ค while ${i} >= 1 -> จริง` });
            count++;
            ops++;
            steps.push({ prev: 4, next: 5, ops, vars: { n, count, i }, note: `นับ count = ${count}` });
            i = Math.floor(i / 2);
            steps.push({ prev: 5, next: i >= 1 ? 6 : 7, ops, vars: { n, count, i }, note: `หารครึ่ง! i เหลือ ${i}` });
          }
          steps.push({ prev: 7, next: 9, ops, vars: { n, count, i, return: count }, note: `i = 0 < 1 หยุดลูป! ทำไปแค่ ${ops} รอบ` });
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
        label: "ด่าน 7 — ข้อ 12 (เคยพลาด!): ลูป n ครอบหารครึ่ง",
        posttestName: "Posttest 1 ข้อ 12 (จุดที่เคยพลาด)",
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
          steps.push({ prev: 10, next: 3, ops: 0, vars: { n, count: 0 }, note: `มีลูปนอก for i in range(${n}) ครอบ while j //= 2 อยู่` });
          for (let i = 0; i < n; i++) {
            let j = n;
            steps.push({ prev: i === 0 ? 3 : 7, next: 4, ops, vars: { n, count, i }, note: `ลูปนอกรอบ i = ${i} -> รีเซ็ต j = ${n} ใหม่` });
            while (j >= 1) {
              count++;
              ops++;
              const nextJ = Math.floor(j / 2);
              const nextL = nextJ >= 1 ? 5 : (i + 1 < n ? 3 : 8);
              steps.push({
                prev: 6, next: nextL, ops, vars: { n, count, i, j: nextJ },
                note: `i=${i}: j=${j} -> count=${count}, หารครึ่งเหลือ ${nextJ}`
              });
              j = nextJ;
            }
          }
          steps.push({ prev: 8, next: 10, ops, vars: { n, count, return: count }, note: `จบ! ลูปนอก ${n} รอบ x ลูปในหารครึ่ง = ${ops} รอบ` });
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
          for (let i = 0; i < n; i++) {
            steps.push({
              prev: i === 0 ? 3 : 5, next: 4, ops, vars: { n, count, i },
              visuals: [{ type: "grid", n, filled: filled.slice(), active: null }],
              note: `แถว i = ${i}: วิ่ง j ครบทุกช่อง (${n} ช่อง)`
            });
            for (let j = 0; j < n; j++) {
              count++;
              ops++;
              filled.push(`${i},${j}`);
              const nextL = j + 1 < n ? 4 : (i + 1 < n ? 3 : 6);
              steps.push({
                prev: 5, next: nextL, ops, vars: { n, count, i, j },
                visuals: [{ type: "grid", n, filled: filled.slice(), active: `${i},${j}` }],
                note: `ช่อง (${i},${j}) -> count = ${count}`
              });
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
        label: "ด่าน 9 — ข้อ 11 (เคยพลาด!): ลูปสามเหลี่ยม range(i+1)",
        posttestName: "Posttest 1 ข้อ 11 (จุดที่เคยพลาด)",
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
          for (let i = 0; i < n; i++) {
            steps.push({
              prev: i === 0 ? 3 : 5, next: 4, ops, vars: { n, count, i },
              visuals: [{ type: "grid", n, filled: filled.slice(), active: null }],
              note: `แถว i = ${i}: วิ่ง j แค่ 0..${i} (${i + 1} ช่อง)`
            });
            for (let j = 0; j <= i; j++) {
              count++;
              ops++;
              filled.push(`${i},${j}`);
              const nextL = j < i ? 4 : (i + 1 < n ? 3 : 6);
              steps.push({
                prev: 5, next: nextL, ops, vars: { n, count, i, j },
                visuals: [{ type: "grid", n, filled: filled.slice(), active: `${i},${j}` }],
                note: `(${i},${j}) -> count = ${count}`
              });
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
          for (let i = 0; i < n; i++) {
            let total = 0;
            steps.push({
              prev: i === 0 ? 4 : 9, next: 5, ops, vars: { n, count, i, total },
              visuals: [makeArrayViz("A", A)],
              note: `ลูปนอก i = ${i} -> รีเซ็ต total = 0`
            });
            for (let j = 0; j < n; j++) {
              for (let k = 0; k <= j; k++) {
                total += A[k];
                ops++;
                if (n <= 3 || k === j) {
                  const nextL = k < j ? 7 : (j + 1 < n ? 6 : 9);
                  steps.push({
                    prev: 8, next: nextL, ops, vars: { n, count, i, j, k, total },
                    visuals: [makeArrayViz("A", A, { [k]: ["k"] }, { [k]: "active" })],
                    note: `i=${i}, j=${j}, k=${k}: บวก A[${k}] -> งานสะสม = ${ops}`
                  });
                }
              }
            }
            if (B[i] === total) {
              count++;
              steps.push({
                prev: 9, next: 10, ops, vars: { n, count, i, total },
                visuals: [makeArrayViz("A", A)],
                note: `B[${i}] == total (${total}) -> count เพิ่มเป็น ${count}`
              });
            }
          }
          steps.push({
            prev: 11, next: 15, ops, vars: { n, count, return: count },
            visuals: [makeArrayViz("A", A)],
            note: `จบ 3 ชั้น! n=${n} ทำงานทั้งหมด ${ops} ครั้ง`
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
