import { Container, Graphics } from "pixi.js";

export class ResetButton extends Container {
  private static symbol = {
    size: 30,

    startAngle: Math.PI,
    endAngle: (3 * Math.PI) / 4,

    strokeWidth: 6,
    handStrokeWidth: 10,
    strokeColor: "#000000",
  };

  private graphic = new Graphics();

  constructor(private resetCamera: () => void) {
    super();

    this.eventMode = "static";

    this.on("pointerdown", (e) => {
      this.resetCamera();
      e.stopPropagation();
    });

    this.graphic = new Graphics();

    this.graphic.circle(0, 0, ResetButton.symbol.size).fill({ alpha: 0 });

    this.graphic
      .moveTo(-ResetButton.symbol.size / 2, 0)
      .arc(
        0,
        0,
        ResetButton.symbol.size / 2,
        ResetButton.symbol.startAngle,
        ResetButton.symbol.endAngle,
      )
      .moveTo(-17, -6)
      .lineTo(-ResetButton.symbol.size / 2, 0)
      .lineTo(-10, -3)
      .closePath()
      .stroke({
        width: ResetButton.symbol.strokeWidth,
        color: ResetButton.symbol.strokeColor,
      });

    this.graphic.moveTo(12, 12).lineTo(20, 20).stroke({
      width: ResetButton.symbol.handStrokeWidth,
      color: ResetButton.symbol.strokeColor,
    });

    this.addChild(this.graphic);
  }

  public show() {
    this.visible = true;
  }

  public hide() {
    this.visible = false;
  }
}
