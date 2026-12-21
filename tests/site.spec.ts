import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const tomorrow = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
const body = {
  type: "contact",
  name: "Test Visitor",
  email: "visitor@example.com",
  phone: "+9779800000000",
  subject: "Coaching inquiry",
  message: "Testing the request pathway.",
  website: "",
  consent: true,
  requestId: "b1b4b320-c005-4898-b833-fc7023580663",
};
test("public routes, real content and SEO work", async ({ page }) => {
  for (const route of [
    "/",
    "/about",
    "/services",
    "/services/workout-plan",
    "/services/diet-plan",
    "/services/personal-training",
    "/services/virtual-training",
    "/services/bodybuilding-prep",
    "/blog",
    "/contact",
    "/book-consultation",
    "/privacy",
    "/terms",
    "/disclaimer",
  ]) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  }
  await page.goto("/does-not-exist");
  await expect(
    page.getByRole("heading", { name: /wrong turn/i }),
  ).toBeVisible();
});
for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`responsive layouts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    for (const route of [
      "/",
      "/about",
      "/services",
      "/services/workout-plan",
      "/services/diet-plan",
      "/services/personal-training",
      "/services/virtual-training",
      "/services/bodybuilding-prep",
      "/blog/how-to-build-muscle-naturally",
      "/blog",
      "/contact",
      "/book-consultation",
    ]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const clippedHeadings = await page
        .locator("main h1,main h2,main h3")
        .evaluateAll((elements) =>
          elements
            .filter((el) => el.scrollWidth > el.clientWidth + 2)
            .map((el) => el.textContent),
        );
      expect(
        clippedHeadings,
        route + " has clipped headings at " + width,
      ).toEqual([]);
      const bounds = await page.evaluate(() => ({
        viewport: innerWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(
        bounds.document,
        `${route} overflows at ${width}`,
      ).toBeLessThanOrEqual(bounds.viewport);
    }
  });
}
test("mobile navigation, services dropdown, FAQ and sticky CTA work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Toggle service menu" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Virtual Training", exact: true })
    .click();
  await expect(page).toHaveURL(/services\/virtual-training/);
  await page.goto("/");
  const question = page.locator("summary").first();
  await question.click();
  await expect(page.locator("details").first()).toHaveAttribute("open", "");
  await expect(page.locator(".mobile-sticky-cta")).toBeVisible();
});
test("blog search, category filters and article table of contents work", async ({
  page,
}) => {
  await page.goto("/blog");
  await page
    .getByRole("searchbox", { name: "Search articles" })
    .fill("How to Build Muscle");
  await expect(page.locator(".blog-card")).toHaveCount(1);
  await page.getByRole("searchbox").fill("");
  await page.getByRole("button", { name: "Supplements", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "NO ARTICLES FOUND." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "All Articles", exact: true }).click();
  await expect(page.locator(".blog-card")).toHaveCount(5);
  await page.locator(".blog-card").first().click();
  await expect(page.locator(".article-toc a").first()).toBeVisible();
  await page.locator(".article-toc a").first().click();
  expect(new URL(page.url()).hash).not.toBe("");
});
test("consultation validates each step and reports delivery failures honestly", async ({
  page,
}) => {
  await page.goto("/book-consultation");
  await page.route("**/api/leads", (route) =>
    route.fulfill({
      status: 502,
      contentType: "application/json",
      body: JSON.stringify({
        error: "Email delivery is unavailable. Please try again.",
      }),
    }),
  );
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("This field is required.").first()).toBeVisible();
  await page.getByLabel("Full name", { exact: true }).fill("Test Visitor");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("visitor@example.com");
  await page.getByLabel("Phone or WhatsApp number").fill("+9779800000000");
  await page.getByLabel("Age (18+)").fill("28");
  await page.getByLabel("Country", { exact: true }).fill("Nepal");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "YOUR STARTING POINT." }),
  ).toBeVisible();
  await page.getByLabel("Current weight (kg)").fill("75");
  await page.getByLabel("Height (cm)").fill("175");
  await page.getByLabel("Training experience").selectOption("Beginner");
  await page
    .getByLabel("Current activity level")
    .selectOption("Moderately active");
  await page.getByLabel("Equipment access").selectOption("Full gym");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "YOUR STARTING POINT." }),
  ).toBeVisible();
  await expect(page.getByLabel("Target weight (kg)")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page.getByLabel("Target weight (kg)").fill("72");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByText("Select at least one goal.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Muscle building", { exact: true }).check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByLabel("Additional goals or challenges"),
  ).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Additional goals or challenges").fill("   ");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByLabel("Additional goals or challenges"),
  ).toHaveAttribute("aria-invalid", "true");
  await page
    .getByLabel("Additional goals or challenges")
    .fill("I work evenings.");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Preferred date").fill(tomorrow);
  await page.getByLabel("Preferred time").fill("10:00");
  await page.getByLabel("Your time zone").fill("Asia/Kathmandu");
  await page
    .getByLabel("Preferred communication method")
    .selectOption("WhatsApp");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Request My Free Consultation" })
    .click();
  await expect(page.locator('main [role="alert"]')).toContainText(
    "Email delivery is unavailable",
  );
  await expect(page).toHaveURL(/book-consultation/);
  await page.unroute("**/api/leads");
  await page.route("https://formsubmit.co/ajax/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "content-type,accept",
        "Access-Control-Allow-Methods": "POST,OPTIONS",
      },
      body: JSON.stringify({ success: "true" }),
    }),
  );
  await page.route("**/api/leads", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        delivery: "formsubmit",
        submission: {
          endpoint: "https://formsubmit.co/ajax/shreejanshrestha134@gmail.com",
          payload: {
            name: "Test Visitor",
            email: "visitor@example.com",
            Goals: "Muscle building",
          },
        },
      }),
    }),
  );
  await page
    .getByRole("button", { name: "Request My Free Consultation" })
    .click();
  await expect(page).toHaveURL(/thank-you\?type=consultation/);
  expect(new URL(page.url()).origin).toBe("http://127.0.0.1:3000");
});
test("contact form validation and integration success handling", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.locator('main [role="alert"]')).toContainText(
    "highlighted",
  );
  await page.getByLabel("Full name", { exact: true }).fill("Test Visitor");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("visitor@example.com");
  await page.getByLabel("Phone number", { exact: true }).fill("+9779800000000");
  await page.getByLabel("Subject", { exact: true }).fill("Coaching inquiry");
  await page
    .getByLabel("Message", { exact: true })
    .fill("I would like to discuss coaching.");
  await page.getByRole("checkbox").check();
  let accepted = false;
  let providerCalls = 0;
  await page.route("https://formsubmit.co/ajax/**", (route) => {
    if (route.request().method() === "POST") {
      providerCalls++;
      expect(route.request().postDataJSON().Message).toBe(
        "I would like to discuss coaching.",
      );
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "content-type,accept",
        "Access-Control-Allow-Methods": "POST,OPTIONS",
      },
      body: JSON.stringify({
        success: accepted ? "true" : "false",
        message: accepted ? "Submitted" : "Unable to submit",
      }),
    });
  });
  await page.route("**/api/leads", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: body.requestId,
        delivery: "formsubmit",
        submission: {
          endpoint: "https://formsubmit.co/ajax/shreejanshrestha134@gmail.com",
          payload: {
            name: "Test Visitor",
            email: "visitor@example.com",
            Message: "I would like to discuss coaching.",
          },
        },
        status: "awaiting_review",
      }),
    }),
  );
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.locator('main [role="alert"]')).toContainText(
    "Your request could not be sent",
  );
  await expect(page).toHaveURL(/contact$/);
  accepted = true;
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page).toHaveURL(/thank-you\?type=contact/);
  expect(new URL(page.url()).origin).toBe("http://127.0.0.1:3000");
  await expect(
    page.getByText(
      "Your request was accepted for delivery to Shreejan’s inbox.",
      { exact: false },
    ),
  ).toBeVisible();
  await expect(page.getByText(/saved request can be reviewed/)).toHaveCount(0);
  expect(providerCalls).toBe(2);
});
test("server validation, origin checks and private admin access are enforced", async ({
  request,
  page,
}) => {
  expect((await request.post("/api/leads", { data: body })).status()).toBe(403);
  expect(
    (
      await request.post("/api/leads", {
        headers: { Origin: "http://127.0.0.1:3000" },
        data: { ...body, email: "invalid" },
      })
    ).status(),
  ).toBe(422);
  expect((await request.get("/api/admin/export")).status()).toBe(401);
  expect(
    (
      await request.post("/api/admin/content", {
        headers: { Origin: "http://127.0.0.1:3000" },
        data: {},
      })
    ).status(),
  ).toBe(401);
  await page.goto("/admin");
  await expect(page).toHaveURL(/admin\/login/);
  await expect(
    page.getByRole("heading", { name: "COACH’S CORNER." }),
  ).toBeVisible();
});
test("primary pages have no serious accessibility violations", async ({
  page,
}) => {
  for (const route of [
    "/",
    "/book-consultation",
    "/contact",
    "/blog",
    "/admin/login",
  ]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => n.target),
      })),
      route,
    ).toEqual([]);
  }
});
test("sitemap, robots and social image are generated", async ({ request }) => {
  const map = await request.get("/sitemap.xml");
  expect(map.ok()).toBeTruthy();
  expect(await map.text()).toContain("services/bodybuilding-prep");
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /admin",
  );
  expect((await request.get("/opengraph-image")).ok()).toBeTruthy();
});

test("client comparisons load intact and support keyboard viewing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#transformations");
  const gallery = page.getByRole("region", { name: "Client transformations" });
  await expect(gallery.locator(".transformation-card")).toHaveCount(9);
  for (const image of await gallery.locator(".transformation-open img").all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((element) => (element as HTMLImageElement).decode());
    expect(
      await image.evaluate((element) => getComputedStyle(element).objectFit),
    ).toBe("contain");
  }

  const first = gallery.getByRole("button", {
    name: "View client progress 01",
    exact: true,
  });
  await first.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading")).toHaveText("Client progress 01");
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("heading")).toHaveText("Client progress 02");
  await dialog.getByRole("button", { name: "Previous comparison" }).click();
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByRole("heading")).toHaveText("Client progress 09");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(first).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await first.click();
  await dialog.getByRole("button", { name: "Close comparison" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: "REAL PEOPLE. REAL JOURNEYS." }),
  ).toHaveCount(0);
});
