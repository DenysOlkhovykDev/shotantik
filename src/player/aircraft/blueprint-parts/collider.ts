import { Container, Text } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";

import { getDistance, isFar, isClose } from "@utils/basic-geometry";
import { Road } from "@roads/road";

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
    blueprintCenter: { x: number; y: number },
    private readonly updatePosition: (newX: number, newY: number) => void,
  ) {
    super();

    this.prevPosition = {
      x: blueprintCenter.x,
      y: blueprintCenter.y,
    };

    this.addChild(this.DEBUGCollisionDisplay);
  }

  public isTooMuchCollisions(
    blueprintCenter: { x: number; y: number },
    contentContainer: Container,
    delta: number,
  ) {
    if (
      getDistance(
        this.prevPosition.x,
        this.prevPosition.y,
        blueprintCenter.x,
        blueprintCenter.y,
      ) === 0
    ) {
      if (this.collisions > 0) {
        this.collisions -= 5 * delta;
      }
      if (contentContainer.tint !== 0x000000) {
        contentContainer.tint = "#000000";
      }
    } else if (contentContainer.tint !== 0xff0000) {
      contentContainer.tint = "#ff0000";
    }

    this.prevPosition = {
      x: blueprintCenter.x,
      y: blueprintCenter.y,
    };

    return this.collisions > 1000;
  }

  public checkCollisionAndMove(
    module: Module,
    blueprintCenter: { x: number; y: number },
    moduleConfig: ModuleConfig,
    roads: Road[],
    delta: number,
  ) {
    const moduleCenter = module.getBoundsCenter();

    if (
      isClose(
        moduleCenter.x,
        moduleCenter.y,
        module.moduleConfig.boundsRadius,
        blueprintCenter.x,
        blueprintCenter.y,
        moduleConfig.boundsRadius,
        20,
      )
    ) {
      this.collisions += this.collisionPenalty.withModule * delta;
      this.moveAwayFrom(blueprintCenter, moduleCenter, delta, 2);
    }

    this.checkRoadsCollision(
      module,
      blueprintCenter,
      moduleConfig,
      roads,
      delta,
    );

    if (import.meta.env.VITE_IS_DEBUG_BLUEPRINT_COLLISIONS === "true") {
      this.DEBUGCollisionDisplay.text = Math.trunc(this.collisions);
    }
  }

  public checkRoadLengthAndMove(
    sourceCenter: { x: number; y: number },
    blueprintCenter: { x: number; y: number },
    moduleConfig: ModuleConfig,
    delta: number,
  ) {
    if (
      isClose(
        blueprintCenter.x,
        blueprintCenter.y,
        moduleConfig.minRoadLength,
        sourceCenter.x,
        sourceCenter.y,
        0,
      )
    ) {
      this.collisions += this.collisionPenalty.tooClose * delta;
      this.moveAwayFrom(blueprintCenter, sourceCenter, delta, 2.5);
    }

    if (
      isFar(
        blueprintCenter.x,
        blueprintCenter.y,
        0,
        sourceCenter.x,
        sourceCenter.y,
        0,
        moduleConfig.maxRoadLength,
      )
    ) {
      this.collisions += this.collisionPenalty.tooFar * delta;
      this.moveTowards(blueprintCenter, sourceCenter, delta, 2.5);
    }
  }

  private moveAwayFrom(
    blueprintCenter: { x: number; y: number },
    target: { x: number; y: number },
    delta: number,
    speed: number,
  ) {
    this.move(blueprintCenter, target, delta, speed, -1);
  }

  private moveTowards(
    blueprintCenter: { x: number; y: number },
    target: { x: number; y: number },
    delta: number,
    speed: number,
  ) {
    this.move(blueprintCenter, target, delta, speed, 1);
  }

  private move(
    blueprintCenter: { x: number; y: number },
    target: { x: number; y: number },
    delta: number,
    speed: number,
    direction: 1 | -1,
  ) {
    const dx = target.x - blueprintCenter.x;
    const dy = target.y - blueprintCenter.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;

    const nx = (dx / len) * direction;
    const ny = (dy / len) * direction;

    blueprintCenter.x += nx * speed * delta;
    blueprintCenter.y += ny * speed * delta;

    this.updatePosition(blueprintCenter.x, blueprintCenter.y);
  }

  private checkRoadsCollision(
    module: Module,
    blueprintCenter: { x: number; y: number },
    moduleConfig: ModuleConfig,
    roads: Road[],
    delta: number,
  ) {
    this.checkModuleRoadsWithBlueprint(
      module,
      blueprintCenter,
      moduleConfig,
      delta,
    );
    this.checkBlueprintRoadsWithModule(module, blueprintCenter, roads, delta);
  }

  private checkModuleRoadsWithBlueprint(
    module: Module,
    blueprintCenter: { x: number; y: number },
    moduleConfig: ModuleConfig,
    delta: number,
  ) {
    const minDist = moduleConfig.boundsRadius + 25;

    for (const road of module.roads) {
      const from = road.from.getBaseCenter();
      const to = road.to.getBaseCenter();

      const closest = this.getClosestPointOnSegment(blueprintCenter, from, to);

      if (
        isClose(
          blueprintCenter.x,
          blueprintCenter.y,
          0,
          closest.x,
          closest.y,
          minDist,
        )
      ) {
        this.collisions += this.collisionPenalty.withRoad * delta;
        this.moveAwayFrom(blueprintCenter, closest, delta, 2);
      }
    }
  }

  private checkBlueprintRoadsWithModule(
    module: Module,
    blueprintCenter: { x: number; y: number },
    roads: Road[],
    delta: number,
  ) {
    const minDist = module.moduleConfig.boundsRadius + 5;

    const moduleCenter = module.getBoundsCenter();

    for (const road of roads) {
      if (road.from === module) continue;

      const from = road.from.getBaseCenter();
      const to = road.to.getBaseCenter();

      const closest = this.getClosestPointOnSegment(moduleCenter, from, to);

      const direction =
        (moduleCenter.x - closest.x) * -closest.aby +
        (moduleCenter.y - closest.y) * closest.abx;

      const sign = direction >= 0 ? 1 : -1;

      const normalX = -closest.aby * sign;
      const normalY = closest.abx * sign;

      if (
        isClose(
          moduleCenter.x,
          moduleCenter.y,
          0,
          closest.x,
          closest.y,
          minDist,
        )
      ) {
        this.collisions += this.collisionPenalty.withRoad * delta;

        const target = {
          x: moduleCenter.x + normalX,
          y: moduleCenter.y + normalY,
        };

        this.moveAwayFrom(blueprintCenter, target, delta, 2);
      }
    }
  }

  private getClosestPointOnSegment(
    p: { x: number; y: number },
    a: { x: number; y: number },
    b: { x: number; y: number },
  ) {
    const abx = b.x - a.x;
    const aby = b.y - a.y;

    const apx = p.x - a.x;
    const apy = p.y - a.y;

    const abLenSq = abx * abx + aby * aby || 1;

    const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));

    return {
      x: a.x + abx * t,
      y: a.y + aby * t,
      abx,
      aby,
    };
  }
}
