import { Container, Graphics } from "pixi.js";

export class CancelButton extends Container {
  private static cancelButton = {
    width: 50,
    height: 50,

    backgroundColor: "#e9afaf",

    strokeWidth: 14,
    strokeColor: "#000000",
    lineWidth: 8,
    lineColor: "#ff0000",
  };

  constructor(private setIsSelectingTargetMode: (value: boolean) => void) {
    super();

    this.createCancelButton();
  }

  private createCancelButton() {
    const cancelButton = new Graphics();

    cancelButton
      .circle(0, 0, CancelButton.cancelButton.width)
      .fill(CancelButton.cancelButton.backgroundColor);

    cancelButton
      .moveTo(
        -CancelButton.cancelButton.width / 2,
        -CancelButton.cancelButton.height / 2,
      )
      .lineTo(
        CancelButton.cancelButton.width / 2,
        CancelButton.cancelButton.height / 2,
      )
      .moveTo(
        -CancelButton.cancelButton.width / 2,
        CancelButton.cancelButton.height / 2,
      )
      .lineTo(
        CancelButton.cancelButton.width / 2,
        -CancelButton.cancelButton.height / 2,
      )
      .stroke({
        width: CancelButton.cancelButton.strokeWidth,
        color: CancelButton.cancelButton.strokeColor,
        cap: "square",
      });

    cancelButton
      .moveTo(
        -CancelButton.cancelButton.width / 2,
        -CancelButton.cancelButton.height / 2,
      )
      .lineTo(
        CancelButton.cancelButton.width / 2,
        CancelButton.cancelButton.height / 2,
      )
      .moveTo(
        -CancelButton.cancelButton.width / 2,
        CancelButton.cancelButton.height / 2,
      )
      .lineTo(
        CancelButton.cancelButton.width / 2,
        -CancelButton.cancelButton.height / 2,
      )
      .stroke({
        width: CancelButton.cancelButton.lineWidth,
        color: CancelButton.cancelButton.lineColor,
        cap: "square",
      });

    cancelButton.eventMode = "static";
    cancelButton.on("pointerdown", () => {
      this.setIsSelectingTargetMode(false);

      this.hide();
    });

    this.addChild(cancelButton);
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
