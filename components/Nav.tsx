"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/diary", label: "Diary" },
  { href: "/foods", label: "Foods" },
  { href: "/weight", label: "Weight" },
  { href: "/goals", label: "Goals" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="bg-sky-700 text-white shadow-md">
      <div className="mx-auto max-w-4xl px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 py-3 font-bold text-lg">
          <span aria-hidden>🥗</span> MacroPilot
        </Link>
        <nav className="flex gap-1 text-sm">
          {LINKS.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-4 font-medium border-b-2 transition-colors ${
                  active
                    ? "border-white text-white"
                    : "border-transparent text-sky-200 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
