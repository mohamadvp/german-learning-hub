"use client";
import { useState } from "react";
import Speak from "./Speak";

export default function Story({ sentences }) {
  const [show, setShow] = useState(true);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="mb-2 rounded-full bg-amber-100 px-4 py-2 text-sm">{show ? "Hide" : "Show"} translation</button>
      {sentences.map((s) => (
        <div key={s.de} className="flex items-start gap-3 border-t border-slate-100 py-3">
          <Speak text={s.de} />
          <div className={`grid min-w-0 flex-1 gap-1 ${show ? "lg:grid-cols-2 lg:gap-8" : ""}`}>
            <p lang="de" className="text-lg leading-8">{s.de}</p>
            {show && <p lang="fa" className="text-slate-600">{s.fa}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
