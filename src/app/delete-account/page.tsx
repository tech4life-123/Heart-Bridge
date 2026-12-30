import type { Metadata } from "next";
import Link from "next/link";
import {
  Bullets,
  LegalPage,
  Section,
  SupportContact,
} from "@/components/legal/Legal";

export const metadata: Metadata = {
  title: "Delete your HeartBridge account",
  description:
    "How to permanently delete your HeartBridge account and data, and what happens when you do.",
};

export default function DeleteAccountInfoPage() {
  return (
    <LegalPage title="Delete your HeartBridge account">
      <p>
        You can delete your HeartBridge account and the data that belongs to it
        at any time. It is free and permanent.
      </p>

      <Section title="Delete it yourself (fastest)">
        <Bullets
          items={[
            <span key="signin">
              <Link href="/login?next=/app/profile/delete" className="underline">
                Sign in and open the delete page
              </Link>
              , or go to Profile and choose &quot;Delete my account&quot;.
            </span>,
            "Type DELETE to confirm.",
            "Your account is deleted straight away.",
          ]}
        />
      </Section>

      <Section title="If you cannot sign in">
        <p>
          Write to <SupportContact /> from the email address you signed up with
          and ask us to delete your account. We will check that the request
          really comes from you, then delete the account within 30 days. We will
          never ask for your password.
        </p>
      </Section>

      <Section title="What is deleted">
        <Bullets
          items={[
            "Your sign-in details, email address and date of birth.",
            "Your profile, photos, interests, preferences and compatibility answers.",
            "Your likes, passes, saved profiles, matches and messages.",
            "Your notification settings.",
          ]}
        />
      </Section>

      <Section title="What we may keep">
        <Bullets
          items={[
            "A record that an account was deleted and records of staff safety actions, kept only as long as needed for security and safety.",
            "Records the law requires us to keep.",
          ]}
        />
        <p>
          If a safety review of your account is still open, deletion waits until
          the review is finished, so that evidence is not lost.
        </p>
      </Section>

      <p>
        Our{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>{" "}
        explains how we look after your information.
      </p>
    </LegalPage>
  );
}
