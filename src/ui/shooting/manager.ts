import { Container } from "pixi.js";

import { aircraft } from "@aircraft/aircraft";
import { Canon, CanonType } from "@aircraft/modules/canon";
import { Module } from "@aircraft/module";

import { projectilePool } from "@objects/projectiles/pool";
import { targetsManager } from "@objects/targets/manager";

import { ModeButton } from "./mode-button";
import { CancelButton } from "./cancel-button";
import { SettingsMenu } from "./menu";

import { Bullet } from "@objects/projectiles/bullet";
import { Bomb } from "@objects/projectiles/bomb";
import { Electric } from "@objects/projectiles/electric";
import { Fire } from "@objects/projectiles/fire";
import { Mine } from "@objects/projectiles/mine";

import { getShootingButtonPosition, getShootingMenuPosition } from "@ui-config";

class ShootingManager extends Container {
  private modeButton: ModeButton;
  private cancelButton: CancelButton;
  private settingsMenu: SettingsMenu;

  private isSelectingTarget = false;

  constructor() {
    super();

    this.modeButton = new ModeButton(
      this.setIsSelectingTarget.bind(this),
      this.showSettingsMenu.bind(this),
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

    this.settingsMenu = new SettingsMenu(this.selectCanonType.bind(this));

    this.settingsMenu.position.set(
      getShootingMenuPosition().x,
      getShootingMenuPosition().y,
    );

    this.hideSettingsMenu();

    this.addChild(this.settingsMenu);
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
      aircraft.selectedModule.index !== undefined &&
      aircraft.selectedModule.index >= 0
    ) {
      const canon = aircraft.modules[aircraft.selectedModule.index];

      const canonX = aircraft.x + canon.positionX;
      const canonY = aircraft.y + canon.positionY;

      if (isCanon(canon)) {
        if (canon.canonType === "bullet") {
          projectilePool.launchProjectile(
            Bullet,
            canonX,
            canonY,
            pointerX,
            pointerY,
            "player",
            target,
          );
        } else if (canon.canonType === "bomb") {
          projectilePool.launchProjectile(
            Bomb,
            canonX,
            canonY,
            pointerX,
            pointerY,
            "player",
            target,
          );
        } else if (canon.canonType === "electric") {
          projectilePool.launchProjectile(
            Electric,
            canonX,
            canonY,
            pointerX,
            pointerY,
            "player",
            target,
          );
        } else if (canon.canonType === "fire") {
          projectilePool.launchProjectile(
            Fire,
            canonX,
            canonY,
            pointerX,
            pointerY,
            "player",
            target,
          );
        } else if (canon.canonType === "mine") {
          projectilePool.launchProjectile(
            Mine,
            canonX,
            canonY,
            pointerX,
            pointerY,
            "player",
            target,
          );
        }
      }
    }

    this.setIsSelectingTarget(false);

    this.showModeButton();
  }

  private selectCanonType(canonType: CanonType) {
    if (
      aircraft.selectedModule.index !== undefined &&
      aircraft.selectedModule.index >= 0
    ) {
      const canon = aircraft.modules[aircraft.selectedModule.index];

      if (isCanon(canon)) {
        canon.setCanonType(canonType);
      }
    }
  }

  public showModeButton(canonType?: CanonType) {
    if (canonType !== undefined) {
      this.settingsMenu.setCanonType(canonType);
    }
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

  public showSettingsMenu() {
    this.settingsMenu.show();

    this.hideModeButton();
  }

  public hideSettingsMenu() {
    this.settingsMenu.hide();
  }

  public isSettingsMenuVisible() {
    return this.settingsMenu.isVisible();
  }
}

export const shootingManager = new ShootingManager();

function isCanon(canon: Module): canon is Canon {
  return canon.moduleType === "Canon";
}
