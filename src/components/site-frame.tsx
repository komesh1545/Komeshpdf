import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { InstallAppButton } from "@/components/install-app";

const NAV = [
  ["/#documents", "Documents"],
  ["/#pdf", "PDF"],
  ["/#images", "Images"],
  ["/guides", "Guides"],
] as const;

export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="inline-flex h-11 items-center gap-2">
            <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-ink">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight">Komeshpdf</span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="Sections">
            {NAV.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-surface"
              >
                {label}
              </a>
            ))}
            <InstallAppButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 pb-16">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Files stay on this device. Komeshpdf is not a government website.</p>
          <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="About">
            <Link to="/about" className="font-medium text-ink">
              About
            </Link>
            <Link to="/privacy" className="font-medium text-ink">
              Privacy
            </Link>
            <Link to="/terms" className="font-medium text-ink">
              Terms
            </Link>
            <Link to="/guides" className="font-medium text-ink">
              Guides
            </Link>
            <Link to="/contact" className="font-medium text-ink">
              Contact
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function InfoPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SiteFrame>
      <article className="max-w-2xl pt-10">
        <h1 className="font-display text-4xl font-semibold">{title}</h1>
        <div className="mt-6 space-y-4">{children}</div>
      </article>
    </SiteFrame>
  );
}
