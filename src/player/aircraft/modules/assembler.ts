import { Graphics, Sprite } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";

import {
  generateTextureFromOrigin,
  makeBasicCircle,
} from "@utils/basic-graphic";
import { getRadialPoint } from "@utils/basic-geometry";

export class Assembler extends Module {
  static moduleConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 32,

    inventorySize: 4,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 44,

    baseGraphicalSize: 40,

    minRoadLength: 120,
    maxRoadLength: 200,

    maxHealth: 30,
  };

  static constructionRecipe = [
    { resourceName: "Water", amount: 1 },
    { resourceName: "Organic", amount: 2 },
    { resourceName: "Metal", amount: 1 },
  ];

  static craftRecipe = {
    ingredients: [
      { resourceName: "Water", amount: 1 },
      { resourceName: "Metal", amount: 2 },
    ],
    result: "Truss",
    duration: 200,
  };

  private static manipulatorsParams = {
    amount: 3,
    jointRadius: 5,
    jointBorderWidth: 2,

    headWidth: 2,
    handWidth: 4,
    backgroundColor: "#000000",
    baseColor: "#ffe600",

    minRotation: 0,
    maxRotation: 0.2,
    speed: 0.01,
  };

  private static baseParams = {
    baseColor: "#bc9c56",
    centerColor: "#ebdc5d",
    square: {
      x: -25,
      y: -25,
      width: 50,
      height: 50,
      radius: 5,
      color: "#bc9c56",
    },
    grid: {
      gap: 11,
      length: 30,
      width: 4,
    },
  };

  // contentContainer
  // ├── manipulatorsGraphics
  // ├── baseGraphics

  private manipulatorsGraphics: Graphics[] = [];

  private manipulatorsPosition = {
    rotation: [0.1, 0.15, 0.2],
    direction: [1, 1, 1],
  };

  constructor(x: number, y: number, isDecorative = false, health?: number) {
    super(x, y, "Assembler", isDecorative, health);
    this.draw();

    this.priorityForTasks = 5;
    this.refreshTasks();
  }

  protected draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    this.createManipulators();

    this.createBaseTexture();

    const base = new Sprite(Assembler.baseTexture);
    this.contentContainer.addChild(base);
  }

  private createManipulators() {
    for (let i = 0; i < 3; i++) {
      this.manipulatorsGraphics[i] = new Graphics();

      const start = getRadialPoint(
        i * 6,
        3 * 6,
        Assembler.moduleConfig.baseGraphicalSize + 2,
      );
      const middle = getRadialPoint(
        i * 6 - 1,
        3 * 6,
        Assembler.moduleConfig.baseGraphicalSize + 11,
      );
      const end = getRadialPoint(
        i * 6 - 2,
        3 * 6,
        Assembler.moduleConfig.baseGraphicalSize + 10,
      );
      const head = getRadialPoint(
        i * 6 - 2,
        3 * 6,
        Assembler.moduleConfig.baseGraphicalSize,
      );

      this.manipulatorsGraphics[i].position.set(start.x, start.y);
      this.manipulatorsGraphics[i].pivot.set(start.x, start.y);

      this.manipulatorsGraphics[i]
        .moveTo(end.x, end.y)
        .lineTo(head.x, head.y)
        .stroke({
          width: Assembler.manipulatorsParams.headWidth,
          color: Assembler.manipulatorsParams.backgroundColor,
        });

      this.manipulatorsGraphics[i]
        .moveTo(start.x, start.y)
        .lineTo(middle.x, middle.y)
        .lineTo(end.x, end.y)
        .stroke({
          width: Assembler.manipulatorsParams.handWidth * 2,
          color: Assembler.manipulatorsParams.backgroundColor,
          cap: "round",
        });

      this.manipulatorsGraphics[i]
        .moveTo(start.x, start.y)
        .lineTo(middle.x, middle.y)
        .lineTo(end.x, end.y)
        .stroke({
          width: Assembler.manipulatorsParams.handWidth,
          color: Assembler.manipulatorsParams.baseColor,
          cap: "round",
        });

      this.manipulatorsGraphics[i]
        .circle(start.x, start.y, Assembler.manipulatorsParams.jointRadius)
        .fill(Assembler.manipulatorsParams.baseColor)
        .stroke({
          width: Assembler.manipulatorsParams.jointBorderWidth,
          color: Assembler.manipulatorsParams.backgroundColor,
        });

      this.manipulatorsGraphics[i]
        .circle(middle.x, middle.y, Assembler.manipulatorsParams.jointRadius)
        .fill(Assembler.manipulatorsParams.baseColor)
        .stroke({
          width: Assembler.manipulatorsParams.jointBorderWidth,
          color: Assembler.manipulatorsParams.backgroundColor,
        });

      this.manipulatorsGraphics[i].rotation =
        this.manipulatorsPosition.rotation[i];

      this.contentContainer.addChild(this.manipulatorsGraphics[i]);
    }
  }

  private createBaseTexture() {
    if (Assembler.baseTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      Assembler.moduleConfig.baseGraphicalSize,
      Assembler.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Assembler.moduleConfig.baseGraphicalSize - 6,
      Assembler.baseParams.centerColor,
      false,
    );

    baseGraphics
      .roundRect(
        Assembler.baseParams.square.x,
        Assembler.baseParams.square.y,
        Assembler.baseParams.square.width,
        Assembler.baseParams.square.height,
        Assembler.baseParams.square.radius,
      )
      .fill(Assembler.baseParams.square.color);

    baseGraphics
      .moveTo(-Assembler.baseParams.grid.gap, -Assembler.baseParams.grid.length)
      .lineTo(-Assembler.baseParams.grid.gap, Assembler.baseParams.grid.length)
      .moveTo(Assembler.baseParams.grid.gap, -Assembler.baseParams.grid.length)
      .lineTo(Assembler.baseParams.grid.gap, Assembler.baseParams.grid.length)
      .moveTo(-Assembler.baseParams.grid.length, -Assembler.baseParams.grid.gap)
      .lineTo(Assembler.baseParams.grid.length, -Assembler.baseParams.grid.gap)
      .moveTo(-Assembler.baseParams.grid.length, Assembler.baseParams.grid.gap)
      .lineTo(Assembler.baseParams.grid.length, Assembler.baseParams.grid.gap)
      .stroke({
        width: Assembler.baseParams.grid.width,
        color: Assembler.baseParams.centerColor,
      });

    Assembler.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  animation(delta: number) {
    for (let i = 0; i < this.manipulatorsGraphics.length; i++) {
      if (
        this.manipulatorsPosition.rotation[i] <=
        Assembler.manipulatorsParams.minRotation
      ) {
        this.manipulatorsPosition.direction[i] = 1;
      } else if (
        this.manipulatorsPosition.rotation[i] >=
        Assembler.manipulatorsParams.maxRotation
      ) {
        this.manipulatorsPosition.direction[i] = -1;
      }

      this.manipulatorsPosition.rotation[i] +=
        Assembler.manipulatorsParams.speed *
        delta *
        this.manipulatorsPosition.direction[i];

      this.manipulatorsGraphics[i].rotation =
        this.manipulatorsPosition.rotation[i];
    }
  }
}
