"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  CircleDollarSign,
  FileCheck2,
  Handshake,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Settings,
  ShieldAlert,
  ScrollText,
  UserRound,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";

type Role = "creator" | "brand" | "admin";

const CREATOR_LINKS = [
  { href: "/creator/overview", label: "Home" },
  { href: "/creator/campaigns", label: "Discover" },
  { href: "/creator/applications", label: "Applications" },
  { href: "/creator/collaborations", label: "Collaborations" },
  { href: "/creator/payments", label: "Earnings" },
  { href: "/creator/profile", label: "Profile" },
  { href: "/creator/overview#founding-creator", label: "Founding Creator" },
  { href: "/creator/settings", label: "Settings" },
];

const BRAND_LINKS = [
  { href: "/brand/overview", label: "Home" },
  { href: "/brand/creators", label: "Creators" },
  { href: "/brand/campaigns", label: "Campaigns" },
  { href: "/brand/applications", label: "Applications" },
  { href: "/brand/collaborations", label: "Collaborations" },
  { href: "/brand/payments", label: "Payments" },
  { href: "/brand/profile", label: "Profile" },
  { href: "/brand/settings", label: "Settings" },
];

const ADMIN_LINKS = [
  { href: "/admin/overview", label: "Home" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/campaigns", label: "Campaigns" },
  { href: "/admin/collaborations", label: "Collaborations" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/disputes", label: "Disputes" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/audit", label: "Audit log" },
];

const ICONS: Record<string, LucideIcon> = {
  Home: LayoutDashboard,
  Discover: Megaphone,
  Applications: FileCheck2,
  Collaborations: Handshake,
  Earnings: CircleDollarSign,
  Payments: CircleDollarSign,
  Profile: UserRound,
  Settings,
  Creators: UsersRound,
  Campaigns: BriefcaseBusiness,
  Users: UsersRound,
  Reports: ScrollText,
  Disputes: ShieldAlert,
  "Audit log": ScrollText,
  "Founding Creator": Crown,
};

function initials(name?: string | null) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "C"
  );
}

export function DashboardNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const { user } = useUser();
  const [collapsed, setCollapsed] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const links = role === "creator" ? CREATOR_LINKS : role === "brand" ? BRAND_LINKS : ADMIN_LINKS;
  const roleLabel = role === "admin" ? "Admin" : role === "brand" ? "Brand" : "Creator";
  const profileHref = role === "brand" ? "/brand/profile" : "/creator/profile";
  const collaborationHref = role === "brand" ? "/brand/collaborations" : "/creator/collaborations";
  const settingsHref = role === "admin" ? "/admin/overview" : `/${role}/settings`;
  const selectedTabs =
    role === "creator"
      ? [
          { href: "/creator/overview", label: "Home", icon: LayoutDashboard },
          { href: "/creator/campaigns", label: "Discover", icon: Megaphone },
          { href: "/creator/applications", label: "Applications", icon: FileCheck2 },
          { href: "/creator/payments", label: "Earnings", icon: CircleDollarSign },
          { href: "/creator/profile", label: "Profile", icon: UserRound },
        ]
      : role === "brand"
        ? [
            { href: "/brand/overview", label: "Home", icon: LayoutDashboard },
            { href: "/brand/creators", label: "Creators", icon: UsersRound },
            { href: "/brand/campaigns", label: "Campaigns", icon: BriefcaseBusiness },
            { href: "/brand/payments", label: "Payments", icon: CircleDollarSign },
            { href: "/brand/profile", label: "Profile", icon: UserRound },
          ]
        : ADMIN_LINKS.slice(0, 5).map((item) => ({
            ...item,
            icon: ICONS[item.label] ?? ArrowUpRight,
          }));
  const displayName = user?.fullName || user?.firstName || roleLabel;

  return (
    <>
      <aside
        className={cn(
          "sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-line bg-white/90 backdrop-blur md:flex",
          collapsed ? "w-[76px]" : "w-[248px]",
        )}
      >
        <div className={cn("flex h-[84px] items-center", collapsed ? "justify-center px-2" : "justify-between px-6")}>
          <Link href="/" className="flex items-center gap-2.5" aria-label="Collably home">
            <span className="flex h-10 w-10 items-center justify-center rounded-[15px] bg-rose text-xl font-bold text-white shadow-soft">
              c
            </span>
            {!collapsed ? (
              <span className="font-display text-[25px] font-semibold tracking-tight text-ink">
                collably<span className="text-rose-deep">.</span>
              </span>
            ) : null}
          </Link>
          {!collapsed ? (
            <span className="rounded-full bg-rose-wash px-2.5 py-1 text-[11px] font-semibold text-rose-deep">
              {roleLabel}
            </span>
          ) : null}
        </div>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-1 px-3 py-3">
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            const Icon = ICONS[label] ?? ArrowUpRight;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-rose-wash text-rose-deep"
                    : "text-muted hover:bg-cream-deep hover:text-ink",
                )}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
                {!collapsed ? <span>{label}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className={cn("border-t border-line p-3", collapsed && "px-2")}>
          <div className={cn("flex items-center gap-3 rounded-xl bg-cream px-3 py-3", collapsed && "justify-center px-1")}>
            {user?.imageUrl ? (
              <Image
                src={user.imageUrl}
                alt=""
                width={36}
                height={36}
                unoptimized
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <Avatar initials={initials(displayName)} className="h-9 w-9" />
            )}
            {!collapsed ? (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
                <p className="text-xs text-muted">{roleLabel} account</p>
              </div>
            ) : null}
            {!collapsed ? (
              <button
                type="button"
                aria-label="Sign out"
                onClick={() => signOut({ redirectUrl: "/sign-in" })}
                className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-white hover:text-rose-deep"
              >
                <LogOut size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
            className="mt-2 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-medium text-muted hover:bg-cream hover:text-ink"
          >
            {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} />Collapse menu</>}
          </button>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex h-[68px] items-center justify-between border-b border-line bg-cream/95 px-4 backdrop-blur md:hidden">
        <Link href="/" className="flex items-center gap-2" aria-label="Collably home">
          <span className="grid h-9 w-9 place-items-center rounded-[13px] bg-rose text-lg font-bold text-white">c</span>
          <span className="font-display text-[22px] font-semibold tracking-tight text-ink">
            collably<span className="text-rose-deep">.</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-rose-wash px-2.5 py-1 text-[11px] font-semibold text-rose-deep">{roleLabel}</span>
          <Link
            href={settingsHref}
            aria-label="Notifications and settings"
            className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
          >
            <Bell size={19} aria-hidden="true" />
          </Link>
          <div className="relative">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label="Open account menu"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex min-h-11 items-center gap-1.5 rounded-full pl-1"
            >
              {user?.imageUrl ? (
                <Image src={user.imageUrl} alt="" width={36} height={36} unoptimized className="h-9 w-9 rounded-full object-cover ring-2 ring-white" />
              ) : (
                <Avatar initials={initials(displayName)} className="h-9 w-9" />
              )}
              <ChevronDown size={14} className="text-muted" aria-hidden="true" />
            </button>
            {menuOpen ? (
              <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-line bg-white p-2 shadow-card">
                <div className="border-b border-line px-3 py-2">
                  <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
                  <p className="text-xs text-muted">{roleLabel} workspace</p>
                </div>
                <Link
                  href={collaborationHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-ink hover:bg-cream"
                >
                  <Handshake size={16} /> Collaborations
                </Link>
                <Link
                  href={profileHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-ink hover:bg-cream"
                >
                  <UserRound size={16} /> Profile
                </Link>
                <Link
                  href={settingsHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-ink hover:bg-cream"
                >
                  <Settings size={16} /> Settings
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ redirectUrl: "/sign-in" })}
                  className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm text-rose-deep hover:bg-rose-wash"
                >
                  <LogOut size={16} /> Sign out
                </button>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close account menu"
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-cream"
                >
                  <X size={15} />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile primary"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 px-1 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-8px_24px_rgba(43,27,34,0.06)] backdrop-blur md:hidden"
      >
        {selectedTabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium transition-colors",
                active ? "text-rose-deep" : "text-muted",
              )}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
              <span className="max-w-full truncate">{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
