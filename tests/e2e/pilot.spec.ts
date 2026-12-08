import { test, expect } from "@playwright/test";
test("farm to factory handoff and admin approval", async ({ page }) => {
  await page.goto("/en/demo");
  const role = page.getByLabel("Role", { exact: true });
  const click = async (name: string) => page.getByRole("button", { name, exact: true }).first().click();
  const save = async () => page.locator("form .primary").click();
  await click("Request appointment");
  await page.locator("select[name=lot]").selectOption({ index: 1 });
  await page.locator("input[name=kg]").fill("900");
  await save();
  await role.selectOption("factory");
  await click("Confirm");
  await save();
  await click("Check in");
  await save();
  await click("Accepted quantity");
  await page.locator("input[name=kg]").fill("880");
  await page.locator("input[name=note]").fill("20 kg rejected");
  await save();
  await role.selectOption("grower");
  await expect(page.getByText("Accepted quantity · 880 kg")).toBeVisible();
  await role.selectOption("admin");
  await click("Participants");
  await click("Approve");
  await save();
  await click("Participants");
  await expect(page.getByText(/Ferme Azur.*Approved/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});
test("carrier, driver and grower complete a quoted trip", async ({ page }) => {
  await page.goto("/en/demo?view=carrier");
  const role = page.getByLabel("Role", { exact: true });
  const click = async (name: string) => page.getByRole("button", { name, exact: true }).first().click();
  const submit = async () => page.locator("form .primary").click();
  await page
    .locator("article")
    .filter({ hasText: "Korba" })
    .getByRole("button", { name: "Quote", exact: true })
    .click();
  await page.locator("select[name=vehicle]").selectOption({ index: 1 });
  await page.locator("input[name=price]").fill("65");
  await page.locator("input[name=note]").fill("08:00");
  await submit();
  await role.selectOption("grower");
  await click("Accept quote");
  await submit();
  await role.selectOption("carrier");
  await click("Assign driver");
  await page.locator("select[name=driver]").selectOption({ index: 1 });
  await submit();
  await role.selectOption("driver");
  for (const step of [
    "En route to pickup",
    "At pickup",
    "Loaded",
    "In transit",
    "At destination",
    "Delivered",
  ]) {
    await click(step);
    if (step === "Delivered") await page.locator("input[name=note]").fill("2000 kg");
    await submit();
  }
  await role.selectOption("grower");
  await click("Completed");
  await submit();
  await expect(page.locator(".badge").filter({ hasText: "Completed" })).toBeVisible();
});
