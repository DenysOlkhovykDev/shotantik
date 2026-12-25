import { aircraft } from "@aircraft/aircraft";
import { Module } from "@aircraft/module";
import { isClose, rotatePointByCenter } from "@utils/basic-geometry";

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

  public getBoundsCenterInWorld() {
    return rotatePointByCenter(
      aircraft.x + this.getBoundsCenter().x,
      aircraft.y + this.getBoundsCenter().y,
      aircraft.x,
      aircraft.y,
      aircraft.rotation,
    );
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

  public overlapWithModuleBounds(x: number, y: number, radius: number) {
    const moduleCoordinate = this.getBoundsCenterInWorld();

    return isClose(
      moduleCoordinate.x,
      moduleCoordinate.y,
      this.module.moduleConfig.boundsRadius,
      x,
      y,
      radius,
    );
  }
}
