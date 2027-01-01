"use client";

import * as React from "react";
import { useMyProfile } from "@/lib/api/queries";
import {
  getCreatorProfileCompletion,
  getBrandProfileCompletion,
} from "@/lib/profile-completion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TestNotificationPage() {
  const profileQuery = useMyProfile();

  if (profileQuery.isLoading) {
    return <div className="p-8">Loading profile data...</div>;
  }

  if (profileQuery.isError || !profileQuery.data) {
    return <div className="p-8 text-rose-deep">Error loading profile</div>;
  }

  const { role, creator, brand } = profileQuery.data;

  const creatorCompletion = creator
    ? getCreatorProfileCompletion({
        avatar_file_id: creator.avatar_file_id,
        display_name: creator.display_name,
        bio: creator.bio,
        niches: creator.niches,
        languages: creator.languages,
        social_handles: creator.social_handles,
        portfolio_links: creator.portfolio_links,
      })
    : null;

  const brandCompletion = brand
    ? getBrandProfileCompletion({
        logo_file_id: brand.logo_file_id,
        company_name: brand.company_name,
        industry: brand.industry,
        contact_name: brand.contact_name,
        contact_email: brand.contact_email,
      })
    : null;

  const completion = creatorCompletion || brandCompletion;

  return (
    <div className="space-y-6 p-8">
      <h1 className="text-2xl font-bold text-brand-ink">
        Profile Completion Test Page
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Profile Completion Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <strong>Role:</strong> {role || "No role"}
          </div>

          {completion ? (
            <>
              <div>
                <strong>Completion:</strong> {completion.percent}%
              </div>
              <div>
                <strong>Is Complete:</strong>{" "}
                {completion.isComplete ? "✅ Yes" : "❌ No"}
              </div>
              {completion.missingItems.length > 0 && (
                <div>
                  <strong>Missing Items:</strong>
                  <ul className="mt-2 list-inside list-disc space-y-1">
                    {completion.missingItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="text-brand-muted">No completion data available</div>
          )}

          <div className="mt-6 rounded-lg bg-cream-deep p-4">
            <strong className="block text-sm font-semibold uppercase text-brand-muted">
              Raw Profile Data
            </strong>
            <pre className="mt-2 max-h-96 overflow-auto text-xs">
              {JSON.stringify(
                {
                  role,
                  creator: creator
                    ? {
                        avatar_file_id: creator.avatar_file_id,
                        display_name: creator.display_name,
                        bio: creator.bio,
                        niches: creator.niches,
                        languages: creator.languages,
                        social_handles: creator.social_handles,
                        portfolio_links: creator.portfolio_links,
                      }
                    : null,
                  brand: brand
                    ? {
                        logo_file_id: brand.logo_file_id,
                        company_name: brand.company_name,
                        industry: brand.industry,
                        contact_name: brand.contact_name,
                        contact_email: brand.contact_email,
                      }
                    : null,
                },
                null,
                2,
              )}
            </pre>
          </div>

          <div className="mt-6 rounded-lg border-2 border-brand-leaf bg-brand-leaf/5 p-4">
            <strong className="block font-semibold text-brand-ink">
              Expected Notification Behavior:
            </strong>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
              <li>
                If completion is less than 100%, you should see the notification
                at the top of the dashboard
              </li>
              <li>
                Click the X button to dismiss it - it will disappear but return
                on next page load
              </li>
              <li>
                Complete all missing items in your profile - notification
                disappears permanently
              </li>
              <li>
                Check browser console for debug logs (look for 🔔 emoji)
              </li>
              <li>
                Check localStorage key:{" "}
                <code className="rounded bg-cream-deep px-1">
                  profile-completion-dismissed-[your-user-id]
                </code>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <a
          href={role === "creator" ? "/creator/profile" : "/brand/profile"}
          className="rounded-lg bg-brand-leaf px-4 py-2 text-white hover:bg-brand-leaf/90"
        >
          Go to Profile Page
        </a>
        <a
          href={role === "creator" ? "/creator/overview" : "/brand/overview"}
          className="rounded-lg bg-brand-muted px-4 py-2 text-white hover:bg-brand-muted/90"
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}
