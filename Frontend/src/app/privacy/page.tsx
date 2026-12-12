import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Privacy Policy · BookWorm" };

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy policy" intro={`Last updated ${new Date().getFullYear()}`}>
      <div className="space-y-6 text-[17px] leading-relaxed text-ink-2">
        <p>
          BookWorm collects only what it needs to generate study materials from your
          syllabus: your account details from Clerk (name, email), the syllabus PDFs
          and reference material you upload, and your study profile (education level,
          course, university).
        </p>
        <p>
          Uploaded documents are used solely to generate notes and MCQs
          for your account. We do not sell your data or share it with
          third parties for advertising.
        </p>
        <p>
          Content you upload may be processed by third-party LLM providers (Groq,
          Gemini, or Anthropic depending on configuration) strictly to generate your
          study materials.
        </p>
        <p>
          You can request deletion of your account and associated data at any time by
          contacting us — see the Contact page.
        </p>
        <p className="border-t border-border pt-6 text-[15px] text-ink-3">
          This is a placeholder policy for the BookWorm project and should be replaced
          with a reviewed legal document before production use.
        </p>
      </div>
    </InfoPage>
  );
}
