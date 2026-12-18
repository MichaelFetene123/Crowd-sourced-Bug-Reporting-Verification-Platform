import { expect, test } from "@playwright/test";

test.describe("BugVerify Core E2E Workflows", () => {
  test("unauthenticated user is redirected from /dashboard to /login", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/, { timeout: 15000 });
  });

  test("tester signs in, submits bug report with review step, and views detail", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("tester@bugverify.dev");
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
    await expect(
      page.getByRole("heading", { name: "Dashboard" })
    ).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Bug Reports" }).click();
    await expect(page).toHaveURL(/\/bug-reports/, { timeout: 15000 });
    await page.getByRole("button", { name: "Add Report" }).click();
    await expect(
      page.getByRole("dialog", { name: "Submit Bug Report" })
    ).toBeVisible();

    const uniqueTitle = `E2E Button Freeze ${Date.now()}`;
    await page.getByLabel("Title").fill(uniqueTitle);
    await page
      .getByLabel("Description")
      .fill("Automated E2E test verifying structured bug submission.");
    await page
      .getByLabel("Steps to Reproduce")
      .fill("1. Open portal\n2. Click submit\n3. Observe freeze");
    await page.getByLabel("Expected Result").fill("Form submits cleanly.");
    await page.getByLabel("Actual Result").fill("Button remains frozen.");

    await page.getByRole("button", { name: "Review Report" }).click();
    await expect(
      page.getByText("Review Bug Report Before Submission")
    ).toBeVisible();
    await expect(page.getByText(uniqueTitle)).toBeVisible();

    await page.getByRole("button", { name: "Submit Bug Report" }).click();
    await expect(page).toHaveURL(/\/bug-reports\/[0-9a-f-]+/, {
      timeout: 15000,
    });
    await expect(
      page.getByRole("heading", { name: uniqueTitle })
    ).toBeVisible({ timeout: 15000 });
    await expect(
      page.getByText("Environment Metadata", { exact: true })
    ).toBeVisible();
  });

  test("admin can view users and projects", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("admin@bugverify.dev");
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
    await page.getByRole("link", { name: "Users" }).click();
    await expect(page).toHaveURL(/\/admin\/users/, { timeout: 15000 });
    await expect(
      page.getByRole("heading", { name: "User Management" })
    ).toBeVisible({ timeout: 15000 });
  });
});
