import type { ReactNode } from "react";
import { Droplets } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel — desktop */}
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-primary-700 px-12 py-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse at 20% 20%, var(--primary-300) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, var(--accent-500) 0%, transparent 45%)",
          }}
          aria-hidden
        />
        <div className="relative">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-white/15">
              <Droplets className="size-5" aria-hidden />
            </div>
            <span className="text-xl font-semibold tracking-tight">TheWash</span>
          </div>
        </div>

        <div className="relative space-y-6">
          <h1 className="max-w-md text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            Operations software built for multi-branch car wash chains.
          </h1>
          <p className="max-w-sm text-base leading-relaxed text-primary-100">
            Track live jobs, commissions, inventory, and revenue — from a single
            dashboard your front desk can actually use under pressure.
          </p>
          <ul className="space-y-3 text-sm text-primary-100">
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent-400" aria-hidden />
              Live job board across every branch
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent-400" aria-hidden />
              Commission & loyalty tracking built in
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent-400" aria-hidden />
              Financial reporting your accountant will trust
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-primary-300">
          Trusted by wash operators across East Africa
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
            <Droplets className="size-4" aria-hidden />
          </div>
          <span className="text-lg font-semibold text-foreground">TheWash</span>
        </div>
        <div className="mx-auto w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
