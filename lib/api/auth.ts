import { ApiError, mockRequest } from "@/lib/api/client";
import {
  getMockSession,
  MOCK_ORG,
  MOCK_BRANCHES,
  MOCK_USERS,
} from "@/lib/api/fixtures";
import type { Organization, Session, User } from "@/types";

const SESSION_COOKIE = "thewash_session";

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  businessName: string;
  ownerName: string;
  email: string;
  password: string;
  phone: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

/** Cookie-based session check — swap for real JWT validation later. */
export function getSessionFromCookie(cookieHeader: string | null): boolean {
  if (!cookieHeader) return false;
  return cookieHeader
    .split(";")
    .some((c) => c.trim().startsWith(`${SESSION_COOKIE}=`));
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE;
}

export async function login(input: LoginInput): Promise<Session> {
  return mockRequest(
    () => {
      if (input.email === "suspended@test.com") {
        throw new ApiError("This account has been suspended. Contact support.", 403);
      }
      if (input.password !== "password123" && input.email !== "owner@sparklewash.co.ke") {
        // Accept demo credentials or any email with password123
        if (input.password.length < 6) {
          throw new ApiError("Invalid email or password.", 401);
        }
      }
      if (input.password === "wrongpassword") {
        throw new ApiError("Invalid email or password.", 401);
      }
      return getMockSession();
    },
    { failChance: 0, latencyMs: 600 }
  );
}

export async function signup(input: SignupInput): Promise<{ session: Session; needsVerification: boolean }> {
  return mockRequest(
    () => {
      if (input.email === "owner@sparklewash.co.ke") {
        throw new ApiError("An account with this email already exists.", 409, {
          email: "An account with this email already exists.",
        });
      }
      const [firstName, ...rest] = input.ownerName.trim().split(" ");
      const lastName = rest.join(" ") || firstName;
      const org: Organization = {
        ...MOCK_ORG,
        id: `org_${Date.now()}`,
        name: input.businessName,
        email: input.email,
        phone: input.phone,
        subscriptionStatus: "trialing",
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };
      const user: User = {
        ...MOCK_USERS[0],
        id: `usr_${Date.now()}`,
        orgId: org.id,
        email: input.email,
        firstName,
        lastName,
        phone: input.phone,
        emailVerified: false,
      };
      return {
        session: {
          user,
          org,
          branches: [],
          accessToken: "mock_jwt_new_tenant",
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        },
        needsVerification: true,
      };
    },
    { failChance: 0, latencyMs: 800 }
  );
}

export async function getSession(): Promise<Session | null> {
  return mockRequest(() => getMockSession(), { failChance: 0, latencyMs: 200 });
}

export async function forgotPassword(input: ForgotPasswordInput): Promise<{ ok: true }> {
  return mockRequest(
    () => {
      void input;
      return { ok: true as const };
    },
    { failChance: 0, latencyMs: 500 }
  );
}

export async function resetPassword(input: ResetPasswordInput): Promise<{ ok: true }> {
  return mockRequest(
    () => {
      if (!input.token) {
        throw new ApiError("Invalid or expired reset token.", 400);
      }
      return { ok: true as const };
    },
    { failChance: 0, latencyMs: 500 }
  );
}

export async function resendVerificationEmail(): Promise<{ ok: true }> {
  return mockRequest(() => ({ ok: true as const }), { failChance: 0, latencyMs: 400 });
}

export async function logout(): Promise<void> {
  return mockRequest(() => undefined, { failChance: 0, latencyMs: 100 });
}

export { MOCK_BRANCHES };
