# AGENTS.md — กฎเหล็กและมาตรฐานสำหรับ AI Agents

> ไฟล์นี้เป็นกฎบังคับสูงสุดสำหรับทุก Agent ที่ทำงานใน repository นี้ (`Algorithm`) เพื่อรักษาคุณภาพหน้าเว็บ, สถาปัตยกรรมโค้ด, และป้องกันไม่ให้บัคหรือข้อผิดพลาดเดิมเกิดซ้ำอีก

---

## 1. กฎด้านธีม สี และตัวอักษร (Visual & Typography — HARD RULES)

1. **ธีมสว่างเท่านั้น (Light Theme ONLY)**:
   - ห้ามมี Dark Mode, ห้ามมี CSS `[data-theme="dark"]` หรือ `@media (prefers-color-scheme: dark)` และห้ามสร้างปุ่มสลับ Dark/Light Mode เด็ดขาด
   - ใช้ชุดสี **ครีมอ่อน (Soft Cream)** ต่อไปนี้เท่านั้น:
     - พื้นหลังหลัก (`--bg`): `#FAF6EE`
     - พื้นผิวการ์ด (`--surface`): `#FFFDF8`
     - พื้นผิวรอง / แถบเครื่องมือ (`--surface-alt`): `#F3ECE0`
     - พื้นผิวโค้ด (`--code-bg`): `#F7F2E8` (ตัวอักษรโค้ด `#1F1D1A` — โทนกระดาษครีมอ่อนอ่านสบายตา)
     - เส้นขอบ (`--border`): `#E4DAC7`
     - ตัวอักษรหลัก (`--text`): `#1F1D1A` (Contrast > 14:1)
     - ตัวอักษรรอง (`--text-muted`): `#595247` (Contrast > 6.5:1)
     - สีเน้นหลัก (`--primary`): `#1D4ED8` (ตัวอักษรบนปุ่มหลัก `#FFFFFF`, Contrast > 6.7:1)
     - สีสถานะ: Success `#15803D` (พื้น `#E9F7EE`), Error `#B91C1C` (พื้น `#FDECEC`), Warning `#B45309` (พื้น `#FEF4DC`), ไฮไลต์บรรทัดถัดไป `#F4E9D2`
2. **ฟอนต์หลักต้องเป็น Arial (`Arial`)**:
   - ข้อความทั่วไป: `font-family: Arial, "Helvetica Neue", Helvetica, "Noto Sans Thai", sans-serif;`
   - โค้ดและตัวเลขเชิงตาราง: `font-family: Consolas, "Courier New", monospace;`
   - ขนาดตัวอักษรพื้นฐาน `15px–16px`, ขนาดข้อความเล็กสุด `12px`, `line-height: 1.6`

---

## 2. กฎด้าน UI/UX Pro Max (Accessibility & Responsiveness — HARD RULES)

1. **ห้ามใช้ Emoji เป็นไอคอน UI**: ใช้ SVG แบบ Inline (`aria-hidden="true"`) คู่กับข้อความที่ชัดเจนเท่านั้น
2. **การโต้ตอบและ Focus**:
   - ปุ่ม, ลิงก์, `<select>`, และตัวควบคุมที่กดได้ทุกตัวต้องมี `cursor: pointer;`
   - ต้องมี `:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }` ห้ามลบเส้น focus โดยไม่มีตัวแทน
3. **ขนาดปุ่มสัมผัสและ Transition**:
   - ปุ่มควบคุมบนมือถือต้องมีขนาดพื้นที่กดขั้นต่ำ `40px–44px`
   - ใช้ Transition นุ่มนวล `150ms–250ms` และต้องมี `@media (prefers-reduced-motion: reduce)` รองรับ
4. **Responsive ครบทุกหน้าจอ (`375px`, `768px`, `1024px`, `1440px`)**:
   - ห้ามเกิด Horizontal Overflow ทั้งหน้า (`body` ต้องไม่เลื่อนซ้ายขวา) โค้ดที่ยาวให้ใช้ `overflow-x: auto` เฉพาะภายในกล่องโค้ด
5. **Inline Validation**: ช่องกรอก Custom Input ต้องแสดงข้อความผิดพลาดใกล้ช่องกรอกทันที พร้อมคำแนะนำชัดเจน (ไม่ใช้ `alert()`)

---

## 3. กฎด้านสถาปัตยกรรมและความถูกต้องของบทเรียน (Architecture & Content)

1. **Zero-Build Modular Static Web**:
   - ต้องเปิดใช้งานได้ทั้งแบบดับเบิลคลิกไฟล์ในเครื่อง (`file://`) และบน Static Web Hosting (`https://`)
   - ใช้การลงทะเบียนแบบคลาสสิก `<script src="chapters/unit-X.js"></script>` ผ่าน `window.AlgoRegistry.registerChapter(...)` — **ห้ามใช้ ES Modules (`import` / `export`)** เพราะเบราว์เซอร์จะติด CORS บน `file://`
2. **Deep Modules (`codebase-design`)**:
   - แยก **Engine กลาง (`study-notes/engine/`)** ออกจาก **เนื้อหาบทเรียน (`study-notes/chapters/`)** ชัดเจน
   - การเพิ่มบทเรียนใหม่ในอนาคตต้องทำได้โดยสร้างไฟล์ `chapters/unit-X.js` ใหม่ 1 ไฟล์ + เพิ่ม `<script>` ใน `index.html` 1 บรรทัด โดยไม่ต้องแก้โค้ด Engine กลาง
3. **มาตรฐานโจทย์ Python Tutor ทุกด่าน**:
   - โค้ดฝั่งซ้ายต้องเป็น **โค้ด Python ตัวเต็มที่รันได้จริง** (รวมบรรทัดสร้างตัวแปร/ลิสต์ Input และบรรทัดเรียกฟังก์ชัน เช่น `L = [...]`, `p = findNeg(L)`, `function(4)`) ซึ่งเปลี่ยนตาม Preset และ Custom Input
   - Step แรกของ Trace ต้องเริ่มจากบรรทัดสร้าง Input / เรียกฟังก์ชัน และตรวจสอบให้เลขบรรทัด `prev` / `next` ตรงกับ `getLines(input)` 100%
   - เมื่อเปลี่ยนด่านหรือ Preset ต้องล้าง `setInterval` ของ `Play` เสมอ (ห้ามเกิด Timer ค้าง)
4. **ความปลอดภัยของไฟล์ต้นฉบับ**:
   - ห้ามแก้ไขหรือลบไฟล์ `*.pdf` ทั้ง 12 ไฟล์ในโฟลเดอร์หลัก และห้าม commit ไฟล์ PDF ขึ้น GitHub (`.gitignore` ต้องกัน `*.pdf`)

---

## 4. ขั้นตอนบังคับหลังทำโค้ดทุกครั้ง (Mandatory Quality Gate)

ทุกครั้งที่มีการสร้างหรือแก้ไขโค้ดเว็บ ต้องทำตามลำดับนี้ให้ครบก่อน Commit / Push / Deploy:
1. ตรวจสคริปต์อัตโนมัติ (UTF-8, ไม่มี ES `import/export`, ไม่มี Dark Mode/Emoji UI, `<script>` ครบ) และทดสอบบนเบราว์เซอร์จริงทั้ง Desktop และ Mobile
2. รัน **`/improve-codebase-architecture`** (ตรวจสอบความลึกของ Module, Seam, Locality, การลดโค้ดซ้ำ)
3. รัน **`/code-review`** แบบ Parallel 2 แกน (**Standards** เทียบ `AGENTS.md` + Fowler code smells และ **Spec** เทียบความครบถ้วน/ถูกต้องของโจทย์ Posttest & Exercise)
4. แก้ไขทุกบัคและ Critical Issues ทันที แล้วบันทึกเหตุการณ์ลงในหัวข้อ **Bug & Critical Prevention Log** ด้านล่าง

---

## 5. Bug & Critical Prevention Log (บันทึกบัคเพื่อป้องกันการเกิดซ้ำ)

> ทุกครั้งที่ `/improve-codebase-architecture`, `/code-review` หรือการทดสอบเบราว์เซอร์พบ Bug หรือ Critical Issue ให้เพิ่มรายการลงที่นี่พร้อมสาเหตุและวิธีป้องกัน

- *(รอการบันทึกหลังจากรัน Architecture Review & Code Review รอบแรก)*
