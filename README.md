# Algorithm Study Tutor (`310_3416_69_2`)

Interactive Python Tutor–style learning web app for **Analysis and Design of Algorithms**, built as a zero-build modular static web application under `study-notes/`.

## Run Locally
- Open `study-notes/index.html` directly in any browser (`file://`), or
- Serve locally with Python:
  ```bash
  cd study-notes
  python -m http.server 8765
  ```

## Add a Future Chapter
See [study-notes/CHAPTER_TEMPLATE.md](study-notes/CHAPTER_TEMPLATE.md) for the plugin contract (`window.AlgoRegistry.registerChapter`).
