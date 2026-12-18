import { Graphics, Sprite } from "pixi.js";

import { Projectile } from "./projectile";

import { generateTextureFromOrigin } from "@utils/basic-graphic";

export class Mine extends Projectile {
  size = 10;

  constructor() {
    super();

    this.draw();
  }

  protected draw() {
    this.createBaseTexture();

    const base = new Sprite(Mine.baseTexture);
    this.addChild(base);
  }

  private createBaseTexture() {
    if (Mine.baseTexture) return;

    const baseGraphics = new Graphics();

    baseGraphics.circle(0, 0, 10).fill("#000000");

    baseGraphics
      .moveTo(-10, -10)
      .lineTo(10, 10)
      .moveTo(10, -10)
      .lineTo(-10, 10)
      .stroke({ width: 4, color: "#000000" });

    Mine.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  public reset() {
    super.reset();
  }

  public afterStopActivity() {
    return true;
  }
}
