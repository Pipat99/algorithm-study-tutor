# Study Progress & AI Memory Protocol (Algorithm 310_3416_69_2)

> ไฟล์นี้ใช้จำความคืบหน้าการเรียนร่วมกันระหว่างผู้เรียนและ AI โดยทำงานคู่กับกฎหลักใน `AGENTS.md` และเว็บแบบ Modular Python Tutor ในโฟลเดอร์ `study-notes/`

---

## 🤖 AI Memory Protocol (คำสั่งสำหรับ AI ในครั้งถัดไป)

1. **อ่าน `AGENTS.md` และไฟล์นี้ก่อนเสมอ** ก่อนแก้ไขหรือเพิ่มบทเรียนใหม่
2. **โครงสร้างเว็บแบบ Modular (`study-notes/`)**:
   - แกนกลางอยู่ใน `study-notes/engine/` (`registry.js`, `state.js`, `visualizers.js`, `stepper.js`, `app.js`)
   - บทเรียน 1 บท = 1 ไฟล์ใน `study-notes/chapters/unit-X.js` (ดูคู่มือใน `study-notes/CHAPTER_TEMPLATE.md`)
   - เมื่อมี PDF บทใหม่ในอนาคต (เช่น Divide-and-Conquer, Dynamic Programming, Greedy) ให้สร้างไฟล์ `chapters/unit-X.js` ใหม่แล้วโหลดใน `index.html` จากนั้นรัน `/improve-codebase-architecture` + `/code-review` ตามกฎใน `AGENTS.md`

---

## 🗺️ Course Roadmap (ครบทั้ง 5 บทจาก 12 PDF ใน Workspace)

| Unit | หัวข้อ | ไฟล์อ้างอิงใน Workspace | คะแนนเดิม | สถานะบนเว็บ |
| :--- | :--- | :--- | :--- | :--- |
| **Unit 1** | **บทนำ & Algorithm Efficiency (Big-O)** | `บทที่ 1 บทนำ.pdf`, `Lecture 2.1`, `Lecture 2.2`, `Pretest 2`, `Posttest 1` | Pretest 2: 3/15<br>Posttest 1: 13/15 (86.67%) | ✅ **พร้อมบนเว็บ (10 ด่าน)** |
| **Unit 2** | **การพิสูจน์ & การเรียกซ้ำ (Recursion)** | `พิสูจน์.pdf`, `Lecture 3 บทที่ 4 การเรียกซ้ำ.pdf` | — | ✅ **พร้อมบนเว็บ (4 ด่าน)** |
| **Unit 3** | **Brute Force & Exhaustive Search** | `บทที่ 3 Brute Force and Exhaustive Search.pdf`, `Posttest 4` | Posttest 4: 18/20 (90%) | ✅ **พร้อมบนเว็บ (4 ด่าน)** |
| **Unit 4** | **Decrease-and-Conquer** | `บทที่ 4 Decrease-and-Conquer.pdf`, `Exercise 3` | Exercise 3: 3/3 (100%) | ✅ **พร้อมบนเว็บ (4 ด่าน)** |
| **Unit 5** | **Search Tree (BST)** | `Lecture 5.2 Search Tree.pdf` | — | ✅ **พร้อมบนเว็บ (3 ด่าน)** |

---

## ⚠️ Mistake Bank (คลังจุดที่เคยพลาดใน Posttest)

1. **[Posttest 1 - ข้อ 11]** ลูปซ้อนสามเหลี่ยม (`for i in range(n): for j in range(i+1):`)
   - ตอบผิดเป็น: `O(n)` → **ถูก: `O(n^2)`** (`n(n+1)/2` = พื้นที่ครึ่งสี่เหลี่ยม)
2. **[Posttest 1 - ข้อ 12]** ลูป `n` ครอบลูปหารครึ่ง (`for i in range(n): ... j = j // 2`)
   - ตอบผิดเป็น: `O(logn)` → **ถูก: `O(nlogn)`** (`n × logn`)
3. **[Posttest 4 - ข้อ 4]** Bubble Sort แบบมี `swapped` หยุดก่อนกำหนด
   - ตอบผิดเป็น: Best `Ω(n^2)`, Worst `O(n)` → **ถูก: Best `Ω(n)`, Worst `O(n^2)`**

---

## 📝 Session Log

### Session 1–2 — 2026-12-12
- สร้าง `AGENTS.md` (Light Soft Cream theme only, Arial font, UI/UX Pro Max rules, Modular Python Tutor architecture, Mandatory post-build review + Bug Log).
- อัปเกรด `study-notes/` เป็นระบบเว็บแบบ Modular Plugin ครบทั้ง 5 บท (25 ด่าน Step-by-Step โค้ดตัวเต็ม + Preset + Custom Input + Visualizers 6 ชนิด + `localStorage` & Export/Import JSON).
