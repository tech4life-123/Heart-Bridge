import { whatsappUrl } from "@/lib/support";

function ChatIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 20l1.3-4.1A8 8 0 1 1 8.2 18.8L4 20z" />
      <path d="M9.2 9.3c.2 2.2 2.3 4.3 4.5 4.5l1.2-1.2-1.7-.9-.8.6c-.9-.4-1.7-1.2-2.1-2.1l.6-.8-.9-1.7-.8.6z" />
    </svg>
  );
}

/** Help for people who cannot finish signing up or signing in. Opens WhatsApp in a new tab. */
export function WhatsAppHelp() {
  return (
    <aside
      aria-label="Help"
      className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
        <ChatIcon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Trouble signing up or signing in?</p>
        <p className="text-sm text-muted">
          Chat with a real person on WhatsApp. Never send your password or a
          code.
        </p>
      </div>
      <a
        href={whatsappUrl(
          "Hello HeartBridge, I am having trouble with registration or sign in.",
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border-2 border-gold px-4 font-semibold text-gold hover:bg-gold hover:text-on-gold"
      >
        Chat
        <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
      </a>
    </aside>
  );
}
