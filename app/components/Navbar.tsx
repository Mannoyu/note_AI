"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconLogo, IconMoon, IconSun, IconSettings } from "./icons";

export default function Navbar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "EDITOR" },
    { href: "/history", label: "HISTORY" },
  ];

  function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute("data-theme");
    html.setAttribute("data-theme", current === "dark" ? "light" : "dark");
    localStorage.setItem("theme", current === "dark" ? "light" : "dark");
  }

  return (
    <nav className="sticky top-0 z-[100] flex items-center justify-between h-[52px] px-6 bg-surface border-b-2 border-border">
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-base tracking-wider text-text-primary no-underline">
          <IconLogo className="text-neon" />
          NOTES_AI
        </Link>
        <div className="hidden md:flex gap-0">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-4 py-1.5 text-sm font-semibold tracking-wider transition-colors border-b-2 -mb-[2px] ${
                pathname === href
                  ? "text-neon border-neon"
                  : "text-text-dim border-transparent hover:text-text-primary"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center w-[34px] h-[34px] border-2 border-border bg-transparent text-text-dim hover:text-neon hover:border-neon transition-colors cursor-pointer"
          title="Toggle theme"
        >
          {/* In dark mode: show Sun icon (to switch to light). In light mode: show Moon icon (to switch to dark) */}
          <IconMoon className="block dark:hidden" />
          <IconSun className="hidden dark:block" />
        </button>
        <button
          onClick={onOpenSettings}
          className="flex items-center justify-center w-[34px] h-[34px] border-2 border-border bg-transparent text-text-dim hover:text-neon hover:border-neon transition-colors cursor-pointer"
          title="Settings"
        >
          <IconSettings />
        </button>
      </div>
    </nav>
  );
}
