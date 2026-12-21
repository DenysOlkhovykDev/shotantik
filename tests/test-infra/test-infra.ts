import { Page } from "@playwright/test";
import { gameScreen } from "@ui-config";

export const testSettings = {
  threshold: 0,
  maxDiffPixels: 50,
  maxDiffPixelRatio: 0.0005,
};

export async function setGameReady(page: Page) {
  await page.evaluate(() => {
    window.setIsGameReady(true);
  });
}

export async function skipFrames(page: Page, framesToSkip: number) {
  await page.evaluate(
    ({ frames, step }) => {
      const app = window.app;

      app.ticker.stop();

      window.setIsGameReady(true);

      let time = 0;

      for (let i = 0; i < frames; i++) {
        time += step;
        app.ticker.update(time);
      }
    },
    { frames: framesToSkip, step: 16.66 },
  );
}

export async function initGame(page: Page, query = "") {
  await page.goto(`http://localhost:5173/?scenario=${query}`);

  const canvas = page.locator("canvas");

  await canvas.waitFor({ state: "visible" });

  await page.waitForFunction(() => window.app !== undefined);
}

export async function takeCanvasSnapshot(page: Page) {
  return await page.locator("canvas").screenshot();
}

export async function clickCanvas(page: Page, x: number, y: number) {
  const position = await getCanvasCoordinates(page, x, y);

  await page.mouse.click(position.x, position.y);
}

export async function swipeCanvas(
  page: Page,
  xStart: number,
  yStart: number,
  xFinish: number,
  yFinish: number,
) {
  const start = await getCanvasCoordinates(page, xStart, yStart);
  const finish = await getCanvasCoordinates(page, xFinish, yFinish);

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();

  await page.mouse.move(finish.x, finish.y, {
    steps: 10,
  });
}

export async function zoomCanvas(
  page: Page,
  x: number,
  y: number,
  scale: number,
) {
  const center = await getCanvasCoordinates(page, x, y);

  const distance = 50;
  const startDistance = distance;
  const endDistance = distance * scale;

  const client = await page.context().newCDPSession(page);

  try {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [
        { x: center.x - startDistance, y: center.y },
        { x: center.x + startDistance, y: center.y },
      ],
    });

    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        { x: center.x - endDistance, y: center.y },
        { x: center.x + endDistance, y: center.y },
      ],
    });

    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  } finally {
    await client.detach();
  }
}

export async function scrollCanvas(
  page: Page,
  x: number,
  y: number,
  deltaY: number,
  steps = 10,
) {
  const position = await getCanvasCoordinates(page, x, y);

  await page.mouse.move(position.x, position.y);

  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, deltaY / steps);
  }
}

async function getCanvasCoordinates(page: Page, x: number, y: number) {
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();

  if (!box) {
    throw new Error("Canvas is not visible");
  }

  return {
    x: box.x + x * (box.width / gameScreen.width),
    y: box.y + y * (box.height / gameScreen.height),
  };
}

export async function zoomCanvasByWheel(
  page: Page,
  x: number,
  y: number,
  targetZoom: number,
  currentZoom = 1,
  zoomSpeed = 0.001,
) {
  const deltaY = -Math.log(targetZoom / currentZoom) / zoomSpeed;

  await scrollCanvas(page, x, y, deltaY, 20);
}
