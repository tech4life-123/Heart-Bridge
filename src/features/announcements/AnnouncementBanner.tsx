"use client";

import { useState, useSyncExternalStore } from "react";
import { AnnouncementCard, type AnnouncementView } from "./AnnouncementCard";

const KEY = "hb-dismissed-announcements";
const listeners = new Set<() => void>();

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function parse(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/**
 * Still, readable announcements at the top of the app. Each can be closed and stays closed on this
 * device. Nothing scrolls or moves after it appears, so it is easy to read and safe to ignore.
 */
export function AnnouncementBanner({ items }: { items: AnnouncementView[] }) {
  // null on the server: render nothing until we know what was dismissed, so closed banners never flash.
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const [closedNow, setClosedNow] = useState<string[]>([]);
  if (raw === null) return null;
  const dismissed = new Set([...parse(raw), ...closedNow]);
  const visible = items.filter((a) => !dismissed.has(a.id));
  if (visible.length === 0) return null;

  function close(id: string) {
    setClosedNow((c) => [...c, id]);
    try {
      const next = [...new Set([...parse(read()), id])].slice(-50);
      window.localStorage.setItem(KEY, JSON.stringify(next));
      listeners.forEach((l) => l());
    } catch {
      // Storage blocked: the banner is still hidden for this visit.
    }
  }

  return (
    <section aria-label="Announcements" className="mb-4 space-y-2">
      {visible.map((a) => (
        <AnnouncementCard
          key={a.id}
          a={a}
          action={
            <button
              type="button"
              onClick={() => close(a.id)}
              className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg"
              aria-label="Close this announcement"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          }
        />
      ))}
    </section>
  );
}
