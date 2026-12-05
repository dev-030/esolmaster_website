/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Loader2, Users, School, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useState } from "react";
import { useSignInMutation } from "@/api/auth";
import { AuthDivider, AuthShell, GoogleIcon, authEye, authIcon, authInput, authLabel, authLink, authPrimary, authSecondary } from "../AuthShell";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export const Login = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { mutateAsync: signIn, isPending } = useSignInMutation();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await signIn({ email: email.trim(), password: password.trim() });
      toast.success("Login successful!");
      router.push("/dashboard");
      router.refresh();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || "Invalid credentials");
      console.error("[DEBUG] Login error:", error);
    }
  };

  // Google Login Logic
  const handleGoogleLogin = (role: "student" | "teacher") => {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
    const state = encodeURIComponent(JSON.stringify({ role }));
    window.location.href = `${backendUrl}/auth/google?state=${state}`;
  };

  return (
    <AuthShell
      kind="login"
      title="Welcome back"
      intro="Sign in to carry on with your practice, or to see your class."
      footer={<>New to ESOL Master? <Link href="/signup" className={authLink}>Create an account</Link></>}
    >
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="login-email" className={authLabel}>Email</label>
            <div className="group relative">
              <Mail className={authIcon} aria-hidden="true" />
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`pl-10 ${authInput}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor="login-password" className={authLabel}>Password</label>
              <Link href="/forgot-password" className={`text-sm ${authLink}`}>Forgot password?</Link>
            </div>
            <div className="group relative">
              <Lock className={authIcon} aria-hidden="true" />
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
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
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Checkbox id="remember" className="rounded border-ink/30 data-[state=checked]:border-primary data-[state=checked]:bg-primary" />
            <label htmlFor="remember" className="cursor-pointer select-none text-sm text-ink/80">Keep me signed in</label>
          </div>

          <button type="submit" disabled={isPending} className={authPrimary}>
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>

          <AuthDivider />

          <button type="button" className={authSecondary} onClick={() => setShowRoleDialog(true)}>
            <GoogleIcon />
            Continue with Google
          </button>
        </form>

      {/* Role Selection Dialog */}
      <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader className="text-center">
            <DialogTitle className="font-display text-xl font-normal tracking-[-0.02em] text-ink">Continue with Google</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-ink/75">
              Are you joining as a learner or a teacher?
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3.5 py-4">
            <button
              onClick={() => handleGoogleLogin("student")}
              className="flex flex-col items-center justify-center p-5 rounded-xl border border-slate-200/80 bg-white hover:border-primary hover:bg-primary/5 transition-all group cursor-pointer"
            >
              <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center mb-2.5 group-hover:bg-primary/10 transition-colors">
                <School className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
              </div>
              <span className="font-semibold text-xs sm:text-sm text-slate-800 group-hover:text-primary transition-colors">
                Learner
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5 text-center">
                Practise and do classwork
              </span>
            </button>

            <button
              onClick={() => handleGoogleLogin("teacher")}
              className="flex flex-col items-center justify-center p-5 rounded-xl border border-slate-200/80 bg-white hover:border-primary hover:bg-primary/5 transition-all group cursor-pointer"
            >
              <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center mb-2.5 group-hover:bg-primary/10 transition-colors">
                <Users className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
              </div>
              <span className="font-semibold text-xs sm:text-sm text-slate-800 group-hover:text-primary transition-colors">
                Teacher
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5 text-center">
                Run classes and set work
              </span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </AuthShell>
  );
};