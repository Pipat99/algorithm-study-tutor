(function (global) {
  "use strict";

  function buildBstNode(val) {
    return { val, left: null, right: null };
  }

  function insertIntoBst(root, val) {
    if (!root) return buildBstNode(val);
    if (val < root.val) root.left = insertIntoBst(root.left, val);
    else if (val > root.val) root.right = insertIntoBst(root.right, val);
    return root;
  }

  function buildBstFromArray(arr) {
    let r = null;
    for (const v of arr) r = insertIntoBst(r, v);
    return r;
  }

  function toRenderTree(node, stateMap, activeEdgeVal) {
    if (!node) return null;
    return {
      id: String(node.val),
      label: String(node.val),
      state: (stateMap && stateMap[node.val]) || "default",
      edgeActive: node.val === activeEdgeVal,
      left: toRenderTree(node.left, stateMap, activeEdgeVal),
      right: toRenderTree(node.right, stateMap, activeEdgeVal)
    };
  }

  global.AlgoRegistry.registerChapter({
    id: "unit-5",
    number: 5,
    title: "บทที่ 5 Search Tree (Binary Search Tree)",
    shortTitle: "Unit 5: Search Tree (BST)",
    sourceFiles: [
      "Lecture 5.2 Search Tree.pdf"
    ],
    scoreBadge: "3 ด่าน (SVG BST)",
    cheatSheet: [
      {
        title: "1. กฎเหล็กของ Binary Search Tree (BST)",
        text: "ทุกโหนดฝั่งซ้ายต้องมีค่าน้อยกว่าพ่อ และทุกโหนดฝั่งขวาต้องมีค่ามากกว่าพ่อ (ถ้าเดินแบบ Inorder จะได้ข้อมูลเรียงจากน้อยไปมากพอดี)"
      },
      {
        title: "2. BST Search & Insert -> O(h) ขึ้นกับความสูง h",
        text: "ถ้าต้นไม้สมดุล ความสูง h ~ log2(n) -> เร็ว O(logn) | แต่ถ้าใส่เลขเรียงกันเข้าไป ต้นไม้จะเอียงข้างเดียว (Skewed) ความสูง h = n -> ช้าลงเป็น O(n)"
      },
      {
        title: "3. BST Deletion กรณี 1 (มีลูก <= 1 ตัว)",
        text: "ถ้าโหนดที่จะลบไม่มีลูกหรือมีลูกแค่ 1 ตัว ให้เชื่อมโหนดพ่อของมันตรงข้ามไปหาลูกตัวนั้นได้เลย (Bypass)"
      },
      {
        title: "4. BST Deletion กรณี 2 (มีลูกครบ 2 ตัว)",
        text: "หาตัวที่มากที่สุดในกิ่งซ้าย (Inorder Predecessor: ลงซ้าย 1 ก้าวแล้วชิดขวาสุด) เอาค่ามาแทนที่ตัวที่จะลบ แล้วค่อยลบตัวสำรองนั้นออก"
      }
    ],
    mistakes: [],
    stages: [
      {
        id: "u5-bst-search",
        label: "ด่าน 1 — tree_search(root, k): ต้นไม้สมดุล vs เอียงข้างเดียว",
        posttestName: "Lecture 5.2: BST Search",
        presets: [
          { id: "balanced", label: "ต้นไม้สมดุล (หา 4)", input: { treeArr: [9, 5, 12, 1, 7, 10, 4], k: 4 } },
          { id: "skewed", label: "ต้นไม้เอียงข้าง (หา 12)", input: { treeArr: [1, 4, 5, 7, 9, 10, 12], k: 12 } }
        ],
        customInput: {
          type: "bst-op",
          mainLabel: "ค้นหาค่า k:",
          placeholder: "เช่น 7 หรือ 8"
        },
        getLines(input) {
          const treeArr = input.treeArr || [9, 5, 12, 1, 7, 10, 4];
          const k = typeof input === "number" ? input : input.k;
          return [
            "def tree_search(p, k):",
            "    if p is None or p.key == k:",
            "        return p",
            "    if k < p.key:",
            "        return tree_search(p.left, k)",
            "    else:",
            "        return tree_search(p.right, k)",
            "",
            `root = build_bst([${treeArr.join(", ")}])`,
            `ans = tree_search(root, ${k})`
          ];
        },
        buildTrace(input) {
          const treeArr = input.treeArr || [9, 5, 12, 1, 7, 10, 4];
          const k = typeof input === "number" ? input : input.k;
          const root = buildBstFromArray(treeArr);
          const steps = [];
          const visitedStates = {};
          let ops = 0;

          steps.push({
            prev: null, next: 9, ops: 0, vars: {},
            visuals: [{ type: "tree", title: "Binary Search Tree", root: toRenderTree(root, visitedStates) }],
            note: `สร้าง BST จาก [${treeArr.join(", ")}] (สังเกตความสูงต้นไม้)`
          });
          steps.push({
            prev: 9, next: 10, ops: 0, vars: { k },
            visuals: [{ type: "tree", title: "Binary Search Tree", root: toRenderTree(root, visitedStates) }],
            note: `เรียก tree_search(root, ${k}) เริ่มจากราก (${root.val})`
          });

          let p = root;
          let fromLine = 10;
          let found = false;
          while (p) {
            ops++;
            const curState = Object.assign({}, visitedStates, { [p.val]: "active" });
            steps.push({
              prev: fromLine, next: 2, ops, vars: { k, "p.key": p.val },
              visuals: [{ type: "tree", title: `BST Search (เทียบไปแล้ว ${ops} โหนด)`, root: toRenderTree(root, curState, p.val) }],
              note: `อยู่ที่โหนด ${p.val}: เทียบ ${k} กับ ${p.val}`
            });
            if (k === p.val) {
              found = true;
              visitedStates[p.val] = "found";
              steps.push({
                prev: 2, next: 3, ops, vars: { k, return: `Node(${p.val})` },
                visuals: [{ type: "tree", title: "BST Search (พบแล้ว!)", root: toRenderTree(root, visitedStates, p.val) }],
                note: `พบ ${k} แล้ว! คืนโหนด ${p.val} (ตรวจไปทั้งหมด ${ops} ขั้น)`
              });
              break;
            }
            visitedStates[p.val] = "visited";
            if (k < p.val) {
              steps.push({
                prev: 4, next: 5, ops, vars: { k, "p.key": p.val },
                visuals: [{ type: "tree", title: "BST Search", root: toRenderTree(root, visitedStates) }],
                note: `${k} < ${p.val} -> เลี้ยวลงกิ่งซ้าย`
              });
              p = p.left;
              fromLine = 5;
            } else {
              steps.push({
                prev: 6, next: 7, ops, vars: { k, "p.key": p.val },
                visuals: [{ type: "tree", title: "BST Search", root: toRenderTree(root, visitedStates) }],
                note: `${k} > ${p.val} -> เลี้ยวลงกิ่งขวา`
              });
              p = p.right;
              fromLine = 7;
            }
          }

          if (!found) {
            steps.push({
              prev: fromLine, next: 3, ops, vars: { k, return: "None" },
              visuals: [{ type: "tree", title: "BST Search (ไม่พบ)", root: toRenderTree(root, visitedStates) }],
              note: `เดินลงมาเจอ None -> ไม่พบ ${k} ในต้นไม้ (ตรวจไป ${ops} ขั้น)`
            });
          }

          return { steps, summaryText: `เทียบโหนดไป ${ops} ขั้น` };
        },
        quiz: {
          prompt: "BST Search ในกรณีสมดุล vs กรณีแย่สุด (ต้นไม้เอียงข้างเดียว) ใช้เวลาเท่าใด?",
          options: [
            "สมดุล O(1) / แย่สุด O(logn)",
            "สมดุล O(logn) / แย่สุด O(n)",
            "สมดุล O(n) / แย่สุด O(n^2)",
            "ทั้งคู่เป็น O(logn) เสมอ"
          ],
          answer: "สมดุล O(logn) / แย่สุด O(n)",
          explain: "เวลาทำงานขึ้นกับความสูง h ของต้นไม้: ถ้าสมดุล h ~ log(n) แต่ถ้าเอียงเป็นเส้นตรงความสูงจะกลายเป็น n"
        }
      },
      {
        id: "u5-bst-insert",
        label: "ด่าน 2 — tree_insert(root, k): แทรกโหนดใหม่ลงตำแหน่งใบ",
        posttestName: "Lecture 5.2: BST Insertion",
        presets: [
          { id: "ins6", label: "แทรกค่า 6", input: 6 },
          { id: "ins15", label: "แทรกค่า 15", input: 15 }
        ],
        customInput: {
          type: "bst-op",
          mainLabel: "ค่า k ที่จะแทรก:",
          placeholder: "เช่น 6, 8, 15"
        },
        getLines(k) {
          return [
            "def tree_insert(p, k):",
            "    if p is None:",
            "        return Node(k)",
            "    if k < p.key:",
            "        p.left = tree_insert(p.left, k)",
            "    elif k > p.key:",
            "        p.right = tree_insert(p.right, k)",
            "    return p",
            "",
            "root = build_bst([9, 5, 12, 1, 7, 10])",
            `root = tree_insert(root, ${k})`
          ];
        },
        buildTrace(k) {
          const base = [9, 5, 12, 1, 7, 10];
          const root = buildBstFromArray(base);
          const steps = [];
          const states = {};
          let ops = 0;

          steps.push({
            prev: null, next: 10, ops: 0, vars: {},
            visuals: [{ type: "tree", title: "BST ก่อนแทรก", root: toRenderTree(root, states) }],
            note: "มี BST ตั้งต้นอยู่แล้ว 6 โหนด"
          });
          steps.push({
            prev: 10, next: 11, ops: 0, vars: { k },
            visuals: [{ type: "tree", title: "BST ก่อนแทรก", root: toRenderTree(root, states) }],
            note: `เรียก tree_insert(root, ${k})`
          });

          let p = root;
          let parent = null;
          let dir = null;
          let fromLine = 11;
          let duplicate = false;

          while (p) {
            ops++;
            const cur = Object.assign({}, states, { [p.val]: "active" });
            steps.push({
              prev: fromLine, next: 4, ops, vars: { k, "p.key": p.val },
              visuals: [{ type: "tree", title: "กำลังหาช่องว่างเพื่อแทรก", root: toRenderTree(root, cur, p.val) }],
              note: `เทียบ ${k} กับ ${p.val}`
            });
            if (k === p.val) {
              duplicate = true;
              states[p.val] = "found";
              steps.push({
                prev: 6, next: 8, ops, vars: { k, "p.key": p.val },
                visuals: [{ type: "tree", title: "มีค่านี้ในต้นไม้อยู่แล้ว", root: toRenderTree(root, states) }],
                note: `พบ ${k} อยู่แล้ว ไม่ต้องสร้างโหนดซ้ำ`
              });
              break;
            }
            states[p.val] = "visited";
            parent = p;
            if (k < p.val) {
              dir = "left";
              p = p.left;
              fromLine = 5;
            } else {
              dir = "right";
              p = p.right;
              fromLine = 7;
            }
          }

          if (!duplicate && parent) {
            const newNode = buildBstNode(k);
            if (dir === "left") parent.left = newNode;
            else parent.right = newNode;
            states[k] = "inserted";
            steps.push({
              prev: fromLine, next: 3, ops, vars: { k, parent: parent.val },
              visuals: [{ type: "tree", title: `แทรก ${k} เป็นลูก${dir === "left" ? "ซ้าย" : "ขวา"}ของ ${parent.val} สำเร็จ!`, root: toRenderTree(root, states, k) }],
              note: `เจอช่องว่าง (None) -> สร้าง Node(${k}) ต่อเป็นลูก${dir === "left" ? "ซ้าย" : "ขวา"}ของ ${parent.val}`
            });
          }

          return { steps, summaryText: `เดินหาตำแหน่งไป ${ops} ขั้น` };
        },
        quiz: {
          prompt: "เวลาแทรกโหนดใหม่ลงใน BST โหนดใหม่จะถูกนำไปต่อไว้ที่ส่วนใดเสมอ?",
          options: [
            "แทนที่ Root ทันที",
            "ต่อเป็นโหนดใบ (Leaf) ที่ปลายทางของเส้นทางค้นหา",
            "แทรกตรงกลางระหว่าง Root กับลูก",
            "ต่อท้าย Linked List"
          ],
          answer: "ต่อเป็นโหนดใบ (Leaf) ที่ปลายทางของเส้นทางค้นหา",
          explain: "BST Insert จะไล่ค้นหาลงไปจนเจอตำแหน่งว่าง (None) แล้วสร้างโหนดใหม่ต่อไว้ตรงปลายทางนั้นเสมอ"
        }
      },
      {
        id: "u5-bst-delete",
        label: "ด่าน 3 — tree_delete(root, k): ลบโหนดกรณี 1 ลูก vs 2 ลูก",
        posttestName: "Lecture 5.2: BST Deletion (Case 1 & Case 2)",
        presets: [
          { id: "case1", label: "กรณี 1: ลบ 1 (มีลูก 1 ตัว)", input: 1 },
          { id: "case2", label: "กรณี 2: ลบ 9 (มีลูก 2 ตัว)", input: 9 }
        ],
        customInput: null,
        getLines(k) {
          return [
            "def tree_delete(p, k):",
            "    # 1. ค้นหาโหนด p ที่มีค่า k",
            "    # 2. กรณีมีลูก <= 1 ตัว: เชื่อมลูก r แทน p (Bypass)",
            "    # 3. กรณีมีลูก 2 ตัว:",
            "    #    หาตัวมากสุดฝั่งซ้าย r (Predecessor)",
            "    #    นำค่า r มาแทน p แล้วลบ r ออกจากกิ่งซ้าย",
            "    return root",
            "",
            "root = build_bst([9, 5, 12, 1, 7, 10, 4])",
            `root = tree_delete(root, ${k})`
          ];
        },
        buildTrace(k) {
          const base = [9, 5, 12, 1, 7, 10, 4];
          const steps = [];

          if (k === 1) {
            const rootBefore = buildBstFromArray(base);
            steps.push({
              prev: null, next: 9, ops: 0, vars: {},
              visuals: [{ type: "tree", title: "BST ก่อนลบ 1", root: toRenderTree(rootBefore, {}) }],
              note: "สร้าง BST จาก [9, 5, 12, 1, 7, 10, 4]"
            });
            steps.push({
              prev: 9, next: 2, ops: 1, vars: { k: 1 },
              visuals: [{ type: "tree", title: "พบโหนด 1 (มีลูกแค่ 1 ตัวคือ 4)", root: toRenderTree(rootBefore, { 1: "deleted", 4: "found", 5: "visited" }, 1) }],
              note: "พบโหนด 1: มีลูกขวาเพียงตัวเดียว (4) -> เข้ากรณีที่ 1 (Bypass)"
            });

            const rootAfter = buildBstFromArray([9, 5, 12, 4, 7, 10]);
            steps.push({
              prev: 3, next: 7, ops: 2, vars: { k: 1, bypass: "5.left = 4" },
              visuals: [{ type: "tree", title: "ลบ 1 สำเร็จ! (เชื่อม 5 ตรงมาหา 4)", root: toRenderTree(rootAfter, { 4: "found", 5: "visited" }, 4) }],
              note: "Bypass เชื่อมลูกซ้ายของ 5 มาที่ 4 แทน 1 แล้วลบ 1 ทิ้ง (กฎ BST ยังถูกต้อง!)"
            });
            return { steps, summaryText: "กรณีลูก 1 ตัว: Bypass ใน 2 ขั้น" };
          } else {
            const rootBefore = buildBstFromArray(base);
            steps.push({
              prev: null, next: 9, ops: 0, vars: {},
              visuals: [{ type: "tree", title: "BST ก่อนลบ 9 (Root มีลูก 2 ตัว)", root: toRenderTree(rootBefore, {}) }],
              note: "สร้าง BST จาก [9, 5, 12, 1, 7, 10, 4]"
            });
            steps.push({
              prev: 9, next: 4, ops: 1, vars: { k: 9 },
              visuals: [{ type: "tree", title: "พบโหนด 9 (มีลูก 2 ตัว: ซ้าย=5, ขวา=12)", root: toRenderTree(rootBefore, { 9: "deleted" }) }],
              note: "โหนด 9 มีลูกครบ 2 ตัว! ลบทิ้งตรงๆ ไม่ได้ -> เข้ากรณีที่ 2"
            });
            steps.push({
              prev: 4, next: 5, ops: 2, vars: { k: 9, predecessor: 7 },
              visuals: [{ type: "tree", title: "หา Predecessor (ตัวมากสุดฝั่งซ้ายของ 9 = 7)", root: toRenderTree(rootBefore, { 9: "deleted", 5: "visited", 7: "predecessor" }, 7) }],
              note: "เดินลงกิ่งซ้าย (5) แล้วชิดขวาสุด -> เจอ 7 (Inorder Predecessor)"
            });

            const rootAfter = buildBstFromArray([7, 5, 12, 1, 10, 4]);
            steps.push({
              prev: 6, next: 7, ops: 3, vars: { k: 9, promoted: 7 },
              visuals: [{ type: "tree", title: "ดัน 7 ขึ้นมาแทนที่ 9 เรียบร้อย!", root: toRenderTree(rootAfter, { 7: "found" }, 7) }],
              note: "นำ 7 มาแทนที่ 9 และลบ 7 ตัวเก่าออก (ทุกโหนดซ้าย < 7 < ทุกโหนดขวา!)"
            });
            return { steps, summaryText: "กรณีลูก 2 ตัว: ดึงตัวมากสุดฝั่งซ้ายขึ้นมาแทน" };
          }
        },
        quiz: {
          prompt: "เมื่อต้องการลบโหนดใน BST ที่มีลูกครบ 2 ตัว เราต้องนำโหนดใดมาแทนที่?",
          options: [
            "โหนดลูกซ้ายทันทีโดยไม่ต้องตรวจลูกหลาน",
            "ตัวที่มีค่ามากที่สุดในกิ่งซ้าย (Predecessor) หรือน้อยที่สุดในกิ่งขวา (Successor)",
            "โหนดใบตัวแรกที่อยู่ขวาสุดของต้นไม้เสมอ",
            "ลบโหนดลูกทั้งสองฝั่งออกพร้อมกัน"
          ],
          answer: "ตัวที่มีค่ามากที่สุดในกิ่งซ้าย (Predecessor) หรือน้อยที่สุดในกิ่งขวา (Successor)",
          explain: "ตาม Lecture 5.2 ใช้ตัวมากสุดในกิ่งซ้าย (Predecessor) ซึ่งอยู่ชิดขวาสุดของกิ่งซ้าย มาแทนที่เพื่อให้กฎ ซ้าย < พ่อ < ขวา ยังเป็นจริง"
        }
      }
    ]
  });
})(window);
