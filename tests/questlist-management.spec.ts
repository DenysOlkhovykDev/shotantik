import { test, expect } from "@playwright/test";

import {
  testSettings,
  clickCanvas,
  initGame,
  setGameReady,
  skipFrames,
} from "@test-infra/test-infra";

import { getQuestListButtonPosition } from "@utils/ui-config";

const testName = "questlist-management";

test(testName, async ({ page }) => {
  await initGame(page, testName);

  await setGameReady(page);

  await skipFrames(page, 0);

  await clickCanvas(
    page,
    getQuestListButtonPosition().x,
    getQuestListButtonPosition().y,
  );

  await skipFrames(page, 2);

  const screenshot = await page.locator("canvas").screenshot();

  expect(screenshot).toMatchSnapshot(testName + ".png", testSettings);
});
