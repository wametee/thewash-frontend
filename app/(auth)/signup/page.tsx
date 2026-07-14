"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signup, getSessionCookieName } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuthStore, useOnboardingStore } from "@/lib/stores";

const signupSchema = z
  .object({
    businessName: z.string().min(2, "Business name is required"),
    ownerName: z.string().min(2, "Owner name is required"),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().min(9, "Enter a valid phone number"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupForm = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const resetOnboarding = useOnboardingStore((s) => s.reset);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { session, needsVerification } = await signup(values);
      setSession(session);
      document.cookie = `${getSessionCookieName()}=1; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      resetOnboarding();
      toast.success("Account created — let's set up your wash");
      router.push(needsVerification ? "/verify-email" : "/onboarding");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        Object.entries(err.fieldErrors).forEach(([field, message]) => {
          setError(field as keyof SignupForm, { message });
        });
        return;
      }
      const message =
        err instanceof ApiError ? err.message : "Unable to create account. Please try again.";
      setError("root", { message });
    }
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Start your free trial
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        14 days free. No credit card required.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="businessName">Business name</Label>
          <Input
            id="businessName"
            aria-invalid={Boolean(errors.businessName)}
            aria-describedby={errors.businessName ? "businessName-error" : undefined}
            {...register("businessName")}
          />
          {errors.businessName && (
            <p id="businessName-error" className="text-sm text-danger-600" role="alert">
              {errors.businessName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="ownerName">Owner name</Label>
          <Input
            id="ownerName"
            aria-invalid={Boolean(errors.ownerName)}
            aria-describedby={errors.ownerName ? "ownerName-error" : undefined}
            {...register("ownerName")}
          />
          {errors.ownerName && (
            <p id="ownerName-error" className="text-sm text-danger-600" role="alert">
              {errors.ownerName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Work email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-danger-600" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+2547…"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            {...register("phone")}
          />
          {errors.phone && (
            <p id="phone-error" className="text-sm text-danger-600" role="alert">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              {...register("password")}
            />
            {errors.password && (
              <p id="password-error" className="text-sm text-danger-600" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p id="confirmPassword-error" className="text-sm text-danger-600" role="alert">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {errors.root && (
          <div
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-danger-600"
            role="alert"
          >
            {errors.root.message}
          </div>
        )}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:text-primary-600">
          Sign in
        </Link>
      </p>
    </div>
  );
}
