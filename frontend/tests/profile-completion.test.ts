import { describe, expect, it } from "vitest";
import { getProfileCompletion } from "@/lib/profile-completion";

const completeProfile = {
  avatar_file_id: "avatar-id",
  display_name: "Asha Rao",
  bio: "Beauty creator",
  niches: ["skincare"],
  languages: ["Hindi"],
  social_handles: [{ platform: "Instagram", handle: "@asha" }],
  portfolio_links: [{ label: "Work", url: "https://example.com/work" }],
};

describe("getProfileCompletion", () => {
  it("reports all seven requirements as complete", () => {
    expect(getProfileCompletion(completeProfile)).toEqual({
      percent: 100,
      missingItems: [],
      isComplete: true,
    });
  });

  it("requires a nonblank Instagram handle and each profile field", () => {
    const result = getProfileCompletion({
      ...completeProfile,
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
});
