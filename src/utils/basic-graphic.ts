import { Graphics, Container, Rectangle, Texture } from "pixi.js";

import { app } from "@app-context";

export function generateTextureFromOrigin(target: Container) {
  const bounds = target.getLocalBounds();

  const left = Math.floor(bounds.minX);
  const top = Math.floor(bounds.minY);
  const right = Math.ceil(bounds.maxX);
  const bottom = Math.ceil(bounds.maxY);
  const width = Math.max(right - left, 1);
  const height = Math.max(bottom - top, 1);

  return app.renderer.generateTexture({
    target,
    frame: new Rectangle(left, top, width, height),
    defaultAnchor: {
      x: -left / width,
      y: -top / height,
    },
  });
}

export function makeBasicCircle(
  graphic: Graphics,
  size: number,
  color: string,
  isStroke: boolean,
) {
  makeCircle(0, 0, graphic, size, color, isStroke);
}

export function makeCircle(
  x: number,
  y: number,
  graphic: Graphics,
  size: number,
  color: string,
  isStroke: boolean,
) {
  graphic.circle(x, y, size);
  if (isStroke) {
    graphic.stroke({ width: 3, color: "#000000" });
  }
  graphic.fill(color);
}

export function makeGear(
  graphics: Graphics,
  teeth: number,
  innerRadius: number,
  outerRadius: number,
  baseColor: string,
  strokeWidth: number,
  centerRadius: number,
  centerColor: string,
) {
  const angleOffset = Math.PI / 10.5;

  const points: number[] = [];

  for (let i = 0; i < teeth; i++) {
    const baseAngle = (i / teeth) * Math.PI * 2;

    const step = (Math.PI * 2) / teeth;

    let angle = baseAngle;
    points.push(
      Math.cos(angle + angleOffset) * outerRadius,
      Math.sin(angle + angleOffset) * outerRadius,
    );

    angle = baseAngle + step * 0.3;
    points.push(
      Math.cos(angle + angleOffset) * outerRadius,
      Math.sin(angle + angleOffset) * outerRadius,
    );

    angle = baseAngle + step * 0.65;
    points.push(
      Math.cos(angle + angleOffset) * innerRadius,
      Math.sin(angle + angleOffset) * innerRadius,
    );
  }

  graphics
    .poly(points)
    .fill(baseColor)
    .stroke({ width: strokeWidth, color: "#000000" });

  graphics.circle(0, 0, centerRadius).fill(centerColor);
}

export function makeBrighterColor(color: string, variation: number): string {
  const value = parseInt(color.slice(1), 16);

  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;

  const newR = Math.max(0, Math.min(255, r + variation));
  const newG = Math.max(0, Math.min(255, g + variation));
  const newB = Math.max(0, Math.min(255, b + variation));

  return `#${((newR << 16) | (newG << 8) | newB)
    .toString(16)
    .padStart(6, "0")}`;
}

export function generateHexTexture(size: number) {
  const graphics = new Graphics();

  drawHex(graphics, 0, 0, size);
  graphics.fill({ color: "#ffffff" });

  return app.renderer.generateTexture(graphics);
}

export function generateDoubleHexTexture(size: number) {
  const graphics = new Graphics();

  drawHex(graphics, 0, 0, size);
  graphics.fill({ color: "#f7f7f7" });
  drawHex(graphics, 0, 0, size - size / 3);
  graphics.fill({ color: "#ffffff" });

  return app.renderer.generateTexture(graphics);
}

export function drawHex(
  graphic: Graphics,
  x: number,
  y: number,
  radius: number,
) {
  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;

    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;

    if (i === 0) {
      graphic.moveTo(px, py);
    } else {
      graphic.lineTo(px, py);
    }
  }

  graphic.closePath();
}

export function makeStar(
  graphics: Graphics,
  peaks: number,
  innerRadius: number,
  outerRadius: number,
  baseColor: string,
  strokeWidth: number,
) {
  const points: number[] = [];

  for (let i = 0; i < peaks; i++) {
    const baseAngle = (i / peaks) * Math.PI * 2;

    const step = (Math.PI * 2) / peaks;

    let angle = baseAngle;
    points.push(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);

    angle = baseAngle + step * 0.3;
    points.push(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
  }

  graphics
    .poly(points)
    .fill(baseColor)
    .stroke({ width: strokeWidth, color: "#000000" });
}

export function extractObjectOutline(container: Container): Texture {
  const bounds = container.getLocalBounds();

  const left = Math.floor(bounds.minX);
  const top = Math.floor(bounds.minY);

  const width = Math.max(Math.ceil(bounds.maxX) - left, 1);
  const height = Math.max(Math.ceil(bounds.maxY) - top, 1);

  const canvas = app.renderer.extract.canvas({
    target: container,
    frame: new Rectangle(left, top, width, height),
    resolution: 1,
  });
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not get canvas context");
  }

  const imageData = context.getImageData(0, 0, width, height);
  const pixels = imageData.data;

  const originalPixels = new Uint8ClampedArray(pixels);

  const isTransparent = (x: number, y: number): boolean => {
    if (x < 0 || x >= width || y < 0 || y >= height) {
      return true;
    }

    const index = (y * width + x) * 4;
    return originalPixels[index + 3] < 64;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;

      if (isTransparent(x, y)) continue;

      const hasTransparentNeighbor =
        isTransparent(x - 1, y) ||
        isTransparent(x + 1, y) ||
        isTransparent(x, y - 1) ||
        isTransparent(x, y + 1);

      if (hasTransparentNeighbor) {
        pixels[index] = 0;
        pixels[index + 1] = 0;
        pixels[index + 2] = 0;
        pixels[index + 3] = 255;
      } else {
        pixels[index] = 0;
        pixels[index + 1] = 0;
        pixels[index + 2] = 0;
        pixels[index + 3] = 0;
      }
    }
  }

  context.putImageData(imageData, 0, 0);

  return new Texture({
    source: Texture.from(canvas).source,
    defaultAnchor: {
      x: -left / width,
      y: -top / height,
    },
  });
}
