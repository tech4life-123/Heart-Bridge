"use client";

import { useState } from "react";
import { saveAnnouncementAction } from "@/features/admin/actions";
import { AnnouncementCard } from "./AnnouncementCard";

const field = "min-h-11 w-full rounded-xl border-2 bg-surface-2 px-3";
const TONES = [
  { v: "info", t: "News", d: "Updates and tips" },
  { v: "celebrate", t: "Good news", d: "Launches and thanks" },
  { v: "important", t: "Important", d: "Downtime or safety" },
] as const;
const DAYS = [1, 3, 7, 14, 30];

/** Write an announcement and see exactly how members will see it before publishing. */
export function AnnouncementComposer() {
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState<string>("info");
  const [link, setLink] = useState("");
  const [label, setLabel] = useState("");
  const shown =
    message.trim().length >= 5 ? message : "Your message appears here.";
  return (
    <form action={saveAnnouncementAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="message" className="block text-sm font-semibold">
          Message ({message.length}/200)
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={5}
          maxLength={200}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${field} py-2`}
        />
        <p className="text-sm text-muted">
          Plain text only. Keep it short and kind. Say what changed and what the
          member can do.
        </p>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Style</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {TONES.map((o) => (
            <label
              key={o.v}
              className={`block min-h-11 cursor-pointer rounded-xl border-2 p-3 ${tone === o.v ? "border-gold" : "border-line"}`}
            >
              <input
                type="radio"
                name="tone"
                value={o.v}
                checked={tone === o.v}
                onChange={() => setTone(o.v)}
                className="sr-only"
              />
              <span className="block font-semibold">{o.t}</span>
              <span className="text-sm text-muted">{o.d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="link" className="block text-sm font-semibold">
            Link (optional)
          </label>
          <input
            id="link"
            name="link"
            maxLength={300}
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="/app/premium or https://..."
            className={field}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="label" className="block text-sm font-semibold">
            Link text (needed with a link)
          </label>
          <input
            id="label"
            name="label"
            maxLength={30}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="See Premium"
            className={field}
          />
        </div>
      </div>
      <p className="text-sm text-muted">
        Links must start with /app/ (inside HeartBridge) or https://.
      </p>
      <div className="space-y-1.5">
        <label htmlFor="days" className="block text-sm font-semibold">
          Show for
        </label>
        <select id="days" name="days" defaultValue="7" className={field}>
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d} {d === 1 ? "day" : "days"}
            </option>
          ))}
        </select>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Preview</p>
        <AnnouncementCard
          animate={false}
          a={{
            id: "preview",
            message: shown,
            tone,
            link_url: link.trim() && label.trim() ? link.trim() : null,
            link_label: link.trim() && label.trim() ? label.trim() : null,
          }}
        />
      </div>
      <button
        type="submit"
        className="min-h-11 rounded-full bg-gold px-6 font-bold text-on-gold hover:bg-gold-dark"
      >
        Publish to all members
      </button>
    </form>
  );
}
