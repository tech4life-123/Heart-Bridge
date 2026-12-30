import type { Metadata } from "next";
import {
  Bullets,
  LegalPage,
  Section,
  SupportContact,
} from "@/components/legal/Legal";

export const metadata: Metadata = {
  title: "Child safety standards",
  description:
    "HeartBridge's published standards against child sexual abuse and exploitation (CSAE).",
};

export default function ChildSafetyPage() {
  return (
    <LegalPage title="Child safety standards">
      <p>
        HeartBridge is for adults aged 18 or over. We have zero tolerance for
        child sexual abuse and exploitation (CSAE). These standards apply to
        every HeartBridge profile, photo and message.
      </p>

      <Section title="What is never allowed">
        <Bullets
          items={[
            "Child sexual abuse material (CSAM) of any kind, including edited, drawn or computer-generated images.",
            "Sexualising a child in words, photos or any other way.",
            "Grooming: building contact or trust with a child for sexual purposes.",
            "Sextortion, trafficking, or offering or asking for sexual contact with a child.",
            "Using HeartBridge if you are under 18, or helping someone under 18 to use it.",
          ]}
        />
      </Section>

      <Section title="How we keep children off HeartBridge">
        <Bullets
          items={[
            "Everyone must give a date of birth, and accounts under 18 are refused.",
            "Members can report a person as underage. Our team sees these reports first.",
            "An account that appears to belong to a child is restricted immediately while we review it, and removed if confirmed.",
          ]}
        />
      </Section>

      <Section title="How to report a concern">
        <Bullets
          items={[
            "In HeartBridge: open the person's profile or your chat with them, choose Report, then pick the reason. Use \"Underage user\" if you think someone is under 18.",
            <span key="email">
              By email: write to <SupportContact /> with &quot;Child
              safety&quot; in the subject. You do not need an account. Please
              describe what you saw, but do not send or forward any sexual image
              of a child.
            </span>,
            "If a child is in immediate danger, contact the police or your local emergency services first.",
          ]}
        />
      </Section>

      <Section title="What we do">
        <Bullets
          items={[
            "We remove CSAE content and the accounts responsible when we become aware of them.",
            "We report confirmed CSAM to the relevant national or regional authorities, as the law requires, and cooperate with their investigations.",
            "We keep the records needed for an investigation, and limit who can see them.",
            "We follow the child safety laws that apply to us.",
          ]}
        />
      </Section>

      <Section title="Child safety contact">
        <p>
          Authorities, app stores and members can reach the person responsible
          for child safety at HeartBridge through <SupportContact />.
        </p>
      </Section>
    </LegalPage>
  );
}
