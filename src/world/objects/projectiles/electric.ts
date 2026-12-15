import { Graphics, Sprite } from "pixi.js";

import { Projectile } from "./projectile";

import {
  generateTextureFromOrigin,
  makeCircle,
  makeStar,
} from "@utils/basic-graphic";
import { getRadialPoint } from "@utils/basic-geometry";

export class Electric extends Projectile {
  private static spark = {
    cyan: "#1cb7ff",
    lightBlue: "#008cff",
    darkBlue: "#0022ff",
    blue: "#004de8",
    gray: "#a0a0a2",
  };

  private sparkFrame = 0;

  size = 10;

  private temp = 0;

  constructor() {
    super();

    this.draw();
  }

  protected draw() {
    this.createBaseTexture();

    const base = new Sprite(Electric.baseTexture);
    this.addChild(base);
  }

  private createBaseTexture() {
    if (Electric.baseTexture) return;

    const baseGraphics = new Graphics();

    baseGraphics.circle(0, 0, 10).fill("#0033ff");

    Electric.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  public reset() {
    super.reset();

    this.sparkFrame = 0;
    this.temp = 0;
    this.size = 10;
  }

  public afterStopActivity() {
    if (this.sparkFrame >= 6) {
      return false;
    }

    this.removeChildren().forEach((child) => child.destroy());

    const graphics = new Graphics();

    if (this.sparkFrame === 0) {
      this.size = 20;
      makeStar(graphics, 8, 5, 12, Electric.spark.cyan, 0);
      makeCircle(0, 0, graphics, 4, Electric.spark.darkBlue, false);
    } else if (this.sparkFrame === 1) {
      makeStar(graphics, 8, 13, 25, Electric.spark.cyan, 0);

      makeCircle(0, 0, graphics, 15, Electric.spark.lightBlue, false);
      makeCircle(-12, -12, graphics, 6, Electric.spark.lightBlue, false);
      makeCircle(12, -12, graphics, 6, Electric.spark.lightBlue, false);
      makeCircle(-12, 12, graphics, 6, Electric.spark.lightBlue, false);
      makeCircle(12, 12, graphics, 6, Electric.spark.lightBlue, false);

      makeCircle(0, 0, graphics, 9, Electric.spark.cyan, false);
    } else if (this.sparkFrame === 2) {
      makeStar(graphics, 12, 24, 34, Electric.spark.cyan, 0);
      graphics.rotation += Math.PI / 6;
      makeStar(graphics, 12, 12, 43, Electric.spark.cyan, 0);

      for (let i = 0; i < 9; i++) {
        const { x, y } = getRadialPoint(i, 9, 18);

        makeCircle(
          x,
          y,
          graphics,
          32 * (0.35 + Math.sin(i * 2) * 0.08),
          i % 2 === 0 ? Electric.spark.lightBlue : Electric.spark.blue,
          false,
        );
      }
      makeCircle(0, 0, graphics, 18, Electric.spark.lightBlue, false);

      makeCircle(0, 0, graphics, 16, Electric.spark.cyan, false);
      makeCircle(0, 0, graphics, 11, Electric.spark.lightBlue, false);
    } else if (this.sparkFrame === 3) {
      for (let i = 0; i < 10; i++) {
        const { x, y } = getRadialPoint(i, 10, 25);

        makeCircle(
          x,
          y,
          graphics,
          i % 2 === 0 ? 10 : 7,
          i % 2 === 0 ? Electric.spark.lightBlue : Electric.spark.cyan,
          false,
        );
      }

      makeCircle(0, 0, graphics, 13, Electric.spark.gray, false);
    } else if (this.sparkFrame === 4) {
      makeCircle(-35, -20, graphics, 5, Electric.spark.cyan, false);
      makeCircle(30, -30, graphics, 7, Electric.spark.lightBlue, false);
      makeCircle(42, 15, graphics, 5, Electric.spark.cyan, false);
      makeCircle(-20, 35, graphics, 6, Electric.spark.lightBlue, false);
      makeCircle(5, -42, graphics, 4, Electric.spark.cyan, false);
      makeCircle(-43, 12, graphics, 4, Electric.spark.lightBlue, false);
    } else if (this.sparkFrame === 5) {
      makeCircle(-48, -30, graphics, 3, Electric.spark.lightBlue, false);
      makeCircle(42, -35, graphics, 3, Electric.spark.lightBlue, false);
      makeCircle(55, 15, graphics, 2, Electric.spark.cyan, false);
      makeCircle(-30, 45, graphics, 3, Electric.spark.lightBlue, false);
      makeCircle(15, 50, graphics, 2, Electric.spark.cyan, false);
    }

    this.addChild(graphics);

    this.temp++;
    if (this.temp >= 3) {
      this.sparkFrame++;
      this.temp = 0;
    }

    return true;
  }
}
