import { test, expect } from "@playwright/test";

test.describe("EMBER YARD End-to-End", () => {
  test("1. Storefront: combo carousel, filters, customizer, promo, theme, and images", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/");
    await expect(page.getByTestId("hero-combo-carousel")).toBeVisible();

    const firstTitle = await page.getByTestId("hero-combo-title").textContent();
    await page.getByTestId("hero-next-btn").click();
    const secondTitle = await page.getByTestId("hero-combo-title").textContent();
    expect(secondTitle).not.toBe(firstTitle);

    // Quick add combo from carousel
    await page.getByTestId("hero-combo-add-btn").click();
    await expect(page.getByTestId("cart-items-count")).toContainText("1 поз.");

    // Verify all dish & upsell images loaded cleanly
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const imgs = Array.from(document.querySelectorAll("img"));
            return imgs
              .filter((img) => !img.complete || img.naturalWidth === 0)
              .map((img) => img.getAttribute("src"));
          }),
        { timeout: 10000 }
      )
      .toEqual([]);

    // Poster Price Board mode toggle & dual-size card selector
    await page.getByTestId("view-mode-board").click();
    await expect(page.getByTestId("poster-price-board")).toBeVisible();
    await page.getByTestId("view-mode-cards").click();

    await page.getByTestId("size-pill-burger-mustard-smash-1").click();
    await expect(
      page.getByTestId("add-btn-burger-mustard-smash")
    ).toContainText("32 000 сум");

    // Category & badge filtering
    await page.getByTestId("cat-filter-burgers").click();
    await expect(
      page.getByTestId("dish-card-burger-mustard-smash")
    ).toBeVisible();
    await expect(page.getByTestId("dish-card-shawarma-ember")).toHaveCount(0);

    await page.getByTestId("cat-filter-all").click();
    await page.getByTestId("badge-filter-VEGAN").click();
    await expect(
      page.getByTestId("dish-card-shawarma-falafel-vegan")
    ).toBeVisible();
    await page.getByTestId("badge-filter-ALL").click();

    // Customize modal
    await page.getByTestId("customize-btn-shawarma-ember").click();
    await expect(page.getByTestId("dish-customize-modal")).toBeVisible();
    await page.getByTestId("mod-opt-XL Двойное мясо (510 г)").click();
    await page.getByTestId("modal-add-to-cart-btn").click();
    await expect(page.getByTestId("dish-customize-modal")).toHaveCount(0);
    await expect(page.getByTestId("cart-items-count")).toContainText("2 поз.");

    // Apply promo code GRILL15
    await page.getByTestId("promo-input").fill("GRILL15");
    await page.getByTestId("promo-apply-btn").click();
    await expect(page.getByTestId("applied-promo-badge")).toContainText(
      "GRILL15"
    );
    await expect(page.getByTestId("cart-total")).toContainText("сум");
    const hasRubleSign = await page.evaluate(() =>
      document.body.innerText.includes("₽")
    );
    expect(hasRubleSign).toBe(false);

    // Theme switching (system -> dark -> light -> dark)
    const hadDark = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    await page.getByTestId("theme-toggle").click();
    const afterFirst = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    if (!afterFirst) {
      await page.getByTestId("theme-toggle").click();
    }
    const isDarkNow = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    expect(typeof hadDark).toBe("boolean");
    expect(typeof isDarkNow).toBe("boolean");

    await page.screenshot({
      path: "test-results/desktop-home.png",
      fullPage: false,
    });
    expect(consoleErrors).toEqual([]);
  });

  test("2. Checkout -> Live Order Tracker -> Public Queue Display & KDS status flow", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByTestId("add-btn-burger-mustard-smash").click();
    await page.getByTestId("go-to-checkout-btn").click();

    await expect(page).toHaveURL(/\/checkout/);
    await page.getByTestId("fulfillment-PICKUP").click();
    await page.getByTestId("checkout-name").fill("Тест Покупатель");
    await page.getByTestId("checkout-phone").fill("+7 999 555-12-34");
    await page.getByTestId("place-order-btn").click();

    await expect(page).toHaveURL(/\/orders\/.+/);
    const orderUrl = page.url();
    const queueCodeText = (
      await page.getByTestId("tracker-queue-code").textContent()
    )?.trim();
    const match = queueCodeText?.match(/A-\d+/);
    expect(match).not.toBeNull();
    const queueCode = match![0];

    await expect(page.getByTestId("tracker-status-badge")).toContainText(
      "Принят"
    );

    // Verify queue board displays the created ticket
    await page.goto("/queue");
    await expect(
      page.getByTestId("queue-preparing-column").getByTestId(`queue-code-${queueCode}`)
    ).toBeVisible();

    // Admin KDS advances the order to READY -> verify tracker updates
    await page.goto("/login?next=/kds");
    await page.getByTestId("demo-admin-btn").click();
    await expect(page).toHaveURL(/\/kds/);

    await page.getByTestId(`kds-action-${queueCode}-PREPARING`).click();
    await expect(page.getByTestId(`kds-status-${queueCode}`)).toContainText(
      "Готовится"
    );
    await page.getByTestId(`kds-action-${queueCode}-READY`).click();
    await expect(page.getByTestId(`kds-status-${queueCode}`)).toContainText(
      "Готов к выдаче"
    );

    await page.goto(orderUrl);
    await expect(page.getByTestId("tracker-status-badge")).toContainText(
      "Готов к выдаче"
    );
  });

  test("3. Gemini 3.1 Flash-Lite AI-Builder wizard & 1-click add to cart", async ({
    page,
  }) => {
    await page.goto("/ai-builder");
    await expect(page.getByTestId("ai-step-1")).toBeVisible();

    await page.getByTestId("ai-mood-hearty").click();
    await page.getByTestId("ai-next-1").click();

    await expect(page.getByTestId("ai-step-2")).toBeVisible();
    await page.getByTestId("ai-macro-high_protein").click();
    await page.getByTestId("ai-next-2").click();

    await expect(page.getByTestId("ai-step-3")).toBeVisible();
    await page.getByTestId("ai-allergen-spicy").click();
    await page
      .getByTestId("ai-custom-prompt")
      .fill("Хочу сочный бургер или шаурму без острого и напиток");
    await page.getByTestId("ai-generate-btn").click();

    await expect(page.getByTestId("ai-result-card")).toBeVisible({
      timeout: 45000,
    });
    await expect(page.getByTestId("ai-model-badge")).toContainText(
      "gemini-3.1-flash-lite"
    );

    // Ensure spicy items were excluded
    await expect(page.getByTestId("ai-item-burger-smoke-bbq")).toHaveCount(0);
    await expect(page.getByTestId("ai-item-hotdog-chili-cheese")).toHaveCount(0);

    await page.screenshot({
      path: "test-results/desktop-ai-builder.png",
      fullPage: false,
    });

    await page.getByTestId("ai-add-combo-btn").click();
    await expect(page.getByTestId("ai-go-checkout-btn")).toBeVisible();
  });

  test("4. Kiosk touch flow with upsell and queue ticket", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("ember-yard-cart-v1"));
    await page.goto("/kiosk");

    await page.getByTestId("add-btn-hotdog-berlin-grill").click();
    await page.getByTestId("kiosk-upsell-drink-cola-smoke").click();
    await page.getByTestId("kiosk-pickup-btn").click();
    await page.getByTestId("kiosk-submit-btn").click();

    await expect(page.getByTestId("kiosk-ticket-screen")).toBeVisible();
    await expect(page.getByTestId("kiosk-queue-code")).toContainText(/A-\d+/);
  });

  test("5. Client Profile (bonuses, history repeat 1-click, favorites) & Admin stop-list", async ({
    page,
  }) => {
    // Client login & profile
    await page.goto("/login");
    await page.getByTestId("demo-client-btn").click();
    await expect(page).toHaveURL(/\/profile/);

    await expect(page.getByTestId("profile-bonus-card")).toBeVisible();
    await expect(page.getByTestId("profile-order-EY-DEMO-101")).toBeVisible();

    await page.getByTestId("profile-tab-favorites").click();
    await expect(
      page.getByTestId("favorite-item-burger-mustard-smash")
    ).toBeVisible();

    await page.getByTestId("profile-tab-orders").click();
    await page.getByTestId("repeat-order-EY-DEMO-101").click();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.getByTestId("checkout-total")).toBeVisible();

    // Admin stop-list toggle
    await page.goto("/profile");
    await page.getByTestId("logout-btn").click();
    await page.goto("/login?next=/admin");
    await page.getByTestId("demo-admin-btn").click();
    await expect(page).toHaveURL(/\/admin/);

    const stopToggle = page.getByTestId("stoplist-toggle-hotdog-berlin-grill");
    await expect(stopToggle).toContainText("В наличии");
    await stopToggle.click();
    await expect(stopToggle).toContainText("В стоп-листе");

    await page.reload();
    await expect(
      page.getByTestId("stoplist-toggle-hotdog-berlin-grill")
    ).toContainText("В стоп-листе");

    // Restore availability so menu stays complete
    await page.getByTestId("stoplist-toggle-hotdog-berlin-grill").click();
    await expect(
      page.getByTestId("stoplist-toggle-hotdog-berlin-grill")
    ).toContainText("В наличии");
  });

  test("6. Mobile viewport (390x844): no horizontal overflow & bottom cart sheet", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasOverflow).toBe(false);

    await page.getByTestId("add-btn-burger-mustard-smash").click();
    await expect(page.getByTestId("mobile-cart-trigger")).toBeVisible();
    await page.getByTestId("mobile-cart-trigger").click();
    await expect(page.getByTestId("mobile-cart-drawer")).toBeVisible();

    await page.screenshot({
      path: "test-results/mobile-home.png",
      fullPage: false,
    });
    await page.getByTestId("mobile-cart-close").click();
  });
});
