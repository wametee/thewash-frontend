export type UserRole =
  | "owner"
  | "branch_admin"
  | "front_desk"
  | "attendant"
  | "accountant";

export type JobStatus = "checked_in" | "in_progress" | "completed" | "paid" | "cancelled";

export type BookingStatus = "scheduled" | "confirmed" | "checked_in" | "cancelled" | "no_show";

export type PaymentMethod = "cash" | "mpesa" | "card" | "bank_transfer" | "loyalty_points";

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

export type InventoryCategory = "retail" | "consumable";

export type StockMovementType = "purchase" | "sale" | "adjustment" | "transfer" | "waste";

export type PayModel = "salary" | "commission" | "hybrid";

export type SubscriptionStatus = "trialing" | "active" | "past_due" | "suspended" | "cancelled";

export interface Organization {
  id: string;
  name: string;
  phone: string;
  email: string;
  address?: string;
  trialEndsAt?: string;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
}

export interface Branch {
  id: string;
  orgId: string;
  name: string;
  address: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  orgId: string;
  branchId?: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  payModel?: PayModel;
  commissionRate?: number;
  avatarUrl?: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export interface Session {
  user: User;
  org: Organization;
  branches: Branch[];
  accessToken: string;
  expiresAt: string;
}

export interface Customer {
  id: string;
  orgId: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  loyaltyPoints: number;
  visitCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  customerId: string;
  orgId: string;
  make: string;
  model: string;
  color: string;
  plateNumber: string;
  vehicleType: "sedan" | "suv" | "van" | "truck" | "motorcycle" | "other";
}

export interface ServicePackage {
  id: string;
  orgId: string;
  name: string;
  description: string;
  basePrice: number;
  durationMinutes: number;
  isActive: boolean;
}

export interface PricingRule {
  id: string;
  orgId: string;
  packageId: string;
  vehicleType: Vehicle["vehicleType"];
  priceMultiplier: number;
}

export interface Job {
  id: string;
  orgId: string;
  branchId: string;
  customerId: string;
  vehicleId: string;
  packageId: string;
  attendantId?: string;
  bookingId?: string;
  status: JobStatus;
  totalAmount: number;
  notes?: string;
  checkedInAt: string;
  startedAt?: string;
  completedAt?: string;
  paidAt?: string;
  // denormalized for UI convenience
  customerName: string;
  vehicleLabel: string;
  packageName: string;
  attendantName?: string;
  branchName: string;
}

export interface Booking {
  id: string;
  orgId: string;
  branchId: string;
  customerId: string;
  vehicleId: string;
  packageId: string;
  status: BookingStatus;
  scheduledAt: string;
  notes?: string;
  customerName: string;
  vehicleLabel: string;
  packageName: string;
  branchName: string;
  createdAt: string;
}

export interface CommissionLedgerEntry {
  id: string;
  orgId: string;
  branchId: string;
  employeeId: string;
  jobId: string;
  amount: number;
  rate: number;
  createdAt: string;
  employeeName: string;
}

export interface Payment {
  id: string;
  orgId: string;
  branchId: string;
  jobId: string;
  customerId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference?: string;
  createdAt: string;
  customerName: string;
  jobLabel: string;
}

export interface LoyaltyProgram {
  orgId: string;
  pointsPerCurrency: number;
  redemptionThreshold: number;
  redemptionValue: number;
  isActive: boolean;
}

export interface LoyaltyTransaction {
  id: string;
  orgId: string;
  customerId: string;
  points: number;
  type: "earn" | "redeem" | "adjust";
  description: string;
  createdAt: string;
  customerName: string;
}

export interface InventoryItem {
  id: string;
  orgId: string;
  branchId: string;
  name: string;
  sku: string;
  category: InventoryCategory;
  unit: string;
  quantity: number;
  reorderLevel: number;
  unitCost: number;
  unitPrice?: number;
  branchName: string;
}

export interface StockMovement {
  id: string;
  orgId: string;
  branchId: string;
  itemId: string;
  type: StockMovementType;
  quantity: number;
  unitCost?: number;
  notes?: string;
  createdAt: string;
  itemName: string;
}

export interface Expense {
  id: string;
  orgId: string;
  branchId: string;
  category: string;
  amount: number;
  description: string;
  incurredAt: string;
}

export interface DashboardKpis {
  todayRevenue: number;
  jobsCompleted: number;
  activeJobs: number;
  avgTicketSize: number;
  revenueChangePercent: number;
  jobsChangePercent: number;
}

export interface RevenueTrendPoint {
  date: string;
  revenue: number;
  jobs: number;
}

export interface JobsByStatus {
  status: JobStatus;
  count: number;
}

export interface ActivityItem {
  id: string;
  type: "job" | "payment" | "booking" | "inventory" | "loyalty";
  message: string;
  createdAt: string;
}

export interface ReportSummary {
  revenue: number;
  expenses: number;
  netProfit: number;
  jobCount: number;
  avgTicket: number;
  commissionsPaid: number;
}
