"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/analyzer", label: "Deal Analyzer" },
  { href: "/compliance", label: "Compliance" },
  { href: "/documents", label: "Documents" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="border-b border-ink-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 md:px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-block w-7 h-7 rounded-lg bg-accent text-white text-xs font-semibold flex items-center justify-center">
            SL
          </span>
          <span className="font-semibold tracking-tight">
            Sale-Leaseback Toolkit
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((l) => {
            const active =
              l.href === "/"
                ? pathname === "/"
                : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={
                  "px-3 py-1.5 rounded-md text-sm font-medium transition-colors " +
                  (active
                    ? "bg-ink-100 text-ink-900"
                    : "text-ink-600 hover:text-ink-900 hover:bg-ink-100")
                }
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
