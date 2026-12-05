import { Container } from "pixi.js";

import { aircraft } from "@aircraft/aircraft";
import { bulletPool } from "@objects/bullets/pool";
import { targetsManager } from "@objects/targets/manager";

import { ModeButton } from "./mode-button";
import { CancelButton } from "./cancel-button";

import { getShootingButtonPosition } from "@ui-config";
import { UpgradeMenu } from "./menu";

class ShootingManager extends Container {
  private modeButton: ModeButton;
  private cancelButton: CancelButton;
  private upgradeMenu: UpgradeMenu;

  private isSelectingTarget = false;

  constructor() {
    super();

    this.modeButton = new ModeButton(
      this.setIsSelectingTarget.bind(this),
      this.showUpgradeMenu.bind(this),
    );

    this.modeButton.position.set(
      getShootingButtonPosition().x,
      getShootingButtonPosition().y,
    );

    this.hideModeButton();

    this.addChild(this.modeButton);

    this.cancelButton = new CancelButton(this.setIsSelectingTarget.bind(this));

    this.cancelButton.position.set(
      getShootingButtonPosition().x,
      getShootingButtonPosition().y,
    );

    this.hideCancelButton();

    this.addChild(this.cancelButton);

    this.upgradeMenu = new UpgradeMenu();

    this.upgradeMenu.position.set(
      getShootingButtonPosition().x,
      getShootingButtonPosition().y,
      // !
    );

    this.hideUpgradeMenu();

    this.addChild(this.upgradeMenu);
  }

  public setIsSelectingTarget(value: boolean) {
    this.isSelectingTarget = value;

    if (value) {
      this.hideModeButton();

      this.showCancelButton();
    } else {
      this.hideCancelButton();
    }
  }

  public getIsSelectingTarget() {
    return this.isSelectingTarget;
  }

  public selectTarget(pointerX: number, pointerY: number) {
    const target = targetsManager.addTarget(pointerX, pointerY);

    if (
      aircraft.selectedBuilding.index !== undefined &&
      aircraft.selectedBuilding.index >= 0
    ) {
      bulletPool.launchBullet(
        aircraft.buildings[aircraft.selectedBuilding.index].positionX,
        aircraft.buildings[aircraft.selectedBuilding.index].positionY,
        pointerX,
        pointerY,
        target,
      );
    }

    this.setIsSelectingTarget(false);

    this.showModeButton();
  }

  public showModeButton() {
    this.modeButton.show();
  }

  public hideModeButton() {
    this.modeButton.hide();
  }

  public isModeButtonVisible() {
    return this.modeButton.isVisible();
  }

  public showCancelButton() {
    this.cancelButton.show();
  }

  public hideCancelButton() {
    this.cancelButton.hide();
  }

  public isCancelButtonVisible() {
    return this.cancelButton.isVisible();
  }

  public showUpgradeMenu() {
    this.upgradeMenu.show();

    this.hideModeButton();
  }

  public hideUpgradeMenu() {
    this.upgradeMenu.hide();
  }

  public isUpgradeMenuVisible() {
    return this.upgradeMenu.isVisible();
  }
}

export const shootingManager = new ShootingManager();
