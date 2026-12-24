import { Container, Text } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";

import { getDistance, isFar, isClose } from "@utils/basic-geometry";
import { Blueprint } from "@aircraft/blueprint";

export class Collider extends Container {
  private collisions = 0;

  private DEBUGCollisionDisplay = new Text({
    text: "",
    style: {
      fill: "#000000",
      fontSize: 24,
    },
  });

  private collisionPenalty = {
    withModule: 5,
    tooFar: 8,
    tooClose: 8,
    withRoad: 5,
  };

  private prevPosition = {
    x: 0,
    y: 0,
  };

  constructor(
    private readonly blueprint: Blueprint,
    private readonly moduleConfig: ModuleConfig,
  ) {
    super();

    this.prevPosition = {
      x: this.blueprint.getBoundsCenter().x,
      y: this.blueprint.getBoundsCenter().y,
    };

    this.addChild(this.DEBUGCollisionDisplay);
  }

  public isTooMuchCollisions(delta: number) {
    if (
      getDistance(
        this.prevPosition.x,
        this.prevPosition.y,
        this.blueprint.getBoundsCenter().x,
        this.blueprint.getBoundsCenter().y,
      ) === 0
    ) {
      if (this.collisions > 0) {
        this.collisions -= 5 * delta;
      }
      if (this.blueprint.contentContainer.tint !== 0x000000) {
        this.blueprint.contentContainer.tint = "#000000";
      }
    } else if (this.blueprint.contentContainer.tint !== 0xff0000) {
      this.blueprint.contentContainer.tint = "#ff0000";
    }

    this.prevPosition = {
      x: this.blueprint.getBoundsCenter().x,
      y: this.blueprint.getBoundsCenter().y,
    };

    return this.collisions > 1000;
  }

  public checkCollisionAndMove(module: Module, delta: number) {
    const moduleCenter = module.getBoundsCenter();
    const blueprintCenter = this.blueprint.getBoundsCenter();

    if (
      isClose(
        moduleCenter.x,
        moduleCenter.y,
        module.moduleConfig.boundsRadius,
        blueprintCenter.x,
        blueprintCenter.y,
        this.moduleConfig.boundsRadius,
        20,
      )
    ) {
      this.collisions += this.collisionPenalty.withModule * delta;
      this.moveAwayFrom(
        module.getBoundsCenter().x,
        module.getBoundsCenter().y,
        delta,
        2,
      );
    }

    this.checkRoadsCollision(module, delta);

    if (import.meta.env.VITE_IS_DEBUG_BLUEPRINT_COLLISIONS === "true") {
      this.DEBUGCollisionDisplay.text = Math.trunc(this.collisions);
    }
  }

  public checkRoadLengthAndMove(delta: number) {
    const sourceCenter = this.blueprint.roads[0].from.getBaseCenter();
    const blueprintCenter = this.blueprint.getBaseCenter();

    if (
      isClose(
        blueprintCenter.x,
        blueprintCenter.y,
        this.moduleConfig.minRoadLength,
        sourceCenter.x,
        sourceCenter.y,
        0,
      )
    ) {
      this.collisions += this.collisionPenalty.tooClose * delta;
      this.moveAwayFrom(sourceCenter.x, sourceCenter.y, delta, 2.5);
    }

    if (
      isFar(
        blueprintCenter.x,
        blueprintCenter.y,
        0,
        sourceCenter.x,
        sourceCenter.y,
        0,
        this.moduleConfig.maxRoadLength,
      )
    ) {
      this.collisions += this.collisionPenalty.tooFar * delta;
      this.moveTowards(sourceCenter.x, sourceCenter.y, delta, 2.5);
    }
  }

  private moveAwayFrom(x: number, y: number, delta: number, speed: number) {
    this.move(x, y, delta, speed, -1);
  }

  private moveTowards(x: number, y: number, delta: number, speed: number) {
    this.move(x, y, delta, speed, 1);
  }

  private move(
    x: number,
    y: number,
    delta: number,
    speed: number,
    direction: 1 | -1,
  ) {
    const center = this.blueprint.getBaseCenter();

    const dx = x - center.x;
    const dy = y - center.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;

    const nx = (dx / len) * direction;
    const ny = (dy / len) * direction;

    this.blueprint.x += nx * speed * delta;
    this.blueprint.y += ny * speed * delta;

    this.blueprint.position.set(this.blueprint.x, this.blueprint.y);
    this.blueprint.orientByConstructionDirection(this.blueprint.roads[0].from);

    for (const road of this.blueprint.roads) {
      road.draw(road.from, road.to);
    }
  }

  private checkRoadsCollision(module: Module, delta: number) {
    this.checkModuleRoadsWithBlueprint(module, delta);
    this.checkBlueprintRoadsWithModule(module, delta);
  }

  private checkModuleRoadsWithBlueprint(module: Module, delta: number) {
    const minDist = this.moduleConfig.boundsRadius + 25;

    const { x: px, y: py } = this.blueprint.getBoundsCenter();

    for (const road of module.roads) {
      const from = road.from.getBaseCenter();
      const to = road.to.getBaseCenter();

      const closest = this.getClosestPointOnSegment(
        px,
        py,
        from.x,
        from.y,
        to.x,
        to.y,
      );

      if (isClose(px, py, 0, closest.x, closest.y, minDist)) {
        this.collisions += this.collisionPenalty.withRoad * delta;
        this.moveAwayFrom(closest.x, closest.y, delta, 2);
      }
    }
  }

  private checkBlueprintRoadsWithModule(module: Module, delta: number) {
    const minDist = module.moduleConfig.boundsRadius + 5;

    const { x: px, y: py } = module.getBoundsCenter();

    for (const road of this.blueprint.roads) {
      if (road.from === module) continue;

      const from = road.from.getBaseCenter();
      const to = road.to.getBaseCenter();

      const closest = this.getClosestPointOnSegment(
        px,
        py,
        from.x,
        from.y,
        to.x,
        to.y,
      );

      const direction =
        (px - closest.x) * -closest.aby + (py - closest.y) * closest.abx;

      const sign = direction >= 0 ? 1 : -1;

      const normalX = -closest.aby * sign;
      const normalY = closest.abx * sign;

      if (isClose(px, py, 0, closest.x, closest.y, minDist)) {
        this.collisions += this.collisionPenalty.withRoad * delta;
        this.moveAwayFrom(px + normalX, py + normalY, delta, 2);
      }
    }
  }

  private getClosestPointOnSegment(
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
  ) {
    const abx = bx - ax;
    const aby = by - ay;

    const apx = px - ax;
    const apy = py - ay;

    const abLenSq = abx * abx + aby * aby || 1;

    const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));

    return {
      x: ax + abx * t,
      y: ay + aby * t,
      abx,
      aby,
    };
  }
}
