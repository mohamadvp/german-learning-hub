import Admin from "@/components/Admin";
import { LEVELS, SECTIONS } from "@/lib/content";

export const metadata = { title: "Admin · German Learning Hub", robots: { index: false } };

export default function Page() {
  // The published website has no editor and never asks for a token.
  if (process.env.NODE_ENV === "production") {
    return <p className="rounded-2xl border border-slate-200 bg-white p-5">The editor runs only on the owner's computer.</p>;
  }
  const levels = Object.fromEntries(Object.entries(LEVELS).map(([k, l]) => [k, l.data]));
  return <Admin levels={levels} sections={SECTIONS} />;
}
