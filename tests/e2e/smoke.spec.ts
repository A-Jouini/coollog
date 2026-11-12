import { expect, test } from "@playwright/test";

// P0 exit: the empty app renders in 3 languages, Arabic is RTL (E13.1).
const cases = [
  { path: "/fr", lang: "fr", dir: "ltr", text: "Louez de l'espace" },
  { path: "/en", lang: "en", dir: "ltr", text: "Rent cold-room space" },
  { path: "/ar", lang: "ar", dir: "rtl", text: "استأجر مساحة" },
];

for (const c of cases) {
  test(`renders ${c.lang} with dir=${c.dir}`, async ({ page }) => {
    await page.goto(c.path);
    await expect(page.locator("html")).toHaveAttribute("lang", c.lang);
    await expect(page.locator("html")).toHaveAttribute("dir", c.dir);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(c.text)).toBeVisible();
    await expect(page.getByTestId("example-price")).toContainText("65");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
}

test("root redirects to French", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/fr$/);
});

test("language switcher moves to Arabic", async ({ page }) => {
  await page.goto("/fr");
  await page.getByRole("link", { name: "العربية" }).click();
  await expect(page).toHaveURL(/\/ar$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("unknown page under /ar shows Arabic not-found text", async ({ page }) => {
  await page.goto("/ar/does-not-exist");
  await expect(page.getByRole("heading", { name: "الصفحة غير موجودة" })).toBeVisible();
});
