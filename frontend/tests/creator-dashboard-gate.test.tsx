import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import DashboardLayout from "@/app/(dashboard)/layout";

const mocks = vi.hoisted(() => ({
  pathname: "/creator/overview",
  replace: vi.fn(),
  push: vi.fn(),
  signOut: vi.fn(),
  me: {
    data: { id: "user-1", email: "creator@example.com", role: "creator" },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  },
  profile: {
    data: {
      role: "creator",
      creator: { id: "creator-1", is_onboarded: false },
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  },
}));

vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ isLoaded: true, isSignedIn: true }),
  useClerk: () => ({ signOut: mocks.signOut }),
  useUser: () => ({ user: null }),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ replace: mocks.replace, push: mocks.push }),
}));

vi.mock("@tanstack/react-query", () => ({
  useQuery: () => mocks.me,
}));

vi.mock("@/lib/api/queries", () => ({
  useMyProfile: () => mocks.profile,
}));

vi.mock("@/lib/api/useApi", () => ({
  useApi: () => ({ get: vi.fn() }),
}));

describe("creator dashboard onboarding gate", () => {
  beforeEach(() => {
    mocks.pathname = "/creator/overview";
    mocks.replace.mockReset();
    mocks.push.mockReset();
    mocks.signOut.mockReset();
    mocks.me.data.role = "creator";
    mocks.profile.data.creator.is_onboarded = false;
  });

  it("sends a creator with an incomplete profile to onboarding", async () => {
    render(
      <DashboardLayout>
        <p>Dashboard content</p>
      </DashboardLayout>,
    );

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/creator/onboarding");
    });
    expect(screen.queryByText("Dashboard content")).not.toBeInTheDocument();
  });

  it("lets a returning creator with a complete profile open the dashboard", () => {
    mocks.profile.data.creator.is_onboarded = true;

    render(
      <DashboardLayout>
        <p>Dashboard content</p>
      </DashboardLayout>,
    );

    expect(screen.getByText("Dashboard content")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Profile" })[0]).toHaveAttribute(
      "href",
      "/creator/profile",
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("does not apply the creator profile gate to brand workspaces", () => {
    mocks.pathname = "/brand/overview";
    mocks.me.data.role = "brand";

    render(
      <DashboardLayout>
        <p>Brand dashboard</p>
      </DashboardLayout>,
    );

    expect(screen.getByText("Brand dashboard")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Creators" })[0]).toHaveAttribute(
      "href",
      "/brand/creators",
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("shows five working creator destinations in the mobile navigation", () => {
    mocks.profile.data.creator.is_onboarded = true;
    render(
      <DashboardLayout>
        <p>Dashboard content</p>
      </DashboardLayout>,
    );

    const mobileNav = within(
      screen.getByRole("navigation", { name: "Mobile primary" }),
    );
    expect(mobileNav.getAllByRole("link")).toHaveLength(5);
    expect(mobileNav.getByRole("link", { name: "Discover" })).toHaveAttribute(
      "href",
      "/creators",
    );
    expect(mobileNav.getByRole("link", { name: "Collabs" })).toHaveAttribute(
      "href",
      "/creator/collaborations",
    );
  });

  it("shows five working brand destinations in the mobile navigation", () => {
    mocks.pathname = "/brand/overview";
    mocks.me.data.role = "brand";
    render(
      <DashboardLayout>
        <p>Brand dashboard</p>
      </DashboardLayout>,
    );

    const mobileNav = within(
      screen.getByRole("navigation", { name: "Mobile primary" }),
    );
    expect(mobileNav.getAllByRole("link")).toHaveLength(5);
    expect(mobileNav.getByRole("link", { name: "Creators" })).toHaveAttribute(
      "href",
      "/brand/creators",
    );
    expect(mobileNav.getByRole("link", { name: "Collabs" })).toHaveAttribute(
      "href",
      "/brand/collaborations",
    );
  });
});
