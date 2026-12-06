"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  User,
  Mail,
  Shield,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  AlertCircle,
  Pencil,
  ArrowRight,
  RefreshCw,
  Loader2,
  Laptop,
  Smartphone,
  Tablet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { PasswordStrengthBar } from "@/webcomponents/reusable";
import {
  useChangePasswordMutation,
  useGetMyProfileQuery,
  useGetSessionsQuery,
  useRevokeAllOtherSessionsMutation,
  useRevokeSessionMutation,
  useSendEmailOtpMutation,
  useUpdateMyProfileMutation,
  useVerifyEmailOtpMutation,
} from "@/api/auth";

type Tab = "profile" | "email" | "security";

interface TabItem {
  id: Tab;
  label: string;
  icon: React.ElementType;
  description: string;
}

const TABS: TabItem[] = [
  {
    id: "profile",
    label: "Profile",
    icon: User,
    description: "Personal details and identity",
  },
  {
    id: "email",
    label: "Email",
    icon: Mail,
    description: "Verified email & OTP update",
  },
  {
    id: "security",
    label: "Password and sign-ins",
    icon: ShieldCheck,
    description: "Password & active sessions",
  },
];

// --- 6-Digit OTP Box Component ---
const OtpInputGroup = ({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, "");
    if (!rawVal) {
      const next = value.split("");
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    const nextChars = value.split("");
    if (rawVal.length === 1) {
      nextChars[index] = rawVal;
      onChange(nextChars.join("").slice(0, 6));
      if (index < 5) {
        inputsRef.current[index + 1]?.focus();
      }
    } else {
      const pasted = rawVal.slice(0, 6);
      onChange(pasted);
      const nextFocus = Math.min(pasted.length, 5);
      inputsRef.current[nextFocus]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const char = value[i] || "";
        return (
          <input
            key={i}
            ref={(el) => {
              inputsRef.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            disabled={disabled}
            value={char}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className={cn(
              "w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-medium rounded-lg border bg-shell-surface text-shell-ink transition-colors",
              char
                ? "border-primary bg-primary/[0.03]"
                : "border-shell-border hover:border-shell-border",
              "focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
            )}
          />
        );
      })}
    </div>
  );
};

const formatOS = (os?: string) => {
  if (!os) return "Unknown OS";
  const lower = os.toLowerCase();
  if (lower === "macos" || lower.includes("mac")) return "macOS";
  if (lower === "ios") return "iOS";
  return os;
};

const formatLastActive = (dateString?: string) => {
  if (!dateString) return "Recently";
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;

    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    const timeStr = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    if (isToday) return `Today at ${timeStr}`;

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();

    if (isYesterday) return `Yesterday at ${timeStr}`;

    const dateStr = date.toLocaleDateString([], { month: "short", day: "numeric" });
    return `${dateStr} at ${timeStr}`;
  } catch {
    return dateString;
  }
};

export const AdminProfile = () => {
  const { data: profile, isLoading } = useGetMyProfileQuery();
  const { mutateAsync: updateProfile, isPending: savingProfile } = useUpdateMyProfileMutation();
  const { mutateAsync: changePassword, isPending: savingPassword } = useChangePasswordMutation();
  const { mutateAsync: sendEmailOtp, isPending: sendingOtp } = useSendEmailOtpMutation();
  const { mutateAsync: verifyEmailOtp, isPending: verifyingOtp } = useVerifyEmailOtpMutation();
  const { data: sessions, isLoading: loadingSessions } = useGetSessionsQuery();
  const { mutateAsync: revokeSession, isPending: revokingSession } = useRevokeSessionMutation();
  const { mutateAsync: revokeAllOthers, isPending: revokingAll } = useRevokeAllOtherSessionsMutation();

  const [activeTab, setActiveTab] = useState<Tab>("profile");

  // Profile Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Security Form State
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  // Email OTP State
  type EmailStep = "idle" | "enter-email" | "enter-otp" | "done";
  const [emailStep, setEmailStep] = useState<EmailStep>("idle");
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailCountdown, setEmailCountdown] = useState(0);

  // Populate profile info
  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName ?? "");
      setLastName(profile.lastName ?? "");
    }
  }, [profile]);

  // Resend countdown timer
  useEffect(() => {
    if (emailCountdown <= 0) return;
    const interval = setInterval(() => {
      setEmailCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [emailCountdown]);

  const initials =
    `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "AU";

  const isProfileChanged =
    profile &&
    (firstName.trim() !== (profile.firstName ?? "") ||
      lastName.trim() !== (profile.lastName ?? ""));

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setProfileSuccess(false);

    if (!firstName.trim() || !lastName.trim()) {
      toast.error("First and last name are required");
      return;
    }

    try {
      await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim() });
      setProfileSuccess(true);
      toast.success("Name updated");
      setTimeout(() => setProfileSuccess(false), 3500);
    } catch {
      toast.error("Couldn't update your name. Try again.");
    }
  };

  const handleUpdatePassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPwError(null);
    setPwSuccess(false);

    if (!currentPw) {
      setPwError("Current password is required");
      return;
    }
    if (newPw.length < 8) {
      setPwError("New password must be at least 8 characters long");
      return;
    }
    if (newPw !== confirmPw) {
      setPwError("New password and confirmation do not match");
      return;
    }

    try {
      await changePassword({
        currentPassword: currentPw,
        newPassword: newPw,
        confirmPassword: confirmPw,
      });
      setPwSuccess(true);
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
      toast.success("Password updated");
      setTimeout(() => setPwSuccess(false), 4000);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to update password";
      setPwError(msg);
      toast.error(msg);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setEmailError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!newEmail || !emailRegex.test(newEmail)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    if (newEmail.toLowerCase() === profile?.email?.toLowerCase()) {
      setEmailError("This is already your current registered email");
      return;
    }

    try {
      await sendEmailOtp({ newEmail: newEmail.trim() });
      setEmailStep("enter-otp");
      setEmailCountdown(60);
      setOtp("");
      toast.success(`Verification code sent to ${newEmail}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to send verification code";
      setEmailError(msg);
      toast.error(msg);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setEmailError(null);

    if (otp.length !== 6) {
      setEmailError("Please enter the complete 6-digit verification code");
      return;
    }

    try {
      await verifyEmailOtp({ newEmail: newEmail.trim(), code: otp });
      setEmailStep("done");
      toast.success("Email updated");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Invalid or expired verification code";
      setEmailError(msg);
      toast.error(msg);
    }
  };

  const resetEmailFlow = () => {
    setEmailStep("idle");
    setNewEmail("");
    setOtp("");
    setEmailError(null);
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await revokeSession(sessionId);
      toast.success("Device signed out");
    } catch {
      toast.error("Couldn't sign out that device");
    }
  };

  const handleRevokeAllOtherSessions = async () => {
    try {
      await revokeAllOthers();
      toast.success("Other devices signed out");
    } catch {
      toast.error("Couldn't sign out other devices");
    }
  };

  return (
    <div className="w-full max-w-4xl pb-16">
      <div className="mb-6">
        <h1 className="text-page font-medium tracking-[-0.02em] text-shell-ink">Settings</h1>
        <p className="mt-1 text-[0.9375rem] text-shell-secondary">
          {isLoading ? "Loading…" : `${firstName} ${lastName}`.trim() || "Your account"} · {profile?.email}
        </p>
        {/* ─── Navigation Tabs Bar ────────────────────────────────────────── */}
        <div role="tablist" aria-label="Settings sections" className="mt-5 flex gap-1 overflow-x-auto border-b border-shell-border">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setProfileSuccess(false);
                  setPwError(null);
                  setPwSuccess(false);
                }}
                role="tab"
                aria-selected={active}
                className={cn(
                  "-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                  active
                    ? "border-primary text-shell-ink"
                    : "border-transparent text-shell-secondary hover:text-shell-ink"
                )}
              >
                <Icon className={cn("h-4 w-4", active ? "text-shell-ink" : "text-shell-muted")} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── TAB 1: PROFILE DETAILS ─────────────────────────────────────── */}
      {activeTab === "profile" && (
        <div className="space-y-5">
          {/* Main Details Card */}
          <div className="bg-shell-surface rounded-xl border border-shell-border overflow-hidden">
            <div className="px-5 py-4 border-b border-shell-border bg-transparent flex items-center justify-between">
              <div>
                <h2 className="text-sm sm:text-base font-medium text-shell-ink">Profile</h2>
                <p className="text-xs text-shell-muted mt-0.5">
                  Shown to teachers and in the admin panel.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 sm:p-6 space-y-5">
              {profileSuccess && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">Your name has been saved.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className="text-sm font-medium text-shell-secondary block mb-1.5">
                    First name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    disabled={isLoading}
                    className="w-full h-10 px-3.5 text-sm bg-shell-surface border border-shell-border rounded-lg text-shell-ink placeholder:text-shell-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-shell-secondary block mb-1.5">
                    Last name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    disabled={isLoading}
                    className="w-full h-10 px-3.5 text-sm bg-shell-surface border border-shell-border rounded-lg text-shell-ink placeholder:text-shell-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="pt-1">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-medium text-shell-secondary">
                      Email
                    </label>
                    <button
                      type="button"
                      onClick={() => setActiveTab("email")}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Change email
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="email"
                      value={profile?.email ?? ""}
                      disabled
                      className="w-full h-10 pl-9 pr-3.5 text-sm bg-shell-subtle border border-shell-border rounded-lg text-shell-muted font-medium cursor-not-allowed"
                    />
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-shell-muted" />
                  </div>
                  <p className="text-xs text-shell-muted mt-1">
                    We send a code to the new address before changing it.
                  </p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-4 border-t border-shell-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-shell-muted">
                  {isProfileChanged
                    ? "You have unsaved changes."
                    : ""}
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (profile) {
                        setFirstName(profile.firstName ?? "");
                        setLastName(profile.lastName ?? "");
                      }
                    }}
                    disabled={!isProfileChanged}
                    className="h-9 px-4 rounded-lg border border-shell-border bg-shell-surface text-shell-secondary text-xs font-medium hover:bg-shell-subtle transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile || isLoading || !isProfileChanged}
                    className="h-9 px-5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition inline-flex items-center gap-2 cursor-pointer disabled:bg-shell-subtle disabled:text-shell-muted disabled:border disabled:border-shell-border disabled:cursor-not-allowed"
                  >
                    {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{savingProfile ? "Saving…" : "Save changes"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── TAB 2: EMAIL ADDRESS (OTP FLOW) ─────────────────────────── */}
      {activeTab === "email" && (
        <div className="space-y-5">
          {/* Current Verified Email Card */}
          <div className="bg-shell-surface rounded-xl border border-shell-border p-5 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="h-10 w-10 rounded-lg bg-shell-subtle text-shell-secondary border border-shell-border flex items-center justify-center shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-medium text-shell-ink">
                      {profile?.email ?? "—"}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified Primary
                    </span>
                  </div>
                  <p className="text-xs text-shell-muted mt-1 leading-relaxed">
                    This address receives all system notices, login verifications, and critical alerts.
                  </p>
                </div>
              </div>

              {emailStep === "idle" && (
                <button
                  onClick={() => {
                    setEmailStep("enter-email");
                    setNewEmail("");
                    setEmailError(null);
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg border border-shell-border bg-shell-surface text-shell-secondary hover:bg-shell-subtle text-xs font-medium transition cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5 text-shell-muted" />
                  <span>Change email</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Step Card */}
          {emailStep !== "idle" && (
            <div className="bg-shell-surface rounded-xl border border-shell-border overflow-hidden">
              {/* Progress Steps Header */}
              <div className="px-5 py-4 border-b border-shell-border bg-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm sm:text-base font-medium text-shell-ink">Change your email</h2>
                  <p className="text-xs text-shell-muted mt-0.5">
                    We send a 6-digit code to the new address to check it is yours.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <span className={cn(
                    "px-2.5 py-0.5 rounded-md border transition",
                    emailStep === "enter-email"
                      ? "bg-primary/10 text-primary border-primary/20 font-medium"
                      : "bg-shell-subtle text-shell-muted border-shell-border"
                  )}>
                    1. New email
                  </span>
                  <span className="text-shell-muted">→</span>
                  <span className={cn(
                    "px-2.5 py-0.5 rounded-md border transition",
                    emailStep === "enter-otp"
                      ? "bg-primary/10 text-primary border-primary/20 font-medium"
                      : "bg-shell-subtle text-shell-muted border-shell-border"
                  )}>
                    2. OTP Code
                  </span>
                  <span className="text-shell-muted">→</span>
                  <span className={cn(
                    "px-2.5 py-0.5 rounded-md border transition",
                    emailStep === "done"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200/70 font-medium"
                      : "bg-shell-subtle text-shell-muted border-shell-border"
                  )}>
                    3. Complete
                  </span>
                </div>
              </div>

              {/* Step 1: Enter Email */}
              {emailStep === "enter-email" && (
                <form onSubmit={handleSendOtp} className="p-5 sm:p-6 space-y-4 max-w-xl">
                  {emailError && (
                    <div className="p-3.5 rounded-lg bg-red-50 border border-red-200/80 text-red-800 text-xs sm:text-sm flex items-center gap-2.5">
                      <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                      <span>{emailError}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium text-shell-secondary block mb-1.5">
                      New Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="name@example.com"
                        autoFocus
                        className="w-full h-10 pl-9 pr-3.5 text-sm bg-shell-surface border border-shell-border rounded-lg text-shell-ink placeholder:text-shell-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                      />
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-shell-muted" />
                    </div>
                    <p className="text-xs text-shell-muted mt-1.5 leading-relaxed">
                      We will dispatch a 6-digit confirmation PIN to this inbox. You must verify it before the change is finalized.
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-2.5">
                    <button
                      type="submit"
                      disabled={sendingOtp || !newEmail}
                      className="h-9 px-4 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition inline-flex items-center gap-2 cursor-pointer disabled:bg-shell-subtle disabled:text-shell-muted disabled:border disabled:border-shell-border disabled:cursor-not-allowed"
                    >
                      {sendingOtp && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>{sendingOtp ? "Sending code..." : "Send Verification Code"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={resetEmailFlow}
                      className="h-9 px-4 rounded-lg border border-shell-border bg-shell-surface text-shell-secondary hover:bg-shell-subtle text-xs font-medium transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Step 2: Enter OTP */}
              {emailStep === "enter-otp" && (
                <form onSubmit={handleVerifyOtp} className="p-5 sm:p-6 space-y-4 max-w-xl">
                  {emailError && (
                    <div className="p-3.5 rounded-lg bg-red-50 border border-red-200/80 text-red-800 text-xs sm:text-sm flex items-center gap-2.5">
                      <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                      <span>{emailError}</span>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-sm font-medium text-shell-secondary">
                        Enter 6-Digit Code
                      </label>
                      <button
                        type="button"
                        onClick={() => setEmailStep("enter-email")}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Edit email
                      </button>
                    </div>

                    <p className="text-xs text-shell-muted mb-3">
                      Sent to <strong className="text-shell-ink font-medium">{newEmail}</strong>
                    </p>

                    <OtpInputGroup
                      value={otp}
                      onChange={setOtp}
                      disabled={verifyingOtp}
                    />

                    <p className="text-xs text-shell-muted mt-2.5">
                      Please check your inbox and spam folders. Code expires in 10 minutes.
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={verifyingOtp || otp.length !== 6}
                      className="h-9 px-5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition inline-flex items-center gap-2 cursor-pointer disabled:bg-shell-subtle disabled:text-shell-muted disabled:border disabled:border-shell-border disabled:cursor-not-allowed"
                    >
                      {verifyingOtp && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>{verifyingOtp ? "Checking…" : "Confirm new email"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={emailCountdown > 0 || sendingOtp}
                      onClick={() => handleSendOtp()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
                    >
                      <RefreshCw className={cn("h-3.5 w-3.5", sendingOtp && "animate-spin")} />
                      <span>
                        {emailCountdown > 0
                          ? `Resend code in ${emailCountdown}s`
                          : "Send the code again"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={resetEmailFlow}
                      className="text-xs font-medium text-shell-muted hover:text-shell-ink transition cursor-pointer ml-auto"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Step 3: Complete */}
              {emailStep === "done" && (
                <div className="p-8 text-center max-w-md mx-auto space-y-3">
                  <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <Check className="h-6 w-6 stroke-[3]" />
                  </div>
                  <h3 className="text-lg font-medium text-shell-ink">Email updated</h3>
                  <p className="text-xs sm:text-sm text-shell-muted leading-relaxed">
                    Your administrator login email and alert routing has been securely switched to:
                  </p>
                  <div className="p-2.5 bg-shell-subtle border border-shell-border rounded-lg text-xs sm:text-sm font-medium text-shell-ink inline-block">
                    {newEmail}
                  </div>
                  <div className="pt-3">
                    <button
                      onClick={resetEmailFlow}
                      className="h-9 px-5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition cursor-pointer"
                    >
                      Done &amp; Return to Overview
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 3: SECURITY & PASSWORD ─────────────────────────────────── */}
      {activeTab === "security" && (
        <div className="space-y-5">
          {/* Password Change Card */}
          <div className="bg-shell-surface rounded-xl border border-shell-border overflow-hidden">
            <div className="px-5 py-4 border-b border-shell-border bg-transparent">
              <h2 className="text-sm sm:text-base font-medium text-shell-ink">Change password</h2>
              <p className="text-xs text-shell-muted mt-0.5">
                Ensure your account is defended with a strong password of at least 8 characters.
              </p>
            </div>

            <form onSubmit={handleUpdatePassword} className="p-5 sm:p-6 space-y-4 max-w-2xl">
              {pwSuccess && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">Your password has been changed successfully.</span>
                </div>
              )}

              {pwError && (
                <div className="p-3.5 rounded-lg bg-red-50 border border-red-200/80 text-red-800 text-xs sm:text-sm flex items-center gap-2.5">
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                  <span>{pwError}</span>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-shell-secondary block mb-1.5">
                  Current password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? "text" : "password"}
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full h-10 pl-9 pr-10 text-sm bg-shell-surface border border-shell-border rounded-lg text-shell-ink placeholder:text-shell-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-shell-muted" />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-shell-muted hover:text-shell-secondary cursor-pointer"
                  >
                    {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-shell-secondary block mb-1.5">
                  New password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? "text" : "password"}
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="At least 8 characters with numbers &amp; symbols"
                    className="w-full h-10 pl-9 pr-10 text-sm bg-shell-surface border border-shell-border rounded-lg text-shell-ink placeholder:text-shell-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                  />
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-shell-muted" />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-shell-muted hover:text-shell-secondary cursor-pointer"
                  >
                    {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {newPw && <PasswordStrengthBar password={newPw} />}

                {/* Password Criteria List */}
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className={cn(
                    "flex items-center gap-1.5 font-medium transition",
                    newPw.length >= 8 ? "text-emerald-700 font-medium" : "text-shell-muted"
                  )}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> 8+ Characters
                  </div>
                  <div className={cn(
                    "flex items-center gap-1.5 font-medium transition",
                    /[0-9]/.test(newPw) ? "text-emerald-700 font-medium" : "text-shell-muted"
                  )}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Includes Number
                  </div>
                  <div className={cn(
                    "flex items-center gap-1.5 font-medium transition",
                    /[A-Z]/.test(newPw) ? "text-emerald-700 font-medium" : "text-shell-muted"
                  )}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Uppercase Letter
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-shell-secondary block mb-1.5">
                  Confirm New password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPw ? "text" : "password"}
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full h-10 pl-9 pr-10 text-sm bg-shell-surface border border-shell-border rounded-lg text-shell-ink placeholder:text-shell-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-shell-muted" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw(!showConfirmPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-shell-muted hover:text-shell-secondary cursor-pointer"
                  >
                    {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {confirmPw && newPw && confirmPw === newPw && (
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" /> Passwords match
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-shell-border flex items-center justify-between">
                <p className="text-xs text-shell-muted">
                  Password changes take effect immediately across all sessions.
                </p>
                <button
                  type="submit"
                  disabled={savingPassword || !currentPw || !newPw || !confirmPw}
                  className="h-9 px-5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition inline-flex items-center gap-2 cursor-pointer disabled:bg-shell-subtle disabled:text-shell-muted disabled:border disabled:border-shell-border disabled:cursor-not-allowed"
                >
                  {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{savingPassword ? "Updating…" : "Update password"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* ─── Live Active Authorized Sessions Card ─────────────────────── */}
          <div className="bg-shell-surface rounded-xl border border-shell-border p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-medium text-shell-ink">Signed-in devices</h3>
                <p className="text-xs text-shell-muted mt-0.5">
                  Devices signed in to your account. Sign out any you don&apos;t recognise.
                </p>
              </div>
              {sessions && sessions.length > 1 && (
                <button
                  type="button"
                  onClick={handleRevokeAllOtherSessions}
                  disabled={revokingAll}
                  className="text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/80 px-3 py-1.5 rounded-lg border border-red-200/80 transition cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5 w-fit"
                >
                  {revokingAll && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Sign out other devices</span>
                </button>
              )}
            </div>

            {loadingSessions ? (
              <div className="p-6 text-center text-shell-muted flex items-center justify-center gap-2 text-xs">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Loading devices…</span>
              </div>
            ) : !sessions || sessions.length === 0 ? (
              <div className="p-4 rounded-lg bg-shell-subtle border border-shell-border text-center text-xs text-shell-muted">
                No active session records found.
              </div>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((session) => {
                  const isCurrent = session.isCurrent;
                  const Icon =
                    session.deviceType === "mobile"
                      ? Smartphone
                      : session.deviceType === "tablet"
                      ? Tablet
                      : Laptop;

                  return (
                    <div
                      key={session.id}
                      className={cn(
                        "p-3.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition",
                        isCurrent
                          ? "border-primary/25 bg-primary/[0.02]"
                          : "border-shell-border bg-shell-surface"
                      )}
                    >
                      <div className="flex items-start sm:items-center gap-3">
                        <div
                          className={cn(
                            "p-2 rounded-lg border shrink-0",
                            isCurrent
                              ? "bg-shell-surface border-primary/20 text-primary"
                              : "bg-shell-subtle border-shell-border text-shell-muted"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-medium text-shell-ink">
                              {formatOS(session.os)} — {session.browser}
                            </h4>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200/80">
                                Current Session
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-shell-muted mt-0.5 flex flex-wrap items-center gap-2">
                            <span>
                              IP: <strong className="text-shell-secondary font-medium">{session.ipAddress}</strong>
                            </span>
                            <span>•</span>
                            <span>
                              Location: <strong className="text-shell-secondary font-medium">{session.city}, {session.country}</strong>
                            </span>
                            <span>•</span>
                            <span>
                              {isCurrent
                                ? "Active now"
                                : `Last active ${formatLastActive(session.lastActiveAt)}`}
                            </span>
                          </p>
                        </div>
                      </div>

                      {isCurrent ? (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/80 w-fit">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Connected</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(session.id)}
                          disabled={revokingSession}
                          className="text-xs font-medium text-shell-muted hover:text-red-600 hover:bg-red-50 px-2.5 py-1 rounded-md transition cursor-pointer border border-transparent hover:border-red-200/80 w-fit"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
