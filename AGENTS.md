# AGENTS.md — กฎเหล็กและมาตรฐานสำหรับ AI Agents

> ไฟล์นี้เป็นกฎบังคับสูงสุดสำหรับทุก Agent ที่ทำงานใน repository นี้ (`Algorithm`) เพื่อรักษาคุณภาพหน้าเว็บ, สถาปัตยกรรมโค้ด, และป้องกันไม่ให้บัคหรือข้อผิดพลาดเดิมเกิดซ้ำอีก

---

## 1. กฎด้านธีม สี และตัวอักษร (Visual & Typography — HARD RULES)

1. **ธีมมืดโทนแชทเท่านั้น (Chat-Style Dark Theme ONLY)**:
   - ห้ามมี Light Mode, ห้ามมี CSS `[data-theme="light"]` หรือ `@media (prefers-color-scheme: light)` และห้ามสร้างปุ่มสลับ Dark/Light Mode เด็ดขาด
   - ใช้ชุดสี **Dark Mode โทนแชท** ต่อไปนี้เท่านั้น (Contrast >= 4.5:1 ตามมาตรฐาน WCAG AA/AAA):
     - พื้นหลังหลัก (`--bg`): `#0D1117`
     - พื้นผิวการ์ด (`--surface`): `#161B22`
     - พื้นผิวรอง / แถบเครื่องมือ (`--surface-alt`): `#1E2530`
     - พื้นผิวโค้ด (`--code-bg`): `#13161E` (ไฮไลต์บรรทัดถัดไป `--code-next-bg`: `#212D40`)
     - เส้นขอบ: `--border` `#2A3241`, `--border-strong` `#3B4659`
     - ตัวอักษรหลัก (`--text`): `#E6EDF3` (Contrast > 15:1)
     - ตัวอักษรรอง (`--text-muted`): `#9CA6B8` (Contrast > 7.2:1)
     - สีเน้นหลัก (`--primary`): `#2563EB` (`--primary-hover` `#3B82F6`, `--primary-soft` `#172554`, ตัวอักษรบนปุ่มหลัก `#FFFFFF`)
     - สีสถานะ (Dark Mode High Contrast):
       - Success: `--success` `#4ADE80`, `--success-soft` `#102A1E`, `--success-border` `#1F5E3B`
       - Error: `--error` `#F87171`, `--error-soft` `#33161A`, `--error-border` `#7F2329`
       - Warning: `--warning` `#FBBF24`, `--warning-soft` `#33250E`, `--warning-border` `#785214`
2. **เล่นสีโค้ด Python แบบ VS Code Dark+ (HARD RULE)**:
   - โค้ด Python ใน Stepper และกล่องตัวอย่างใน Cheat Sheet ต้องใช้ Tokenizer แบบ Single-Pass ที่ escape HTML ทุก Token (`AlgoUtils.highlightPython`) เพื่อความปลอดภัยจาก XSS
   - ใช้สีมาตรฐาน VS Code Dark+ ดังนี้:
     - Control Keywords (`for`, `while`, `if`, `elif`, `else`, `return`, `break`, `in`): `#C586C0` (`.tok-ctrl`)
     - Declaration / Logical Keywords (`def`, `class`, `and`, `or`, `not`, `is`, `None`, `True`, `False`): `#569CD6` (`.tok-kw`)
     - Function Names & Builtins (`len`, `range`, `print`, `reversed`, ชื่อฟังก์ชันหลัง `def` หรือก่อน `(`): `#DCDCAA` (`.tok-fn`)
     - Class Names (`Node` หลัง `class`): `#4EC9B0` (`.tok-cls`)
     - Strings (`"..."`, `'...'`): `#CE9178` (`.tok-str`)
     - Numbers (`\b\d+\b`): `#B5CEA8` (`.tok-num`)
     - Comments (`# ...`): `#6A9955` italic (`.tok-cmt`)
     - ข้อความโค้ดปกติ: `#D4D4D4`
3. **ฟอนต์หลัก Arial และขนาดตัวอักษรใหญ่ขึ้นอ่านง่าย**:
   - ข้อความทั่วไป: `font-family: Arial, "Helvetica Neue", Helvetica, "Noto Sans Thai", sans-serif;`
   - โค้ดและตัวเลขเชิงตาราง: `font-family: Consolas, "Courier New", monospace;`
   - ขนาดตัวอักษรพื้นฐาน **`17px`** (`line-height: 1.65`), โค้ด **`15.5px–16px`** (`0.95rem`, `line-height: 1.65`), คำอธิบายสเต็ป `1.05rem`, ข้อความ/ป้ายเล็กสุด **`13px+`**, ตัวอักษรใน SVG `12.5px–13px` (พร้อมขยายรัศมีวงกลม SVG ให้พอดีไม่ล้นขอบ)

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
4. **ความปลอดภัยของไฟล์ต้นฉบับและความเป็นส่วนตัวสำหรับแชร์ให้เพื่อน (Friend-Sharing Ready)**:
   - ห้ามแก้ไขหรือลบไฟล์ `*.pdf` ทั้ง 12 ไฟล์ในโฟลเดอร์หลัก และห้าม commit ไฟล์ PDF ขึ้น GitHub (`.gitignore` ต้องกัน `*.pdf`)
   - เนื้อหาบนหน้าเว็บต้องใช้ภาษาที่เป็นกลาง (เช่น ใช้ระบบ **"ติดดาว"** + **"จุดที่เน้น"** แทน "จุดที่เคยผิด" และไม่ใส่คะแนนสอบส่วนตัวลงบน UI สาธารณะ) เพื่อให้เพื่อนใช้งานต่อได้ทันทีโดยเก็บสถานะแยกใน `localStorage` ของแต่ละเครื่อง

---

## 4. ขั้นตอนบังคับหลังทำโค้ดทุกครั้ง (Mandatory Quality Gate)

ทุกครั้งที่มีการสร้างหรือแก้ไขโค้ดเว็บ ต้องทำตามลำดับนี้ให้ครบก่อน Commit / Push / Deploy:
1. ตรวจสคริปต์อัตโนมัติ (UTF-8, ไม่มี ES `import/export`, ไม่มี Light Mode/Emoji UI, `<script>` ครบ, มี `highlightPython`) และทดสอบบนเบราว์เซอร์จริงทั้ง Desktop และ Mobile
2. รัน **`/improve-codebase-architecture`** (ตรวจสอบความลึกของ Module, Seam, Locality, การลดโค้ดซ้ำ)
3. รัน **`/code-review`** แบบ Parallel 2 แกน (**Standards** เทียบ `AGENTS.md` + Fowler code smells และ **Spec** เทียบความครบถ้วน/ถูกต้องของโจทย์ Posttest & Exercise)
4. แก้ไขทุกบัคและ Critical Issues ทันที แล้วบันทึกเหตุการณ์ลงในหัวข้อ **Bug & Critical Prevention Log** ด้านล่าง

---

## 5. Bug & Critical Prevention Log (บันทึกบัคเพื่อป้องกันการเกิดซ้ำ)

> ทุกครั้งที่ `/improve-codebase-architecture`, `/code-review` หรือการทดสอบเบราว์เซอร์พบ Bug หรือ Critical Issue ให้เพิ่มรายการลงที่นี่พร้อมสาเหตุและวิธีป้องกัน

1. **Keydown Listener Leak (`engine/stepper.js`) — 2026-12-12**
   - **อาการ:** เมื่อเปลี่ยนด่าน เปลี่ยน Preset หรือรัน Custom Input ฟังก์ชัน `renderShell()` เรียก `bindEvents()` ซ้ำโดยไม่ถอด `keydown` listener เก่า ทำให้กดลูกศรซ้าย/ขวาครั้งเดียวข้ามหลายสเต็ป
   - **วิธีป้องกัน:** เรียก `cleanup()` (ถอด `activeKeyHandler` และล้าง `setInterval`) ทุกครั้งที่เริ่ม `bindEvents()`
2. **SVG `<marker>` ID Collision (`engine/visualizers.js`) — 2026-12-12**
   - **อาการ:** `renderGraph()` ใช้ `id="algo-graph-arrow"` คงที่ และ hardcode สี/ฟอนต์ใน SVG ทำให้เสี่ยง ID ชนกันและไม่ซิงค์กับธีม
   - **วิธีป้องกัน:** สร้าง ID แบบไม่ซ้ำด้วยตัวนับ (`algo-graph-arrow-${++graphSeq}`) และใช้คลาส CSS + CSS custom properties ทั้งหมด
3. **Trace `prev`/`next` Line Mismatch & Non-Runnable Python (`chapters/unit-1..5.js`) — 2026-12-12**
   - **อาการ:** บางสเต็ปข้ามเลขบรรทัดจริง (เช่น `break` บน Worst Case Bubble Sort, `min_idx = j` บน Best Case Selection Sort, `j //= 2` ในข้อ 12) และโค้ด `topo_sort`, `tree_search/insert/delete` ขาดตัวแปร/คลาสตั้งต้นทำให้รันจริงไม่ครบ และ `string_match` ไม่ escape `"`
   - **วิธีป้องกัน:** บังคับใช้ตัวแปรติดตาม `lastLine` ให้ `prev` ตรงกับบรรทัดที่เพิ่งทำงานจริง, ใช้ `JSON.stringify()` ครอบ String Input, และใส่คลาส `Node` + helper ให้โค้ด Python รันได้ครบทุกด่าน
4. **Custom Input Context Loss (`chapters/unit-5.js`, `engine/stepper.js`) — 2026-12-12**
   - **อาการ:** กรอก `k` ในโหมด BST Search หลังเลือก Preset ต้นไม้เอียงข้าง (`skewed`) แล้วโครงสร้าง `treeArr` หายกลับเป็นต้นไม้สมดุล เพราะ Adapter คืนค่าตัวเลขเดี่ยว
   - **วิธีป้องกัน:** แยก `INPUT_ADAPTERS` ออกจาก switch-case และส่ง `currentInput` เข้าไปรักษาบริบทของ Preset เดิมไว้เสมอ รวมถึงจำกัดช่วงของ `target` ให้ปลอดภัย
5. **Accessibility & Typography Violations (`index.html`, `styles.css`) — 2026-12-12**
   - **อาการ:** ปุ่ม Import ใช้ `<label role="button">` ที่ไม่รองรับ Space/Enter + `<input class="sr-only">` ซ้ำซ้อน Tab stop, `.cheat-details { overflow: hidden; }` ตัดเส้น `:focus-visible`, ฟอนต์ป้ายบางจุดเล็กกว่า `12px`, และปุ่มมือถือบางตัวเล็กกว่า `44px`
   - **วิธีป้องกัน:** ใช้ `<button type="button">` จริงทั้งหมด, ไม่ใส่ `overflow: hidden` ครอบ element ที่มี focus ring, คุมขนาดตัวอักษรขั้นต่ำ `0.8rem` (`12px`+) และตั้ง `min-height: 44px` ใน `@media (max-width: 840px)` สำหรับปุ่มควบคุมทุกตัว
6. **Toast Timer Race & Stale Progress (`engine/app.js`, `engine/state.js`) — 2026-12-12**
   - **อาการ:** กด Export/Import ถี่ๆ แล้ว `setTimeout` เก่ามาซ่อนข้อความใหม่ และ `getSolvedCount()` เดิมนับรวม ID เก่าที่ไม่อยู่ในระบบทำให้ % เกิน 100 ได้
   - **วิธีป้องกัน:** ล้าง `clearTimeout(toastTimer)` ก่อนตั้งใหม่เสมอ และส่งรายการ `registry.getAllStageIds()` เข้า `state.getSolvedCount(allIds)` ทุกครั้ง
7. **Dark Mode Contrast & Tokenizer Edge Cases (`styles.css`, `engine/registry.js`, `engine/visualizers.js`) — 2026-12-12**
   - **อาการ:** หลังเปลี่ยนเป็นธีมมืด `.line-num` (`#6E7681`), `.btn-primary:hover` (`#FFFFFF` บน `#3B82F6`), และ `.array-cell.state-eliminated` (`opacity: 0.5`) มี contrast ต่ำกว่า 4.5:1, `<marker>` ลูกศรกราฟสีไม่ตรงกับ `.svg-edge-active`, และ `PY_TOKEN_RE` ไม่รองรับเลขทศนิยม (`0.5`)
   - **วิธีป้องกัน:** ใช้ `--text-muted` สำหรับเลขบรรทัด, แยก `--primary-btn-hover` (`#1D4ED8`) สำหรับปุ่มตัวอักษรขาว, คง `opacity: 0.72`, ซิงค์สี marker กับ `--primary-hover`, และใช้ `\b\d+(?:\.\d+)?\b` ใน Tokenizer
8. **State Import `null`/Prototype Guard, Hash Edge Cases, & Friend-Sharing Privacy (`engine/state.js`, `engine/app.js`, `study-notes/`) — 2026-12-12**
   - **อาการ:** `importJSON('{"solvedStages":null}')` ผ่านเช็คเพราะ `typeof null === "object"`, `mergeBooleanMap` ไม่กัน `__proto__`/`constructor`/`prototype`, `URL.revokeObjectURL` รันทันทีหลังคลิกอาจพังบน Safari/iOS, `history.replaceState` ไม่ครอบ `try/catch` บน `file://` sandbox, ไม่มีปุ่มล้างความคืบหน้าสำหรับเครื่องที่ใช้ร่วมกัน, และไฟล์ `study-notes/STUDY_PROGRESS.md` เดิมอยู่ใน public web root ของ Vercel พร้อมคะแนนสอบส่วนตัว
   - **วิธีป้องกัน:** ใช้ `isPlainObject()`, กรอง `UNSAFE_KEYS` และ `validIds` ใน `mergeBooleanMap()`, หน่วง `URL.revokeObjectURL` 1s, ครอบ `try/catch` รอบ `replaceState` + จัดการ `hashchange` ว่าง/ผิดพลาด, เพิ่มปุ่ม Reset แบบกดยืนยัน 2 จังหวะ, และย้ายไฟล์บันทึก AI ไปไว้นอก `study-notes/` ที่รากโปรเจกต์แทน
9. **Big-O Guide Double List Numbering & Recurrence Example Accuracy (`engine/app.js`, `chapters/unit-1..5.js`) — 2026-12-12**
   - **อาการ:** `<ol class="bigo-steps">` แสดงเลขซ้ำ (`1. 1. ...`) เพราะข้อมูล `howToFindSteps` ใส่เลขนำหน้าไว้ด้วย, และข้อความตัวอย่าง `power(x, n // 2) * power(x, n // 2)` เคยถูกระบุไว้ใต้หัวข้อ `O(2^n)` ทั้งที่จริงเป็น `T(n) = 2T(n/2) + 1 = O(n)`
   - **วิธีป้องกัน:** ไม่ใส่เลขนำหน้าใน `howToFindSteps` พร้อม strip `/^\s*\d+[.)]\s*/` ใน `renderBigOGuide()`, และแยกตัวอย่าง `2T(n/2)` (`O(n)`) ออกจาก `2T(n-1)` (`O(2^n)`) ให้ชัดเจนทุกครั้ง
10. **Trace `vars` State Drift (`chapters/unit-2.js`, `chapters/unit-3.js`) — 2026-12-12**
   - **อาการ:** ใน `good_fibonacci` (`unit-2.js`) มีการอัปเดต `a, b` ก่อนบันทึกสเต็ป `return (a+b, a)` ทำให้แสดงค่าหลังคืนแทนค่าของ Frame ปัจจุบัน, และใน `bubble_sort` (`unit-3.js`) เคย hardcode `swapped: "False"` ในสเต็ปสลับค่า ทำให้สเต็ปสลับครั้งที่ 2 ในรอบ `i` เดียวกันเด้งกลับเป็น `False` ชั่วคราว
   - **วิธีป้องกัน:** เก็บค่าก่อนอัปเดต (`prevA`/`prevB`, `prevSwapped`) ก่อนเปลี่ยนสถานะสำหรับบรรทัดถัดไป เพื่อให้ `vars` ในสเต็ปนั้นตรงกับสถานะจริงใน Python ทุกบรรทัด



