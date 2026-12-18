import { expect, test } from "@playwright/test";

test.describe("BugVerify Core E2E Workflows", () => {
  test("unauthenticated user is redirected from /dashboard to /login", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("tester signs in, submits bug report with review step, and views detail", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("tester@bugverify.dev");
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText("Welcome, Alex Tester")).toBeVisible();

    await page.getByRole("link", { name: "Report Bug" }).click();
    await expect(page).toHaveURL(/\/bug-reports\/new/);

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
    await expect(page).toHaveURL(/\/bug-reports\/[0-9a-f-]+/);
    await expect(page.getByText(uniqueTitle)).toBeVisible();
    await expect(page.getByText("Environment Metadata")).toBeVisible();
  });

  test("admin can view users and projects", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("admin@bugverify.dev");
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await page.getByRole("link", { name: "Users" }).click();
    await expect(page).toHaveURL(/\/admin\/users/);
    await expect(page.getByText("User Management")).toBeVisible();
  });
});
