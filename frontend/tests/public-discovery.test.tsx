import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import LandingPage from "@/app/page";
import CreatorsPage from "@/app/(public)/creators/page";
import PublicCampaignsPage from "@/app/(public)/campaigns/page";

const { useCreatorsMock, useCampaignsMock, usePublicBrandMock } = vi.hoisted(() => ({
  useCreatorsMock: vi.fn(),
  useCampaignsMock: vi.fn(),
  usePublicBrandMock: vi.fn(),
}));

vi.mock("@/lib/api/queries", () => ({
  useCreators: useCreatorsMock,
  useCampaigns: useCampaignsMock,
  usePublicBrand: usePublicBrandMock,
}));

describe("public discovery", () => {
  beforeEach(() => {
    useCreatorsMock.mockReset().mockReturnValue({
      data: {
        items: [
          {
            id: "creator-1",
            display_name: "Mira",
            avatar_file_id: null,
            city: "Mumbai",
            state: "Maharashtra",
            social_handles: [
              {
                platform: "Instagram",
                handle: "@mira",
                follower_count: 1200,
                unverified: true,
              },
            ],
            does_ugc: true,
            does_influencer: false,
            niches: ["beauty"],
          },
        ],
        total: 21,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    useCampaignsMock.mockReset().mockReturnValue({
      data: {
        items: [
          {
            id: "campaign-1",
            brand_id: "brand-1",
            title: "Beauty campaign",
            status: "open",
            budget_paise: 50000,
            type: "ugc",
            niches: ["beauty"],
            platforms: ["Instagram"],
            number_of_creators: 2,
            deliverable_spec: [
              { kind: "file", description: "One short-form video", quantity: 1 },
            ],
            submission_deadline: "2026-12-31T00:00:00Z",
          },
        ],
        total: 21,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    usePublicBrandMock.mockReturnValue({
      data: {
        id: "brand-1",
        company_name: "Acme Beauty",
        logo_file_id: null,
        industry: "Beauty",
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
  });

  it("links visitors to creator profiles and brand deals from home", () => {
    render(<LandingPage />);

    expect(screen.getByRole("link", { name: "Browse creators" })).toHaveAttribute(
      "href",
      "/creators",
    );
    expect(screen.getByRole("link", { name: "View brand deals" })).toHaveAttribute(
      "href",
      "/campaigns",
    );
    expect(screen.getByText("Find your next brand collaboration.")).toBeInTheDocument();
    expect(screen.getAllByText("Beauty campaign")).toHaveLength(2);
    expect(screen.getByText("One short-form video")).toBeInTheDocument();
    expect(screen.getByText("Acme Beauty")).toBeInTheDocument();
    expect(screen.getAllByText("Mira")).toHaveLength(2);
    expect(screen.getByText("@mira")).toBeInTheDocument();
  });

  it("shows a real empty state when no campaigns are available", () => {
    useCampaignsMock.mockReturnValue({
      data: { items: [], total: 0 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    render(<LandingPage />);

    expect(screen.getByText("No open campaigns right now")).toBeInTheDocument();
  });

  it("paginates through the public creator directory", () => {
    render(<CreatorsPage />);

    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(useCreatorsMock).toHaveBeenLastCalledWith({
      page: 2,
      page_size: 20,
    });
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });

  it("paginates through public brand deals", () => {
    render(<PublicCampaignsPage />);

    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(useCampaignsMock).toHaveBeenLastCalledWith({
      page: 2,
      page_size: 20,
    });
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });
});
