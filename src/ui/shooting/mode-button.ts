import { Container, Graphics } from "pixi.js";

import { makeGear } from "@utils/basic-graphic";

export class ModeButton extends Container {
  private shootingPart = new Graphics();
  private upgradePart = new Graphics();

  private static shoot = {
    x: -50,
    y: 0,
    backgroundWidth: 50,
    backgroundHeight: 100,
    backgroundStrokeWidth: 6,
    backgroundStrokeColor: "#000000",
    backgroundColor: "#e9afaf",

    targetRadiuses: [30, 20, 8],
    targetStrokeWidth: 4,
    targetStrokeColor: "#ff0000",
    outLine: 35,
    inLine: 15,
  };

  private static upgrade = {
    x: 50,
    y: 0,
    backgroundWidth: 50,
    backgroundHeight: 100,
    backgroundStrokeWidth: 6,
    backgroundStrokeColor: "#000000",
    backgroundColor: "#b0e9af",

    amountOfTeeth: 8,
    innerRadius: 20,
    outerRadius: 30,

    baseColor: "#0fbe0d",
    strokewidth: 0,
    centerRadius: 10,
    centerColor: "#b0e9af",
  };

  constructor(
    private setIsSelectingTargetMode: (value: boolean) => void,
    private showUpgradeMenu: () => void,
  ) {
    super();

    this.createShootingPart();

    this.createUpgradePart();
  }

  private createShootingPart() {
    this.shootingPart
      .rect(
        ModeButton.shoot.x,
        ModeButton.shoot.y - ModeButton.shoot.backgroundHeight / 2,
        ModeButton.shoot.backgroundWidth,
        ModeButton.shoot.backgroundHeight,
      )
      .circle(
        ModeButton.shoot.x,
        ModeButton.shoot.y,
        ModeButton.shoot.backgroundWidth,
      )
      .stroke({
        width: ModeButton.shoot.backgroundStrokeWidth,
        color: ModeButton.shoot.backgroundStrokeColor,
      })
      .fill(ModeButton.shoot.backgroundColor);

    for (let i = 0; i < ModeButton.shoot.targetRadiuses.length; i++) {
      this.shootingPart
        .circle(
          ModeButton.shoot.x,
          ModeButton.shoot.y,
          ModeButton.shoot.targetRadiuses[i],
        )
        .stroke({
          width: ModeButton.shoot.targetStrokeWidth,
          color: ModeButton.shoot.targetStrokeColor,
        });
    }

    this.shootingPart
      .moveTo(ModeButton.shoot.x, ModeButton.shoot.y - ModeButton.shoot.outLine)
      .lineTo(ModeButton.shoot.x, ModeButton.shoot.y - ModeButton.shoot.inLine)
      .moveTo(ModeButton.shoot.x, ModeButton.shoot.y + ModeButton.shoot.outLine)
      .lineTo(ModeButton.shoot.x, ModeButton.shoot.y + ModeButton.shoot.inLine)
      .moveTo(ModeButton.shoot.x - ModeButton.shoot.outLine, ModeButton.shoot.y)
      .lineTo(ModeButton.shoot.x - ModeButton.shoot.inLine, ModeButton.shoot.y)
      .moveTo(ModeButton.shoot.x + ModeButton.shoot.outLine, ModeButton.shoot.y)
      .lineTo(ModeButton.shoot.x + ModeButton.shoot.inLine, ModeButton.shoot.y)
      .stroke({
        width: ModeButton.shoot.targetStrokeWidth,
        color: ModeButton.shoot.targetStrokeColor,
      });

    this.shootingPart.eventMode = "static";

    this.shootingPart.on("pointerdown", (e) => {
      this.setIsSelectingTargetMode(true);
      e.stopPropagation();
    });

    this.addChild(this.shootingPart);
  }

  private createUpgradePart() {
    this.upgradePart
      .rect(
        ModeButton.upgrade.x - ModeButton.upgrade.backgroundWidth,
        ModeButton.upgrade.y - ModeButton.upgrade.backgroundHeight / 2,
        ModeButton.upgrade.backgroundWidth,
        ModeButton.upgrade.backgroundHeight,
      )
      .circle(
        ModeButton.upgrade.x,
        ModeButton.upgrade.y,
        ModeButton.upgrade.backgroundWidth,
      )
      .stroke({
        width: ModeButton.upgrade.backgroundStrokeWidth,
        color: ModeButton.upgrade.backgroundStrokeColor,
      })
      .fill(ModeButton.upgrade.backgroundColor);

    this.upgradePart.eventMode = "static";

    this.upgradePart.on("pointerdown", (e) => {
      this.showUpgradeMenu();
      e.stopPropagation();
    });

    this.addChild(this.upgradePart);

    const gear = new Graphics();

    makeGear(
      gear,
      ModeButton.upgrade.amountOfTeeth,
      ModeButton.upgrade.innerRadius,
      ModeButton.upgrade.outerRadius,
      ModeButton.upgrade.baseColor,
      ModeButton.upgrade.strokewidth,
      ModeButton.upgrade.centerRadius,
      ModeButton.upgrade.centerColor,
    );

    gear.position.set(ModeButton.upgrade.x, ModeButton.upgrade.y);

    gear.eventMode = "none";

    this.addChild(gear);
  }

  public show() {
    this.visible = true;
  }

  public hide() {
    this.visible = false;
  }

  public isVisible() {
    return this.visible;
  }
}
