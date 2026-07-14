"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import {
  LayoutDashboard,
  Kanban,
  Calendar,
  Users,
  UserCog,
  Package,
  CreditCard,
  BarChart3,
  Gift,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  Droplets,
  Plus,
  LogOut,
  Building2,
  Menu,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getSessionCookieName, logout } from "@/lib/api/auth";
import { useAuthStore, useUIStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/jobs", label: "Jobs", icon: Kanban },
  { href: "/dashboard/bookings", label: "Bookings", icon: Calendar },
  { href: "/dashboard/customers", label: "Customers", icon: Users },
  { href: "/dashboard/employees", label: "Employees", icon: UserCog },
  { href: "/dashboard/inventory", label: "Inventory", icon: Package },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { href: "/dashboard/loyalty", label: "Loyalty", icon: Gift },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function CollapsibleTooltip({
  label,
  show,
  children,
}: {
  label: string;
  show: boolean;
  children: ReactNode;
}) {
  if (!show) return <>{children}</>;
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  exact,
  collapsed,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);

  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={collapsed ? label : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed && "size-10 justify-center px-0"
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );

  return (
    <CollapsibleTooltip label={label} show={collapsed}>
      {link}
    </CollapsibleTooltip>
  );
}

function SidebarNav({
  collapsed,
  onNavigate,
  onToggleCollapse,
  showCollapseToggle,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  showCollapseToggle?: boolean;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-sidebar-border",
          collapsed ? "justify-center px-1" : "justify-between gap-2 px-3"
        )}
      >
        {collapsed && showCollapseToggle && onToggleCollapse ? (
          <CollapsibleTooltip label="Expand sidebar" show>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-10 shrink-0 text-muted-foreground hover:text-foreground"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
            >
              <ChevronsRight className="size-4" />
            </Button>
          </CollapsibleTooltip>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Droplets className="size-4" aria-hidden />
              </div>
              <span className="truncate text-base font-semibold tracking-tight">
                TheWash
              </span>
            </div>

            {showCollapseToggle && onToggleCollapse && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
              >
                <ChevronsLeft className="size-4" />
              </Button>
            )}
          </>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-2" aria-label="Main">
        {NAV.map((item) => (
          <NavLink
            key={item.href}
            {...item}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const session = useAuthStore((s) => s.session);
  const clearSession = useAuthStore((s) => s.clearSession);
  const {
    sidebarCollapsed,
    toggleSidebar,
    mobileNavOpen,
    setMobileNavOpen,
    activeBranchId,
    setActiveBranchId,
  } = useUIStore();

  const closeMobileNav = () => setMobileNavOpen(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname, setMobileNavOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileNav();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileNavOpen, setMobileNavOpen]);

  const handleLogout = async () => {
    await logout();
    clearSession();
    document.cookie = `${getSessionCookieName()}=; path=/; max-age=0`;
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  };

  const initials = session
    ? `${session.user.firstName[0]}${session.user.lastName[0]}`
    : "??";

  return (
    <TooltipProvider skipDelayDuration={0} delayDuration={300}>
      <div className="flex min-h-screen bg-neutral-50">
        <aside
          className={cn(
            "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex",
            sidebarCollapsed ? "w-[4.25rem]" : "w-60"
          )}
        >
          <SidebarNav
            collapsed={sidebarCollapsed}
            onToggleCollapse={toggleSidebar}
            showCollapseToggle
          />
        </aside>

        {mobileNavOpen && (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-neutral-900/40 md:hidden"
            aria-label="Close navigation menu"
            onClick={closeMobileNav}
          />
        )}
        <aside
          id="mobile-dashboard-nav"
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-[min(100vw-3rem,18rem)] flex-col border-r border-sidebar-border bg-sidebar shadow-lg transition-transform duration-200 md:hidden",
            mobileNavOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
          )}
          aria-hidden={!mobileNavOpen}
        >
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border px-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Droplets className="size-4" aria-hidden />
                </div>
                <span className="truncate text-base font-semibold tracking-tight">
                  TheWash
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                onClick={closeMobileNav}
                aria-label="Close navigation menu"
              >
                <X className="size-4" />
              </Button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-2" aria-label="Main">
              {NAV.map((item) => (
                <NavLink
                  key={item.href}
                  {...item}
                  collapsed={false}
                  onNavigate={closeMobileNav}
                />
              ))}
            </nav>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 min-w-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:gap-4 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 md:hidden"
                aria-label="Open navigation menu"
                aria-expanded={mobileNavOpen}
                aria-controls="mobile-dashboard-nav"
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu className="size-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="hidden shrink-0 md:inline-flex"
                onClick={toggleSidebar}
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {sidebarCollapsed ? (
                  <ChevronsRight className="size-5" />
                ) : (
                  <ChevronsLeft className="size-5" />
                )}
              </Button>
              <Building2 className="hidden size-4 shrink-0 text-muted-foreground lg:block" aria-hidden />
              <Select
                value={activeBranchId ?? "all"}
                onValueChange={(v) => setActiveBranchId(v === "all" ? null : v)}
              >
                <SelectTrigger
                  className="h-9 min-w-0 max-w-[9.5rem] flex-1 sm:max-w-none sm:w-[220px]"
                  aria-label="Select branch"
                >
                  <SelectValue placeholder="All branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All branches</SelectItem>
                  {session?.branches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="gap-1.5 px-2 sm:px-3">
                    <Plus className="size-4" />
                    <span className="hidden sm:inline">Quick action</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => router.push("/dashboard/jobs?action=walk-in")}>
                    New walk-in
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/dashboard/bookings?action=new")}>
                    New booking
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" aria-label="User menu">
                    <Avatar className="size-8">
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span>
                        {session?.user.firstName} {session?.user.lastName}
                      </span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {session?.user.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} className="text-danger-600">
                    <LogOut className="size-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}
