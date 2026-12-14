import { CanonType } from "@aircraft/modules/canon";
import { makeMenuBackground } from "@utils/menu-parts";
import { Container, Graphics } from "pixi.js";

export class SettingsMenu extends Container {
  private menuBackground = new Graphics();

  private static params = {
    gap: 10,
    borderRadius: 26,

    backgroundColor: "#cfcbc8",
  };

  private menuWidth = 440;
  private menuHeight = 100;
  private itemSize = 80;

  private canonType: CanonType = "bullet";

  constructor(private selectCanonType: (canonType: CanonType) => void) {
    super();
  }

  private draw() {
    this.removeChildren();

    this.makeMenuBackground();

    this.makeCanonSettings();
  }

  private makeMenuBackground() {
    makeMenuBackground(
      this.menuBackground,
      -SettingsMenu.params.gap - this.menuWidth / 2,
      -SettingsMenu.params.gap - this.menuHeight,
      this.menuWidth + SettingsMenu.params.gap * 2,
      this.menuHeight + SettingsMenu.params.gap * 2,
      SettingsMenu.params.borderRadius,
      SettingsMenu.params.backgroundColor,
      this,
    );
  }

  private makeCanonSettings() {
    const y = -this.menuHeight;
    const x = -this.menuWidth / 2;

    const canonSettings = [
      {
        type: "bullet",
        make: (container: Container) => {
          this.makeCommonCanon(container);
        },
      },
      {
        type: "bomb",
        make: (container: Container) => {
          this.makeHugeCanon(container);
        },
      },
      {
        type: "electric",
        make: (container: Container) => {
          this.makeElectricCanon(container);
        },
      },
      {
        type: "fire",
        make: (container: Container) => {
          this.makeFireCanon(container);
        },
      },
      {
        type: "mine",
        make: (container: Container) => {
          this.makeMineCanon(container);
        },
      },
    ] as const;

    const xOffset = this.itemSize + SettingsMenu.params.gap;

    canonSettings.forEach((item, index) => {
      this.makeCanonSettingsItem(x + xOffset * index, y, item.type, item.make);
    });
  }

  private makeCanonSettingsItem(
    x: number,
    y: number,
    type: CanonType,
    make: (container: Container) => void,
  ) {
    const menuItem = new Container();
    const background = new Graphics();

    const radius = SettingsMenu.params.borderRadius - SettingsMenu.params.gap;

    background
      .roundRect(0, 0, this.itemSize, this.itemSize, radius)
      .fill("#000000");

    menuItem.addChild(background);

    make(menuItem);

    menuItem.eventMode = "static";

    if (this.canonType === type) {
      this.drawHighLight(menuItem);
    }

    menuItem.on("pointerdown", (e) => {
      this.selectCanonType(type);
      this.canonType = type;
      this.draw();
      e.stopPropagation();
    });

    menuItem.position.set(x, y);

    this.addChild(menuItem);
  }

  private makeCommonCanon(container: Container) {
    const graphic = new Graphics();

    graphic.circle(this.itemSize / 2, this.itemSize / 2, 5).fill("#eaff00");

    container.addChild(graphic);
  }

  private makeHugeCanon(container: Container) {
    const graphic = new Graphics();

    graphic.circle(this.itemSize / 2, this.itemSize / 2, 5).fill("#0033ff");

    container.addChild(graphic);
  }

  private makeElectricCanon(container: Container) {
    const graphic = new Graphics();

    graphic.circle(this.itemSize / 2, this.itemSize / 2, 5).fill("#ffffff");

    container.addChild(graphic);
  }

  private makeFireCanon(container: Container) {
    const graphic = new Graphics();

    graphic.circle(this.itemSize / 2, this.itemSize / 2, 5).fill("#ff4d00");

    container.addChild(graphic);
  }

  private makeMineCanon(container: Container) {
    const graphic = new Graphics();

    graphic.circle(this.itemSize / 2, this.itemSize / 2, 5).fill("#00ff11");

    container.addChild(graphic);
  }

  private drawHighLight(container: Container) {
    const graphic = new Graphics();

    graphic
      .moveTo(this.itemSize / 2, this.itemSize + 5)
      .lineTo(this.itemSize / 2 - 20, this.itemSize + 25)
      .lineTo(this.itemSize / 2 + 20, this.itemSize + 25)
      .closePath()
      .fill("#00ff11")
      .stroke({ width: 2, color: "#000000" });

    container.addChild(graphic);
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

  public setCanonType(canonType: CanonType) {
    this.canonType = canonType;
  }
}
