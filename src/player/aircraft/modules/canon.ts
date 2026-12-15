import { Graphics, Sprite, FederatedPointerEvent, Texture } from "pixi.js";
import { Module, ModuleConfig } from "@aircraft/module";

import { shootingManager } from "@shooting/manager";

import {
  generateTextureFromOrigin,
  makeBasicCircle,
} from "@utils/basic-graphic";

export type CanonType = "bullet" | "bomb" | "electric" | "fire" | "mine";

export class Canon extends Module {
  static readonly moduleConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 32,

    inventorySize: 10,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 40,

    baseGraphicalSize: 40,

    minRoadLength: 120,
    maxRoadLength: 200,

    maxHealth: 30,
  };

  static constructionRecipe = [
    { resourceName: "Gear", amount: 2 },
    { resourceName: "Metal", amount: 2 },
  ];

  private static baseParams = {
    baseColor: "#8d8b85",
    commonCanonCenterColor: "#eaff00",
    hugeCanonCenterColor: "#0033ff",
    electricCanonCenterColor: "#ffffff",
    fireCanonCenterColor: "#ff4d00",
    mineCanonCenterColor: "#00ff11",
  };

  public canonType: CanonType = "bullet";

  static commonCanonTexture: Texture;
  static hugeCanonTexture: Texture;
  static electricCanonTexture: Texture;
  static fireCanonTexture: Texture;
  static mineCanonTexture: Texture;

  constructor(x: number, y: number, isDecorative = false, health?: number) {
    super(x, y, "Canon", isDecorative, health);
    this.draw();
  }

  protected draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    let base;

    if (this.canonType === "bullet") {
      this.createCommonCanonTexture();

      base = new Sprite(Canon.commonCanonTexture);
    } else if (this.canonType === "bomb") {
      this.createHugeCanonTexture();

      base = new Sprite(Canon.hugeCanonTexture);
    } else if (this.canonType === "electric") {
      this.createElectricCanonTexture();

      base = new Sprite(Canon.electricCanonTexture);
    } else if (this.canonType === "fire") {
      this.createFireCanonTexture();

      base = new Sprite(Canon.fireCanonTexture);
    } else if (this.canonType === "mine") {
      this.createMineCanonTexture();

      base = new Sprite(Canon.mineCanonTexture);
    } else {
      this.createCommonCanonTexture();
      base = new Sprite(Canon.commonCanonTexture);
    }

    this.contentContainer.addChild(base);
  }

  private createCommonCanonTexture() {
    if (Canon.commonCanonTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize,
      Canon.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize - 10,
      Canon.baseParams.commonCanonCenterColor,
      false,
    );

    Canon.commonCanonTexture = generateTextureFromOrigin(baseGraphics);
  }

  private createHugeCanonTexture() {
    if (Canon.hugeCanonTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize,
      Canon.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize - 10,
      Canon.baseParams.hugeCanonCenterColor,
      false,
    );

    Canon.hugeCanonTexture = generateTextureFromOrigin(baseGraphics);
  }

  private createElectricCanonTexture() {
    if (Canon.electricCanonTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize,
      Canon.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize - 10,
      Canon.baseParams.electricCanonCenterColor,
      false,
    );

    Canon.electricCanonTexture = generateTextureFromOrigin(baseGraphics);
  }

  private createFireCanonTexture() {
    if (Canon.fireCanonTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize,
      Canon.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize - 10,
      Canon.baseParams.fireCanonCenterColor,
      false,
    );

    Canon.fireCanonTexture = generateTextureFromOrigin(baseGraphics);
  }

  private createMineCanonTexture() {
    if (Canon.mineCanonTexture) return;

    const baseGraphics = new Graphics();

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize,
      Canon.baseParams.baseColor,
      true,
    );

    makeBasicCircle(
      baseGraphics,
      Canon.moduleConfig.baseGraphicalSize - 10,
      Canon.baseParams.mineCanonCenterColor,
      false,
    );

    Canon.mineCanonTexture = generateTextureFromOrigin(baseGraphics);
  }

  animation() {}

  protected onClick(event: FederatedPointerEvent) {
    super.onClick(event, false);

    shootingManager.showModeButton(this.canonType);
  }

  public setCanonType(canonType: CanonType) {
    this.canonType = canonType;
    this.draw();
  }
}
