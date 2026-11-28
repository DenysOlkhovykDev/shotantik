import { Page } from "@playwright/test";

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
      const scale = 1;

      for (let i = 0; i < frames / scale; i++) {
        time += step * scale;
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
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();

  if (!box) {
    throw new Error("Canvas is not visible");
  }

  const gameWidth = 720;
  const gameHeight = 1280;

  const scaleX = box.width / gameWidth;
  const scaleY = box.height / gameHeight;

  await page.mouse.click(box.x + x * scaleX, box.y + y * scaleY);
}

export async function swipeCanvas(
  page: Page,
  xStart: number,
  yStart: number,
  xFinish: number,
  yFinish: number,
) {
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();

  if (!box) {
    throw new Error("Canvas is not visible");
  }

  const gameWidth = 720;
  const gameHeight = 1280;

  const scaleX = box.width / gameWidth;
  const scaleY = box.height / gameHeight;

  await page.mouse.move(box.x + xStart * scaleX, box.y + yStart * scaleY);
  await page.mouse.down();

  await page.mouse.move(box.x + xFinish * scaleX, box.y + yFinish * scaleY, {
    steps: 10,
  });
}

export async function zoomCanvas(
  page: Page,
  x: number,
  y: number,
  scale: number,
) {
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();

  if (!box) {
    throw new Error("Canvas is not visible");
  }

  const gameWidth = 720;
  const gameHeight = 1280;

  const scaleX = box.width / gameWidth;
  const scaleY = box.height / gameHeight;

  const centerX = box.x + x * scaleX;
  const centerY = box.y + y * scaleY;

  const distance = 50;
  const startDistance = distance;
  const endDistance = distance * scale;

  const client = await page.context().newCDPSession(page);

  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: centerX - startDistance, y: centerY },
      { x: centerX + startDistance, y: centerY },
    ],
  });

  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [
      { x: centerX - endDistance, y: centerY },
      { x: centerX + endDistance, y: centerY },
    ],
  });

  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });

  await client.detach();
}

export async function scrollCanvas(
  page: Page,
  x: number,
  y: number,
  deltaY: number,
  steps = 10,
) {
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();

  if (!box) {
    throw new Error("Canvas is not visible");
  }

  const gameWidth = 720;
  const gameHeight = 1280;

  const scaleX = box.width / gameWidth;
  const scaleY = box.height / gameHeight;

  await page.mouse.move(box.x + x * scaleX, box.y + y * scaleY);

  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, deltaY / steps);
  }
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
