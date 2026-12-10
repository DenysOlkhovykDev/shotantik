import { Container, Graphics } from "pixi.js";

import { aircraft, moduleMap } from "@aircraft/aircraft";
import { Platform } from "@aircraft/modules/platform";

import { Road } from "@roads/road";

import { constructionManager } from "@construction/manager";

import { moduleThemes } from "@themes/module-themes";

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

  public update(moduleName: string | undefined) {
    if (moduleName) {
      this.createDisplayBackground(moduleName);
      this.createCancelButton();

      if (moduleName === "Road") {
        const road = Road.crateRoadImage(0, 0);

        road.scale = ConstructionDisplay.display.scale;
        road.eventMode = "none";
        this.addChild(road);
      } else {
        const ModuleClass = moduleMap[moduleName] || Platform;

        const module = new ModuleClass(0, 0, true);

        module.scale = ConstructionDisplay.display.scale;
        module.eventMode = "none";
        this.addChild(module);
      }
      this.visible = true;
    } else {
      this.removeChildren();
      this.visible = false;
    }
  }

  private createDisplayBackground(moduleType: string) {
    const backgroundColor = moduleThemes.find(
      (item) => item.moduleType === moduleType,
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
      constructionManager.setModuleType(undefined);

      aircraft.resetConstructionSource();
      aircraft.deSelectAllModules();

      constructionManager.hideButton();
      constructionManager.hideMenu();
      constructionManager.updateDisplay();
    });

    this.addChild(cancelButton);
  }
}
