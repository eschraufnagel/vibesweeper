import { test, expect } from "@playwright/test";

test.describe("VibeSweeper", () => {
  test("loads and reveals a safe cell", async ({ page }) => {
    await page.goto("/");

    const firstCell = page.getByRole("gridcell").first();
    await firstCell.click();

    const status = await page.getByRole("status").textContent();
    expect(status).not.toContain("Boom");
  });
});
