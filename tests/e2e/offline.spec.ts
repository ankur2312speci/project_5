import { test, expect } from "@playwright/test";

test.describe("FlowState offline PWA behaviour", () => {
  test("can load dashboard while offline after first visit", async ({ page, context }) => {
    await context.grantPermissions(["notifications"]);

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await page.context().setOffline(true);

    await page.goto("/dashboard");

    await expect(page.getByText(/Dashboard/i)).toBeVisible();
  });
});

