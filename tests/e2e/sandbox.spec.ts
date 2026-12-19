import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});
test("sandbox renders both battlefields, fixture inspector and development status", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Battlefield sandbox." }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "p1 battlefield" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "p2 battlefield" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Inspect Training Soul · Champion" })
    .first()
    .click();
  await expect(page.locator(".inspector")).toContainText("5,000");
  await expect(page.locator(".inspector")).toContainText("Evolution");
  await expect(page.getByText("Alpha v0.01.1", { exact: true })).toBeVisible();
});
test("Character attack progresses through optional responses and removes the loser", async ({
  page,
}) => {
  const opponent = page.getByRole("region", { name: "p2 battlefield" });
  await expect(opponent.locator(".character-slots .game-card")).toHaveCount(3);
  await page.getByRole("button", { name: "Declare attack ↗" }).first().click();
  await page
    .getByRole("button", { name: "Select target", exact: true })
    .click();
  await expect(page.getByRole("button", { name: /Counter ·/ })).toBeVisible();
  await page.getByRole("button", { name: "Pass response" }).click();
  await expect(page.getByRole("button", { name: /Block with/ })).toBeVisible();
  await page.getByRole("button", { name: "Pass response" }).click();
  await expect(opponent.locator(".character-slots .game-card")).toHaveCount(2);
  await expect(page.getByRole("log")).toContainText("5000 SP vs 3000 SP");
  await expect(page.getByRole("button", { name: "End turn →" })).toBeVisible();
});
test("Counter uses suspension and blocker redirects a player attack", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Declare attack ↗" }).first().click();
  await page
    .getByRole("button", { name: /Attack P2 · Soul Barrier handoff/ })
    .click();
  await page.getByRole("button", { name: /Counter ·/ }).click();
  await expect(page.getByRole("log")).toContainText(
    "Counter resolved without Reiatsu cost",
  );
  await page.getByRole("button", { name: /Block with Interception/ }).click();
  await expect(page.getByRole("log")).toContainText(
    "Block redirected attack without Reiatsu cost",
  );
  await expect(
    page
      .getByRole("region", { name: "p2 battlefield" })
      .locator(".reiatsu strong"),
  ).toHaveText("10/10");
});
test("Field evolution is mandatory, inherits generic bonus and costs two", async ({
  page,
}) => {
  await page.getByLabel("Load scenario").selectOption("fields");
  await page
    .getByRole("button", { name: "Inspect Reiōkyū · Parameter Fixture" })
    .click();
  await page
    .locator(".inspector")
    .getByRole("button", { name: "Play", exact: true })
    .click();
  const board = page.getByRole("region", { name: "p1 battlefield" });
  await expect(board.locator(".reiatsu strong")).toHaveText("8/10");
  await page
    .getByRole("button", { name: "Inspect Wahrwelt · Parameter Fixture" })
    .click();
  await page
    .locator(".inspector")
    .getByRole("button", { name: "Play", exact: true })
    .click();
  await expect(board.locator(".reiatsu strong")).toHaveText("6/10");
  await board
    .getByRole("button", { name: "Inspect Black Training Guard" })
    .click();
  await expect(page.locator(".inspector")).toContainText("3,000");
  await expect(page.locator(".inspector")).toContainText("black-inherited");
  await board
    .getByRole("button", { name: "Inspect Wahrwelt · Parameter Fixture" })
    .click();
  await expect(page.locator(".inspector")).toContainText("Source: Reiōkyū");
});
test("player attack pauses at the deferred Barrier handoff without changing Barriers", async ({
  page,
}) => {
  await page.getByLabel("Load scenario").selectOption("fields");
  const board = page.getByRole("region", { name: "p2 battlefield" });
  await expect(board.locator(".zone-counts")).toContainText("Barrier 5");
  await page.getByRole("button", { name: "Declare attack ↗" }).first().click();
  await page
    .getByRole("button", { name: /Attack P2 · Soul Barrier handoff/ })
    .click();
  await expect(page.getByText("M03 DEFERRED", { exact: true })).toBeVisible();
  await expect(board.locator(".zone-counts")).toContainText("Barrier 5");
  await expect(page.getByRole("button", { name: "End turn →" })).toHaveCount(0);
  await page.getByRole("button", { name: "DEBUG dismiss handoff" }).click();
  await expect(page.getByRole("button", { name: "End turn →" })).toBeVisible();
  await expect(board.locator(".zone-counts")).toContainText("Barrier 5");
});
test("database filters persist view and omit classifications on Spells", async ({
  page,
}) => {
  await page
    .getByRole("button", { name: "Card database", exact: true })
    .click();
  await page.getByLabel("Filter colour").selectOption("Neutral");
  await page.getByLabel("Filter type").selectOption("Field");
  await expect(page.getByText("4 fixture definitions")).toBeVisible();
  await page.getByRole("button", { name: "Inspect Garganta" }).click();
  await expect(
    page.locator(".inspector dt").filter({ hasText: "Attributes" }),
  ).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Card database." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Rules & status", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Future milestones" }),
  ).toBeVisible();
  await expect(page.getByText("Player vs AI")).toContainText("UNAVAILABLE");
});
test("debug overrides are explicit and validation errors are shown", async ({
  page,
}) => {
  await page.getByText("⌘ Debug controls", { exact: true }).click();
  await page.getByLabel("Debug Reiatsu").fill("-1");
  await page.getByRole("button", { name: "Set Reiatsu", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Debug Reiatsu must be 0–10",
  );
  await page.getByLabel("Debug Reiatsu").fill("0");
  await page.getByRole("button", { name: "Set Reiatsu", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.getByLabel("Debug fixture").selectOption("rookie");
  await page.getByRole("button", { name: "Insert fixture" }).click();
  await page.getByRole("checkbox", { name: "Show debug events" }).check();
  await expect(page.getByRole("log")).toContainText("DEBUG p1: insert");
});
test("desktop and narrow layouts stay within the viewport", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1600, height: 1100 });
  await page.screenshot({
    path: "test-results/sandbox-desktop.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
