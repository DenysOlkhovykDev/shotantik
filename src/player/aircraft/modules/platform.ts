import { FederatedPointerEvent, Graphics, Sprite } from "pixi.js";
import { Building, BuildingConfig } from "@aircraft/building";
import { aircraft } from "@aircraft/aircraft";

import { constructionManager } from "@construction/manager";

import {
  generateTextureFromOrigin,
  makeBasicCircle,
} from "@utils/basic-graphic";
import { eventManager } from "@events/manager";

export class Platform extends Building {
  static readonly buildingConfig: BuildingConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 32,

    inventorySize: 10,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 40,

    baseGraphicalSize: 40,

    minRoadLength: 120,
    maxRoadLength: 200,
  };

  static constructionRecipe = [
    { resourceName: "Organic", amount: 1 },
    { resourceName: "Water", amount: 1 },
  ];

  private static buildingParams = {
    baseColor: "#d2c7a7",
    centerColor: "#c3b497",
  };

  constructor(x: number, y: number, isDecorative = false) {
    super(x, y, "Platform", isDecorative);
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
      Platform.buildingConfig.baseGraphicalSize,
      Platform.buildingParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Platform.buildingConfig.baseGraphicalSize - 10,
      Platform.buildingParams.centerColor,
      false,
    );

    Platform.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  animation() {}

  protected onClick(event: FederatedPointerEvent) {
    super.onClick(event, false);
    constructionManager.showButton();
    aircraft.showCraftSigns();

    const buildingType = constructionManager.getBuildingType();

    if (buildingType === "Road") {
      const from =
        aircraft.buildings.length > 0 &&
        aircraft.constructionSource !== undefined
          ? aircraft.buildings[aircraft.constructionSource]
          : undefined;

      if (from && from !== this) {
        const result = aircraft.addAlternativeBlueprintRoad(from, this);
        if (result) {
          constructionManager.setBuildingType(undefined);

          aircraft.resetConstructionSource();
          constructionManager.updateDisplay();
        }
        constructionManager.hideButton();
        constructionManager.hideMenu();
      }
    }

    aircraft.setConstructionSource(this);

    eventManager.platformClicked();
  }
}
