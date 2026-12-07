"use client";
import Icon from "./Icon";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

// Plays public/audio/<file> if the item has "audio", otherwise the device's German voice.
export default function Speak({ text, audio }) {
  function play(e) {
    e.stopPropagation();
    if (audio) return void new Audio(`${BASE}/audio/${audio}`).play();
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.85;
    const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith("de"));
    if (voice) u.voice = voice;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  return <button type="button" onClick={play} aria-label={`Listen: ${text}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100"><Icon name="volume" className="h-5 w-5 text-slate-600" /></button>;
}
