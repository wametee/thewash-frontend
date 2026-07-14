"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Session } from "@/types";

interface AuthState {
  session: Session | null;
  setSession: (session: Session | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    { name: "thewash-auth" }
  )
);

interface UIState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  activeBranchId: string | null; // null = all branches
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  setActiveBranchId: (branchId: string | null) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      activeBranchId: null,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      setActiveBranchId: (branchId) => set({ activeBranchId: branchId }),
    }),
    {
      name: "thewash-ui",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        activeBranchId: state.activeBranchId,
      }),
    }
  )
);

export interface OnboardingData {
  branchCount: number;
  businessAddress: string;
  branchName: string;
  branchAddress: string;
  branchPhone: string;
  packageName: string;
  packagePrice: number;
  packageDuration: number;
  inviteEmail: string;
  inviteRole: string;
}

interface OnboardingState {
  step: number;
  data: OnboardingData;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateData: (partial: Partial<OnboardingData>) => void;
  reset: () => void;
}

const defaultOnboarding: OnboardingData = {
  branchCount: 1,
  businessAddress: "",
  branchName: "",
  branchAddress: "",
  branchPhone: "",
  packageName: "Express Wash",
  packagePrice: 800,
  packageDuration: 20,
  inviteEmail: "",
  inviteRole: "front_desk",
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      step: 0,
      data: defaultOnboarding,
      setStep: (step) => set({ step }),
      nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 3) })),
      prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 0) })),
      updateData: (partial) => set((s) => ({ data: { ...s.data, ...partial } })),
      reset: () => set({ step: 0, data: defaultOnboarding }),
    }),
    { name: "thewash-onboarding" }
  )
);
