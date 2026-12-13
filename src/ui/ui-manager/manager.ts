import { Application, Container } from "pixi.js";

import { joystick } from "@joystick/joystick";
import { pauseButton } from "@pause/button";
import { speedButton } from "@speed/button";
import { constructionManager } from "@construction/manager";
import { compasses } from "@compass/manager";
import { tutorials } from "@tutorial/manager";
import { header } from "@header/manager";
import { researchManager } from "@research/manager";
import { cameraSettings } from "@camera/manager";
import { questList } from "@questlist/manager";
import { logo } from "@logo/logo";
import { shootingManager } from "@shooting/manager";
import { DEBUG_INFO_MANAGER } from "../DEBUG/manager";

class UiManager extends Container {
  private DEBUG_INFO: DEBUG_INFO_MANAGER;

  constructor() {
    super();

    this.addChild(joystick);
    this.addChild(pauseButton);
    this.addChild(speedButton);
    this.addChild(cameraSettings);
    this.addChild(questList);
    this.addChild(constructionManager);
    this.addChild(researchManager);
    this.addChild(shootingManager);
    this.addChild(header);
    this.addChild(compasses);
    this.addChild(tutorials);

    this.DEBUG_INFO = new DEBUG_INFO_MANAGER();
    this.addChild(this.DEBUG_INFO);

    if (import.meta.env.VITE_IS_DEBUG_LOGO === "true") {
      this.addChild(logo);
    }
  }

  initialize(app: Application) {
    const rect = app.canvas.getBoundingClientRect();
    const scaleX = app.screen.width / rect.width;
    const scaleY = app.screen.height / rect.height;

    cameraSettings.setSensitivity(scaleX);

    questList.initialize();

    constructionManager.initialize();

    researchManager.initialize();

    this.DEBUG_INFO.initialize(
      rect.width,
      rect.height,
      app.screen.width,
      app.screen.height,
      scaleX,
      scaleY,
    );
  }

  update(deltaTime: number, deltaFPS: number, deltaDeltaMS: number) {
    compasses.updateCompasses();

    researchManager.updateResearchProgress(deltaTime);

    if (import.meta.env.VITE_IS_DEBUG_UI_UX === "true") {
      this.DEBUG_INFO.update(
        deltaFPS,
        deltaDeltaMS,
        cameraSettings.getPointersAmount(),
        cameraSettings.offsetX,
        cameraSettings.offsetY,
      );
    }
  }

  public resetElements() {
    constructionManager.hideButton();
    constructionManager.hideMenu();
    constructionManager.updateDisplay();

    questList.hideDisplay();

    researchManager.hideMenu();

    shootingManager.hideModeButton();
    shootingManager.hideSettingsMenu();

    joystick.hide();
  }
}

export const userInterface = new UiManager();
