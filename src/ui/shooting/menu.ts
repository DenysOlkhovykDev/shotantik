import { Container, Graphics } from "pixi.js";

export class UpgradeMenu extends Container {
  private menuBackground = new Graphics();
  private menuItemsContainers: Container[] = [];

  private static params = {
    gap: 10,
    borderRadius: 26,

    backgroundColor: "#cfcbc8",
  };

  private menuWidth = 300;
  private menuHeight = 200;

  constructor() {
    super();
  }

  private draw() {
    this.removeChildren();

    this.makeMenuBackground();
  }

  private makeMenuBackground() {
    this.menuBackground
      .roundRect(
        -UpgradeMenu.params.gap - this.menuWidth / 2,
        -UpgradeMenu.params.gap - this.menuHeight,
        this.menuWidth + UpgradeMenu.params.gap,
        this.menuHeight + UpgradeMenu.params.gap,
        UpgradeMenu.params.borderRadius,
      )
      .fill(UpgradeMenu.params.backgroundColor);

    this.addChild(this.menuBackground);
  }

  public show() {
    this.draw();
    this.visible = true;
  }

  public hide() {
    this.visible = false;
  }

  public isVisible() {
    return this.visible;
  }
}
