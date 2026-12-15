import { Graphics, Sprite } from "pixi.js";

import { Projectile } from "./projectile";

import { generateTextureFromOrigin } from "@utils/basic-graphic";

export class Bullet extends Projectile {
  size = 10;

  constructor() {
    super();

    this.draw();
  }

  protected draw() {
    this.createBaseTexture();

    const base = new Sprite(Bullet.baseTexture);
    this.addChild(base);
  }

  private createBaseTexture() {
    if (Bullet.baseTexture) return;

    const baseGraphics = new Graphics();

    baseGraphics.circle(0, 0, 10).fill("#000000");

    Bullet.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  public reset() {
    super.reset();
  }

  public afterStopActivity() {
    return false;
  }
}
