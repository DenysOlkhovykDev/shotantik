import { Graphics } from "pixi.js";

import { Module } from "@aircraft/module";

import { getDistance, isClose } from "@utils/basic-geometry";

export class Collider {
  public isCollideWithProjectile(
    x: number,
    y: number,
    radius: number,
    aircraftX: number,
    aircraftY: number,
    aircraftBoundsRadius: number,
    aircraftModules: Module[],
  ) {
    const result = this.checkCollisionWithAircraft(
      x,
      y,
      radius,
      aircraftX,
      aircraftY,
      aircraftBoundsRadius,
      aircraftModules,
    );

    if (result.result && result.module !== undefined) {
      result.module.takeDamage(1);
    }

    return result.result;
  }

  public checkCollisionWithAircraft(
    x: number,
    y: number,
    radius: number,
    aircraftX: number,
    aircraftY: number,
    aircraftBoundsRadius: number,
    aircraftModules: Module[],
  ) {
    if (
      this.overlapWithAircraftBounds(
        x,
        y,
        radius,
        aircraftX,
        aircraftY,
        aircraftBoundsRadius,
      )
    ) {
      for (const module of aircraftModules) {
        const result = module.overlapWithModuleBounds(x, y, radius);

        if (result) {
          return { result: true, module: module };
        }
      }
    }
    return { result: false, module: undefined };
  }

  private overlapWithAircraftBounds(
    x: number,
    y: number,
    radius: number,
    aircraftX: number,
    aircraftY: number,
    aircraftBoundsRadius: number,
  ) {
    return isClose(aircraftX, aircraftY, aircraftBoundsRadius, x, y, radius);
  }

  public setBoundsRadius(
    aircraftBoundsRadius: number,
    aircraftModules: Module[],
    DEBUGBoundsRadius: Graphics,
  ) {
    for (let i = 0; i < aircraftModules.length; i++) {
      const distanceFromCenter =
        getDistance(0, 0, aircraftModules[i].x, aircraftModules[i].y) +
        aircraftModules[i].moduleConfig.boundsRadius;

      if (distanceFromCenter > aircraftBoundsRadius) {
        aircraftBoundsRadius = distanceFromCenter;
        if (import.meta.env.VITE_IS_DEBUG_AIRCRAFT_BOUNDS === "true") {
          DEBUGBoundsRadius.clear();

          DEBUGBoundsRadius.circle(0, 0, aircraftBoundsRadius).stroke({
            width: 4,
            color: "#ff0000",
          });
        }
      }
    }

    return aircraftBoundsRadius;
  }
}
