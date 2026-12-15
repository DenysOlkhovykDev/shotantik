import { Container, Texture } from "pixi.js";

export abstract class Projectile extends Container {
  static baseTexture: Texture;

  public abstract size: number;

  constructor() {
    super();
  }

  protected abstract draw(): void;

  public reset() {
    this.removeChildren();

    this.draw();

    this.visible = true;
    this.alpha = 1;
    this.rotation = 0;
  }

  public abstract afterStopActivity(): boolean;
}
