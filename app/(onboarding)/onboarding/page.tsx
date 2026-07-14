"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOnboardingStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

const STEPS = ["Business", "Branch", "Packages", "Team"];

const businessSchema = z.object({
  branchCount: z.number().min(1).max(50),
  businessAddress: z.string().min(5, "Enter your business address"),
});

const branchSchema = z.object({
  branchName: z.string().min(2, "Branch name is required"),
  branchAddress: z.string().min(5, "Branch address is required"),
  branchPhone: z.string().min(9, "Enter a valid phone"),
});

const packageSchema = z.object({
  packageName: z.string().min(2, "Package name is required"),
  packagePrice: z.number().min(1, "Price is required"),
  packageDuration: z.number().min(5, "Duration must be at least 5 minutes"),
});

const inviteSchema = z.object({
  inviteEmail: z.string().email("Enter a valid email").or(z.literal("")),
  inviteRole: z.string(),
});

export default function OnboardingPage() {
  const router = useRouter();
  const { step, data, nextStep, prevStep, updateData, reset } = useOnboardingStore();

  const businessForm = useForm({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      branchCount: data.branchCount,
      businessAddress: data.businessAddress,
    },
  });

  const branchForm = useForm({
    resolver: zodResolver(branchSchema),
    defaultValues: {
      branchName: data.branchName,
      branchAddress: data.branchAddress,
      branchPhone: data.branchPhone,
    },
  });

  const packageForm = useForm({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      packageName: data.packageName,
      packagePrice: data.packagePrice,
      packageDuration: data.packageDuration,
    },
  });

  const inviteForm = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      inviteEmail: data.inviteEmail,
      inviteRole: data.inviteRole,
    },
  });

  const finish = () => {
    toast.success("Your wash is ready");
    reset();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <div className="mb-10">
          <p className="text-sm font-medium text-primary">Setup</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Get your first wash ready
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A few details so you can start taking jobs today.
          </p>
        </div>

        {/* Step indicator */}
        <nav aria-label="Setup progress" className="mb-10">
          <ol className="flex items-center gap-2">
            {STEPS.map((label, i) => (
              <li key={label} className="flex flex-1 flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                      i < step
                        ? "bg-primary text-primary-foreground"
                        : i === step
                          ? "bg-primary text-primary-foreground"
                          : "bg-neutral-200 text-neutral-600"
                    )}
                  >
                    {i < step ? <Check className="size-3.5" /> : i + 1}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={cn(
                        "h-0.5 flex-1 rounded-full",
                        i < step ? "bg-primary" : "bg-neutral-200"
                      )}
                    />
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs font-medium",
                    i === step ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>
        </nav>

        <div className="rounded-lg border border-border bg-background p-6 shadow-sm">
          {step === 0 && (
            <form
              className="space-y-5"
              onSubmit={businessForm.handleSubmit((values) => {
                updateData(values);
                nextStep();
              })}
            >
              <div>
                <h2 className="text-lg font-semibold">Business details</h2>
                <p className="text-sm text-muted-foreground">
                  Tell us about your operation footprint.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="branchCount">How many branches?</Label>
                <Input
                  id="branchCount"
                  type="number"
                  min={1}
                  {...businessForm.register("branchCount", { valueAsNumber: true })}
                />
                {businessForm.formState.errors.branchCount && (
                  <p className="text-sm text-danger-600" role="alert">
                    {businessForm.formState.errors.branchCount.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessAddress">Business address</Label>
                <Input id="businessAddress" {...businessForm.register("businessAddress")} />
                {businessForm.formState.errors.businessAddress && (
                  <p className="text-sm text-danger-600" role="alert">
                    {businessForm.formState.errors.businessAddress.message}
                  </p>
                )}
              </div>
              <div className="flex justify-end">
                <Button type="submit">Continue</Button>
              </div>
            </form>
          )}

          {step === 1 && (
            <form
              className="space-y-5"
              onSubmit={branchForm.handleSubmit((values) => {
                updateData(values);
                nextStep();
              })}
            >
              <div>
                <h2 className="text-lg font-semibold">First branch</h2>
                <p className="text-sm text-muted-foreground">
                  Set up the location where you&apos;ll take jobs first.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="branchName">Branch name</Label>
                <Input
                  id="branchName"
                  placeholder="e.g. Ngong Road"
                  {...branchForm.register("branchName")}
                />
                {branchForm.formState.errors.branchName && (
                  <p className="text-sm text-danger-600" role="alert">
                    {branchForm.formState.errors.branchName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="branchAddress">Branch address</Label>
                <Input id="branchAddress" {...branchForm.register("branchAddress")} />
                {branchForm.formState.errors.branchAddress && (
                  <p className="text-sm text-danger-600" role="alert">
                    {branchForm.formState.errors.branchAddress.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="branchPhone">Branch phone</Label>
                <Input id="branchPhone" type="tel" {...branchForm.register("branchPhone")} />
                {branchForm.formState.errors.branchPhone && (
                  <p className="text-sm text-danger-600" role="alert">
                    {branchForm.formState.errors.branchPhone.message}
                  </p>
                )}
              </div>
              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>
                  Back
                </Button>
                <Button type="submit">Continue</Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form
              className="space-y-5"
              onSubmit={packageForm.handleSubmit((values) => {
                updateData(values);
                nextStep();
              })}
            >
              <div>
                <h2 className="text-lg font-semibold">Wash package</h2>
                <p className="text-sm text-muted-foreground">
                  Create at least one package customers can book.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="packageName">Package name</Label>
                <Input id="packageName" {...packageForm.register("packageName")} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="packagePrice">Price (KES)</Label>
                  <Input
                    id="packagePrice"
                    type="number"
                    {...packageForm.register("packagePrice", { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="packageDuration">Duration (min)</Label>
                  <Input
                    id="packageDuration"
                    type="number"
                    {...packageForm.register("packageDuration", { valueAsNumber: true })}
                  />
                </div>
              </div>
              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>
                  Back
                </Button>
                <Button type="submit">Continue</Button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form
              className="space-y-5"
              onSubmit={inviteForm.handleSubmit((values) => {
                updateData(values);
                finish();
              })}
            >
              <div>
                <h2 className="text-lg font-semibold">Invite a teammate</h2>
                <p className="text-sm text-muted-foreground">
                  Optional — you can invite staff later from Settings.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="inviteEmail">Email</Label>
                <Input
                  id="inviteEmail"
                  type="email"
                  placeholder="desk@yourwash.com"
                  {...inviteForm.register("inviteEmail")}
                />
                {inviteForm.formState.errors.inviteEmail && (
                  <p className="text-sm text-danger-600" role="alert">
                    {inviteForm.formState.errors.inviteEmail.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select
                  value={inviteForm.watch("inviteRole")}
                  onValueChange={(v) => inviteForm.setValue("inviteRole", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="front_desk">Front desk</SelectItem>
                    <SelectItem value="attendant">Attendant</SelectItem>
                    <SelectItem value="branch_admin">Branch admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-between gap-2">
                <Button type="button" variant="outline" onClick={prevStep}>
                  Back
                </Button>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={finish}>
                    Skip for now
                  </Button>
                  <Button type="submit">Finish setup</Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
