"use client";

import * as React from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { LoadingState } from "@/components/states/LoadingState";
import { ProfileImageUpload } from "@/components/forms/ProfileImageUpload";
import {
  useMyProfile,
  useUpdateProfile,
  useUpdateProfileSlug,
} from "@/lib/api/queries";
import { useApi } from "@/lib/api/useApi";
import { publicFileUrl } from "@/lib/api/client";
import { normalizeSocialHandles } from "@/lib/profile-socials";
import { formatINR, paiseFromRupees } from "@/lib/money";
import { formatDisplayText } from "@/lib/format-text";
import { FoundingBadge } from "@/components/ui/FoundingBadge";
import { getProfileCompletion } from "@/lib/profile-completion";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { ArrowUpRight, Check, Copy, Play } from "lucide-react";
import type { CreatorProfileSelf } from "@/lib/api/types";

function splitList(value: string): string[] {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

function CreatorProfileEditor({
  profile,
  onDone,
}: {
  profile: CreatorProfileSelf;
  onDone: () => void;
}) {
  const api = useApi();
  const updateProfile = useUpdateProfile();
  const [avatarFileId, setAvatarFileId] = React.useState(profile.avatar_file_id);
  const [displayName, setDisplayName] = React.useState(profile.display_name ?? "");
  const [bio, setBio] = React.useState(profile.bio ?? "");
  const [city, setCity] = React.useState(profile.city ?? "");
  const [state, setState] = React.useState(profile.state ?? "");
  const [niches, setNiches] = React.useState(profile.niches.join(", "));
  const [languages, setLanguages] = React.useState(profile.languages.join(", "));
  const [contentTypes, setContentTypes] = React.useState(
    profile.content_types.join(", "),
  );
  const [doesUgc, setDoesUgc] = React.useState(profile.does_ugc);
  const [doesInfluencer, setDoesInfluencer] = React.useState(
    profile.does_influencer,
  );
  const [startingRate, setStartingRate] = React.useState(
    profile.starting_rate_paise == null
      ? ""
      : (profile.starting_rate_paise / 100).toFixed(2),
  );
  const [publicProfileEnabled, setPublicProfileEnabled] = React.useState(
    profile.public_profile_enabled,
  );
  const [publicProfileDirty, setPublicProfileDirty] = React.useState(false);
  const [showStartingRate, setShowStartingRate] = React.useState(
    profile.show_starting_rate,
  );
  const [showStartingRateDirty, setShowStartingRateDirty] = React.useState(false);
  const [portfolioLinks, setPortfolioLinks] = React.useState(
    profile.portfolio_links,
  );
  const [newPortfolioLabel, setNewPortfolioLabel] = React.useState("");
  const [newPortfolioUrl, setNewPortfolioUrl] = React.useState("");
  const [instagram, setInstagram] = React.useState(
    profile.social_handles.find(
      (item) => item.platform.toLowerCase() === "instagram",
    )?.handle ?? "",
  );
  const [instagramMetadata, setInstagramMetadata] = React.useState(
    profile.social_handles.find(
      (item) => item.platform.toLowerCase() === "instagram",
    ),
  );
  const [instagramFollowers, setInstagramFollowers] = React.useState(
    profile.social_handles.find(
      (item) => item.platform.toLowerCase() === "instagram",
    )?.follower_count == null
      ? ""
      : String(
          profile.social_handles.find(
            (item) => item.platform.toLowerCase() === "instagram",
          )?.follower_count,
        ),
  );
  const [youtubeUrl, setYoutubeUrl] = React.useState(
    profile.social_handles.find(
      (item) => item.platform.toLowerCase() === "youtube",
    )?.handle ?? "",
  );
  const [youtubeMetadata, setYoutubeMetadata] = React.useState(
    profile.social_handles.find(
      (item) => item.platform.toLowerCase() === "youtube",
    ),
  );
  const [otherSocials, setOtherSocials] = React.useState(
    profile.social_handles.filter(
      (item) =>
        !["instagram", "youtube"].includes(item.platform.toLowerCase()),
    ),
  );
  const [newSocialPlatform, setNewSocialPlatform] = React.useState("");
  const [newSocialHandle, setNewSocialHandle] = React.useState("");
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [uploadingPortfolio, setUploadingPortfolio] = React.useState(false);
  const [portfolioProgress, setPortfolioProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);
  const portfolioInput = React.useRef<HTMLInputElement>(null);
  const draftCompletion = getProfileCompletion({
    avatar_file_id: avatarFileId,
    display_name: displayName,
    bio,
    niches: splitList(niches),
    languages: splitList(languages),
    social_handles: instagram.trim()
      ? [{ platform: "Instagram", handle: instagram }]
      : [],
    portfolio_links: portfolioLinks,
  });

  async function uploadPortfolioFile(file?: File) {
    if (!file) return;
    setError(null);
    if (portfolioLinks.length >= 20) {
      setError("A profile can have up to 20 portfolio links or files.");
      return;
    }
    const maxBytes: Record<string, number> = {
      "image/jpeg": 10 * 1024 * 1024,
      "image/png": 10 * 1024 * 1024,
      "image/webp": 10 * 1024 * 1024,
      "video/mp4": 200 * 1024 * 1024,
      "video/quicktime": 200 * 1024 * 1024,
      "application/pdf": 25 * 1024 * 1024,
    };
    const limit = maxBytes[file.type];
    if (!limit) {
      setError("Choose a JPG, PNG, WebP, MP4, MOV, or PDF file.");
      return;
    }
    if (file.size > limit) {
      setError(`This file exceeds the ${Math.floor(limit / 1024 / 1024)} MB limit.`);
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    setPortfolioProgress(0);
    setUploadingPortfolio(true);
    try {
      const uploaded = await api.postWithProgress<{ id: string }>(
        "/files/creator-portfolio",
        formData,
        setPortfolioProgress,
      );
      setPortfolioLinks((current) => [
        ...current,
        { label: file.name, url: publicFileUrl(uploaded.id) },
      ]);
      setPortfolioProgress(100);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not upload the portfolio file.",
      );
    } finally {
      setUploadingPortfolio(false);
      if (portfolioInput.current) portfolioInput.current.value = "";
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    if (!doesUgc && !doesInfluencer) {
      setError("Choose UGC creator, influencer, or both.");
      return;
    }
    setSaving(true);

    try {
      const normalizedInstagram = instagram.trim().replace(/^@+/, "");
      const normalizedYouTube = youtubeUrl.trim();
      await updateProfile.mutateAsync({
        avatar_file_id: avatarFileId,
        display_name: displayName.trim() || null,
        bio: bio.trim() || null,
        city: city.trim() || null,
        state: state.trim() || null,
        niches: splitList(niches),
        languages: splitList(languages),
        content_types: splitList(contentTypes),
        does_ugc: doesUgc,
        does_influencer: doesInfluencer,
        starting_rate_paise:
          startingRate.trim() === "" ? null : paiseFromRupees(startingRate),
        ...(publicProfileDirty
          ? { public_profile_enabled: publicProfileEnabled }
          : {}),
        ...(showStartingRateDirty
          ? { show_starting_rate: showStartingRate }
          : {}),
        portfolio_links: portfolioLinks,
        social_handles: normalizeSocialHandles([
          ...otherSocials,
          ...(normalizedInstagram
            ? [
                {
                  platform: "Instagram",
                  handle: `@${normalizedInstagram}`,
                  follower_count: instagramFollowers.trim()
                    ? Number(instagramFollowers)
                    : instagramMetadata?.follower_count,
                  unverified: instagramMetadata?.unverified ?? true,
                },
              ]
            : []),
          ...(normalizedYouTube
            ? [
                {
                  platform: "YouTube",
                  handle: normalizedYouTube,
                  follower_count: youtubeMetadata?.follower_count,
                  unverified: youtubeMetadata?.unverified ?? true,
                },
              ]
            : []),
        ]),
      });
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={save}>
      <Card>
        <CardContent className="flex items-center gap-4 p-5">
          <ProgressRing value={draftCompletion.percent} size={68} strokeWidth={7} />
          <div>
            <p className="font-semibold text-ink">
              Profile completion: {draftCompletion.percent}%
            </p>
            <p className="mt-1 text-sm text-muted">
              {draftCompletion.isComplete
                ? "Your profile meets the Founding Creator completion checklist."
                : `${draftCompletion.missingItems.length} details left before your profile is complete.`}
            </p>
          </div>
        </CardContent>
      </Card>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Edit your profile</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
          Add a profile photo, Instagram handle, and portfolio so brands can
          learn about your work. Creator profile details are public. Save
          changes to publish your edits and uploads.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={onDone}>
          Back to profile
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Profile picture</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileImageUpload
            fileId={avatarFileId}
            onChange={setAvatarFileId}
            onUploadingChange={setUploadingAvatar}
            label="profile picture"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About you</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Full name
            <Input
              maxLength={120}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Your name"
              aria-label="Full name"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Starting rate (INR)
            <Input
              type="number"
              min="0"
              step="0.01"
              value={startingRate}
              onChange={(event) => setStartingRate(event.target.value)}
              placeholder="e.g. 2500"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            City
            <Input
              maxLength={120}
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            State
            <Input
              maxLength={120}
              value={state}
              onChange={(event) => setState(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Bio
            <Textarea
              maxLength={2000}
              rows={4}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Tell brands about yourself and your work"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Niches (comma separated)
            <Input
              value={niches}
              onChange={(event) => setNiches(event.target.value)}
              placeholder="beauty, lifestyle"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Languages (comma separated)
            <Input
              value={languages}
              onChange={(event) => setLanguages(event.target.value)}
              placeholder="Hindi, English"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Content types (comma separated)
            <Input
              value={contentTypes}
              onChange={(event) => setContentTypes(event.target.value)}
              placeholder="Short-form video, product photography"
            />
          </label>
          <fieldset className="flex flex-wrap gap-5 text-sm sm:col-span-2">
            <legend className="mb-2 w-full font-medium">Creator type</legend>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="creator-type"
                checked={doesUgc}
                onChange={() => {
                  setDoesUgc(true);
                  setDoesInfluencer(false);
                }}
              />
              UGC creator
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="creator-type"
                checked={!doesUgc && doesInfluencer}
                onChange={() => {
                  setDoesUgc(false);
                  setDoesInfluencer(true);
                }}
              />
              Influencer
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="creator-type"
                checked={doesUgc && doesInfluencer}
                onChange={() => {
                  setDoesUgc(true);
                  setDoesInfluencer(true);
                }}
              />
              Both
            </label>
          </fieldset>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Public media kit</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={publicProfileEnabled}
              onChange={(event) => {
                setPublicProfileEnabled(event.target.checked);
                setPublicProfileDirty(true);
              }}
              className="mt-1 accent-rose-deep"
            />
            <span>
              <span className="font-semibold">Make my media kit public</span>
              <span className="mt-1 block text-xs leading-5 text-muted">
                Private details like email, phone, and payout information are never shown.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={showStartingRate}
              onChange={(event) => {
                setShowStartingRate(event.target.checked);
                setShowStartingRateDirty(true);
              }}
              className="mt-1 accent-rose-deep"
            />
            <span>
              <span className="font-semibold">Show my starting rate publicly</span>
              <span className="mt-1 block text-xs leading-5 text-muted">
                Your rate is hidden from the public media kit unless you turn this on.
              </span>
            </span>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social profile</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <label className="flex max-w-xl flex-col gap-1 text-sm font-medium">
            Instagram handle
            <Input
              value={instagram}
              onChange={(event) => setInstagram(event.target.value)}
              placeholder="@yourhandle"
              maxLength={120}
              aria-label="Instagram handle"
            />
            <span className="font-normal text-slate-500">
              The handle is displayed publicly and is not verified by Collably.
            </span>
          </label>
          <label className="flex max-w-xl flex-col gap-1 text-sm font-medium">
            Instagram followers
            <Input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={instagramFollowers}
              onChange={(event) => setInstagramFollowers(event.target.value)}
              placeholder="Optional"
            />
            <span className="font-normal text-slate-500">
              This count is self-reported and is not verified by Collably.
            </span>
          </label>
          <label className="flex max-w-xl flex-col gap-1 text-sm font-medium">
            YouTube URL
            <Input
              type="url"
              value={youtubeUrl}
              onChange={(event) => setYoutubeUrl(event.target.value)}
              placeholder="https://youtube.com/@yourchannel"
              maxLength={2048}
            />
          </label>
          {otherSocials.map((social, index) => (
            <div
              key={`${social.platform}-${index}`}
              className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]"
            >
              <Input
                aria-label={`Social platform ${index + 1}`}
                value={social.platform}
                maxLength={50}
                onChange={(event) =>
                  setOtherSocials((current) =>
                    current.map((item, currentIndex) =>
                      currentIndex === index
                        ? { ...item, platform: event.target.value }
                        : item,
                    ),
                  )
                }
              />
              <Input
                aria-label={`Social handle or URL ${index + 1}`}
                value={social.handle}
                maxLength={2048}
                onChange={(event) =>
                  setOtherSocials((current) =>
                    current.map((item, currentIndex) =>
                      currentIndex === index
                        ? { ...item, handle: event.target.value }
                        : item,
                    ),
                  )
                }
              />
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  setOtherSocials((current) =>
                    current.filter((_, currentIndex) => currentIndex !== index),
                  )
                }
              >
                Remove
              </Button>
            </div>
          ))}
          <div className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
            <Input
              aria-label="New social platform"
              value={newSocialPlatform}
              onChange={(event) => setNewSocialPlatform(event.target.value)}
              placeholder="Platform"
              maxLength={50}
            />
            <Input
              aria-label="New social handle or URL"
              value={newSocialHandle}
              onChange={(event) => setNewSocialHandle(event.target.value)}
              placeholder="Handle or profile URL"
              maxLength={2048}
            />
            <Button
              type="button"
              variant="outline"
              disabled={              !newSocialPlatform.trim() ||
              !newSocialHandle.trim() ||
              otherSocials.length +
                Number(Boolean(instagram.trim())) +
                Number(Boolean(youtubeUrl.trim())) >=
                20}
              onClick={() => {
                setOtherSocials((current) => [
                  ...current,
                  {
                    platform: newSocialPlatform.trim(),
                    handle: newSocialHandle.trim(),
                    unverified: true,
                  },
                ]);
                setNewSocialPlatform("");
                setNewSocialHandle("");
              }}
            >
              Add social
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Portfolio</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {portfolioLinks.length ? (
            <ul className="flex flex-col gap-2">
              {portfolioLinks.map((link, index) => (
                <li
                  key={`${link.url}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-sm"
                >
                  <a
                    className="break-all text-brand-600 underline"
                    href={link.url}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {link.label}
                  </a>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setPortfolioLinks((current) =>
                        current.filter((_, currentIndex) => currentIndex !== index),
                      )
                    }
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No portfolio items added yet.</p>
          )}
          <div className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
            <Input
              value={newPortfolioLabel}
              onChange={(event) => setNewPortfolioLabel(event.target.value)}
              placeholder="Link label"
              aria-label="Portfolio link label"
            />
            <Input
              type="url"
              value={newPortfolioUrl}
              onChange={(event) => setNewPortfolioUrl(event.target.value)}
              placeholder="https://"
              aria-label="Portfolio link URL"
            />
            <Button
              type="button"
              variant="outline"
              disabled={
                !newPortfolioLabel.trim() ||
                !newPortfolioUrl.trim() ||
                portfolioLinks.length >= 20
              }
              onClick={() => {
                setPortfolioLinks((current) => [
                  ...current,
                  {
                    label: newPortfolioLabel.trim(),
                    url: newPortfolioUrl.trim(),
                  },
                ]);
                setNewPortfolioLabel("");
                setNewPortfolioUrl("");
              }}
            >
              Add link
            </Button>
          </div>
          <div>
            <input
              ref={portfolioInput}
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,application/pdf"
              aria-label="Choose portfolio file"
              onChange={(event) =>
                void uploadPortfolioFile(event.currentTarget.files?.[0])
              }
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploadingPortfolio}
              onClick={() => portfolioInput.current?.click()}
            >
              {uploadingPortfolio ? "Uploading…" : "Upload portfolio file"}
            </Button>
            <p className="mt-1 text-xs text-slate-500">
              Images (10 MB max), videos (200 MB max), or PDF (25 MB max).
              Uploaded portfolio files are public. Save changes to add them to
              your profile.
            </p>
            {uploadingPortfolio ? (
              <div className="mt-2 max-w-xs">
                <progress
                  className="w-full"
                  value={portfolioProgress}
                  max={100}
                  aria-label="Portfolio upload progress"
                />
                <span className="text-xs text-slate-600">
                  {portfolioProgress}% uploaded
                </span>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {error ? <Alert tone="danger">{error}</Alert> : null}
      {saved ? <Alert tone="success">Profile saved.</Alert> : null}
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={saving || uploadingPortfolio || uploadingAvatar}
        >
          {saving ? "Saving…" : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={saving || uploadingPortfolio || uploadingAvatar}
          onClick={() => {
            setAvatarFileId(profile.avatar_file_id);
            setDisplayName(profile.display_name ?? "");
            setBio(profile.bio ?? "");
            setCity(profile.city ?? "");
            setState(profile.state ?? "");
            setNiches(profile.niches.join(", "));
            setLanguages(profile.languages.join(", "));
            setContentTypes(profile.content_types.join(", "));
            setDoesUgc(profile.does_ugc);
            setDoesInfluencer(profile.does_influencer);
            setStartingRate(
              profile.starting_rate_paise == null
                ? ""
                : (profile.starting_rate_paise / 100).toFixed(2),
            );
            setPortfolioLinks(profile.portfolio_links);
            setNewPortfolioLabel("");
            setNewPortfolioUrl("");
            setInstagram(
              profile.social_handles.find(
                (item) => item.platform.toLowerCase() === "instagram",
              )?.handle ?? "",
            );
            setInstagramMetadata(
              profile.social_handles.find(
                (item) => item.platform.toLowerCase() === "instagram",
              ),
            );
            setInstagramFollowers(
              profile.social_handles.find(
                (item) => item.platform.toLowerCase() === "instagram",
              )?.follower_count == null
                ? ""
                : String(
                    profile.social_handles.find(
                      (item) => item.platform.toLowerCase() === "instagram",
                    )?.follower_count,
                  ),
            );
            setYoutubeUrl(
              profile.social_handles.find(
                (item) => item.platform.toLowerCase() === "youtube",
              )?.handle ?? "",
            );
            setYoutubeMetadata(
              profile.social_handles.find(
                (item) => item.platform.toLowerCase() === "youtube",
              ),
            );
            setOtherSocials(
              profile.social_handles.filter(
                (item) =>
                  !["instagram", "youtube"].includes(
                    item.platform.toLowerCase(),
                  ),
              ),
            );
            setNewSocialPlatform("");
            setNewSocialHandle("");
            setError(null);
            setSaved(false);
          }}
        >
          Cancel
        </Button>
        {profile.is_onboarded ? (
          <Link
            href={`/creators/${profile.id}`}
            className="inline-flex items-center rounded-md px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            View public profile
          </Link>
        ) : (
          <p className="self-center text-sm text-slate-500">
            Complete your required details and save to publish your profile.
          </p>
        )}
      </div>
    </form>
  );
}

function CreatorMediaKit({
  profile,
  onEdit,
}: {
  profile: CreatorProfileSelf;
  onEdit: () => void;
}) {
  const name = formatDisplayText(profile.display_name) || "Creator";
  const location = [profile.city, profile.state]
    .map(formatDisplayText)
    .filter(Boolean)
    .join(", ");
  const followerCounts = profile.social_handles
    .map((social) => social.follower_count)
    .filter((count): count is number => typeof count === "number");
  const maxFollowers = followerCounts.length ? Math.max(...followerCounts) : null;

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-[#E8C994] bg-[linear-gradient(110deg,#FFF8E8_0%,#FDEBE7_100%)]">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#71451E]">
              Founding Creator program
            </p>
            <p className="mt-1 text-sm leading-6 text-ink">
              {profile.is_founding_creator && profile.founding_number
                ? `You are Founding Creator #${profile.founding_number}.`
                : "Complete your profile to be considered for one of the first 100 spots."}
            </p>
          </div>
          {profile.is_founding_creator && profile.founding_number ? (
            <FoundingBadge number={profile.founding_number} size="md" />
          ) : (
            <Link
              href="/creator/overview#founding-creator"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#E8C994] bg-white px-4 text-sm font-semibold text-[#71451E] hover:bg-[#FFF8E8]"
            >
              View Founding Creator status
            </Link>
          )}
        </CardContent>
      </Card>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-rose-deep">Your creator media kit</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
            Your profile, your story
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {profile.public_profile_enabled && profile.slug ? (
            <Link
              href={`/c/${profile.slug}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink-soft hover:bg-cream"
            >
              View public media kit
            </Link>
          ) : null}
          <Button onClick={onEdit}>Edit profile</Button>
        </div>
      </header>

      <MediaKitSharing profile={profile} />

      <Card className="overflow-hidden border-line shadow-soft">
        <div className="relative h-36 bg-[linear-gradient(115deg,#E8A7A0_0%,#F5D9D3_44%,#E9EEE6_100%)] sm:h-48">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/35" />
          <div className="absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-[#FCE9E2]/50" />
        </div>
        <CardContent className="relative flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:px-7">
          <Avatar
            initials={name.slice(0, 1)}
            imageUrl={profile.avatar_file_id ? publicFileUrl(profile.avatar_file_id) : null}
            alt={`${name} profile photo`}
            className="-mt-12 h-24 w-24 border-4 border-white text-xl shadow-card sm:-mt-14 sm:h-28 sm:w-28"
          />
          <div className="min-w-0 flex-1 sm:pb-1">
            <h2 className="font-display text-3xl font-semibold text-ink">{name}</h2>
            {profile.is_founding_creator && profile.founding_number ? (
              <div className="mt-2">
                <FoundingBadge number={profile.founding_number} size="md" />
              </div>
            ) : null}
            <p className="mt-1 text-sm text-muted">{location || "Add your location"}</p>
          </div>
          {maxFollowers != null ? (
            <div className="rounded-2xl bg-cream px-4 py-3 sm:mb-1">
              <p className="text-xs text-muted">Largest social audience</p>
              <p className="mt-0.5 font-semibold text-ink">
                {maxFollowers.toLocaleString("en-IN")} followers
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <div className="flex flex-col gap-5">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold text-ink">About me</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-ink-soft">
                {profile.bio || "Add a short introduction so brands can get to know you."}
              </p>
            </CardContent>
          </Card>

          <section aria-labelledby="creator-portfolio-heading">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">
                  Your best work
                </p>
                <h2 id="creator-portfolio-heading" className="mt-1 font-display text-2xl font-semibold text-ink">
                  Portfolio
                </h2>
              </div>
              <Button variant="outline" onClick={onEdit}>Manage samples</Button>
            </div>
            {profile.portfolio_links.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {profile.portfolio_links.map((item, index) => (
                  <li key={`${item.url}-${index}`}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="flex min-h-32 flex-col justify-between rounded-2xl border border-line bg-white p-4 shadow-soft transition duration-180 hover:-translate-y-0.5 hover:shadow-lift"
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-wash text-rose-deep" aria-hidden="true">
                        <Play size={17} />
                      </span>
                      <span className="mt-4 flex items-center justify-between gap-2">
                        <span className="line-clamp-2 text-sm font-semibold text-ink">{item.label}</span>
                        <ArrowUpRight size={16} className="text-rose-deep" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <Card>
                <CardContent className="p-5 text-sm leading-6 text-muted">
                  Add content samples or portfolio links to help brands see your work.
                  <button type="button" onClick={onEdit} className="ml-1 font-semibold text-rose-deep underline">
                    Add a sample
                  </button>
                </CardContent>
              </Card>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-5">
          <Card>
            <CardContent className="p-5">
              <h2 className="font-display text-lg font-semibold text-ink">Creator details</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.does_ugc ? <Badge>UGC creator</Badge> : null}
                {profile.does_influencer ? <Badge>Influencer</Badge> : null}
                {profile.niches.map((niche) => <Badge key={niche}>{formatDisplayText(niche)}</Badge>)}
              </div>
              {profile.content_types.length ? (
                <p className="mt-4 text-sm leading-6 text-ink-soft">
                  {profile.content_types.map(formatDisplayText).join(" · ")}
                </p>
              ) : null}
              {profile.languages.length ? (
                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Languages</p>
                  <p className="mt-1 text-sm text-ink-soft">{profile.languages.map(formatDisplayText).join(", ")}</p>
                </div>
              ) : null}
              {profile.starting_rate_paise != null ? (
                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Starting rate</p>
                  <p className="mt-1 font-display text-xl font-semibold text-ink">{formatINR(profile.starting_rate_paise)}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {profile.social_handles.length ? (
            <Card>
              <CardContent className="p-5">
                <h2 className="font-display text-lg font-semibold text-ink">Social profiles</h2>
                <ul className="mt-3 flex flex-col gap-3">
                  {profile.social_handles.map((social, index) => (
                    <li key={`${social.platform}-${social.handle}-${index}`} className="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-muted">{formatDisplayText(social.platform)}</p>
                        <p className="truncate text-sm font-semibold text-ink">{social.handle}</p>
                      </div>
                      {typeof social.follower_count === "number" ? (
                        <span className="shrink-0 text-xs text-muted">{social.follower_count.toLocaleString("en-IN")}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function MediaKitSharing({ profile }: { profile: CreatorProfileSelf }) {
  const updateSlug = useUpdateProfileSlug();
  const [slug, setSlug] = React.useState(profile.slug ?? "");
  const [slugError, setSlugError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [origin, setOrigin] = React.useState("");
  const isPublic = profile.public_profile_enabled && Boolean(profile.slug);
  const publicUrl = origin && profile.slug ? `${origin}/c/${profile.slug}` : "";

  React.useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function copyLink() {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setSlugError("Could not copy the link. You can copy it from the field above.");
    }
  }

  async function saveSlug(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSlugError(null);
    const value = slug.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || value.length < 3) {
      setSlugError("Use 3–120 lowercase letters, numbers, and single hyphens.");
      return;
    }
    try {
      await updateSlug.mutateAsync(value);
      setSlug(value);
    } catch (error) {
      setSlugError(
        error instanceof Error ? error.message : "Could not update your media kit URL.",
      );
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">
            Share your media kit
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Share your public work, profile details, and creator links.
          </p>
        </div>
        {profile.slug ? (
          <div className="flex flex-col gap-3">
            <label className="text-xs font-medium text-muted">
              Media kit link
              <input
                readOnly
                value={publicUrl}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-cream px-3 text-sm text-ink"
                aria-label="Media kit link"
              />
            </label>
            {isPublic ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={copyLink}>
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                  {copied ? "Copied" : "Copy link"}
                </Button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Check out my creator media kit on Collably: ${publicUrl}`)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:bg-cream"
                >
                  Share on WhatsApp
                </a>
              </div>
            ) : (
              <p className="text-sm text-muted">
                Turn on your public media kit in Edit profile to enable sharing.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Your shareable link will be available when your profile is complete.
          </p>
        )}
        {profile.slug && !profile.slug_edited ? (
          <form onSubmit={saveSlug} className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-end">
            <label className="min-w-0 flex-1 text-xs font-medium text-muted">
              Edit your URL once
              <Input
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                minLength={3}
                maxLength={120}
                aria-label="Media kit URL slug"
              />
            </label>
            <Button type="submit" variant="outline" disabled={updateSlug.isPending || slug === profile.slug}>
              {updateSlug.isPending ? "Saving…" : "Save URL"}
            </Button>
          </form>
        ) : profile.slug_edited ? (
          <p className="border-t border-line pt-4 text-xs text-muted">
            Your media kit URL has already been edited once.
          </p>
        ) : null}
        {slugError ? <p role="alert" className="text-sm text-[#8F2935]">{slugError}</p> : null}
      </CardContent>
    </Card>
  );
}

export default function CreatorProfilePage() {
  const q = useMyProfile();
  const [editing, setEditing] = React.useState(false);
  if (q.isLoading) return <LoadingState />;
  if (q.isError) {
    return (
      <ErrorState
        description="Could not load your profile."
        onRetry={() => q.refetch()}
      />
    );
  }
  const profile = q.data?.creator;
  if (!profile) {
    return (
      <EmptyState
        title="No profile yet"
        description="Finish onboarding to set up your creator profile."
      />
    );
  }
  return editing ? (
    <CreatorProfileEditor
      key={profile.id}
      profile={profile}
      onDone={() => setEditing(false)}
    />
  ) : (
    <CreatorMediaKit
      profile={profile}
      onEdit={() => setEditing(true)}
    />
  );
}
