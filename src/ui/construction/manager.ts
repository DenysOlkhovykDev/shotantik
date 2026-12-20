import { Container } from "pixi.js";

import { eventManager } from "@events/manager";

import { aircraft } from "@aircraft/aircraft";

import { ConstructionButton } from "@construction/button";
import { ConstructionMenu } from "@construction/menu";
import { ConstructionDisplay } from "@construction/display";
import { header } from "@header/manager";

import { moduleTheme } from "@themes/module-themes";
import {
  getConstructionDisplayPosition,
  getConstructionButtonPosition,
  getConstructionMenuPosition,
} from "@ui-config";

export class ConstructionManager extends Container {
  private button: ConstructionButton;
  private menu: ConstructionMenu | undefined = undefined;
  private display: ConstructionDisplay;

  private moduleType: string | undefined = undefined;

  constructor() {
    super();

    this.button = new ConstructionButton(this.showMenu.bind(this));
    this.display = new ConstructionDisplay();

    this.button.position.set(
      getConstructionButtonPosition().x,
      getConstructionButtonPosition().y,
    );

    this.hideButton();

    this.addChild(this.button);

    this.display.position.set(
      getConstructionDisplayPosition().x,
      getConstructionDisplayPosition().y,
    );

    this.addChild(this.display);
  }

  public initialize() {
    this.menu = new ConstructionMenu(
      this.hideMenu.bind(this),
      this.updateDisplay.bind(this),
      eventManager.clickOnConstructionMenuItem.bind(eventManager),
      this.setModuleType,
      getConstructionMenuPosition().x,
      getConstructionMenuPosition().y,
    );

    this.hideMenu();

    this.addChild(this.menu);
  }

  public showMenu() {
    if (this.menu) {
      this.hideButton();
      this.menu.show();
    }
    eventManager.showConstructionMenu();
  }

  public hideMenu() {
    if (this.menu) {
      this.menu.hide();
    }
  }

  public isMenuVisible() {
    if (this.menu) {
      return this.menu.isVisible();
    }
    return false;
  }

  public addMenuElement(newItem: moduleTheme) {
    if (this.menu) {
      this.menu.menuItems.push(newItem);

      this.menu.createMenu(
        getConstructionMenuPosition().x,
        getConstructionMenuPosition().y,
      );
      this.hideMenu();
    }
  }

  public showButton() {
    this.button.show();
  }

  public hideButton() {
    this.button.hide();
  }

  public updateDisplay() {
    const moduleType = this.getModuleType();

    if (moduleType !== undefined) {
      if (moduleType === "Road") {
        aircraft.showRoadsTargets();
      } else {
        aircraft.showConstructionBorders();
      }
    }

    this.display.update(moduleType);
  }

  public isButtonVisible() {
    return this.button.isVisible();
  }

  public setModuleType = (type: string | undefined) => {
    this.moduleType = type;

    header.updateHeader();
  };

  public getModuleType() {
    return this.moduleType;
  }
}

export const constructionManager = new ConstructionManager();
