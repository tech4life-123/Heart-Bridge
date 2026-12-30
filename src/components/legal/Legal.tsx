import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { whatsappUrl } from "@/lib/support";

export const LEGAL_UPDATED = "30 December 2026";

/** Email if the owner sets NEXT_PUBLIC_SUPPORT_EMAIL, otherwise the WhatsApp support chat. */
export function SupportContact() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  return email ? (
    <a className="underline" href={`mailto:${email}`}>
      {email}
    </a>
  ) : (
    <a
      className="underline"
      href={whatsappUrl()}
      target="_blank"
      rel="noopener noreferrer"
    >
      our WhatsApp support chat
    </a>
  );
}

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-5 py-8">
      <Link href="/" aria-label="HeartBridge home">
        <Logo />
      </Link>
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="text-sm text-muted">Last updated {LEGAL_UPDATED}</p>
      {children}
      <nav
        aria-label="Legal"
        className="flex flex-wrap gap-4 border-t border-line pt-4"
      >
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="underline">
          Terms of Use
        </Link>
        <Link href="/safety" className="underline">
          Safety tips
        </Link>
        <Link href="/child-safety" className="underline">
          Child safety
        </Link>
        <Link href="/delete-account" className="underline">
          Delete account
        </Link>
      </nav>
    </main>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}
