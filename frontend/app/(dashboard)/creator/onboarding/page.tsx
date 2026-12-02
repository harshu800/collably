"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import { useMyProfile, useUpdateProfile } from "@/lib/api/queries";
import { useApi } from "@/lib/api/useApi";
import type { CreatorProfileSelf } from "@/lib/api/types";

type Draft = {
  displayName: string;
  instagram: string;
  instagramFollowers: string;
  city: string;
  state: string;
  category: string;
  contentTypes: string;
  youtube: string;
  otherSocials: string;
  portfolio: string;
  bio: string;
  languages: string;
  doesUgc: boolean;
  doesInfluencer: boolean;
};

const EMPTY_DRAFT: Draft = {
  displayName: "",
  instagram: "",
  instagramFollowers: "",
  city: "",
  state: "",
  category: "",
  contentTypes: "",
  youtube: "",
  otherSocials: "",
  portfolio: "",
  bio: "",
  languages: "",
  doesUgc: false,
  doesInfluencer: false,
};

function splitList(value: string): string[] {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

function lines(value: string): string[] {
  return value.split("\n").map((item) => item.trim()).filter(Boolean);
}

function draftFromProfile(profile: CreatorProfileSelf): Draft {
  const instagram = profile.social_handles.find(
    (item) => item.platform.toLowerCase() === "instagram",
  );
  const youtube = profile.social_handles.find(
    (item) => item.platform.toLowerCase() === "youtube",
  );
  const otherSocials = profile.social_handles.filter(
    (item) => !["instagram", "youtube"].includes(item.platform.toLowerCase()),
  );
  return {
    displayName: profile.display_name ?? "",
    instagram: instagram?.handle.replace(/^@+/, "") ?? "",
    instagramFollowers:
      instagram?.follower_count == null ? "" : String(instagram.follower_count),
    city: profile.city ?? "",
    state: profile.state ?? "",
    category: profile.niches.join(", "),
    contentTypes: profile.content_types.join(", "),
    youtube: youtube?.handle ?? "",
    otherSocials: otherSocials
      .map((item) => `${item.platform} | ${item.handle}`)
      .join("\n"),
    portfolio: profile.portfolio_links
      .map((item) => `${item.label} | ${item.url}`)
      .join("\n"),
    bio: profile.bio ?? "",
    languages: profile.languages.join(", "),
    doesUgc: profile.does_ugc,
    doesInfluencer: profile.does_influencer,
  };
}

function socialHandles(draft: Draft, profile: CreatorProfileSelf) {
  const previous = profile.social_handles;
  const instagram = previous.find(
    (item) => item.platform.toLowerCase() === "instagram",
  );
  const youtube = previous.find(
    (item) => item.platform.toLowerCase() === "youtube",
  );
  const others = lines(draft.otherSocials).flatMap((line) => {
    const [platform, ...handleParts] = line.split("|");
    const handle = handleParts.join("|").trim();
    return platform?.trim() && handle
      ? [
          {
            platform: platform.trim(),
            handle,
            unverified: true,
          },
        ]
      : [];
  });
  const instagramHandle = draft.instagram.trim().replace(/^@+/, "");
  const youtubeHandle = draft.youtube.trim();
  const followerCount = draft.instagramFollowers.trim()
    ? Number(draft.instagramFollowers)
    : instagram?.follower_count;

  return [
    ...(instagramHandle
      ? [
          {
            platform: "Instagram",
            handle: `@${instagramHandle}`,
            ...(followerCount === undefined ? {} : { follower_count: followerCount }),
            unverified: instagram?.unverified ?? true,
          },
        ]
      : []),
    ...(youtubeHandle
      ? [
          {
            platform: "YouTube",
            handle: youtubeHandle,
            unverified: youtube?.unverified ?? true,
          },
        ]
      : []),
    ...others,
  ];
}

function portfolioLinks(draft: Draft) {
  return lines(draft.portfolio).flatMap((line) => {
    const [label, ...urlParts] = line.split("|");
    const url = urlParts.join("|").trim();
    return label?.trim() && url ? [{ label: label.trim(), url }] : [];
  });
}

function ProfileField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-[#252B25]">
      {label}
      {children}
    </label>
  );
}

export default function CreatorOnboardingPage() {
  const router = useRouter();
  const api = useApi();
  const profileQuery = useMyProfile();
  const updateProfile = useUpdateProfile();
  const [draft, setDraft] = React.useState<Draft>(EMPTY_DRAFT);
  const [initialized, setInitialized] = React.useState(false);
  const [step, setStep] = React.useState(0);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const profile = profileQuery.data?.creator;

  React.useEffect(() => {
    if (!profile || initialized) return;
    setDraft(draftFromProfile(profile));
    setInitialized(true);
  }, [initialized, profile]);

  const patchForStep = React.useCallback(
    (currentStep: number) => {
      if (!profile) return {};
      if (currentStep === 0) {
        const patch: Record<string, unknown> = {
          city: draft.city.trim(),
          state: draft.state.trim(),
          niches: splitList(draft.category),
          social_handles: socialHandles(draft, profile),
        };
        if (draft.displayName.trim()) {
          patch.display_name = draft.displayName.trim();
        }
        return patch;
      }
      if (currentStep === 1) {
        return {
          content_types: splitList(draft.contentTypes),
          social_handles: socialHandles(draft, profile),
          portfolio_links: portfolioLinks(draft),
        };
      }
      return {
        bio: draft.bio.trim(),
        languages: splitList(draft.languages),
        does_ugc: draft.doesUgc,
        does_influencer: draft.doesInfluencer,
      };
    },
    [draft, profile],
  );

  const persistStep = React.useCallback(
    async (currentStep: number) => {
      if (!profile) return;
      setSaving(true);
      setSaved(false);
      try {
        await updateProfile.mutateAsync(patchForStep(currentStep));
        setSaved(true);
        setError(null);
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Could not save your profile progress.";
        setError(message);
        throw e;
      } finally {
        setSaving(false);
      }
    },
    [patchForStep, profile, updateProfile],
  );

  React.useEffect(() => {
    if (!initialized || !profile || step > 2) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void persistStep(step).catch(() => undefined);
    }, 900);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [draft, initialized, persistStep, profile, step]);

  if (profileQuery.isLoading || !initialized) return <LoadingState />;
  if (profileQuery.isError || !profile) {
    return (
      <ErrorState
        description="Could not load your creator profile."
        onRetry={() => profileQuery.refetch()}
      />
    );
  }

  async function nextStep() {
    setFieldError(null);
    if (step === 0) {
      if (!draft.displayName.trim()) {
        setFieldError("Add your creator name to continue.");
        return;
      }
      if (!draft.instagram.trim()) {
        setFieldError("Add your Instagram username to continue.");
        return;
      }
      if (!draft.city.trim()) {
        setFieldError("Add your location to continue.");
        return;
      }
      if (!splitList(draft.category).length) {
        setFieldError("Add at least one creator category to continue.");
        return;
      }
    }

    if (timer.current) clearTimeout(timer.current);
    try {
      await persistStep(step);
      if (step < 2) {
        setStep((current) => current + 1);
        return;
      }
      if (!draft.bio.trim()) {
        setFieldError("Add a short introduction to complete your profile.");
        return;
      }
      if (!draft.doesUgc && !draft.doesInfluencer) {
        setFieldError("Choose UGC creator, influencer, or both.");
        return;
      }
      const result = await api.post<{
        is_onboarded: boolean;
        missing_fields: string[];
      }>("/me/profile/complete-onboarding");
      if (!result.is_onboarded) {
        setFieldError("Add the required profile details before continuing.");
        return;
      }
      router.replace("/creator/overview");
    } catch {
      setFieldError("Your progress could not be saved. Please try again.");
    }
  }

  const progress = ((step + 1) / 3) * 100;
  const stepTitles = ["Basic information", "Your content", "Your introduction"];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-2 sm:py-6">
      <header className="text-center">
        <p className="text-sm font-semibold text-[#52664C]">Welcome to Collably</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#252B25]">
          Let’s make your work discoverable.
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#747A70]">
          A few details help brands find the right creator for their campaigns.
          Your progress saves as you go.
        </p>
      </header>

      <div aria-label={`Step ${step + 1} of 3`} className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-[#344B35]">
            Step {step + 1} of 3 · {stepTitles[step]}
          </span>
          <span className="text-[#747A70]">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#E9EBDD]">
          <div
            className="h-full rounded-full bg-[#52664C] transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card className="border-[#E4E7DE] shadow-none">
        <CardContent className="flex flex-col gap-5 p-5 sm:p-7">
          {step === 0 ? (
            <>
              <ProfileField label="Creator name *">
                <Input
                  autoComplete="name"
                  maxLength={120}
                  value={draft.displayName}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, displayName: event.target.value }))
                  }
                  placeholder="The name brands will see"
                />
              </ProfileField>
              <ProfileField label="Instagram username *">
                <Input
                  autoComplete="off"
                  maxLength={120}
                  value={draft.instagram}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, instagram: event.target.value }))
                  }
                  placeholder="@yourhandle"
                />
              </ProfileField>
              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileField label="City *">
                  <Input
                    autoComplete="address-level2"
                    maxLength={120}
                    value={draft.city}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, city: event.target.value }))
                    }
                    placeholder="Mumbai"
                  />
                </ProfileField>
                <ProfileField label="State">
                  <Input
                    autoComplete="address-level1"
                    maxLength={120}
                    value={draft.state}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, state: event.target.value }))
                    }
                    placeholder="Maharashtra"
                  />
                </ProfileField>
              </div>
              <ProfileField label="Creator category *">
                <Input
                  maxLength={500}
                  value={draft.category}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, category: event.target.value }))
                  }
                  placeholder="Beauty, food, lifestyle"
                />
                <span className="text-xs font-normal text-[#747A70]">
                  Add one or more categories, separated by commas.
                </span>
              </ProfileField>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <ProfileField label="Types of content you create">
                <Input
                  value={draft.contentTypes}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, contentTypes: event.target.value }))
                  }
                  placeholder="Short-form video, product photography"
                />
              </ProfileField>
              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileField label="Instagram followers (optional)">
                  <Input
                    inputMode="numeric"
                    type="number"
                    min="0"
                    value={draft.instagramFollowers}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        instagramFollowers: event.target.value,
                      }))
                    }
                    placeholder="e.g. 12000"
                  />
                </ProfileField>
                <ProfileField label="YouTube or other main link">
                  <Input
                    type="url"
                    value={draft.youtube}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, youtube: event.target.value }))
                    }
                    placeholder="https://youtube.com/@you"
                  />
                </ProfileField>
              </div>
              <ProfileField label="Other social links">
                <Textarea
                  rows={3}
                  value={draft.otherSocials}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, otherSocials: event.target.value }))
                  }
                  placeholder={"TikTok | @yourhandle\nWebsite | https://example.com"}
                />
                <span className="text-xs font-normal text-[#747A70]">
                  One per line, in the format “Platform | link or handle”.
                </span>
              </ProfileField>
              <ProfileField label="Content samples or portfolio">
                <Textarea
                  rows={3}
                  value={draft.portfolio}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, portfolio: event.target.value }))
                  }
                  placeholder={"Recent work | https://example.com/work"}
                />
                <span className="text-xs font-normal text-[#747A70]">
                  Add a public link per line: “Label | URL”. You can upload files
                  later from My Profile.
                </span>
              </ProfileField>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <ProfileField label="A short introduction *">
                <Textarea
                  rows={5}
                  maxLength={2000}
                  value={draft.bio}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, bio: event.target.value }))
                  }
                  placeholder="Tell brands about your style, your audience, and what makes your content yours."
                />
              </ProfileField>
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 text-sm font-medium text-[#252B25]">
                  What kind of collaborations interest you?
                </legend>
                <label className="flex min-h-11 items-center gap-3 text-sm text-[#52664C]">
                  <input
                    type="checkbox"
                    checked={draft.doesUgc}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, doesUgc: event.target.checked }))
                    }
                    className="h-4 w-4 accent-[#344B35]"
                  />
                  UGC content
                </label>
                <label className="flex min-h-11 items-center gap-3 text-sm text-[#52664C]">
                  <input
                    type="checkbox"
                    checked={draft.doesInfluencer}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        doesInfluencer: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#344B35]"
                  />
                  Influencer partnerships
                </label>
              </fieldset>
              <ProfileField label="Languages (optional)">
                <Input
                  value={draft.languages}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, languages: event.target.value }))
                  }
                  placeholder="English, Hindi"
                />
              </ProfileField>
            </>
          ) : null}

          {error ? <Alert tone="danger">{error}</Alert> : null}
          {fieldError ? <Alert tone="warning">{fieldError}</Alert> : null}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7DE] pt-4">
            {step > 0 ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStep((current) => current - 1);
                  setFieldError(null);
                }}
              >
                <ArrowLeft aria-hidden="true" size={16} />
                Back
              </Button>
            ) : (
              <span className="text-xs text-[#747A70]">
                {saving ? "Saving your progress…" : saved ? "Progress saved" : " "}
              </span>
            )}
            {step > 0 ? (
              <span aria-live="polite" className="mr-auto text-xs text-[#747A70]">
                {saving ? "Saving your progress…" : saved ? "Progress saved" : ""}
              </span>
            ) : null}
            <Button onClick={() => void nextStep()} disabled={saving}>
              {saving ? "Saving…" : step === 2 ? "Complete profile" : "Save and continue"}
              {step === 2 ? (
                <Check aria-hidden="true" size={16} />
              ) : (
                <ArrowRight aria-hidden="true" size={16} />
              )}
            </Button>
          </div>
          <p className="text-center text-xs text-[#747A70]">
            Optional details can always be updated later from My Profile.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
