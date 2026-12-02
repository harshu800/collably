import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CreatorOnboardingPage from "@/app/(dashboard)/creator/onboarding/page";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  mutateAsync: vi.fn(),
  post: vi.fn(),
  profile: {
    data: {
      role: "creator",
      creator: {
        id: "creator-1",
        user_id: "user-1",
        display_name: null,
        avatar_file_id: null,
        bio: null,
        city: null,
        state: null,
        languages: [],
        niches: [],
        does_ugc: false,
        does_influencer: false,
        content_types: [],
        starting_rate_paise: null,
        currency: "INR",
        portfolio_links: [],
        social_handles: [],
        is_onboarded: false,
      },
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("@/lib/api/queries", () => ({
  useMyProfile: () => mocks.profile,
  useUpdateProfile: () => ({ mutateAsync: mocks.mutateAsync }),
}));

vi.mock("@/lib/api/useApi", () => ({
  useApi: () => ({ post: mocks.post }),
}));

describe("creator onboarding", () => {
  beforeEach(() => {
    mocks.replace.mockReset();
    mocks.mutateAsync.mockReset().mockResolvedValue({});
    mocks.post.mockReset().mockResolvedValue({
      is_onboarded: true,
      missing_fields: [],
    });
  });

  it("saves each step and completes the profile before opening the dashboard", async () => {
    const user = userEvent.setup();
    render(<CreatorOnboardingPage />);

    await user.type(screen.getByLabelText("Creator name *"), "Mira Sharma");
    await user.type(screen.getByLabelText("Instagram username *"), "mira.creates");
    await user.type(screen.getByLabelText("City *"), "Mumbai");
    await user.type(screen.getByLabelText(/Creator category/i), "Beauty");
    await user.click(screen.getByRole("button", { name: /save and continue/i }));

    await waitFor(() => {
      expect(mocks.mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          display_name: "Mira Sharma",
          city: "Mumbai",
          niches: ["Beauty"],
        }),
      );
    });
    expect(await screen.findByText(/Step 2 of 3/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /save and continue/i }));
    expect(await screen.findByText(/Step 3 of 3/)).toBeInTheDocument();

    await user.type(
      screen.getByLabelText("A short introduction *"),
      "Beauty and lifestyle creator.",
    );
    await user.click(screen.getByLabelText("UGC content"));
    await user.click(screen.getByRole("button", { name: /complete profile/i }));

    await waitFor(() => {
      expect(mocks.post).toHaveBeenCalledWith("/me/profile/complete-onboarding");
      expect(mocks.replace).toHaveBeenCalledWith("/creator/overview");
    });
  });
});
