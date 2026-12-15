import { Container, Graphics, Sprite } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";

import {
  generateTextureFromOrigin,
  makeBasicCircle,
  makeGear,
} from "@utils/basic-graphic";
import { getRadialPoint } from "@utils/basic-geometry";

export class Grinder extends Module {
  static readonly moduleConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 30,

    inventorySize: 4,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 48,

    baseGraphicalSize: 40,

    minRoadLength: 120,
    maxRoadLength: 200,

    maxHealth: 30,
  };

  static constructionRecipe = [
    { resourceName: "Organic", amount: 1 },
    { resourceName: "Water", amount: 2 },
    { resourceName: "Metal", amount: 1 },
  ];

  static craftRecipe = {
    ingredients: [
      { resourceName: "Metal", amount: 1 },
      { resourceName: "Organic", amount: 2 },
    ],
    result: "Gear",
    duration: 200,
  };

  private static baseParams = {
    teeth: 16,
    innerRadius: Grinder.moduleConfig.baseGraphicalSize,
    outerRadius: Grinder.moduleConfig.baseGraphicalSize + 8,
    baseColor: "#c5d7d4",
    strokeWidth: 1.5,
    centerRadius: Grinder.moduleConfig.baseGraphicalSize - 3,
    centerColor: "#acc1bd",
    deepCenterColor: "#9eb0ac",
    rotationSpeed: 0.005,
  };

  private static gearSatellitesParams = {
    amount: 3,
    teeth: 6,
    innerRadius: 7,
    outerRadius: 14,
    baseColor: "#a3b0ae",
    strokeWidth: 1.5,
    centerRadius: 3,
    centerColor: "#717877",
    rotationSpeed: -((Grinder.baseParams.rotationSpeed * 16) / 6),
  };

  // contentContainer
  // ├── gearSatellites
  // └── mainGear
  //      ├── baseGraphics

  private mainGear: Container = new Container();

  private gearSatellites: Graphics[] = [];

  constructor(x: number, y: number, isDecorative = false, health?: number) {
    super(x, y, "Grinder", isDecorative, health);
    this.draw();

    this.priorityForTasks = 5;
    this.refreshTasks();
  }

  protected draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    this.createGearSatellites();

    this.createBaseTexture();

    const base = new Sprite(Grinder.baseTexture);
    this.mainGear.addChild(base);
    this.contentContainer.addChild(this.mainGear);
  }

  private createGearSatellites() {
    for (let i = 0; i < Grinder.gearSatellitesParams.amount; i++) {
      this.gearSatellites[i] = new Graphics();

      makeGear(
        this.gearSatellites[i],
        Grinder.gearSatellitesParams.teeth,
        Grinder.gearSatellitesParams.innerRadius,
        Grinder.gearSatellitesParams.outerRadius,
        Grinder.gearSatellitesParams.baseColor,
        Grinder.gearSatellitesParams.strokeWidth,
        Grinder.gearSatellitesParams.centerRadius,
        Grinder.gearSatellitesParams.centerColor,
      );

      const { x, y } = getRadialPoint(
        i,
        Grinder.gearSatellitesParams.amount,
        Grinder.moduleConfig.baseGraphicalSize,
      );

      this.gearSatellites[i].position.set(x, y);

      this.contentContainer.addChild(this.gearSatellites[i]);
    }
  }

  private createBaseTexture() {
    if (Grinder.baseTexture) return;

    const baseGraphics = new Graphics();

    makeGear(
      baseGraphics,
      Grinder.baseParams.teeth,
      Grinder.baseParams.innerRadius,
      Grinder.baseParams.outerRadius,
      Grinder.baseParams.baseColor,
      Grinder.baseParams.strokeWidth,
      Grinder.baseParams.centerRadius,
      "#414443",
    );

    makeBasicCircle(
      baseGraphics,
      Grinder.moduleConfig.baseGraphicalSize - 5,
      Grinder.baseParams.centerColor,
      false,
    );

    makeBasicCircle(
      baseGraphics,
      Grinder.moduleConfig.baseGraphicalSize - 20,
      Grinder.baseParams.baseColor,
      false,
    );

    makeBasicCircle(
      baseGraphics,
      Grinder.moduleConfig.baseGraphicalSize - 23,
      Grinder.baseParams.deepCenterColor,
      false,
    );

    Grinder.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  animation(delta: number) {
    this.mainGear.rotation += Grinder.baseParams.rotationSpeed * delta;

    for (let i = 0; i < Grinder.gearSatellitesParams.amount; i++) {
      this.gearSatellites[i].rotation +=
        Grinder.gearSatellitesParams.rotationSpeed * delta;
    }
  }
}
