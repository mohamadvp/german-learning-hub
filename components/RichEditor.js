"use client";
import DOMPurify from "dompurify";
import { useEffect, useRef } from "react";
import { cleanHtml, plainToHtml } from "@/lib/richtext";

// Built on the browser's own editing support, so pasted tables and colors survive.
export default function RichEditor({ initial, onChange }) {
  const box = useRef(null);
  const saved = useRef(null);
  useEffect(() => {
    box.current.innerHTML = cleanHtml(DOMPurify, initial);
    document.execCommand("defaultParagraphSeparator", false, "p"); // new lines become <p>, not <div>
  }, []); // eslint-disable-line

  // Remember the selection, because color pickers and menus take the focus away.
  useEffect(() => {
    const remember = () => {
      const s = getSelection();
      if (s.rangeCount && box.current?.contains(s.anchorNode)) saved.current = s.getRangeAt(0).cloneRange();
    };
    document.addEventListener("selectionchange", remember);
    return () => document.removeEventListener("selectionchange", remember);
  }, []);

  const emit = () => onChange(box.current.innerHTML);
  const restore = () => {
    box.current.focus();
    if (!saved.current) return;
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(saved.current);
  };
  const run = (command, value) => {
    restore();
    document.execCommand("styleWithCSS", false, true);
    document.execCommand(command, false, value);
    emit();
  };

  const paste = (e) => {
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");
    const rich = html && cleanHtml(DOMPurify, html);
    const content = rich || plainToHtml(text);
    const inTable = () => {
      const node = getSelection().anchorNode;
      const el = node?.nodeType === 1 ? node : node?.parentElement;
      const t = el?.closest("table");
      return t && box.current.contains(t) ? t : null;
    };
    const wasInTable = inTable();
    document.execCommand("insertHTML", false, content);
    // The browser can leave the cursor in the last pasted cell; move it to a new line below the table.
    const t = !wasInTable && /<table/i.test(content) && inTable();
    if (t) {
      const line = document.createElement("p");
      line.innerHTML = "<br>";
      t.after(line);
      getSelection().collapse(line, 0);
    }
    emit();
  };

  const cell = () => {
    const node = saved.current?.startContainer;
    const el = node?.nodeType === 1 ? node : node?.parentElement;
    const found = el?.closest("td,th");
    return found && box.current.contains(found) ? found : null;
  };
  const table = (action) => {
    const c = cell();
    if (!c) return alert("Click inside a table cell first.");
    const row = c.parentElement, t = c.closest("table"), col = c.cellIndex;
    if (action === "addRow") {
      const next = row.cloneNode(true);
      next.querySelectorAll("th,td").forEach((x) => { const td = document.createElement("td"); td.innerHTML = "<br>"; x.replaceWith(td); });
      row.after(next);
    }
    if (action === "addCol") [...t.rows].forEach((r) => {
      const at = r.cells[Math.min(col, r.cells.length - 1)];
      const x = document.createElement(at.tagName); x.innerHTML = "<br>"; at.after(x);
    });
    if (action === "delRow") row.remove();
    if (action === "delCol") [...t.rows].forEach((r) => r.cells[col]?.remove());
    if (action === "delTable" || !t.querySelector("td,th")) t.remove();
    saved.current = null;
    emit();
  };

  const btn = (label, title, onClick) => (
    <button key={title} type="button" title={title} aria-label={title} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className="min-w-9 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm">{label}</button>
  );

  return (
    <div className="rounded-xl border border-slate-300 bg-white">
      <div className="sticky top-14 z-[5] flex flex-wrap items-center gap-1 rounded-t-xl border-b border-slate-200 bg-slate-50 p-2 lg:top-0">
        <select aria-label="Text style" className="rounded-lg border border-slate-200 bg-white p-1.5 text-sm" value="" onChange={(e) => run("formatBlock", e.target.value)}>
          <option value="" disabled>Style</option><option value="p">Normal</option><option value="h2">Heading 1</option><option value="h3">Heading 2</option><option value="h4">Heading 3</option><option value="blockquote">Quote</option>
        </select>
        {btn(<b>B</b>, "Bold", () => run("bold"))}
        {btn(<i>I</i>, "Italic", () => run("italic"))}
        {btn(<u>U</u>, "Underline", () => run("underline"))}
        {btn(<s>S</s>, "Strikethrough", () => run("strikeThrough"))}
        <label className="flex items-center gap-1 text-sm">A<input type="color" aria-label="Text color" defaultValue="#dc2626" onChange={(e) => run("foreColor", e.target.value)} className="h-8 w-8" /></label>
        <label className="flex items-center gap-1 text-sm">🖍<input type="color" aria-label="Highlight color" defaultValue="#fef08a" onChange={(e) => run("hiliteColor", e.target.value)} className="h-8 w-8" /></label>
        {btn("• List", "Bullet list", () => run("insertUnorderedList"))}
        {btn("1. List", "Numbered list", () => run("insertOrderedList"))}
        {btn("⇤", "Align left", () => run("justifyLeft"))}
        {btn("↔", "Center", () => run("justifyCenter"))}
        {btn("⇥", "Align right", () => run("justifyRight"))}
        {btn("فا", "Insert Persian paragraph", () => run("insertHTML", '<p dir="rtl" lang="fa">متن فارسی</p>'))}
        {btn("▦ Table", "Insert table", () => run("insertHTML", "<table><tbody><tr><th><br></th><th><br></th><th><br></th></tr><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table><p><br></p>"))}
        {btn("+Row", "Add row", () => table("addRow"))}
        {btn("+Col", "Add column", () => table("addCol"))}
        {btn("−Row", "Delete row", () => table("delRow"))}
        {btn("−Col", "Delete column", () => table("delCol"))}
        {btn("✕▦", "Delete table", () => table("delTable"))}
        {btn("↶", "Undo", () => run("undo"))}
        {btn("↷", "Redo", () => run("redo"))}
        {btn("Tx", "Clear formatting", () => run("removeFormat"))}
      </div>
      <div ref={box} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Grammar explanation"
        onInput={emit} onPaste={paste} onDrop={(e) => e.preventDefault()} className="rich min-h-64 p-4 outline-none" />
    </div>
  );
}
