# Study Progress & AI Memory Protocol (Algorithm 310_3416_69_2)

> ไฟล์นี้เก็บอยู่ที่โฟลเดอร์รากของโปรเจกต์ (นอกโฟลเดอร์ `study-notes/` ที่ใช้ Deploy ขึ้นเว็บ) เพื่อใช้จำโครงสร้างหลักสูตรและประสานงานกับ AI โดยไม่เปิดเผยข้อมูลส่วนตัวบนเว็บสาธารณะ

---

## AI Memory Protocol (สำหรับ AI ในครั้งถัดไป)

1. **อ่าน `AGENTS.md` และไฟล์นี้ก่อนเสมอ** ก่อนแก้ไขหรือเพิ่มบทเรียนใหม่
2. **โครงสร้างเว็บแบบ Modular (`study-notes/`)**:
   - แกนกลางอยู่ใน `study-notes/engine/` (`utils.js`, `registry.js`, `state.js`, `visualizers.js`, `stepper.js`, `app.js`)
   - บทเรียน 1 บท = 1 ไฟล์ใน `study-notes/chapters/unit-X.js` (ดูคู่มือใน `study-notes/CHAPTER_TEMPLATE.md`)
   - เมื่อมี PDF บทใหม่ในอนาคต (เช่น Divide-and-Conquer, Dynamic Programming, Greedy) ให้สร้างไฟล์ `chapters/unit-X.js` ใหม่แล้วโหลดใน `index.html` จากนั้นรัน `/improve-codebase-architecture` + `/code-review` ตามกฎใน `AGENTS.md`

---

## Course Roadmap (ครบทั้ง 5 บทจาก 12 PDF ใน Workspace)

| Unit | หัวข้อ | ไฟล์อ้างอิงใน Workspace | สถานะบนเว็บ |
| :--- | :--- | :--- | :--- |
| **Unit 1** | **บทนำ & Algorithm Efficiency (Big-O)** | `บทที่ 1 บทนำ.pdf`, `Lecture 2.1`, `Lecture 2.2`, `Pretest 2`, `Posttest 1` | พร้อมใช้งาน (10 ด่าน + จุดเน้น 2 เรื่อง) |
| **Unit 2** | **การพิสูจน์ & การเรียกซ้ำ (Recursion)** | `พิสูจน์.pdf`, `Lecture 3 บทที่ 4 การเรียกซ้ำ.pdf` | พร้อมใช้งาน (4 ด่าน + จุดเน้น 1 เรื่อง) |
| **Unit 3** | **Brute Force & Exhaustive Search** | `บทที่ 3 Brute Force and Exhaustive Search.pdf`, `Posttest 4` | พร้อมใช้งาน (4 ด่าน + จุดเน้น 1 เรื่อง) |
| **Unit 4** | **Decrease-and-Conquer** | `บทที่ 4 Decrease-and-Conquer.pdf`, `Exercise 3` | พร้อมใช้งาน (4 ด่าน + จุดเน้น 1 เรื่อง) |
| **Unit 5** | **Search Tree (BST)** | `Lecture 5.2 Search Tree.pdf` | พร้อมใช้งาน (3 ด่าน + จุดเน้น 1 เรื่อง) |
