import { describe, expect, it } from "vitest";
import {
  getCreatorProfileCompletion,
  getBrandProfileCompletion,
  getProfileCompletion,
} from "@/lib/profile-completion";

const completeCreatorProfile = {
  avatar_file_id: "avatar-id",
  display_name: "Asha Rao",
  bio: "Beauty creator",
  niches: ["skincare"],
  languages: ["Hindi"],
  social_handles: [{ platform: "Instagram", handle: "@asha" }],
  portfolio_links: [{ label: "Work", url: "https://example.com/work" }],
};

const completeBrandProfile = {
  logo_file_id: "brand-logo-123",
  company_name: "Beauty Co",
  industry: "Skincare",
  contact_name: "John Smith",
  contact_email: "john@beautyco.com",
};

describe("getCreatorProfileCompletion", () => {
  it("reports all seven requirements as complete", () => {
    expect(getCreatorProfileCompletion(completeCreatorProfile)).toEqual({
      percent: 100,
      missingItems: [],
      isComplete: true,
    });
  });

  it("requires a nonblank Instagram handle and each profile field", () => {
    const result = getCreatorProfileCompletion({
      ...completeCreatorProfile,
      display_name: "  ",
      social_handles: [{ platform: "YouTube", handle: "@asha" }],
      portfolio_links: [],
    });

    expect(result.percent).toBe(57);
    expect(result.missingItems).toEqual([
      "Add your display name",
      "Add your Instagram handle",
      "Add at least one portfolio link",
    ]);
    expect(result.isComplete).toBe(false);
  });

  it("accepts Instagram in any case", () => {
    const result = getCreatorProfileCompletion({
      ...completeCreatorProfile,
      social_handles: [{ platform: "INSTAGRAM", handle: "@test" }],
    });
    expect(result.isComplete).toBe(true);
  });

  it("ignores whitespace-only values", () => {
    const result = getCreatorProfileCompletion({
      ...completeCreatorProfile,
      display_name: "   ",
      bio: "\n\t  ",
      niches: ["  ", ""],
      languages: ["\t"],
    });
    expect(result.percent).toBe(43); // 3/7: avatar, instagram, portfolio
    expect(result.missingItems).toContain("Add your display name");
    expect(result.missingItems).toContain("Add a short bio");
    expect(result.missingItems).toContain("Choose at least one niche");
    expect(result.missingItems).toContain("Choose at least one language");
  });
});

describe("getBrandProfileCompletion", () => {
  it("reports all five requirements as complete", () => {
    expect(getBrandProfileCompletion(completeBrandProfile)).toEqual({
      percent: 100,
      missingItems: [],
      isComplete: true,
    });
  });

  it("requires all five brand fields", () => {
    const result = getBrandProfileCompletion({
      logo_file_id: null,
      company_name: null,
      industry: null,
      contact_name: null,
      contact_email: null,
    });
    expect(result.percent).toBe(0);
    expect(result.missingItems).toHaveLength(5);
    expect(result.isComplete).toBe(false);
    expect(result.missingItems).toContain("Add your company logo");
    expect(result.missingItems).toContain("Add your company name");
    expect(result.missingItems).toContain("Add your industry");
    expect(result.missingItems).toContain("Add a contact name");
    expect(result.missingItems).toContain("Add a contact email");
  });

  it("ignores whitespace-only values", () => {
    const result = getBrandProfileCompletion({
      ...completeBrandProfile,
      company_name: "  ",
      industry: "\n\t",
      contact_name: "   ",
      contact_email: "  ",
    });
    expect(result.percent).toBe(20); // 1/5: only logo
    expect(result.missingItems).toHaveLength(4);
  });

  it("calculates correct percentage for partial completion", () => {
    const result = getBrandProfileCompletion({
      logo_file_id: "logo-123",
      company_name: "Test Co",
      industry: null,
      contact_name: null,
      contact_email: null,
    });
    expect(result.percent).toBe(40); // 2/5
    expect(result.missingItems).toHaveLength(3);
  });
});

describe("getProfileCompletion (legacy function)", () => {
  it("calls getCreatorProfileCompletion for backwards compatibility", () => {
    const result = getProfileCompletion(completeCreatorProfile);
    expect(result).toEqual(getCreatorProfileCompletion(completeCreatorProfile));
  });
});
