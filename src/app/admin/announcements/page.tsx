import { Card, Notice } from "@/features/admin/components";
import { setAnnouncementActiveAction } from "@/features/admin/actions";
import { SUPER, requireStaff } from "@/features/admin/guard";
import { AnnouncementCard } from "@/features/announcements/AnnouncementCard";
import { AnnouncementComposer } from "@/features/announcements/AnnouncementComposer";

/** Read on the server at request time (the page is dynamic: it reads the session). */
function currentTime(): number {
  return Date.now();
}

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const { supabase } = await requireStaff("/admin/announcements", SUPER);
  const { data } = await supabase.rpc("admin_announcements");
  const rows = data ?? [];
  const now = currentTime();
  return (
    <>
      <Notice done={sp.done} error={sp.error} />
      <Card title="New announcement">
        <p className="text-sm text-muted">
          Members see this at the top of the app. They can close it, and it
          stays listed under What&apos;s new. Every post is recorded in the
          audit log.
        </p>
        <AnnouncementComposer />
      </Card>
      <Card title="Recent announcements">
        {rows.length === 0 && <p className="text-muted">Nothing yet.</p>}
        <ul className="space-y-4">
          {rows.map((a) => {
            const live =
              a.is_active &&
              new Date(a.starts_at).getTime() <= now &&
              new Date(a.ends_at).getTime() > now;
            return (
              <li key={a.id} className="space-y-2">
                <AnnouncementCard a={a} animate={false} />
                <form
                  action={setAnnouncementActiveAction}
                  className="flex flex-wrap items-center gap-3 text-sm"
                >
                  <input type="hidden" name="id" value={a.id} />
                  <input
                    type="hidden"
                    name="active"
                    value={a.is_active ? "off" : "on"}
                  />
                  <span className="text-muted">
                    {live
                      ? "Live now"
                      : a.is_active
                        ? new Date(a.ends_at).getTime() <= now
                          ? "Finished"
                          : "Scheduled"
                        : "Switched off"}{" "}
                    · until {a.ends_at.slice(0, 10)}
                  </span>
                  <button
                    type="submit"
                    className="min-h-11 rounded-full border-2 border-line px-4 font-semibold hover:border-gold"
                  >
                    {a.is_active ? "Switch off" : "Switch on"}
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
