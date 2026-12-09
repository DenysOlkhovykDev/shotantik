import { Container, Graphics } from "pixi.js";

export class Target extends Container {
  private static params = {
    x: 0,
    y: 0,

    radiuses: [30, 20, 8],
    strokeWidth: 4,
    strokeColor: "#ff0000",
    outLine: 35,
    inLine: 15,
  };

  constructor() {
    super();

    const target = new Graphics();

    for (let i = 0; i < Target.params.radiuses.length; i++) {
      target
        .circle(Target.params.x, Target.params.y, Target.params.radiuses[i])
        .stroke({
          width: Target.params.strokeWidth,
          color: Target.params.strokeColor,
        });
    }

    target
      .moveTo(Target.params.x, Target.params.y - Target.params.outLine)
      .lineTo(Target.params.x, Target.params.y - Target.params.inLine)
      .moveTo(Target.params.x, Target.params.y + Target.params.outLine)
      .lineTo(Target.params.x, Target.params.y + Target.params.inLine)
      .moveTo(Target.params.x - Target.params.outLine, Target.params.y)
      .lineTo(Target.params.x - Target.params.inLine, Target.params.y)
      .moveTo(Target.params.x + Target.params.outLine, Target.params.y)
      .lineTo(Target.params.x + Target.params.inLine, Target.params.y)
      .stroke({
        width: Target.params.strokeWidth,
        color: Target.params.strokeColor,
      });

    this.addChild(target);
  }
}
