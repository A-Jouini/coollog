import { expect, test, type Page } from "@playwright/test";

const link = (page: Page, name: string | RegExp) => page.getByRole("link", { name }).first();
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const fits = async (page: Page) =>
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBeLessThanOrEqual(0);

test("each answer narrows the demo to one profile and one need", async ({ page }) => {
  await page.goto("/en/demo");
  await expect(page.getByRole("heading", { name: "Who are you?" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main menu" })).toHaveCount(0);
  await link(page, /I work in transport/).click();
  await expect(page.getByRole("heading", { name: "What do you do?" })).toBeVisible();
  await page.goBack();
  await link(page, /I grow crops/).click();
  await expect(page.getByRole("heading", { name: "What do you need?" })).toBeVisible();
  await link(page, /Store my harvest/).click();
  await expect(page.getByRole("heading", { name: "Store my harvest" })).toBeVisible();
  // Only rooms for the chosen harvest are offered.
  await link(page, /Tomato/).click();
  await expect(page.getByText("Nabeul • R1 • 12–15 °C")).toBeVisible();
  await expect(page.getByText("Nabeul • R2 • 8–10 °C")).toHaveCount(0);
  await link(page, /^Choose/).click();
  await expect(page.getByText("Estimated total")).toBeVisible();
  await button(page, "Request storage").click();
  await expect(page.getByText("Done.")).toBeVisible();
  await expect(page.getByText("Waiting for Froid du Cap")).toBeVisible();
  // "Back" returns to the offers, not to the form that was just sent.
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Store my harvest" })).toBeVisible();
});

test("farm to factory handoff and admin approval", async ({ page }) => {
  await page.goto("/en/demo/grower/factory");
  await link(page, /Tomato/).click();
  await link(page, /^Choose/).click();
  await page.getByLabel("Quantity (kg)").fill("900");
  await button(page, "Request appointment").click();
  await link(page, "Continue the demo as Factory").click();
  await button(page, "Confirm").click();
  await expect(page.getByText("Done.")).toBeVisible();
  await button(page, "Check in").click();
  await link(page, "Accepted quantity").click();
  await page.getByLabel("Quantity (kg)").fill("880");
  await page.getByLabel(/Note/).fill("20 kg rejected");
  await button(page, "Accepted quantity").click();
  await expect(page.getByText("880 kg", { exact: true })).toBeVisible();

  await page.goto("/en/demo/grower/activity");
  await page.locator("summary", { hasText: "Finished" }).click();
  await link(page, /Tomato · 900 kg/).click();
  await expect(page.getByText("880 kg", { exact: true })).toBeVisible();

  await page.goto("/en/demo/admin");
  await link(page, /New member to verify/).click();
  await link(page, "Approve Ferme Azur").click();
  await button(page, "Approve").click();
  await expect(page.getByRole("listitem").filter({ hasText: "Ferme Azur" })).toContainText("Approved");
  await fits(page);
});

test("carrier, driver and grower complete a quoted trip", async ({ page }) => {
  await page.goto("/en/demo/carrier/loads");
  await link(page, /Tomato · 2,000 kg/).click();
  await link(page, "Quote").click();
  await page.getByLabel("Amount (TND)").fill("65");
  await button(page, "Quote").click();
  await link(page, "Continue the demo as Grower").click();
  await button(page, "Accept quote").click();
  await link(page, "Continue the demo as Transport").click();
  await link(page, "Assign driver").click();
  await button(page, "Assign driver").click();
  await link(page, "Continue the demo as Driver").click();
  for (const step of ["I’m leaving", "I’m at the pickup", "It’s loaded", "I’m on the road", "I’ve arrived"]) {
    await button(page, step).click();
    await expect(button(page, step)).toHaveCount(0);
    // After a tap the driver is back on the current trip; open the one being tested.
    await page.goto("/en/demo/driver/trips");
    await link(page, /Tomato · 2,000 kg/).click();
  }
  await link(page, "Delivery done").click();
  await page.getByLabel("What was delivered?").fill("2000 kg");
  await button(page, "Delivery done").click();
  await page.goto("/en/demo/grower");
  await link(page, /Confirm you received it/).click();
  await button(page, "Confirm the delivery").click();
  await expect(page.getByText("Step 10 / 10")).toBeVisible();
});

test("a profile cannot open another profile’s pages", async ({ page }) => {
  await page.goto("/en/demo/driver/people");
  await expect(page.getByText("This page is not available for this profile.")).toBeVisible();
  await page.goto("/en/demo/store/do/lot");
  await expect(page.getByText("This page is not available for this profile.")).toBeVisible();
});

test("old demo links still open the right profile", async ({ page }) => {
  await page.goto("/en/demo?view=store");
  await expect(page).toHaveURL(/\/en\/demo\/store$/);
});

test("every profile’s pages fit a phone in Arabic, right to left", async ({ page }) => {
  test.setTimeout(120000);
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  for (const path of ["", "/demo", "/demo/transport"]) {
    await page.goto("/ar" + path);
    await fits(page);
  }
  for (const role of ["grower", "store", "factory", "carrier", "driver", "admin"]) {
    await page.goto("/ar/demo/" + role);
    const menu = page.getByRole("navigation", { name: "القائمة الرئيسية" });
    await expect(menu).toBeVisible();
    const pages = await menu.getByRole("link").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
    for (const href of [...pages, ...(role === "grower" ? ["storage", "factory", "transport"] : [])]) {
      await page.goto(href.startsWith("/") ? href : `/ar/demo/grower/${href}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await fits(page);
    }
  }
  expect(problems).toEqual([]);
});
