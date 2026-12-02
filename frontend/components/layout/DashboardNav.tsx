"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  ArrowUpRight,
  CircleDollarSign,
  FileCheck2,
  Handshake,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ScrollText,
  Settings,
  ShieldAlert,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CREATOR_LINKS = [
  { href: "/creator/overview", label: "Overview" },
  { href: "/creator/campaigns", label: "Discover Campaigns" },
  { href: "/creator/applications", label: "My Applications" },
  { href: "/creator/collaborations", label: "Collaborations" },
  { href: "/creator/profile", label: "My Profile" },
  { href: "/creator/payments", label: "Earnings" },
  { href: "/creator/settings", label: "Settings" },
];

const BRAND_LINKS = [
  { href: "/brand/overview", label: "Overview" },
  { href: "/brand/creators", label: "Discover Creators" },
  { href: "/brand/campaigns", label: "My Campaigns" },
  { href: "/brand/applications", label: "Applications" },
  { href: "/brand/collaborations", label: "Collaborations" },
  { href: "/brand/payments", label: "Payments" },
  { href: "/brand/profile", label: "Brand Profile" },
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
  "Brand Profile": UserRound,
  "My Profile": UserRound,
  "Discover Campaigns": Megaphone,
  Campaigns: Megaphone,
  "My Campaigns": Megaphone,
  Creators: UsersRound,
  "Discover Creators": UsersRound,
  Applications: FileCheck2,
  "My Applications": FileCheck2,
  Collaborations: Handshake,
  Payments: CircleDollarSign,
  Earnings: CircleDollarSign,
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
    <aside className="flex w-full shrink-0 flex-col border-b border-[#E4E7DE] bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5 md:block md:px-6 md:pb-6 md:pt-7">
        <div>
          <Link href="/" className="flex items-center gap-2.5" aria-label="Collably home">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#344B35] text-sm font-bold text-white">
              C
            </span>
            <span className="text-xl font-bold tracking-tight text-[#252B25]">
              collably<span className="text-[#52664C]">.</span>
            </span>
          </Link>
          <span className="hidden rounded-full bg-[#E9EBDD] px-3 py-1 text-xs font-semibold text-[#344B35] md:ml-11 md:mt-4 md:inline-flex">
            {roleLabel} workspace
          </span>
        </div>
        <button
          type="button"
          onClick={() => signOut({ redirectUrl: "/sign-in" })}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#52664C] hover:bg-[#F7F7F0] md:hidden"
        >
          <LogOut aria-hidden="true" size={17} />
          Sign out
        </button>
      </div>

      <nav
        aria-label="Primary"
        className="grid grid-cols-2 gap-1 px-3 pb-3 sm:grid-cols-3 md:flex md:flex-1 md:flex-col md:px-3 md:pb-4"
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
                "flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium md:gap-3 md:py-2.5",
                active
                  ? "bg-[#E9EBDD] text-[#344B35]"
                  : "text-[#52664C] hover:bg-[#F7F7F0] hover:text-[#344B35]",
              )}
            >
              <Icon
                aria-hidden="true"
                size={17}
                strokeWidth={active ? 2.2 : 1.8}
                className="shrink-0 text-[#66785F]"
              />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-[#E4E7DE] p-3 md:block">
        <button
          type="button"
          onClick={() => signOut({ redirectUrl: "/sign-in" })}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#52664C] transition hover:bg-[#F7F7F0]"
        >
          <LogOut aria-hidden="true" size={17} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
