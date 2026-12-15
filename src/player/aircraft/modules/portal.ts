import { Graphics, Sprite } from "pixi.js";
import { Module, ModuleConfig } from "@aircraft/module";
import {
  generateTextureFromOrigin,
  makeBasicCircle,
} from "@utils/basic-graphic";
import { getRadialPoint, getRadialLine } from "@utils/basic-geometry";

export class Portal extends Module {
  static moduleConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 32,

    inventorySize: 1,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 46,

    baseGraphicalSize: 38,

    minRoadLength: 120,
    maxRoadLength: 200,

    maxHealth: 30,
  };

  static constructionRecipe = [
    { resourceName: "Truss", amount: 1 },
    { resourceName: "Gear", amount: 1 },
    { resourceName: "Water", amount: 3 },
  ];

  private static baseParams = {
    baseColor: "#cab8db",
    backgroundColor: "#ae6bde",
    backgroundStrokeColor: "#581c74",
    backgroundPointsAmount: 8,
    backgroundSize: Portal.moduleConfig.baseGraphicalSize + 8,
    backgroundStrokeWidth: 4,
  };

  private static cubesParams = {
    positions: [
      { x: 0, y: -24 },
      { x: 10, y: -18 },
      { x: -10, y: -18 },
      { x: 20, y: 12 },
      { x: -20, y: 12 },
      { x: 20, y: 0 },
      { x: -20, y: 0 },
      { x: 20, y: -12 },
      { x: -20, y: -12 },
      { x: 10, y: 18 },
      { x: -10, y: 18 },
      { x: 0, y: 24 },
    ],

    baseColor: "#ae6bde",
    strokeWidth: 2,
    strokeColor: "#000000",
    baseRotation: Math.PI / 2,

    maxOffsetFromCenter: 4,
    minOffsetFromCenter: -2,
  };

  // contentContainer
  // ├── baseGraphics
  // ├── cubesGraphics

  private cubesGraphics: Graphics[] = [];

  private cubesMovingDirection = 1;
  private cubesOffsetFromCenter = 4;

  constructor(x: number, y: number, isDecorative = false, health?: number) {
    super(x, y, "Portal", isDecorative, health);
    this.draw();
    this.priorityForTasks = 5;
  }

  protected draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    this.createBaseTexture();

    const base = new Sprite(Portal.baseTexture);
    this.contentContainer.addChild(base);

    this.makeCubeStructure();
  }

  private createBaseTexture() {
    if (Portal.baseTexture) return;

    const baseGraphics = new Graphics();

    for (let i = 0; i < Portal.baseParams.backgroundPointsAmount; i++) {
      const { x, y } = getRadialPoint(
        i,
        Portal.baseParams.backgroundPointsAmount,
        Portal.baseParams.backgroundSize,
      );

      if (i === 0) {
        baseGraphics.moveTo(x, y);
      } else {
        baseGraphics.lineTo(x, y);
      }
    }

    baseGraphics.closePath().fill(Portal.baseParams.backgroundColor).stroke({
      width: Portal.baseParams.backgroundStrokeWidth,
      color: Portal.baseParams.backgroundStrokeColor,
    });

    makeBasicCircle(
      baseGraphics,
      Portal.moduleConfig.baseGraphicalSize,
      Portal.baseParams.baseColor,
      false,
    );

    Portal.baseTexture = generateTextureFromOrigin(baseGraphics);
  }

  private makeCubeStructure() {
    for (let i = 0; i < Portal.cubesParams.positions.length; i++) {
      this.cubesGraphics[i] = new Graphics();
      this.cubesGraphics[i].position.set(
        Portal.cubesParams.positions[i].x,
        Portal.cubesParams.positions[i].y,
      );
      this.makeCube(this.cubesGraphics[i], 8);
      this.contentContainer.addChild(this.cubesGraphics[i]);
    }
  }

  private makeCube(graphic: Graphics, size: number) {
    for (let i = 0; i < 3; i++) {
      const {
        startX: sx,
        startY: sy,
        endX: ex,
        endY: ey,
      } = getRadialLine(i, 3, 0, size);

      const { x: lx, y: ly } = getRadialPoint(i * 3 + 1.5, 3 * 3, size);

      const { x: rx, y: ry } = getRadialPoint(i * 3 + 3, 3 * 3, size);

      graphic
        .moveTo(sx, sy)
        .lineTo(ex, ey)
        .lineTo(lx, ly)
        .lineTo(rx, ry)
        .closePath()
        .stroke({
          width: Portal.cubesParams.strokeWidth,
          color: Portal.cubesParams.strokeColor,
          join: "round",
        })
        .fill(Portal.cubesParams.baseColor);

      graphic.rotation = Portal.cubesParams.baseRotation;
    }
  }

  animation(delta: number) {
    this.cubesOffsetFromCenter += 0.1 * delta * this.cubesMovingDirection;

    if (this.cubesOffsetFromCenter > Portal.cubesParams.maxOffsetFromCenter) {
      this.cubesOffsetFromCenter = Portal.cubesParams.maxOffsetFromCenter;
      this.cubesMovingDirection = -1;
    }

    if (this.cubesOffsetFromCenter < Portal.cubesParams.minOffsetFromCenter) {
      this.cubesOffsetFromCenter = Portal.cubesParams.minOffsetFromCenter;
      this.cubesMovingDirection = 1;
    }

    for (let i = 0; i < Portal.cubesParams.positions.length; i++) {
      const angleToPoint = Math.atan2(
        Portal.cubesParams.positions[i].y,
        Portal.cubesParams.positions[i].x,
      );

      const x = Math.cos(angleToPoint) * this.cubesOffsetFromCenter;
      const y = Math.sin(angleToPoint) * this.cubesOffsetFromCenter;

      this.cubesGraphics[i].position.set(
        Portal.cubesParams.positions[i].x + x,
        Portal.cubesParams.positions[i].y + y,
      );
    }
  }
}
