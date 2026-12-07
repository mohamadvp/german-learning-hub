import Link from "next/link";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata = { title: "German Learning Hub", description: "Shared German A2.1 course materials" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="lg:flex">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-2.5 backdrop-blur lg:hidden">
          <Logo />
          <Link href="/a2-1/search/" aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Icon name="search" /></Link>
        </header>
        <Nav />
        <main className="min-w-0 flex-1 px-4 pt-6 pb-32 sm:px-6 lg:px-10 lg:pb-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </body>
    </html>
  );
}
