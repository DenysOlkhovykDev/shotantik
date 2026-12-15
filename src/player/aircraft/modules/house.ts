import { Graphics, Sprite } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";

import {
  generateTextureFromOrigin,
  makeBasicCircle,
} from "@utils/basic-graphic";
import { getRadialPoint } from "@utils/basic-geometry";

export class House extends Module {
  static readonly moduleConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 17,

    inventorySize: 5,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 30,

    baseGraphicalSize: 25,

    minRoadLength: 120,
    maxRoadLength: 200,

    maxHealth: 20,
  };

  static constructionRecipe = [
    { resourceName: "Organic", amount: 1 },
    { resourceName: "Water", amount: 5 },
  ];

  private static antennasParams = {
    totalAmount: 3,
    angleOffset: Math.PI / 4,
    color: "#000000",
  };

  private static baseParams = {
    baseColor: "#72ac4a",
    centerColor: "#5b8937",
  };

  // contentContainer
  // ├── antennasGraphics
  // ├── baseGraphics

  private antennasGraphics: Graphics[] = [];

  private antennasState = { currentAmount: 3 };

  private houseState = {
    growingDirection: 1,
    size: 1,
    changeSizeDelay: 300,
  };

  constructor(x: number, y: number, isDecorative = false, health?: number) {
    super(x, y, "House", isDecorative, health);
    this.draw();
  }

  protected draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    this.makeAntennas();

    this.createBaseTexture();

    const base = new Sprite(House.baseTexture);
    this.contentContainer.addChild(base);
  }

  private makeAntennas() {
    for (let i = 0; i < this.antennasState.currentAmount; i++) {
      this.antennasGraphics[i] = new Graphics();

      const { angle } = getRadialPoint(i, House.antennasParams.totalAmount, 1);

      const cos = Math.cos(angle + House.antennasParams.angleOffset);
      const sin = Math.sin(angle + House.antennasParams.angleOffset);

      const x1 = cos * (House.moduleConfig.baseGraphicalSize - 5);
      const y1 = sin * (House.moduleConfig.baseGraphicalSize - 5);

      const x2 = cos * (House.moduleConfig.baseGraphicalSize + 18);
      const y2 = sin * (House.moduleConfig.baseGraphicalSize + 18);

      this.antennasGraphics[i]
        .moveTo(x1, y1)
        .lineTo(x2, y2)
        .stroke({ width: 4, color: House.antennasParams.color })
        .circle(x2, y2, 4)
        .fill(House.antennasParams.color);

      this.contentContainer.addChild(this.antennasGraphics[i]);
    }
  }

  private createBaseTexture() {
    if (House.baseTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      House.moduleConfig.baseGraphicalSize,
      House.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      House.moduleConfig.baseGraphicalSize - 18,
      House.baseParams.centerColor,
      false,
    );

    House.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  private updateAntennasVisibility() {
    for (let i = 0; i < this.antennasGraphics.length; i++) {
      this.antennasGraphics[i].visible = i < this.antennasState.currentAmount;
    }
  }

  animation(delta: number) {
    if (this.houseState.changeSizeDelay <= 0) {
      this.houseState.size += 0.01 * delta * this.houseState.growingDirection;
      if (this.houseState.size > 1.1) {
        this.houseState.growingDirection = -1;
        // this.antennasParams.currentAmount--;
        // this.updateAntennasVisibility();
      }
      if (this.houseState.size <= 1) {
        this.houseState.growingDirection = 1;
        this.houseState.changeSizeDelay = 300;
      }

      this.contentContainer.scale.set(this.houseState.size);
    } else {
      this.houseState.changeSizeDelay -= delta;
    }
  }
}
