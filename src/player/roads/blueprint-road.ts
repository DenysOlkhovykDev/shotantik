import { Graphics } from "pixi.js";

import { aircraft } from "@aircraft/aircraft";
import { Module } from "@aircraft/module";

import { Resource } from "@resources/resource";
import { Task, TaskStatus } from "@tasks/task";

export class BlueprintRoad {
  private static params = {
    strokeWidth: 8,
    strokeColor: "#000000",

    baseWidth: 4,
    baseColor: "#737675",
  };

  graphic: Graphics;

  reservedConstructionResource: Resource | undefined = undefined;
  tasks: Task[] = [];

  constructor(
    public from: Module,
    public to: Module,
  ) {
    this.graphic = new Graphics();
    this.draw(from, to);
  }

  draw(from: Module, to: Module) {
    this.graphic.clear();

    this.drawDashedLine(from, to);

    this.graphic.eventMode = "none";
  }

  private drawDashedLine(from: Module, to: Module, dash = 8, gap = 14) {
    const fromCenter = from.getBaseCenter();
    const toCenter = to.getBaseCenter();
    const decorationCenter = to.getBoundsCenter();

    const dx = toCenter.x - fromCenter.x;
    const dy = toCenter.y - fromCenter.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return;

    const dirX = dx / distance;
    const dirY = dy / distance;

    const decorationDx = decorationCenter.x - fromCenter.x;
    const decorationDy = decorationCenter.y - fromCenter.y;
    const projection = decorationDx * dirX + decorationDy * dirY;
    const perpendicularDistanceSquared =
      decorationDx * decorationDx +
      decorationDy * decorationDy -
      projection * projection;
    const radiusSquared =
      to.moduleConfig.boundsRadius * to.moduleConfig.boundsRadius;

    let effectiveDistance = distance;
    if (perpendicularDistanceSquared <= radiusSquared) {
      const distanceToIntersection = Math.sqrt(
        radiusSquared - perpendicularDistanceSquared,
      );
      effectiveDistance = Math.max(
        0,
        Math.min(distance, projection - distanceToIntersection - dash / 2),
      );
    }

    const step = dash + gap;
    const amount = Math.floor(effectiveDistance / step) + 1;

    for (let i = 0; i < amount; i++) {
      const start = i * step;
      const end = Math.min(start + dash, effectiveDistance);

      const x1 = fromCenter.x + dirX * start;
      const y1 = fromCenter.y + dirY * start;

      const x2 = fromCenter.x + dirX * end;
      const y2 = fromCenter.y + dirY * end;

      this.graphic.moveTo(x1, y1);
      this.graphic.lineTo(x2, y2);
      this.graphic.stroke({
        width: BlueprintRoad.params.strokeWidth,
        color: BlueprintRoad.params.strokeColor,
        cap: "round",
      });

      this.graphic.moveTo(x1, y1);
      this.graphic.lineTo(x2, y2);
      this.graphic.stroke({
        width: BlueprintRoad.params.baseWidth,
        color: BlueprintRoad.params.baseColor,
        cap: "round",
      });
    }
  }

  public reserveConstructionResource(resource: Resource) {
    resource.isReserved = true;
    this.reservedConstructionResource = resource;
  }

  public onBlueprintResourceAdded(task: Task, resource: Resource) {
    if (task.resource) {
      const index = this.tasks.indexOf(task);
      if (index !== -1) {
        task.status = TaskStatus.completed;
        this.tasks.splice(index, 1);
        this.reserveConstructionResource(resource);
      }
    }

    this.blueprintRoadToRoad();
  }

  public blueprintRoadToRoad() {
    if (this.reservedConstructionResource) {
      const hasAllReservedResources =
        this.from.resourceStorage.resources.includes(
          this.reservedConstructionResource,
        );

      if (this.tasks.length === 0 && hasAllReservedResources) {
        this.from.takeResourceByTypeWithoutRefresh(
          this.reservedConstructionResource,
        );

        this.reservedConstructionResource = undefined;

        aircraft.addRoad(this.from, this.to);

        this.graphic.destroy();
      }
    }
  }

  public unsubscribe?: () => void;
}
