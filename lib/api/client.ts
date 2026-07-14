import { delay } from "@/lib/utils";

const BASE_LATENCY_MS = 400;
const ERROR_RATE = 0.03;

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number = 500,
    public fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Simulates network latency and occasional failures for realistic UI states. */
export async function mockRequest<T>(
  factory: () => T,
  options?: { latencyMs?: number; failChance?: number; errorMessage?: string }
): Promise<T> {
  const latency = options?.latencyMs ?? BASE_LATENCY_MS + Math.random() * 300;
  await delay(latency);

  const failChance = options?.failChance ?? ERROR_RATE;
  if (Math.random() < failChance) {
    throw new ApiError(options?.errorMessage ?? "Network request failed. Please try again.");
  }

  return factory();
}

export function filterByBranch<T extends { branchId?: string }>(
  items: T[],
  branchId?: string | null
): T[] {
  if (!branchId || branchId === "all") return items;
  return items.filter((item) => item.branchId === branchId);
}
