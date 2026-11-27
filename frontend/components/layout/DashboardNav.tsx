"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CircleDollarSign,
  FileCheck2,
  Handshake,
  History,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Plus,
  ScrollText,
  Settings,
  ShieldAlert,
  UserRound,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CREATOR_LINKS = [
  { href: "/creator/overview", label: "Overview" },
  { href: "/creator/profile", label: "Profile" },
  { href: "/creator/portfolio", label: "Portfolio" },
  { href: "/creator/campaigns", label: "Campaigns" },
  { href: "/creator/applications", label: "Applications" },
  { href: "/creator/collaborations", label: "Collaborations" },
  { href: "/creator/payments", label: "Payments" },
  { href: "/creator/payout-method", label: "Payout method" },
  { href: "/creator/history", label: "History" },
  { href: "/creator/settings", label: "Settings" },
];

const BRAND_LINKS = [
  { href: "/brand/overview", label: "Overview" },
  { href: "/brand/profile", label: "Profile" },
  { href: "/brand/campaigns", label: "Campaigns" },
  { href: "/brand/campaigns/new", label: "New campaign" },
  { href: "/brand/creators", label: "Creators" },
  { href: "/brand/applications", label: "Applications" },
  { href: "/brand/collaborations", label: "Collaborations" },
  { href: "/brand/payments", label: "Payments" },
  { href: "/brand/history", label: "History" },
  { href: "/brand/settings", label: "Settings" },
];

const ADMIN_LINKS = [
  { href: "/admin/overview", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/campaigns", label: "Campaigns" },
  { href: "/admin/collaborations", label: "Collaborations" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/disputes", label: "Disputes" },
  { href: "/admin/payments", label: "Payment events" },
  { href: "/admin/audit", label: "Audit log" },
];

const LINK_ICONS: Record<string, LucideIcon> = {
  Overview: LayoutDashboard,
  Profile: UserRound,
  Portfolio: BriefcaseBusiness,
  Campaigns: Megaphone,
  "New campaign": Plus,
  Creators: UsersRound,
  Applications: FileCheck2,
  Collaborations: Handshake,
  Payments: CircleDollarSign,
  "Payout method": WalletCards,
  History,
  Settings,
  Reports: ScrollText,
  Disputes: ShieldAlert,
  "Payment events": CircleDollarSign,
  "Audit log": ScrollText,
};

export function DashboardNav({ role }: { role: "creator" | "brand" | "admin" }) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const links =
    role === "creator"
      ? CREATOR_LINKS
      : role === "brand"
        ? BRAND_LINKS
        : ADMIN_LINKS;
  const roleLabel = role === "admin" ? "Admin" : role === "brand" ? "Brand" : "Creator";

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-violet-100 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-4 px-5 py-4 md:block md:px-6 md:pb-6 md:pt-7">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Collably home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-700 text-sm font-bold text-white shadow-sm shadow-violet-200">
            C
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            collably<span className="text-violet-600">.</span>
          </span>
        </Link>
        <span className="rounded-full bg-[#f2edff] px-3 py-1 text-xs font-semibold text-violet-800 md:ml-11 md:mt-4 md:inline-flex">
          {roleLabel} workspace
        </span>
      </div>

      <nav
        aria-label="Primary"
        className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:px-3 md:pb-4"
      >
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(link.href + "/");
          const Icon = LINK_ICONS[link.label] ?? ArrowUpRight;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors md:w-full",
                active
                  ? "bg-violet-100/80 text-violet-900"
                  : "text-slate-600 hover:bg-violet-50 hover:text-violet-800",
              )}
            >
              <Icon
                aria-hidden="true"
                size={17}
                strokeWidth={active ? 2.2 : 1.8}
                className={active ? "text-violet-700" : "text-slate-400"}
              />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-slate-100 p-3 md:block">
        <button
          type="button"
          onClick={() => signOut({ redirectUrl: "/sign-in" })}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut aria-hidden="true" size={17} />
          Sign out
        </button>
      </div>
      <button
        type="button"
        onClick={() => signOut({ redirectUrl: "/sign-in" })}
        className="mx-3 mb-3 flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 md:hidden"
      >
        <LogOut aria-hidden="true" size={17} />
        Sign out
      </button>
    </aside>
  );
}
