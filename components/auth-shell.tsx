import { Logo } from "@/components/logo";

/** `hideTitle` keeps the heading for screen readers only. */
export function AuthShell({
  title,
  subtitle,
  hideTitle = false,
  children,
}: {
  title: string;
  subtitle?: string;
  hideTitle?: boolean;
  children: React.ReactNode;
}) {
  return (
    // svh: the screen minus the phone browser's bars, so the page never scrolls just to fill it.
    <main className="auth-page flex min-h-svh flex-1 items-center justify-center px-4 py-6 sm:py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo size="lg" />
        </div>
        <div className="card p-6 shadow-2xl shadow-black/60">
          <h1 className={hideTitle ? "sr-only" : "text-xl font-bold text-white"}>{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
          <div className={hideTitle ? undefined : "mt-6"}>{children}</div>
        </div>
        <p className="mt-4 text-center text-xs text-neutral-600">Access is by invitation only.</p>
      </div>
    </main>
  );
}
