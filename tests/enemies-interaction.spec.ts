import { test, expect } from "@playwright/test";

import {
  testSettings,
  skipFrames,
  initGame,
  setGameReady,
  clickCanvas,
} from "@test-infra/test-infra";
import { getGameScreenCenter, getShootingButtonPosition } from "@ui-config";

const testName = "enemies-interaction";

test(testName, async ({ page }) => {
  await initGame(page, testName);

  await setGameReady(page);

  await skipFrames(page, 0);

  await clickCanvas(
    page,
    getGameScreenCenter().x,
    getGameScreenCenter().y - 100,
  );

  await skipFrames(page, 2);

  await clickCanvas(
    page,
    getShootingButtonPosition().x - 50,
    getShootingButtonPosition().y,
  );

  await skipFrames(page, 2);

  await clickCanvas(page, getGameScreenCenter().x - 200, 100);

  await skipFrames(page, 47);

  const screenshot = await page.locator("canvas").screenshot();

  expect(screenshot).toMatchSnapshot(testName + ".png", testSettings);
});
