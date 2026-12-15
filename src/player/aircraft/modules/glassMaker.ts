import { Graphics, Sprite } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";

import {
  generateTextureFromOrigin,
  makeBasicCircle,
  makeCircle,
} from "@utils/basic-graphic";

export class GlassMaker extends Module {
  static readonly moduleConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 12,

    inventorySize: 10,

    boundsCenter: { x: 15, y: 0 },
    boundsRadius: 35,

    baseGraphicalSize: 20,

    minRoadLength: 120,
    maxRoadLength: 200,

    maxHealth: 30,
  };

  static constructionRecipe = [
    { resourceName: "Organic", amount: 1 },
    { resourceName: "Water", amount: 2 },
    { resourceName: "Metal", amount: 3 },
  ];

  constructor(x: number, y: number, isDecorative = false, health?: number) {
    super(x, y, "GlassMaker", isDecorative, health);
    this.draw();
  }

  protected draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    this.createBaseTexture();

    const base = new Sprite(GlassMaker.baseTexture);
    this.contentContainer.addChild(base);
  }

  private createBaseTexture() {
    if (GlassMaker.baseTexture) return;

    const base = new Graphics();

    makeCircle(
      0 + 15,
      0,
      base,
      GlassMaker.moduleConfig.boundsRadius,
      "#beff74",
      false,
    );

    makeBasicCircle(
      base,
      GlassMaker.moduleConfig.baseGraphicalSize,
      "#74f6ff",
      true,
    );

    GlassMaker.baseTexture = generateTextureFromOrigin(base);
  }

  animation() {}
}
