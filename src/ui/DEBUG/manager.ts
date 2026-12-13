import { Container, Text } from "pixi.js";

export class DEBUG_INFO_MANAGER extends Container {
  private DEBUG_TEXT = new Text({
    text: ``,
    style: {
      fill: "#000000",
      fontSize: 28,
    },
  });

  private rectWidth = 0;
  private rectHeight = 0;
  private appScreenWidth = 0;
  private appScreenHeight = 0;
  private scaleX = 0;
  private scaleY = 0;

  private previousFrameTime = performance.now();

  constructor() {
    super();

    this.position.set(100, 100);

    this.addChild(this.DEBUG_TEXT);
  }

  initialize(
    rectWidth: number,
    rectHeight: number,
    appScreenWidth: number,
    appScreenHeight: number,
    scaleX: number,
    scaleY: number,
  ) {
    this.rectWidth = rectWidth;
    this.rectHeight = rectHeight;
    this.appScreenWidth = appScreenWidth;
    this.appScreenHeight = appScreenHeight;
    this.scaleX = scaleX;
    this.scaleY = scaleY;
  }

  update(
    deltaFPS: number,
    deltaDeltaMS: number,
    pointersAmount: number,
    offsetX: number,
    offsetY: number,
  ) {
    const now = performance.now();

    const frameTime = now - this.previousFrameTime;
    this.previousFrameTime = now;

    this.DEBUG_TEXT.text = `${frameTime.toFixed(1)} ms, 
FPS: ${deltaFPS.toFixed(1)}, 
deltaMC: ${deltaDeltaMS.toFixed(1)}, 
pointers: ${pointersAmount}
offsetX: ${offsetX}
offsetY: ${offsetY}
CSS canvas: ${this.rectWidth.toFixed(0)}x${this.rectHeight.toFixed(0)}
Pixi screen: ${this.appScreenWidth}x${this.appScreenHeight}
CSS→Pixi: ${this.scaleX.toFixed(2)}x${this.scaleY.toFixed(2)}
Viewport: ${innerWidth}x${innerHeight}, DPR: ${devicePixelRatio}`;
  }
}
