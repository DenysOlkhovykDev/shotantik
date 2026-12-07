import { Container } from "pixi.js";

import { eventManager } from "@events/manager";

import { ConstructionButton } from "@construction/button";
import { ConstructionMenu } from "@construction/menu";
import { ConstructionDisplay } from "@construction/display";
import { header } from "@header/manager";

import { buildingTheme } from "@themes/building-themes";
import {
  getConstructionDisplayPosition,
  getConstructionButtonPosition,
  getConstructionMenuPosition,
} from "@ui-config";

export class ConstructionManager extends Container {
  private button: ConstructionButton;
  private menu: ConstructionMenu | undefined = undefined;
  private display: ConstructionDisplay;

  private buildingType: string | undefined = undefined;

  constructor() {
    super();

    this.button = new ConstructionButton();
    this.display = new ConstructionDisplay();

    this.button.eventMode = "static";

    this.button.on("pointerdown", (e) => {
      this.showMenu();
      e.stopPropagation();
    });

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
      this.setBuildingType,
      getConstructionMenuPosition().x,
      getConstructionMenuPosition().y,
    );

    this.menu.eventMode = "static";

    this.menu.on("pointerdown", (e) => {
      this.hideMenu();
      this.updateDisplay();
      eventManager.clickOnConstructionMenuItem();
      e.stopPropagation();
    });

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

  public addMenuElement(newItem: buildingTheme) {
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
    const buildingType = this.getBuildingType();

    this.display.update(buildingType);
  }

  public isButtonVisible() {
    return this.button.isVisible();
  }

  public setBuildingType = (type: string | undefined) => {
    this.buildingType = type;

    header.updateHeader();
  };

  public getBuildingType() {
    return this.buildingType;
  }
}

export const constructionManager = new ConstructionManager();
