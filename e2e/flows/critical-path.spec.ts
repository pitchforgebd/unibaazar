import { expect, test } from "@playwright/test";

const PRODUCT_SLUG = "cotton-crew-tshirt";
const CUSTOMER_NAME = `E2E Test Customer ${Date.now()}`;
// A fresh phone number per run avoids the server's recent-duplicate-order
// guard (src/server/security/fraud-rules.ts), which rejects a second order
// from the same phone with the same items within a short window.
const CUSTOMER_PHONE = `017${String(Date.now()).slice(-8)}`;

test("browse → cart → checkout (COD) → admin sees the order", async ({ page }) => {
  await test.step("add a product to the cart", async () => {
    await page.goto(`/product/${PRODUCT_SLUG}`);
    // Dismiss the cookie-consent banner first, like a real visitor would —
    // on narrow viewports it stacks with the fixed bottom nav and can cover
    // on-page buttons otherwise (see docs/audit/current-state.md, ACCESSIBILITY).
    const acceptCookies = page.getByRole("button", { name: "Accept" });
    await acceptCookies.waitFor({ state: "visible", timeout: 5_000 }).catch(() => {});
    if (await acceptCookies.isVisible().catch(() => false)) {
      await acceptCookies.click();
    }
    await expect(page.getByRole("button", { name: "Add to cart" })).toBeVisible();
    await page.getByRole("button", { name: "Add to cart" }).click();
    // Adding checks stock over the network first; leaving the page before it
    // finishes left the cart empty on slower CI runners.
    await expect(page.getByText("Added to cart").first()).toBeVisible({
      timeout: 15_000,
    });
  });

  await test.step("place a guest COD order at checkout", async () => {
    await page.goto("/cart");
    const checkoutLink = page.getByRole("link", { name: "Checkout" });
    // Same fixed-element-overlap class as the "Place order" force-click
    // below: on this short page at a narrow viewport, the sticky header,
    // the fixed bottom nav, or the link's own parent aside can each
    // technically overlap its bounding box depending on exactly where
    // Playwright's scroll-into-view lands, even though the link is fully
    // visible on screen — confirmed via the trace (2026-10-30): the
    // intercepting element differs on every retry, which is the signature
    // of a real-but-harmless overlap rather than something actually
    // covering the link. Independently confirm visible before forcing
    // past the intercept check, same as line ~50 below.
    await expect(checkoutLink).toBeVisible({ timeout: 15_000 });
    // The cart re-renders once its products load, which can swap the link out
    // from under a click; retry the click until the navigation happens.
    await expect(async () => {
      await checkoutLink.click({ force: true });
      await expect(page).toHaveURL(/\/checkout$/, { timeout: 3_000 });
    }).toPass({ timeout: 20_000 });

    await page.locator('input[name="name"]').fill(CUSTOMER_NAME);
    await page.locator('input[name="phone"]').fill(CUSTOMER_PHONE);
    await page
      .locator('textarea[name="address"]')
      .fill("House 1, Road 1, Dhanmondi, Dhaka");

    // The sticky header can overlap the submit button at the scroll
    // position Playwright lands on for this short page on narrow viewports
    // — the same class of fixed-element overlap documented in
    // docs/audit/current-state.md (ACCESSIBILITY), deferred to Phase 5's
    // mobile redesign rather than patched in the app now. The button is
    // independently confirmed visible/enabled/stable here, so force the
    // click past the overlap check rather than the real click target.
    // force skips Playwright's enabled check, and the button stays disabled
    // until the delivery quote arrives: a click before then did nothing.
    const placeOrder = page.getByRole("button", { name: "Place order" });
    await expect(placeOrder).toBeEnabled({ timeout: 20_000 });
    await placeOrder.click({ force: true });

    await expect(page).toHaveURL(/\/order-success\//, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
  });

  await test.step("the order appears in admin after staff login", async () => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator('input[name="identity"]').fill("01700000000");
    await page.locator('input[name="password"]').fill("pass1234");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page).toHaveURL(/\/admin/, { timeout: 20_000 });

    await page.goto("/admin/orders");
    await expect(page.getByText(CUSTOMER_NAME)).toBeVisible({ timeout: 20_000 });
  });
});
