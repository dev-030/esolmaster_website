/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { BookOpen, Loader2, School } from "lucide-react";
import { useCompleteProfileMutation } from "@/api/auth";
import { AuthShell, authError, authIcon, authInput, authLabel, authPrimary } from "@/webcomponents/account/AuthShell";

// ─── Zod Schema for Onboarding ───────────────────────────────────────────────

const teacherOnboardingSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required"),
  institution: z.string().trim().min(1, "Institution is required"),
  bio: z.string().trim().min(10, "Bio must be at least 10 characters"),
});

type TeacherOnboardingForm = z.infer<typeof teacherOnboardingSchema>;

// ─── Main: Onboarding Component ──────────────────────────────────────────────

export const Onboarding = ({ role }: { role: "teacher" | "student" }) => {
  const router = useRouter();
  const isTeacher = role === "teacher";

  const {
    mutateAsync: completeProfile,
    isPending: isCompleteProfilePending,
  } = useCompleteProfileMutation();

  // Teacher form
  const teacherForm = useForm<TeacherOnboardingForm>({
    resolver: zodResolver(teacherOnboardingSchema),
    mode: "onChange",
    defaultValues: {
      subject: "",
      institution: "",
      bio: "",
    },
  });

  // Learners only need a username, which the server makes from their name.
  const onSubmitStudent = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await completeProfile({});
      toast.success("Profile setup complete! Welcome to ESOL Master.");
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to save profile. Please try again."
      );
      console.error("Complete profile failed:", error);
    }
  };

  const onSubmitTeacher = async (data: TeacherOnboardingForm) => {
    try {
      await completeProfile({
        subject: data.subject,
        institution: data.institution,
        bio: data.bio,
      });
      toast.success("Teaching profile complete! Welcome to ESOL Master.");
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to save profile. Please try again."
      );
      console.error("Complete profile failed:", error);
    }
  };

  const textarea =
    "w-full resize-none rounded-lg border border-ink/15 bg-white p-3 text-[0.9375rem] text-ink outline-none transition-colors placeholder:text-ink/45 hover:border-ink/30 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15";
  const submitLabel = isCompleteProfilePending ? (
    <>
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      Saving…
    </>
  ) : (
    "Finish setting up"
  );

  return (
    <AuthShell
      kind="onboarding"
      title={isTeacher ? "Tell learners about you" : "You're all set"}
      intro={
        isTeacher
          ? "Learners and other teachers see this on your profile."
          : "Your account is ready. You can start practising now."
      }
    >
      {!isTeacher ? (
        <form onSubmit={onSubmitStudent}>
          <button type="submit" disabled={isCompleteProfilePending} className={authPrimary}>
            {submitLabel}
          </button>
        </form>
      ) : (
        <form onSubmit={teacherForm.handleSubmit(onSubmitTeacher)} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="ob-subject" className={authLabel}>Subject you teach</label>
            <div className="group relative">
              <BookOpen className={authIcon} aria-hidden="true" />
              <Input
                id="ob-subject"
                placeholder="ESOL, Entry 1 to Level 2"
                className={`pl-10 ${authInput}`}
                {...teacherForm.register("subject")}
              />
            </div>
            {teacherForm.formState.errors.subject && (
              <p className={authError}>{teacherForm.formState.errors.subject.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="ob-institution" className={authLabel}>College or organisation</label>
            <div className="group relative">
              <School className={authIcon} aria-hidden="true" />
              <Input
                id="ob-institution"
                placeholder="Leeds City College"
                autoComplete="organization"
                className={`pl-10 ${authInput}`}
                {...teacherForm.register("institution")}
              />
            </div>
            {teacherForm.formState.errors.institution && (
              <p className={authError}>{teacherForm.formState.errors.institution.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="ob-bio" className={authLabel}>About you</label>
            <textarea
              id="ob-bio"
              rows={3}
              placeholder="A line or two about your teaching"
              className={textarea}
              {...teacherForm.register("bio")}
            />
            {teacherForm.formState.errors.bio && (
              <p className={authError}>{teacherForm.formState.errors.bio.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!teacherForm.formState.isValid || isCompleteProfilePending}
            className={authPrimary}
          >
            {submitLabel}
          </button>
        </form>
      )}
    </AuthShell>
  );
};
