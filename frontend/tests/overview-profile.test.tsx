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
  useCampaignApplicationsForCampaignsMock,
} =
  vi.hoisted(() => ({
    useCampaignsMock: vi.fn(),
    useCollaborationsMock: vi.fn(),
    useMyApplicationsMock: vi.fn(),
    useMyPayoutMethodMock: vi.fn(),
    useMyProfileMock: vi.fn(),
    useCampaignApplicationsForCampaignsMock: vi.fn(),
  }));

vi.mock("@/lib/api/queries", () => ({
  useCampaigns: useCampaignsMock,
  useCollaborations: useCollaborationsMock,
  useMyApplications: useMyApplicationsMock,
  useMyPayoutMethod: useMyPayoutMethodMock,
  useMyProfile: useMyProfileMock,
  useCampaignApplicationsForCampaigns: useCampaignApplicationsForCampaignsMock,
  usePublicBrand: vi.fn(() => ({ data: null, isLoading: false, isError: false })),
  useCreator: vi.fn(() => ({ data: null, isLoading: false, isError: false })),
  useAcceptApplication: vi.fn(() => ({ mutateAsync: vi.fn(), isPending: false })),
  useRejectApplication: vi.fn(() => ({ mutateAsync: vi.fn(), isPending: false })),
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
    useCampaignApplicationsForCampaignsMock.mockReturnValue([]);
    useMyProfileMock.mockReset();
  });

  it("welcomes creators with their saved profile name and profile actions", () => {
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

    expect(screen.getByRole("heading", { name: /Hey Mira/ })).toBeInTheDocument();
    expect(screen.getByText("Applications")).toBeInTheDocument();
    expect(screen.getByText("Campaigns for you")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit profile" })).toHaveAttribute(
      "href",
      "/creator/profile",
    );
  });

  it("welcomes brands with campaign actions and actual activity", () => {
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

    expect(screen.getByRole("heading", { name: "Welcome, Acme Beauty!" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Create campaign/ })).toHaveAttribute(
      "href",
      "/brand/campaigns/new",
    );
    expect(screen.getByText("Applications received")).toBeInTheDocument();
  });
});
