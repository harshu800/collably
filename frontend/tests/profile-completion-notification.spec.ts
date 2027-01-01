import { test, expect } from "@playwright/test";

/**
 * E2E test for profile completion notification flow:
 * 1. User with incomplete profile sees notification
 * 2. User can dismiss the notification
 * 3. Notification disappears when profile becomes complete
 * 
 * Note: This test requires a test account with incomplete profile access.
 * Run with: npm run test:e2e
 */

test.describe("Profile Completion Notification", () => {
  test.skip("shows notification for incomplete creator profile", async ({ page }) => {
    // Navigate to creator dashboard (assumes user is logged in)
    await page.goto("/creator/overview");

    // Wait for page to load
    await page.waitForLoadState("networkidle");

    // Check if notification is visible
    const notification = page.getByRole("status");
    await expect(notification).toBeVisible();

    // Verify notification contains expected text
    await expect(notification).toContainText("Complete your profile");
    
    // Verify missing items are listed
    await expect(notification).toContainText("Add");

    // Verify "Complete profile" button exists and has correct link
    const completeButton = notification.getByRole("link", { name: /complete profile/i });
    await expect(completeButton).toBeVisible();
    await expect(completeButton).toHaveAttribute("href", "/creator/profile");
  });

  test.skip("allows user to dismiss notification", async ({ page, context }) => {
    await page.goto("/creator/overview");
    await page.waitForLoadState("networkidle");

    const notification = page.getByRole("status");
    await expect(notification).toBeVisible();

    // Click dismiss button
    const dismissButton = notification.getByRole("button", { name: /dismiss/i });
    await dismissButton.click();

    // Notification should disappear
    await expect(notification).not.toBeVisible();

    // Reload page - notification should still be hidden (persisted in localStorage)
    await page.reload();
    await page.waitForLoadState("networkidle");
    await expect(notification).not.toBeVisible();

    // Clear localStorage and reload - notification should appear again
    await context.clearCookies();
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForLoadState("networkidle");
    await expect(notification).toBeVisible();
  });

  test.skip("hides notification when profile becomes complete", async ({ page }) => {
    await page.goto("/creator/overview");
    await page.waitForLoadState("networkidle");

    // Verify notification is initially visible
    const notification = page.getByRole("status");
    await expect(notification).toBeVisible();

    // Click "Complete profile" button
    const completeButton = notification.getByRole("link", { name: /complete profile/i });
    await completeButton.click();

    // Should navigate to profile edit page
    await expect(page).toHaveURL("/creator/profile");

    // Fill in all required fields (example - adjust based on actual form)
    // This is a simplified version - actual test would need to fill all fields
    await page.getByLabel(/display name/i).fill("Test Creator");
    await page.getByLabel(/bio/i).fill("I create beauty content");
    
    // Save profile
    await page.getByRole("button", { name: /save/i }).click();

    // Wait for save to complete
    await page.waitForSelector('text="Profile saved"');

    // Navigate back to overview
    await page.goto("/creator/overview");
    await page.waitForLoadState("networkidle");

    // Notification should NOT be visible after profile is complete
    await expect(notification).not.toBeVisible();
  });

  test.skip("shows notification for incomplete brand profile", async ({ page }) => {
    await page.goto("/brand/overview");
    await page.waitForLoadState("networkidle");

    const notification = page.getByRole("status");
    await expect(notification).toBeVisible();

    await expect(notification).toContainText("Complete your profile");

    // Verify brand-specific button link
    const completeButton = notification.getByRole("link", { name: /complete profile/i });
    await expect(completeButton).toHaveAttribute("href", "/brand/profile");
  });

  test.skip("does not show notification on creator onboarding page", async ({ page }) => {
    await page.goto("/creator/onboarding");
    await page.waitForLoadState("networkidle");

    // Notification should NOT appear on onboarding page
    const notification = page.getByRole("status");
    await expect(notification).not.toBeVisible();
  });

  test.skip("notification is responsive on mobile", async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto("/creator/overview");
    await page.waitForLoadState("networkidle");

    const notification = page.getByRole("status");
    await expect(notification).toBeVisible();

    // Verify notification is properly displayed on mobile
    const box = await notification.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.width).toBeLessThanOrEqual(375);
    }

    // Verify dismiss button is clickable on mobile
    const dismissButton = notification.getByRole("button", { name: /dismiss/i });
    await expect(dismissButton).toBeVisible();
    await dismissButton.click();
    await expect(notification).not.toBeVisible();
  });
});
