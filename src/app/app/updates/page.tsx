import Link from "next/link";
import type { Metadata } from "next";
import { AnnouncementCard } from "@/features/announcements/AnnouncementCard";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "What's new" };

export default async function UpdatesPage() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("announcement_history");
  const items = data ?? [];
  return (
    <div className="space-y-5">
      <Link
        href="/app/profile"
        className="inline-flex min-h-11 items-center text-gold"
      >
        ‹ My profile
      </Link>
      <h1 className="text-3xl font-extrabold tracking-tight">
        What&apos;s new
      </h1>
      <p className="text-muted">News and updates from the HeartBridge team.</p>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-4 text-muted">
          Nothing new yet. We will post here when something changes.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((a) => (
            <li key={a.id}>
              <AnnouncementCard a={a} animate={false} />
              <p className="mt-1 px-1 text-xs text-muted">
                {a.starts_at.slice(0, 10)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
