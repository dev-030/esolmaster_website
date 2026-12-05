/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  KeyRound,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { PasswordStrengthBar } from "@/webcomponents/reusable";
import Link from "next/link";
import { AuthShell, authEye, authIcon, authInput, authLabel, authLink, authPrimary } from "../AuthShell";
import {
  useForgetPasswordMutation,
  useResetPasswordMutation,
  useVerifyResetCodeMutation,
} from "@/api/auth";

type Step = "email" | "code" | "password";

export const ForgotPassword = () => {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { mutateAsync: forget, isPending: sending } =
    useForgetPasswordMutation();
  const { mutateAsync: verify, isPending: verifying } =
    useVerifyResetCodeMutation();
  const { mutateAsync: reset, isPending: resetting } =
    useResetPasswordMutation();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    try {
      await forget(email.trim());
      toast.success("Verification code sent to your email.");
      setStep("code");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Something went wrong. Please try again."
      );
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length !== 6) {
      toast.error("Please enter the complete 6-digit code.");
      return;
    }
    try {
      const res = await verify({ email: email.trim(), code: code.trim() });
      setResetToken(res.resetToken);
      toast.success("Code verified! Set your new password.");
      setStep("password");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Invalid or expired verification code."
      );
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    try {
      await reset({ password, confirmPassword, resetToken });
      toast.success("Password reset successfully! Please sign in.");
      router.push("/login");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Reset link expired. Please start again."
      );
      setStep("email");
    }
  };

  const resend = async () => {
    try {
      await forget(email.trim());
      toast.success("A new verification code has been sent.");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Could not resend the code."
      );
    }
  };

  return (
    <AuthShell
      kind="reset"
      title={step === "email" ? "Forgot your password?" : step === "code" ? "Check your email" : "Choose a new password"}
      intro={
        step === "email" ? (
          "Enter your email and we will send you a 6-digit code."
        ) : step === "code" ? (
          <>We sent a 6-digit code to <span className="font-medium text-ink">{email}</span>.</>
        ) : (
          "Use at least 8 characters."
        )
      }
      footer={<>Remembered it? <Link href="/login" className={authLink}>Sign in</Link></>}
    >
        {/* Step 1: Email Address */}
        {step === "email" && (
          <form onSubmit={handleSendCode} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="fp-email" className={authLabel}>Email</label>
              <div className="group relative">
                <Mail className={authIcon} aria-hidden="true" />
                <Input
                  id="fp-email"
                  type="email"
                  placeholder="you@example.com"
                  className={`pl-10 ${authInput}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={sending}
              className={`mt-2 ${authPrimary}`}
            >
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending code…
                </>
              ) : (
                <>
                  Send code
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: 6-Digit Verification Code */}
        {step === "code" && (
          <form onSubmit={handleVerify} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="fp-code" className={authLabel}>6-digit code</label>
              <div className="group relative">
                <KeyRound className={authIcon} aria-hidden="true" />
                <Input
                  id="fp-code"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  className={`pl-10 text-center !text-lg font-medium tracking-[0.4em] ${authInput}`}
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={verifying}
              className={`mt-2 ${authPrimary}`}
            >
              {verifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Checking code…
                </>
              ) : (
                <>
                  Check code
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-1 text-sm">
              <button
                type="button"
                className="cursor-pointer rounded-sm text-ink/75 underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                onClick={() => setStep("email")}
              >
                Change email
              </button>
              <button
                type="button"
                className={`cursor-pointer disabled:opacity-50 ${authLink}`}
                onClick={resend}
                disabled={sending}
              >
                Resend code
              </button>
            </div>
          </form>
        )}

        {/* Step 3: New Password */}
        {step === "password" && (
          <form onSubmit={handleReset} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="fp-password" className={authLabel}>New password</label>
              <div className="group relative">
                <Lock className={authIcon} aria-hidden="true" />
                <Input
                  id="fp-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  className={`pl-10 pr-11 ${authInput}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className={authEye}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {password && <PasswordStrengthBar password={password} />}
            </div>

            <div className="space-y-2">
              <label htmlFor="fp-confirm" className={authLabel}>Confirm new password</label>
              <div className="group relative">
                <Lock className={authIcon} aria-hidden="true" />
                <Input
                  id="fp-confirm"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter new password"
                  className={`pl-10 pr-11 ${authInput}`}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className={authEye}
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={resetting}
              className={`mt-2 ${authPrimary}`}
            >
              {resetting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  Save new password
                </>
              )}
            </button>
          </form>
        )}
    </AuthShell>
  );
};
