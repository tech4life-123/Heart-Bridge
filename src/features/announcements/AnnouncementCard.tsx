import Link from "next/link";
import type { ReactNode } from "react";

export type AnnouncementTone = "info" | "important" | "celebrate";

export type AnnouncementView = {
  id: string;
  message: string;
  tone: string;
  link_url: string | null;
  link_label: string | null;
};

const INTERNAL = /^\/app(\/[A-Za-z0-9._~/-]*)?$/;
const EXTERNAL = /^https:\/\/[A-Za-z0-9.-]+(\/[A-Za-z0-9._~/?#=&%+-]*)?$/;

const TONES: Record<
  AnnouncementTone,
  { label: string; accent: string; wash: string; ring: string }
> = {
  info: {
    label: "HeartBridge news",
    accent: "text-gold",
    wash: "from-gold/20",
    ring: "border-gold/40",
  },
  important: {
    label: "Important",
    accent: "text-danger",
    wash: "from-danger/20",
    ring: "border-danger/50",
  },
  celebrate: {
    label: "Good news",
    accent: "text-success",
    wash: "from-success/20",
    ring: "border-success/40",
  },
};

function toneOf(t: string): AnnouncementTone {
  return t === "important" || t === "celebrate" ? t : "info";
}

/** A little bridge for news, a mark for warnings, a spark for good news. */
function Glyph({ tone }: { tone: AnnouncementTone }) {
  const common = {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    width: 20,
    height: 20,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (tone === "important")
    return (
      <svg {...common}>
        <path d="M12 4v10" />
        <circle cx="12" cy="19" r="0.6" />
      </svg>
    );
  if (tone === "celebrate")
    return (
      <svg {...common}>
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
        <path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3 17c2.5-7 15.5-7 18 0" />
      <path d="M3 17h18" />
      <path d="M8 17v-3.6M12 17v-4M16 17v-3.6" />
    </svg>
  );
}

function LinkOut({
  url,
  label,
  className,
}: {
  url: string;
  label: string;
  className: string;
}) {
  if (INTERNAL.test(url))
    return (
      <Link href={url} className={className}>
        {label} <span aria-hidden>›</span>
      </Link>
    );
  if (EXTERNAL.test(url))
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {label} <span aria-hidden>›</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  return null;
}

/**
 * One announcement. Plain text only (React escapes it), and links are re-checked here even though
 * the database already refuses anything but /app/... or https://... addresses.
 */
export function AnnouncementCard({
  a,
  action,
  animate = true,
}: {
  a: AnnouncementView;
  action?: ReactNode;
  animate?: boolean;
}) {
  const tone = toneOf(a.tone);
  const t = TONES[tone];
  return (
    <aside
      className={`hb-ann relative flex items-start gap-3 overflow-hidden rounded-2xl border bg-gradient-to-r ${t.wash} via-surface to-surface py-3 pl-3 pr-2 ${t.ring} ${animate ? "hb-ann-in" : ""}`}
      role={tone === "important" ? "alert" : "status"}
    >
      <span
        className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border border-current/30 bg-canvas/60 ${t.accent}`}
      >
        <Glyph tone={tone} />
      </span>
      <div className="min-w-0 flex-1 py-0.5">
        <p
          className={`text-[11px] font-bold uppercase tracking-[0.14em] ${t.accent}`}
        >
          {t.label}
        </p>
        <p className="mt-0.5 break-words text-[15px] font-medium leading-snug">
          {a.message}
        </p>
        {a.link_url && a.link_label ? (
          <LinkOut
            url={a.link_url}
            label={a.link_label}
            className={`mt-1.5 inline-flex min-h-8 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline ${t.accent}`}
          />
        ) : null}
      </div>
      {action}
    </aside>
  );
}
