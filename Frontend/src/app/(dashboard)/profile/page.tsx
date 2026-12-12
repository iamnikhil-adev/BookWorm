"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { WormMark } from "@/components/Logo";
import { PROFILE_UPDATED_EVENT } from "@/components/ProfileBadge";
import { Skeleton } from "@/components/Skeleton";
import { PageHeader } from "@/components/StateComponents";
import type { UserProfile } from "@/types";

const EDUCATION_LEVELS = [
  "Diploma 1st Year",
  "Diploma 2nd Year",
  "Diploma 3rd Year",
  "B.Tech 1st Year",
  "B.Tech 2nd Year",
  "B.Tech 3rd Year",
  "B.Tech 4th Year",
  "M.Tech",
  "MBA",
  "MBBS",
  "Other",
];

type FormFields = {
  name: string;
  education_level: string;
  course: string;
  university: string;
};

const EMPTY: FormFields = { name: "", education_level: "", course: "", university: "" };

export default function ProfilePage() {
  const [form, setForm] = useState<FormFields>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data: { exists: boolean; profile: UserProfile | null }) => {
        if (data.profile) {
          setForm({
            name: data.profile.name ?? "",
            education_level: data.profile.education_level ?? "",
            course: data.profile.course ?? "",
            university: data.profile.university ?? "",
          });
        }
      })
      .catch(() => setError("Could not load your profile. You can still fill it in below."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail ?? "Failed to save profile.");
      setSavedAt(Date.now());
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  const update = (field: keyof FormFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const isComplete = form.name && form.education_level && form.course && form.university;

  return (
    <main className="wrap !max-w-[1080px]">
      <PageHeader
        title="Your profile"
        sub="This helps BookWorm pitch notes and questions at your course and year. It’s optional, but what you get back will fit better once it’s filled in."
      />

      <div className="grid items-start gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
        {/* Fills in as you type. Decorative, so hidden from screen readers. */}
        <div aria-hidden="true" className="relative aspect-[8/5] overflow-hidden rounded-sheet bg-cloth p-6 text-cloth-fg shadow-float sm:p-8 lg:sticky lg:top-12">
          <WormMark className="absolute -bottom-[14%] -right-[6%] h-[85%] w-auto" />
          <div className="relative flex h-full flex-col justify-between">
            <p className="text-[15px] font-medium">BookWorm library card</p>
            <div className="max-w-[70%]">
              <p className="d3 line-clamp-2 break-words">{form.name || "Your name"}</p>
              <p className="mt-2 text-[15px] leading-snug opacity-85">
                {[form.education_level, form.course].filter(Boolean).join(", ") || "Year and course"}
                <br />
                {form.university || "University"}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-[420px]" />
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="flex flex-col gap-5">
            <Field label="Name">
              <input className="field" autoComplete="name" value={form.name} onChange={update("name")} placeholder="e.g. Rahul Sharma" />
            </Field>
            <Field label="Ongoing education">
              <select className="field" value={form.education_level} onChange={update("education_level")}>
                <option value="">Select…</option>
                {EDUCATION_LEVELS.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
            </Field>
            <Field label="Course">
              <input className="field" value={form.course} onChange={update("course")} placeholder="e.g. CS, MBA, MBBS" />
            </Field>
            <Field label="University or board">
              <input className="field" value={form.university} onChange={update("university")} placeholder="e.g. SPPU, VTU, Mumbai University" />
            </Field>

            {!isComplete && <p className="text-sm text-ink-2">Fill in all four so generated content can be tailored to you.</p>}
            <div className="flex items-center gap-4">
              <Button size="lg" disabled={saving}>{saving ? "Saving…" : "Save profile"}</Button>
              <p role="status" className={`text-[15px] font-medium ${error ? "text-bad" : "text-good"}`}>
                {error ?? (savedAt ? "Saved." : "")}
              </p>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-2">{label}</span>
      {children}
    </label>
  );
}
