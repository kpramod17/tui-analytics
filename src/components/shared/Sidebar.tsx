"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "◉" },
  { href: "/patterns", label: "Patterns", icon: "◫" },
  { href: "/tips", label: "Tips", icon: "◇" },
  { href: "/sessions", label: "Sessions", icon: "☰" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 bg-slate-900 text-white min-h-screen flex flex-col">
      <div className="p-5 border-b border-slate-700">
        <h1 className="text-lg font-bold tracking-tight">
          <span className="text-indigo-400">Claude</span> Token Optimizer
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Maximize your allocation
        </p>
      </div>
      <nav className="flex-1 py-4">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-5 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-slate-800 text-white border-r-2 border-indigo-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-5 border-t border-slate-700">
        <p className="text-xs text-slate-500">
          All data stays local
        </p>
      </div>
    </aside>
  );
}
