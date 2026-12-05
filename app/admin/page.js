import Admin from "@/components/Admin";
import { LEVELS, SECTIONS } from "@/lib/content";

export const metadata = { title: "Admin · German Learning Hub", robots: { index: false } };

export default function Page() {
  const levels = Object.fromEntries(Object.entries(LEVELS).map(([k, l]) => [k, l.data]));
  return <Admin levels={levels} sections={SECTIONS} />;
}
