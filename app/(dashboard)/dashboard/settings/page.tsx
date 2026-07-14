"use client";

import Link from "next/link";
import { Building2, MapPin, Package, Sparkles, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MOCK_PACKAGES } from "@/lib/api/fixtures";
import { useAuthStore } from "@/lib/stores";
import { useEmployees } from "@/lib/hooks";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { UserRole } from "@/types";

const roleLabels: Record<UserRole, string> = {
  owner: "Owner",
  branch_admin: "Branch admin",
  front_desk: "Front desk",
  attendant: "Attendant",
  accountant: "Accountant",
};

export default function SettingsPage() {
  const session = useAuthStore((s) => s.session);
  const { data: employees } = useEmployees();

  if (!session) {
    return (
      <div>
        <PageHeader title="Settings" description="Manage your organization and subscription." />
        <p className="text-sm text-muted-foreground">Sign in to view settings.</p>
      </div>
    );
  }

  const { org, branches, user } = session;
  const teamMembers = [
    user,
    ...(employees?.filter((e) => e.id !== user.id) ?? []),
  ];

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Organization profile, branches, packages, and billing."
      />

      <Tabs defaultValue="organization">
        <TabsList className="mb-2 flex h-auto flex-wrap justify-start gap-1">
          <TabsTrigger value="organization">Organization</TabsTrigger>
          <TabsTrigger value="branches">Branches</TabsTrigger>
          <TabsTrigger value="packages">Packages</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>

        <TabsContent value="organization">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="size-4 text-primary-500" aria-hidden />
                Business details
              </CardTitle>
              <CardDescription>Core contact information for your car wash brand.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="orgName">Business name</Label>
                <Input id="orgName" value={org.name} readOnly className="bg-neutral-50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgEmail">Email</Label>
                <Input id="orgEmail" type="email" value={org.email} readOnly className="bg-neutral-50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgPhone">Phone</Label>
                <Input id="orgPhone" value={org.phone} readOnly className="bg-neutral-50" />
              </div>
              {org.address && (
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="orgAddress">Address</Label>
                  <Input id="orgAddress" value={org.address} readOnly className="bg-neutral-50" />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branches">
          <div className="grid gap-4 sm:grid-cols-2">
            {branches.map((branch) => (
              <Card key={branch.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MapPin className="size-4 text-accent-500" aria-hidden />
                    {branch.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="text-muted-foreground">{branch.address}</p>
                  {branch.phone && <p>{branch.phone}</p>}
                  <Badge variant={branch.isActive ? "default" : "secondary"}>
                    {branch.isActive ? "Active" : "Inactive"}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="packages">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4 text-primary-500" aria-hidden />
                Service packages
              </CardTitle>
              <CardDescription>
                Pricing shown for reference — edit packages in a future release.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {MOCK_PACKAGES.map((pkg) => (
                  <li
                    key={pkg.id}
                    className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium">{pkg.name}</p>
                      <p className="text-sm text-muted-foreground">{pkg.description}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {pkg.durationMinutes} min ·{" "}
                        <Badge variant="secondary">{pkg.isActive ? "Active" : "Inactive"}</Badge>
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-primary-700">
                      {formatCurrency(pkg.basePrice)}
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscription">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-accent-500" aria-hidden />
                Plan & billing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={org.subscriptionStatus} kind="subscription" />
              </div>
              {org.trialEndsAt && org.subscriptionStatus === "trialing" && (
                <p className="text-sm">
                  Trial ends on{" "}
                  <span className="font-medium">{formatDate(org.trialEndsAt)}</span>
                </p>
              )}
              <Separator />
              <p className="text-sm text-muted-foreground">
                Upgrade and invoice history will be available when billing is connected.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="size-4 text-primary-500" aria-hidden />
                  Team members
                </CardTitle>
                <CardDescription>
                  Manage roles, pay, and commissions on the Employees page.
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/employees">Open employees</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {teamMembers.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">
                        {member.firstName} {member.lastName}
                        {member.id === user.id && (
                          <span className="ml-2 text-xs text-muted-foreground">(you)</span>
                        )}
                      </p>
                      <p className="text-muted-foreground">{member.email}</p>
                    </div>
                    <Badge variant="secondary">{roleLabels[member.role]}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
