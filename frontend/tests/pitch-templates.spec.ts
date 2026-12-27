import { test, expect } from "@playwright/test";

test.describe("Pitch Templates", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/free/pitch-templates");
  });

  test("displays all three templates", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "First Email" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Follow-up" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "DM" })).toBeVisible();
  });

  test("fills form fields and updates templates live", async ({ page }) => {
    // Fill form
    await page.getByLabel("Your name").fill("Test Creator");
    await page.getByLabel("Brand name").fill("TestBrand");
    await page.getByLabel("Contact name").fill("Test Contact");
    await page.getByLabel("Product").fill("test serum");
    await page.getByLabel("One thing you like").fill("the texture");
    await page.getByLabel("Video idea").fill("morning routine");
    await page.getByLabel(/Second idea/).fill("before and after");
    await page.getByLabel("Portfolio link").fill("https://test.com");

    // Check first email template updates
    const emailTemplate = page.locator("pre").first();
    await expect(emailTemplate).toContainText("Test Creator");
    await expect(emailTemplate).toContainText("TestBrand");
    await expect(emailTemplate).toContainText("Test Contact");
    await expect(emailTemplate).toContainText("test serum");
    await expect(emailTemplate).toContainText("the texture");
    await expect(emailTemplate).toContainText("morning routine");
    await expect(emailTemplate).toContainText("https://test.com");

    // Check follow-up template
    const followUpTemplate = page.locator("pre").nth(1);
    await expect(followUpTemplate).toContainText("before and after");
    await expect(followUpTemplate).toContainText("test serum");

    // Check DM template
    const dmTemplate = page.locator("pre").nth(2);
    await expect(dmTemplate).toContainText("test serum");
  });

  test("copies first email template to clipboard", async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // Fill some fields
    await page.getByLabel("Your name").fill("Test Creator");
    await page.getByLabel("Brand name").fill("TestBrand");

    // Click copy button for first email
    await page.getByRole("button", { name: /copy first email/i }).click();

    // Check button shows "Copied"
    await expect(page.getByRole("button", { name: /copied/i }).first()).toBeVisible();

    // Verify clipboard content
    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain("Test Creator");
    expect(clipboardText).toContain("TestBrand");
    expect(clipboardText).toContain("Subject: UGC videos for TestBrand");
  });

  test("copies follow-up template to clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.getByLabel("Contact name").fill("Test Contact");
    await page.getByLabel("Product").fill("test product");
    await page.getByLabel(/Second idea/).fill("my second idea");

    await page.getByRole("button", { name: /copy follow-up/i }).click();

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain("Test Contact");
    expect(clipboardText).toContain("test product");
    expect(clipboardText).toContain("my second idea");
  });

  test("copies DM template to clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.getByLabel("Product").fill("awesome serum");

    await page.getByRole("button", { name: /copy dm/i }).click();

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain("awesome serum");
    expect(clipboardText).toContain("Who handles creator work");
  });

  test("shows placeholders when fields are empty", async ({ page }) => {
    const emailTemplate = page.locator("pre").first();
    await expect(emailTemplate).toContainText("[Brand]");
    await expect(emailTemplate).toContainText("[Name]");
    await expect(emailTemplate).toContainText("[product]");
    await expect(emailTemplate).toContainText("[Your name]");
  });

  test("displays CTA to create profile", async ({ page }) => {
    await expect(page.getByText("Want brands to find you?")).toBeVisible();
    await expect(page.getByRole("link", { name: /create free profile/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /create free profile/i })).toHaveAttribute(
      "href",
      "/sign-up"
    );
  });

  test("has back link to free tools", async ({ page }) => {
    const backLink = page.getByRole("link", { name: /back to free tools/i });
    await expect(backLink).toBeVisible();
    await expect(backLink).toHaveAttribute("href", "/free");
  });

  test("copied state resets after delay", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const copyButton = page.getByRole("button", { name: /copy first email/i });
    await copyButton.click();

    // Should show "Copied"
    await expect(page.getByRole("button", { name: /copied/i }).first()).toBeVisible();

    // Wait for reset (2 seconds)
    await page.waitForTimeout(2500);

    // Should show "Copy" again
    await expect(copyButton).toBeVisible();
  });
});
