import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CreatorOverviewPage from "@/app/(dashboard)/creator/overview/page";
import BrandOverviewPage from "@/app/(dashboard)/brand/overview/page";

const {
  useCampaignsMock,
  useCollaborationsMock,
  useMyApplicationsMock,
  useMyPayoutMethodMock,
  useMyProfileMock,
} =
  vi.hoisted(() => ({
    useCampaignsMock: vi.fn(),
    useCollaborationsMock: vi.fn(),
    useMyApplicationsMock: vi.fn(),
    useMyPayoutMethodMock: vi.fn(),
    useMyProfileMock: vi.fn(),
  }));

vi.mock("@/lib/api/queries", () => ({
  useCampaigns: useCampaignsMock,
  useCollaborations: useCollaborationsMock,
  useMyApplications: useMyApplicationsMock,
  useMyPayoutMethod: useMyPayoutMethodMock,
  useMyProfile: useMyProfileMock,
}));

describe("overview profile previews", () => {
  beforeEach(() => {
    useCampaignsMock.mockReturnValue({
      data: { items: [] },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    useCollaborationsMock.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    useMyApplicationsMock.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    useMyPayoutMethodMock.mockReturnValue({ data: null });
    useMyProfileMock.mockReset();
  });

  it("shows a creator's saved profile details and public profile link", () => {
    useMyProfileMock.mockReturnValue({
      data: {
        creator: {
          id: "creator-1",
          display_name: "Mira Sharma",
          bio: "Beauty creator",
          city: "Mumbai",
          state: "Maharashtra",
          niches: ["beauty"],
          does_ugc: true,
          does_influencer: false,
          languages: ["Hindi", "English"],
          content_types: ["Short-form video"],
          starting_rate_paise: 250000,
          portfolio_links: [{ label: "My work", url: "https://example.com/work" }],
          is_onboarded: true,
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    render(<CreatorOverviewPage />);

    expect(screen.getByText("Your creator profile")).toBeInTheDocument();
    expect(screen.getByText("Mira Sharma")).toBeInTheDocument();
    expect(screen.getByText("Beauty creator")).toBeInTheDocument();
    expect(screen.getByText("Mumbai, Maharashtra")).toBeInTheDocument();
    expect(screen.getByText("Short-form video")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View public profile" })).toHaveAttribute(
      "href",
      "/creators/creator-1",
    );
  });

  it("shows a brand's saved profile details and public profile link", () => {
    useMyProfileMock.mockReturnValue({
      data: {
        brand: {
          id: "brand-1",
          company_name: "Acme Beauty",
          industry: "Beauty",
          city: "Mumbai",
          state: "Maharashtra",
          description: "Skincare for everyone",
          website: "https://example.com",
          social_handles: [
            { platform: "Instagram", handle: "@acme", unverified: true },
          ],
          is_onboarded: true,
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    render(<BrandOverviewPage />);

    expect(screen.getByText("Your brand profile")).toBeInTheDocument();
    expect(screen.getByText("Acme Beauty")).toBeInTheDocument();
    expect(screen.getByText("Skincare for everyone")).toBeInTheDocument();
    expect(screen.getByText("@acme")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View public profile" })).toHaveAttribute(
      "href",
      "/brands/brand-1",
    );
  });
});
