import { Container, Graphics } from "pixi.js";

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
  };

  private static upgrade = {
    x: 50,
    y: 0,
    backgroundWidth: 50,
    backgroundHeight: 100,
    backgroundStrokeWidth: 6,
    backgroundStrokeColor: "#000000",
    backgroundColor: "#b0e9af",
  };

  constructor(private setIsSelectingTargetMode: (value: boolean) => void) {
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

    this.shootingPart
      .circle(ModeButton.shoot.x, 0, 30)
      .stroke({ width: 4, color: "#ff0000" });
    this.shootingPart
      .circle(ModeButton.shoot.x, 0, 20)
      .stroke({ width: 4, color: "#ff0000" });
    this.shootingPart
      .circle(ModeButton.shoot.x, 0, 6)
      .stroke({ width: 4, color: "#ff0000" });

    this.shootingPart
      .moveTo(ModeButton.shoot.x, -40)
      .lineTo(ModeButton.shoot.x, -10)
      .moveTo(ModeButton.shoot.x, 40)
      .lineTo(ModeButton.shoot.x, 10)
      .moveTo(ModeButton.shoot.x - 40, 0)
      .lineTo(ModeButton.shoot.x - 10, 0)
      .moveTo(ModeButton.shoot.x + 40, 0)
      .lineTo(ModeButton.shoot.x + 10, 0)
      .stroke({ width: 4, color: "#ff0000" });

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

    this.addChild(this.upgradePart);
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
