import { test, expect } from "@playwright/test";

import {
  testSettings,
  initGame,
  setGameReady,
  skipFrames,
  swipeCanvas,
  zoomCanvas,
  zoomCanvasByWheel,
} from "@test-infra/test-infra";

import { getGameScreenCenter } from "@utils/ui-config";

const testName = "camera-moving";

test(testName, async ({ page }) => {
  await initGame(page, testName);

  await setGameReady(page);

  await skipFrames(page, 0);

  await zoomCanvasByWheel(page, 360, 640, 0.5);
  await skipFrames(page, 10);

  await zoomCanvas(page, 360, 640, 2);
  await skipFrames(page, 10);

  await swipeCanvas(
    page,
    getGameScreenCenter().x + 350,
    getGameScreenCenter().y + 50,
    getGameScreenCenter().x - 350,
    getGameScreenCenter().y + 50,
  );

  await skipFrames(page, 10);

  const screenshot = await page.locator("canvas").screenshot();

  expect(screenshot).toMatchSnapshot(testName + ".png", testSettings);
});
