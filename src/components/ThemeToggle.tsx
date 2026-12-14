"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import type { Locale } from "@/lib/types";

const THEME_STORAGE_KEY = "saveyours_theme_v1";

interface ThemeToggleProps {
  locale?: Locale;
}

export function ThemeToggle({ locale = "id" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const next: "light" | "dark" = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage access failure
    }
  }

  const label =
    theme === "dark"
      ? locale === "id"
        ? "Ganti ke mode terang"
        : "Switch to light mode"
      : locale === "id"
      ? "Aktifkan mode malam"
      : "Switch to night mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.96] cursor-pointer"
    >
      {mounted && theme === "dark" ? (
        <Sun className="h-3.5 w-3.5" />
      ) : (
        <Moon className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
