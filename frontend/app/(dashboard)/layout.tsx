"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api/useApi";
import { useMyProfile } from "@/lib/api/queries";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { Button } from "@/components/ui/button";

type Role = "creator" | "brand" | "admin";

interface MeOut {
  id: string;
  email: string;
  role: Role | null;
  clerk_user_id?: string;
  is_active?: boolean;
}

function roleForPath(pathname: string): Role | null {
  if (pathname.startsWith("/creator")) return "creator";
  if (pathname.startsWith("/brand")) return "brand";
  if (pathname.startsWith("/admin")) return "admin";
  return null;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const api = useApi();
  const requiredRole = roleForPath(pathname);

  React.useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoaded, isSignedIn, pathname, router]);

  const meQuery = useQuery<MeOut>({
    queryKey: ["me"],
    queryFn: () => api.get<MeOut>("/users/me"),
    enabled: Boolean(isLoaded && isSignedIn),
  });
  const creatorProfileQuery = useMyProfile({
    enabled: Boolean(
      isLoaded && isSignedIn && meQuery.data?.role === "creator",
    ),
  });
  const isCreatorOnboarding = pathname === "/creator/onboarding";

  React.useEffect(() => {
    if (meQuery.data && meQuery.data.role === null) {
      router.replace("/onboarding");
    }
  }, [meQuery.data, router]);

  React.useEffect(() => {
    if (meQuery.data?.role !== "creator" || creatorProfileQuery.isLoading) return;
    if (creatorProfileQuery.isError) return;
    const onboarded = creatorProfileQuery.data?.creator?.is_onboarded === true;
    if (!onboarded && !isCreatorOnboarding) {
      router.replace("/creator/onboarding");
    } else if (onboarded && isCreatorOnboarding) {
      router.replace("/creator/overview");
    }
  }, [
    creatorProfileQuery.data,
    creatorProfileQuery.isError,
    creatorProfileQuery.isLoading,
    isCreatorOnboarding,
    meQuery.data?.role,
    router,
  ]);

  if (
    !isLoaded ||
    meQuery.isLoading ||
    !isSignedIn ||
    (meQuery.data?.role === "creator" && creatorProfileQuery.isLoading)
  ) {
    return (
      <main className="mx-auto max-w-3xl p-10">
        <LoadingState
          label={isLoaded && !isSignedIn ? "Redirecting to sign-in" : undefined}
        />
      </main>
    );
  }

  if (meQuery.isError || !meQuery.data) {
    return (
      <main className="mx-auto max-w-3xl p-10">
        <ErrorState
          description="Could not load your account."
          onRetry={() => meQuery.refetch()}
        />
      </main>
    );
  }

  const me = meQuery.data;

  if (me.role === "creator" && creatorProfileQuery.isError) {
    return (
      <main className="mx-auto max-w-3xl p-10">
        <ErrorState
          description="Could not check your creator profile."
          onRetry={() => creatorProfileQuery.refetch()}
        />
      </main>
    );
  }

  if (me.role === null) {
    return (
      <main className="mx-auto max-w-3xl p-10">
        <LoadingState label="Redirecting to onboarding" />
      </main>
    );
  }

  if (requiredRole && me.role !== requiredRole) {
    const roleHome =
      me.role === "creator"
        ? "/creator/overview"
        : me.role === "brand"
        ? "/brand/overview"
        : "/admin/overview";
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 p-10 text-center">
        <ErrorState
          title="403 — You cannot view this section"
          description={`This area is for ${requiredRole} accounts. Your account is a ${me.role}.`}
        />
        <Button onClick={() => router.push(roleHome)}>
          Go to your {me.role} dashboard
        </Button>
      </main>
    );
  }

  if (
    me.role === "creator" &&
    !isCreatorOnboarding &&
    creatorProfileQuery.data?.creator?.is_onboarded !== true
  ) {
    return (
      <main className="mx-auto max-w-3xl p-10">
        <LoadingState label="Taking you to profile setup" />
      </main>
    );
  }

  if (
    me.role === "creator" &&
    isCreatorOnboarding &&
    creatorProfileQuery.data?.creator?.is_onboarded === true
  ) {
    return (
      <main className="mx-auto max-w-3xl p-10">
        <LoadingState label="Opening your dashboard" />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-cream md:flex">
      <DashboardNav role={me.role} />
      <main className="dashboard-content min-w-0 flex-1 px-4 pb-28 pt-[88px] sm:px-7 md:py-8 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-[1200px]">{children}</div>
      </main>
    </div>
  );
}
