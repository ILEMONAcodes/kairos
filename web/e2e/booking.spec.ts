import { expect, test } from "@playwright/test";

/** A day a week from now, as Lagos sees it (YYYY-MM-DD). */
function lagosDayFromNow(days: number): string {
  const when = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(when);
}

test("a visitor books an inspection from the homepage", async ({ page }) => {
  let posts = 0;
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/api/v1/inspections")) posts += 1;
  });

  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);

  const form = page.locator("#inspection");
  await form.scrollIntoViewIfNeeded();

  // Submitting empty shows the form's own field errors and sends nothing.
  await form.getByRole("button", { name: "Book an inspection" }).click();
  await expect(form.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
  await expect(form.getByLabel("Phone number")).toHaveAccessibleDescription("Enter your phone number");
  expect(posts).toBe(0);

  await form.getByLabel("Full name").fill("Ada Okafor");
  await form.getByLabel("Phone number").fill("0803 123 4567");
  await form.getByLabel("Estate").selectOption("abike-garden");
  await form.getByLabel("Preferred day").fill(lagosDayFromNow(7));

  const response = page.waitForResponse(
    (r) => r.url().endsWith("/api/v1/inspections") && r.request().method() === "POST",
  );
  await form.getByRole("button", { name: "Book an inspection" }).click();
  const res = await response;
  expect(res.status()).toBe(201);
  expect(posts).toBe(1);
  expect((await res.json()).id).toMatch(/^[0-9a-f-]{36}$/);

  const heading = form.getByRole("heading", { name: "Inspection requested" });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await expect(form.getByRole("status")).toContainText("We will call you to confirm");

  // "Book another visit" brings back an empty form with focus on the name.
  await form.getByRole("button", { name: "Book another visit" }).click();
  await expect(form.getByLabel("Full name")).toBeFocused();
  await expect(form.getByLabel("Full name")).toHaveValue("");
});

test("the PrimeCity card opens its own page", async ({ page }) => {
  await page.goto("/");
  const card = page.locator('a[href="/estates/primecity-ilorin"]').first();
  await card.scrollIntoViewIfNeeded();
  await card.click();

  // After a client navigation the homepage stays in the DOM, hidden, so the
  // checks use roles, which skip hidden elements.
  await expect(page).toHaveURL(/\/estates\/primecity-ilorin$/);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText("PrimeCity Ilorin");
  await expect(h1).toHaveCount(1);
  // The booking form on this page starts on PrimeCity.
  await expect(page.getByRole("combobox", { name: "Estate" })).toHaveValue("primecity-ilorin");
});

test("an estate without a page is not indexed", async ({ page }) => {
  await page.goto("/estates/abike-garden");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  await expect(page.locator("#estate")).toHaveCount(0);
});

test("the press section links to each article, under a banner of the papers' logos", async ({ page }) => {
  await page.goto("/");
  const press = page.locator("#press");
  await press.scrollIntoViewIfNeeded();
  await expect(press.getByRole("heading", { level: 2, name: "In the press" })).toBeVisible();
  const papers = ["Vanguard", "BusinessDay", "Leadership", "Blueprint", "Housing TV Africa"];

  // The banner: one list of logos for screen readers (the moving copies are hidden).
  const logos = press.getByRole("list", { name: "Featured in" });
  for (const paper of papers) {
    const loaded = await logos
      .getByRole("img", { name: paper, exact: true })
      .evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth > 0));
    expect(loaded).toBe(true);
  }
  // Tapping the banner pauses it and tapping again plays it.
  const track = press.locator(".marquee-track");
  const state = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
  expect(await state()).toBe("running");
  await press.locator(".press-band").tap();
  expect(await state()).toBe("paused");
  await press.locator(".press-band").tap();
  expect(await state()).toBe("running");

  // The cards: each whole card is one link to its article, named from the paper's tag.
  const links = press.getByRole("link");
  await expect(links).toHaveCount(papers.length);
  for (const [i, paper] of papers.entries()) {
    await expect(links.nth(i)).toHaveAttribute("href", /^https:\/\/[^/]+\/.+/);
    await expect(links.nth(i)).toHaveAccessibleName(new RegExp(`^${paper} `));
  }
});
