import { Container } from "pixi.js";

import { aircraft } from "@aircraft/aircraft";
import { isClose, rotatePointByCenter } from "@utils/basic-geometry";

export class GeometryCalculator {
  orientation = 0;

  constructor() {}

  public getBoundsCenterInWorld(module: { x: number; y: number }) {
    return rotatePointByCenter(
      aircraft.x + module.x,
      aircraft.y + module.y,
      aircraft.x,
      aircraft.y,
      aircraft.rotation,
    );
  }

  public orientByConstructionDirection(
    fromCenter: { x: number; y: number },
    toCenter: { x: number; y: number },
    boundsCenter: { x: number; y: number },
    storageCenter: { x: number; y: number },
    boundsRadius: number,
    shadowFilter: Container,
    resourceStorage: Container,
    recipeSign: Container,
    healthBar: Container,
    baseContainer: Container,
  ) {
    const dx = toCenter.x - fromCenter.x;
    const dy = toCenter.y - fromCenter.y;

    if (dx === 0 && dy === 0) return;

    this.orientation = Math.atan2(dy, dx);
    this.applyGeometryTransform(
      boundsCenter,
      storageCenter,
      boundsRadius,
      shadowFilter,
      resourceStorage,
      recipeSign,
      healthBar,
      baseContainer,
    );
  }

  public applyGeometryTransform(
    boundsCenter: { x: number; y: number },
    storageCenter: { x: number; y: number },
    boundsRadius: number,
    shadowFilter: Container,
    resourceStorage: Container,
    recipeSign: Container,
    healthBar: Container,
    baseContainer: Container,
  ) {
    shadowFilter.position.set(boundsCenter.x, boundsCenter.y);

    resourceStorage.position.set(storageCenter.x, storageCenter.y);

    recipeSign.position.set(boundsCenter.x, boundsCenter.y - boundsRadius - 15);

    healthBar.position.set(boundsCenter.x, boundsCenter.y);

    baseContainer.rotation = this.orientation;
  }

  public overlapWithModuleBounds(
    module: { x: number; y: number },
    boundsRadius: number,
    x: number,
    y: number,
    radius: number,
  ) {
    const moduleCoordinate = this.getBoundsCenterInWorld(module);

    return isClose(
      moduleCoordinate.x,
      moduleCoordinate.y,
      boundsRadius,
      x,
      y,
      radius,
    );
  }
}
