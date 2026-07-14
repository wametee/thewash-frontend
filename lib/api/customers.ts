import { mockRequest } from "@/lib/api/client";
import { MOCK_CUSTOMERS, MOCK_VEHICLES } from "@/lib/api/fixtures";
import type { Customer, Vehicle } from "@/types";

export async function listCustomers(orgId: string, search?: string): Promise<Customer[]> {
  return mockRequest(() => {
    let customers = MOCK_CUSTOMERS.filter((c) => c.orgId === orgId);
    if (search?.trim()) {
      const q = search.toLowerCase();
      customers = customers.filter(
        (c) =>
          c.firstName.toLowerCase().includes(q) ||
          c.lastName.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.email?.toLowerCase().includes(q)
      );
    }
    return customers;
  });
}

export async function getCustomerVehicles(customerId: string): Promise<Vehicle[]> {
  return mockRequest(() => MOCK_VEHICLES.filter((v) => v.customerId === customerId));
}

export async function getCustomer(customerId: string): Promise<Customer | null> {
  return mockRequest(() => MOCK_CUSTOMERS.find((c) => c.id === customerId) ?? null);
}
