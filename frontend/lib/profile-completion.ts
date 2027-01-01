export type CreatorProfileCompletionInput = {
  avatar_file_id: string | null;
  display_name: string | null;
  bio: string | null;
  niches: string[];
  languages: string[];
  social_handles: { platform: string; handle: string }[];
  portfolio_links: { label: string; url: string }[];
};

export type BrandProfileCompletionInput = {
  logo_file_id: string | null;
  company_name: string | null;
  industry: string | null;
  contact_name: string | null;
  contact_email: string | null;
};

// Legacy type alias for backwards compatibility
export type ProfileCompletionInput = CreatorProfileCompletionInput;

const CREATOR_COMPLETION_ITEMS = [
  { key: "profile_photo", label: "Add a profile photo" },
  { key: "display_name", label: "Add your display name" },
  { key: "bio", label: "Add a short bio" },
  { key: "niche", label: "Choose at least one niche" },
  { key: "language", label: "Choose at least one language" },
  { key: "instagram", label: "Add your Instagram handle" },
  { key: "portfolio", label: "Add at least one portfolio link" },
] as const;

const BRAND_COMPLETION_ITEMS = [
  { key: "company_logo", label: "Add your company logo" },
  { key: "company_name", label: "Add your company name" },
  { key: "industry", label: "Add your industry" },
  { key: "contact_name", label: "Add a contact name" },
  { key: "contact_email", label: "Add a contact email" },
] as const;

export type ProfileCompletionResult = {
  percent: number;
  missingItems: string[];
  isComplete: boolean;
};

export function getCreatorProfileCompletion(
  profile: CreatorProfileCompletionInput,
): ProfileCompletionResult {
  const requirements: Record<(typeof CREATOR_COMPLETION_ITEMS)[number]["key"], boolean> = {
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
  const missingItems = CREATOR_COMPLETION_ITEMS.filter(
    ({ key }) => !requirements[key],
  ).map(({ label }) => label);
  const percent = Math.round(
    ((CREATOR_COMPLETION_ITEMS.length - missingItems.length) /
      CREATOR_COMPLETION_ITEMS.length) *
      100,
  );
  return {
    percent,
    missingItems,
    isComplete: missingItems.length === 0,
  };
}

export function getBrandProfileCompletion(
  profile: BrandProfileCompletionInput,
): ProfileCompletionResult {
  const requirements: Record<(typeof BRAND_COMPLETION_ITEMS)[number]["key"], boolean> = {
    company_logo: Boolean(profile.logo_file_id),
    company_name: Boolean(profile.company_name?.trim()),
    industry: Boolean(profile.industry?.trim()),
    contact_name: Boolean(profile.contact_name?.trim()),
    contact_email: Boolean(profile.contact_email?.trim()),
  };
  const missingItems = BRAND_COMPLETION_ITEMS.filter(
    ({ key }) => !requirements[key],
  ).map(({ label }) => label);
  const percent = Math.round(
    ((BRAND_COMPLETION_ITEMS.length - missingItems.length) /
      BRAND_COMPLETION_ITEMS.length) *
      100,
  );
  return {
    percent,
    missingItems,
    isComplete: missingItems.length === 0,
  };
}

// Legacy function for backwards compatibility
export function getProfileCompletion(
  profile: CreatorProfileCompletionInput,
): ProfileCompletionResult {
  return getCreatorProfileCompletion(profile);
}
