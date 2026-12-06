export type ProfileCompletionInput = {
  avatar_file_id: string | null;
  display_name: string | null;
  bio: string | null;
  niches: string[];
  languages: string[];
  social_handles: { platform: string; handle: string }[];
  portfolio_links: { label: string; url: string }[];
};

const PROFILE_COMPLETION_ITEMS = [
  { key: "profile_photo", label: "Add a profile photo" },
  { key: "display_name", label: "Add your display name" },
  { key: "bio", label: "Add a short bio" },
  { key: "niche", label: "Choose at least one niche" },
  { key: "language", label: "Choose at least one language" },
  { key: "instagram", label: "Add your Instagram handle" },
  { key: "portfolio", label: "Add at least one portfolio link" },
] as const;

export function getProfileCompletion(profile: ProfileCompletionInput) {
  const requirements: Record<(typeof PROFILE_COMPLETION_ITEMS)[number]["key"], boolean> = {
    profile_photo: Boolean(profile.avatar_file_id),
    display_name: Boolean(profile.display_name?.trim()),
    bio: Boolean(profile.bio?.trim()),
    niche: profile.niches.some((value) => Boolean(value.trim())),
    language: profile.languages.some((value) => Boolean(value.trim())),
    instagram: profile.social_handles.some(
      (social) =>
        social.platform.trim().toLowerCase() === "instagram" &&
        Boolean(social.handle.trim()),
    ),
    portfolio: profile.portfolio_links.length > 0,
  };
  const missingItems = PROFILE_COMPLETION_ITEMS.filter(
    ({ key }) => !requirements[key],
  ).map(({ label }) => label);
  const percent = Math.round(
    ((PROFILE_COMPLETION_ITEMS.length - missingItems.length) /
      PROFILE_COMPLETION_ITEMS.length) *
      100,
  );
  return {
    percent,
    missingItems,
    isComplete: missingItems.length === 0,
  };
}
