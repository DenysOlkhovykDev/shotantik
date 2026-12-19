import { FederatedPointerEvent, Graphics, Sprite } from "pixi.js";
import { Module, ModuleConfig } from "@aircraft/module";
import { aircraft } from "@aircraft/aircraft";

import { constructionManager } from "@construction/manager";

import {
  generateTextureFromOrigin,
  makeBasicCircle,
} from "@utils/basic-graphic";
import { eventManager } from "@events/manager";

export class Platform extends Module {
  static readonly moduleConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 32,

    inventorySize: 10,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 40,

    baseGraphicalSize: 40,

    minRoadLength: 120,
    maxRoadLength: 200,

    maxHealth: 30,
  };

  static constructionRecipe = [
    { resourceName: "Organic", amount: 1 },
    { resourceName: "Water", amount: 1 },
  ];

  private static baseParams = {
    baseColor: "#d2c7a7",
    centerColor: "#c3b497",
  };

  constructor(x: number, y: number, isDecorative = false, health?: number) {
    super(x, y, "Platform", isDecorative, health);
    this.draw();
  }

  protected draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    this.createBaseTexture();

    const base = new Sprite(Platform.baseTexture);
    this.contentContainer.addChild(base);
  }

  private createBaseTexture() {
    if (Platform.baseTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      Platform.moduleConfig.baseGraphicalSize,
      Platform.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Platform.moduleConfig.baseGraphicalSize - 10,
      Platform.baseParams.centerColor,
      false,
    );

    Platform.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  animation() {}

  protected onClick(event: FederatedPointerEvent) {
    super.onClick(event, false);
    constructionManager.showButton();
    aircraft.showRecipeSigns();

    const moduleType = constructionManager.getModuleType();

    if (moduleType === "Road") {
      const from =
        aircraft.modules.length > 0 && aircraft.constructionSource !== undefined
          ? aircraft.modules[aircraft.constructionSource]
          : undefined;

      if (from && from !== this) {
        const result = aircraft.addAlternativeBlueprintRoad(from, this);
        if (result) {
          constructionManager.setModuleType(undefined);

          aircraft.resetConstructionSource();
          constructionManager.updateDisplay();
          aircraft.deSelectAllModules();
        } else {
          aircraft.showRoadsTargets();
        }
        constructionManager.hideButton();
        constructionManager.hideMenu();
      }
    }

    aircraft.setConstructionSource(this);

    eventManager.platformClicked();
  }
}
