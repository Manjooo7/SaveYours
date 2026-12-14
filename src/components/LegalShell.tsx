import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SaveYoursMark } from "./PlatformIcons";
import { ThemeToggle } from "./ThemeToggle";

interface LegalShellProps {
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}

export function LegalShell({ title, updatedAt, children }: LegalShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--ink-primary)] font-bold tracking-[-0.02em] text-[17px]"
          >
            <SaveYoursMark className="h-7 w-7" />
            <span>SaveYours</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke pengunduh</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[760px] flex-1 px-4 py-12 sm:px-6">
        <article className="rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <h1 className="text-[28px] font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
            {title}
          </h1>
          <p className="font-tabular mt-2 text-xs text-[var(--ink-muted)]">
            Terakhir diperbarui: {updatedAt}
          </p>
          <div className="mt-6 space-y-5 text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
            {children}
          </div>
        </article>
      </main>
    </div>
  );
}
