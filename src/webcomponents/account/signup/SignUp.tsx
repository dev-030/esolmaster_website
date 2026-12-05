/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PasswordStrengthBar } from "@/webcomponents/reusable";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  GraduationCap,
  BookOpen,
  User,
  AtSign,
  Mail,
  Lock,
  Eye,
  EyeOff,
  School,
  Loader2,
  Check,
  X,
} from "lucide-react";
import { useCheckUsernameQuery, useSignUpMutation } from "@/api/auth";
import Link from "next/link";
import { AuthDivider, AuthShell, GoogleIcon, authEye, authError, authIcon, authInput, authLabel, authLink, authPrimary, authSecondary } from "../AuthShell";

// ─── Zod Validation Schemas ───────────────────────────────────────────────────

const baseSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  agreed: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the Terms and Privacy Policy" }),
  }),
});

const studentSchema = baseSchema.extend({
  role: z.literal("student"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .regex(/^\w+$/, "Username can only contain letters, numbers, and underscores"),
});

const teacherSchema = baseSchema.extend({
  role: z.literal("teacher"),
  subject: z.string().trim().min(1, "Subject or specialization is required"),
  institution: z.string().trim().min(1, "Institution name is required"),
  bio: z.string().trim().min(10, "Bio must be at least 10 characters"),
});

const formSchema = z
  .discriminatedUnion("role", [studentSchema, teacherSchema])
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }
  });

type FormValues = z.infer<typeof formSchema>;

export const SignUp = () => {
  const router = useRouter();
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken"
  >("idle");

  const { mutateAsync: signUp, isPending: isSigningUp } = useSignUpMutation();
  const { mutateAsync: checkUsername } = useCheckUsernameQuery();

  // Pick initial role from localStorage or query if set
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const queryRole = params.get("role");
      const storedRole = localStorage.getItem("role");
      if (queryRole === "teacher" || queryRole === "student") {
        setRole(queryRole);
      } else if (storedRole === "teacher" || storedRole === "student") {
        setRole(storedRole);
      }
    }
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    shouldUnregister: true,
    defaultValues: {
      role: "student",
      agreed: true,
    },
  });

  const handleRoleChange = (newRole: "student" | "teacher") => {
    setRole(newRole);
    if (typeof window !== "undefined") {
      localStorage.setItem("role", newRole);
    }
    setValue("role", newRole, { shouldValidate: false });
    clearErrors();
  };

  useEffect(() => {
    setValue("role", role, { shouldValidate: false });
  }, [role, setValue]);

  const agreed = watch("agreed" as any);
  const watchedUsername = watch("username" as any);

  // Debounced username availability check for students
  useEffect(() => {
    if (role !== "student" || !watchedUsername || watchedUsername.length < 3) {
      setUsernameStatus("idle");
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setUsernameStatus("checking");
        const res = await checkUsername(watchedUsername);
        if (res?.available) {
          setUsernameStatus("available");
        } else {
          setUsernameStatus("taken");
        }
      } catch {
        setUsernameStatus("idle");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [watchedUsername, role, checkUsername]);

  const onSubmit = async (data: FormValues) => {
    if (role === "student" && usernameStatus === "taken") {
      toast.error("The chosen username is already taken. Please pick another.");
      return;
    }

    const { confirmPassword, agreed: _agreed, ...payload } = data as any;

    try {
      await signUp(payload);
      toast.success("Account created successfully! Please sign in.");
      router.push("/login");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || error.message || "Failed to create account"
      );
      console.error("[SignUp] Registration error:", error);
    }
  };

  // Google OAuth redirect with current role
  const handleGoogleSignUp = () => {
    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
    const state = encodeURIComponent(JSON.stringify({ role }));
    window.location.href = `${backendUrl}/auth/google?state=${state}`;
  };

  const isTeacher = role === "teacher";

  return (
    <AuthShell
      kind="signup"
      title="Create your account"
      intro={isTeacher ? "Set up your classes and send work to your learners." : "Practise for your ESOL exam, and do the work your teacher sets."}
      footer={<>Already have an account? <Link href="/login" className={authLink}>Sign in</Link></>}
    >
        {/* Top Segmented Switch Tabs */}
        <div role="group" aria-label="I am a" className="mb-7 grid grid-cols-2 gap-1 rounded-xl bg-ink/[0.05] p-1">
          <button
            type="button"
            onClick={() => handleRoleChange("student")}
            aria-pressed={!isTeacher}
            className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg text-[0.9375rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
              !isTeacher ? "bg-white text-ink shadow-[0_1px_2px_rgba(22,35,63,0.12)]" : "text-ink/70 hover:text-ink"
            }`}
          >
            <GraduationCap
              className={`w-4 h-4 ${!isTeacher ? "text-primary" : "text-ink/50"}`}
            />
            <span>Learner</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleChange("teacher")}
            aria-pressed={isTeacher}
            className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg text-[0.9375rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
              isTeacher ? "bg-white text-ink shadow-[0_1px_2px_rgba(22,35,63,0.12)]" : "text-ink/70 hover:text-ink"
            }`}
          >
            <BookOpen
              className={`w-4 h-4 ${isTeacher ? "text-primary" : "text-ink/50"}`}
            />
            <span>Teacher</span>
          </button>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <input type="hidden" {...register("role")} value={role} />

          {/* First Name & Last Name (2 columns) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label htmlFor="su-firstName" className={authLabel}>First name</label>
              <div className="group relative">
                <User className={authIcon} aria-hidden="true" />
                <Input
                  id="su-firstName"
                  placeholder="Amina"
                  className={`pl-10 ${authInput}`}
                  {...register("firstName")}
                />
              </div>
              {errors.firstName && (
                <p className={authError}>{errors.firstName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="su-lastName" className={authLabel}>Last name</label>
              <div className="group relative">
                <User className={authIcon} aria-hidden="true" />
                <Input
                  id="su-lastName"
                  placeholder="Hassan"
                  className={`pl-10 ${authInput}`}
                  {...register("lastName")}
                />
              </div>
              {errors.lastName && (
                <p className={authError}>{errors.lastName.message}</p>
              )}
            </div>
          </div>

          {/* Student-specific: Username */}
          {!isTeacher && (
            <div className="space-y-2">
              <label htmlFor="su-username" className={authLabel}>Username</label>
              <div className="group relative">
                <AtSign className={authIcon} aria-hidden="true" />
                <Input
                  id="su-username"
                  placeholder="amina_h"
                  className={`pl-10 pr-28 ${authInput}`}
                  {...register("username" as any)}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {usernameStatus === "checking" && (
                    <span className="flex items-center gap-1 text-xs text-ink/60">
                      <Loader2 className="w-3 h-3 animate-spin" /> Checking…
                    </span>
                  )}
                  {usernameStatus === "available" && (
                    <span className="flex items-center gap-1 text-xs font-medium text-[#047857] bg-[#d5f2e3] px-2 py-0.5 rounded-md">
                      <Check className="w-3 h-3" /> Available
                    </span>
                  )}
                  {usernameStatus === "taken" && (
                    <span className="flex items-center gap-1 text-xs font-medium text-[#b42318] bg-[#fde4e1] px-2 py-0.5 rounded-md">
                      <X className="w-3 h-3" /> Taken
                    </span>
                  )}
                </div>
              </div>
              {(errors as any).username && (
                <p className={authError}>
                  {(errors as any).username.message}
                </p>
              )}
            </div>
          )}

          {/* Teacher-specific: Subject & Institution */}
          {isTeacher && (
            <>
              <div className="space-y-2">
                <label htmlFor="su-subject" className={authLabel}>Subject you teach</label>
                <div className="group relative">
                  <BookOpen className={authIcon} aria-hidden="true" />
                  <Input
                  id="su-subject"
                    placeholder="For example, ESOL Entry 1–3"
                    className={`pl-10 ${authInput}`}
                    {...register("subject" as any)}
                  />
                </div>
                {(errors as any).subject && (
                  <p className={authError}>
                    {(errors as any).subject.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="su-institution" className={authLabel}>College or organisation</label>
                <div className="group relative">
                  <School className={authIcon} aria-hidden="true" />
                  <Input
                  id="su-institution"
                    placeholder="For example, Riverside Adult College"
                    className={`pl-10 ${authInput}`}
                    {...register("institution" as any)}
                  />
                </div>
                {(errors as any).institution && (
                  <p className={authError}>
                    {(errors as any).institution.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="su-bio" className={authLabel}>About you</label>
                <textarea
                  id="su-bio"
                  rows={2}
                  placeholder="A line or two about your teaching"
                  className="w-full resize-none rounded-lg border border-ink/15 bg-white p-3 text-[0.9375rem] text-ink outline-none transition-colors placeholder:text-ink/45 hover:border-ink/30 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15"
                  {...register("bio" as any)}
                />
                {(errors as any).bio && (
                  <p className={authError}>
                    {(errors as any).bio.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Email Address */}
          <div className="space-y-2">
            <label htmlFor="su-email" className={authLabel}>Email</label>
            <div className="group relative">
              <Mail className={authIcon} aria-hidden="true" />
              <Input
                  id="su-email"
                type="email"
                placeholder="you@example.com"
                className={`pl-10 ${authInput}`}
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className={authError}>{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label htmlFor="su-password" className={authLabel}>Password</label>
            <div className="group relative">
              <Lock className={authIcon} aria-hidden="true" />
              <Input
                  id="su-password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                className={`pl-10 pr-11 ${authInput}`}
                {...register("password", {
                  onChange: (e) => {
                    setPasswordValue(e.target.value);
                    trigger("confirmPassword");
                  },
                })}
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
            {passwordValue && <PasswordStrengthBar password={passwordValue} />}
            {errors.password && (
              <p className={authError}>{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <label htmlFor="su-confirmPassword" className={authLabel}>Confirm password</label>
            <div className="group relative">
              <Lock className={authIcon} aria-hidden="true" />
              <Input
                  id="su-confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                className={`pl-10 pr-11 ${authInput}`}
                {...register("confirmPassword")}
              />
              <button
                type="button"
                className={authEye}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
            {errors.confirmPassword && (
              <p className={authError}>
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Terms & Privacy Checkbox */}
          <div className="pt-1">
            <div className="flex items-start space-x-2.5">
              <Checkbox
                id="agreed"
                checked={!!agreed}
                onCheckedChange={(checked) =>
                  setValue("agreed" as any, checked === true ? true : (undefined as any), {
                    shouldValidate: true,
                  })
                }
                className="mt-0.5 rounded border-ink/30 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
              />
              <label
                htmlFor="agreed"
                className="cursor-pointer select-none text-sm leading-snug text-ink/80"
              >
                I agree to the{" "}
                <span className="font-medium text-ink">
                  Terms of Service
                </span>{" "}
                and{" "}
                <span className="font-medium text-ink">
                  Privacy Policy
                </span>
              </label>
            </div>
            {(errors as any).agreed && (
              <p className={`mt-1 pl-6 ${authError}`}>
                {(errors as any).agreed.message}
              </p>
            )}
          </div>

          {/* Primary Submit CTA Button */}
          <button
            type="submit"
            disabled={isSubmitting || isSigningUp}
            className={`mt-2 ${authPrimary}`}
          >
            {isSigningUp ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating your account…
              </>
            ) : (
              <>
                Create {isTeacher ? "teacher" : "learner"} account
              </>
            )}
          </button>

          <AuthDivider />

          {/* Google OAuth Button */}
          <button type="button" className={authSecondary} onClick={handleGoogleSignUp}>
            <GoogleIcon />
            Continue with Google as a {isTeacher ? "teacher" : "learner"}
          </button>
        </form>

    </AuthShell>
  );
};
