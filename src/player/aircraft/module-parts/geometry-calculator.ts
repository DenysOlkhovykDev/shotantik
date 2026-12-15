import { Module } from "@aircraft/module";

export class GeometryCalculator {
  orientation = 0;

  constructor(private readonly module: Module) {}

  public getBaseCenter() {
    return {
      x: this.module.x,
      y: this.module.y,
    };
  }

  public getBoundsCenter() {
    return {
      x: this.module.x + this.module.moduleConfig.boundsCenter.x,
      y: this.module.y + this.module.moduleConfig.boundsCenter.y,
    };
  }

  public getBoundsRadius() {
    return this.module.moduleConfig.boundsRadius;
  }

  public getStorageRadius() {
    return this.module.moduleConfig.storageRadius;
  }

  public orientByConstructionDirection(from: Module) {
    const fromCenter = from.geometry.getBaseCenter();
    const toCenter = this.getBaseCenter();

    const dx = toCenter.x - fromCenter.x;
    const dy = toCenter.y - fromCenter.y;

    if (dx === 0 && dy === 0) return;

    this.orientation = Math.atan2(dy, dx);
    this.applyGeometryTransform();
  }

  public applyGeometryTransform() {
    this.module.shadowFilter.position.set(
      this.module.moduleConfig.boundsCenter.x,
      this.module.moduleConfig.boundsCenter.y,
    );

    this.module.resourceStorage.position.set(
      this.module.moduleConfig.storageCenter.x,
      this.module.moduleConfig.storageCenter.y,
    );

    this.module.recipeSign.position.set(
      this.module.moduleConfig.boundsCenter.x,
      this.module.moduleConfig.boundsCenter.y -
        this.module.moduleConfig.boundsRadius -
        15,
    );

    this.module.healthBar.position.set(
      this.module.moduleConfig.boundsCenter.x,
      this.module.moduleConfig.boundsCenter.y,
    );

    this.module.baseContainer.rotation = this.orientation;
  }
}
