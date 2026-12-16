import Link from "next/link";
import type { ReactNode } from "react";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/"
            className="font-semibold tracking-tight text-foreground no-underline hover:text-accent"
          >
            Partner tools sandbox
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/" className="no-underline hover:underline">
              Хаб
            </Link>
            <Link href="/config" className="no-underline hover:underline">
              Config
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        {children}
      </main>
    </div>
  );
}
