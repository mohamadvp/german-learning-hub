import Link from "next/link";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata = { title: "German Learning Hub", description: "Shared German A2.1 course materials" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="lg:flex">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/" className="font-bold">🇩🇪 German Learning Hub</Link>
        </header>
        <Nav />
        <main className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pb-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </body>
    </html>
  );
}
