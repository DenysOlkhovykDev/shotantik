import { Container, Graphics } from "pixi.js";

import { aircraft, buildingMap } from "@aircraft/aircraft";
import { Platform } from "@aircraft/modules/platform";

import { Road } from "@roads/road";

import { constructionManager } from "@construction/manager";

import { buildingThemes } from "@themes/building-themes";

export class ConstructionDisplay extends Container {
  private static display = {
    scale: 0.8,
    size: 60,

    strokeWidth: 4,
    strokeColor: "#000000",
  };

  private static cancelButton = {
    x: 60,
    y: -40,
    width: 20,
    height: 20,

    strokeWidth: 5,
    strokeColor: "#ff0000",

    backgroundColor: "#eba1a1",
  };

  constructor() {
    super();
  }

  public update(buildingName: string | undefined) {
    if (buildingName) {
      this.createDisplayBackground(buildingName);
      this.createCancelButton();

      if (buildingName === "Road") {
        const road = Road.crateRoadImage(0, 0);

        road.scale = ConstructionDisplay.display.scale;
        road.eventMode = "none";
        this.addChild(road);
      } else {
        const BuildingClass = buildingMap[buildingName] || Platform;

        const building = new BuildingClass(0, 0, true);

        building.scale = ConstructionDisplay.display.scale;
        building.eventMode = "none";
        this.addChild(building);
      }
      this.visible = true;
    } else {
      this.removeChildren();
      this.visible = false;
    }
  }

  private createDisplayBackground(buildingType: string) {
    const backgroundColor = buildingThemes.find(
      (item) => item.buildingType === buildingType,
    )?.color;

    const hotbar = new Graphics();
    hotbar
      .circle(0, 0, ConstructionDisplay.display.size)
      .fill({ color: backgroundColor })
      .stroke({
        width: ConstructionDisplay.display.strokeWidth,
        color: ConstructionDisplay.display.strokeColor,
      });
    this.addChild(hotbar);
  }

  private createCancelButton() {
    const cancelButton = new Graphics();

    cancelButton
      .circle(
        ConstructionDisplay.cancelButton.x,
        ConstructionDisplay.cancelButton.y,
        ConstructionDisplay.cancelButton.width,
      )
      .fill(ConstructionDisplay.cancelButton.backgroundColor)
      .stroke({
        width: ConstructionDisplay.cancelButton.strokeWidth,
        color: ConstructionDisplay.cancelButton.strokeColor,
      });

    cancelButton
      .moveTo(
        ConstructionDisplay.cancelButton.x -
          ConstructionDisplay.cancelButton.width / 2,
        ConstructionDisplay.cancelButton.y -
          ConstructionDisplay.cancelButton.height / 2,
      )
      .lineTo(
        ConstructionDisplay.cancelButton.x +
          ConstructionDisplay.cancelButton.width / 2,
        ConstructionDisplay.cancelButton.y +
          ConstructionDisplay.cancelButton.height / 2,
      )
      .moveTo(
        ConstructionDisplay.cancelButton.x -
          ConstructionDisplay.cancelButton.width / 2,
        ConstructionDisplay.cancelButton.y +
          ConstructionDisplay.cancelButton.height / 2,
      )
      .lineTo(
        ConstructionDisplay.cancelButton.x +
          ConstructionDisplay.cancelButton.width / 2,
        ConstructionDisplay.cancelButton.y -
          ConstructionDisplay.cancelButton.height / 2,
      )
      .stroke({
        width: ConstructionDisplay.cancelButton.strokeWidth,
        color: ConstructionDisplay.cancelButton.strokeColor,
      });

    cancelButton.eventMode = "static";
    cancelButton.on("pointerdown", () => {
      constructionManager.setBuildingType(undefined);

      aircraft.resetConstructionSource();
      aircraft.deSelectAllBuildings();

      constructionManager.hideButton();
      constructionManager.hideMenu();
      constructionManager.updateDisplay();
    });

    this.addChild(cancelButton);
  }
}
