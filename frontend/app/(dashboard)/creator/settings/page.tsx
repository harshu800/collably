"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CreatorSettingsPage() {
  const { signOut } = useClerk();
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">Your account</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Settings</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Manage your Collably account access and sign-in.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm">
          <p className="text-muted">
            Signed in as <span className="font-semibold text-ink">{email || "your account"}</span>.
          </p>
          <div>
            <Button
              variant="outline"
              onClick={() => signOut({ redirectUrl: "/sign-in" })}
            >
              Sign out
            </Button>
          </div>
          <p className="max-w-xl leading-6 text-muted">
            Account deactivation is handled through admin review. Contact
            support if you need to deactivate.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
