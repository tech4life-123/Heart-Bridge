import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { emailConfigured, sendEmail } from "./resend";

const mail = { to: "a@example.com", subject: "Hi", html: "<p>Hi</p>", text: "Hi" };
const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("EMAIL_FROM", "support@example.com");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

describe("resend email", () => {
  it("sends nothing when the key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(emailConfigured()).toBe(false);
    expect(await sendEmail(mail)).toEqual({ ok: false, error: "not_configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts the email with sender name, key and idempotency key", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    expect(await sendEmail({ ...mail, idempotencyKey: "outbox-7" })).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.authorization).toBe("Bearer re_test");
    expect(init.headers["idempotency-key"]).toBe("outbox-7");
    expect(JSON.parse(init.body)).toEqual({
      from: "HeartBridge <support@example.com>",
      to: ["a@example.com"],
      subject: "Hi",
      html: "<p>Hi</p>",
      text: "Hi",
    });
  });

  it("returns only a code when the provider refuses or the network fails", async () => {
    fetchMock.mockResolvedValueOnce(new Response("secret detail", { status: 429 }));
    expect(await sendEmail(mail)).toEqual({ ok: false, error: "http_429" });
    fetchMock.mockRejectedValueOnce(new Error("boom"));
    expect(await sendEmail(mail)).toEqual({ ok: false, error: "network" });
  });
});
