import { aircraft } from "@aircraft/aircraft";
import { Module } from "@aircraft/module";
import { Blueprint } from "@aircraft/blueprint";

import { BlueprintRoad } from "@roads/blueprint-road";

import { Resource } from "@resources/resource";

import { aStar, dijkstra, buildPath } from "@utils/algorithms";

export const JobType = {
  delivering: "delivering",
  construction: "construction",
  production: "production",
} as const;

export type JobType = (typeof JobType)[keyof typeof JobType];

export const TaskStatus = {
  available: "available",
  inProgress: "inProgress",
  completed: "completed",
} as const;

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export class Task {
  status: TaskStatus = TaskStatus.available;
  reservedResource?: Resource;
  reservedAt?: Module;

  constructor(
    public target: Module,
    public jobType: JobType,
    public priority: number,
    public resource?: string,
    public blueprint?: Blueprint | BlueprintRoad,
  ) {}

  public getRouteForTarget(current: Module): Module[] {
    return aStar(current, this.target);
  }

  public getRouteForResource(
    start: Module,
    reserve: boolean,
  ): [Module[], Resource | undefined, number | undefined] {
    const { distances, previous } = dijkstra(start);

    let bestModule: Module | undefined = undefined;
    let bestDistance = Infinity;
    let bestResource: Resource | undefined = undefined;

    for (const module of aircraft.modules) {
      if (module === this.target) continue;

      const resource = this.findNeededResource(module);

      if (resource) {
        const distanceToResource = distances.get(module);
        const { distances: distancesFromResource } = dijkstra(module);
        const distanceFromResourceToTarget = distancesFromResource.get(
          this.target,
        );

        if (
          distanceToResource === undefined ||
          distanceFromResourceToTarget === undefined ||
          !Number.isFinite(distanceToResource) ||
          !Number.isFinite(distanceFromResourceToTarget)
        ) {
          continue;
        }

        const totalDistance = distanceToResource + distanceFromResourceToTarget;

        if (totalDistance < bestDistance) {
          bestDistance = totalDistance;
          bestModule = module;
          bestResource = resource;
        }
      }
    }

    if (!bestModule || !bestResource) return [[], undefined, undefined];

    if (reserve) {
      bestResource.isReserved = true;
      this.reservedResource = bestResource;
      this.reservedAt = bestModule;
    }

    return [buildPath(previous, bestModule), bestResource, bestDistance];
  }

  public releaseResourceReservation() {
    if (this.reservedResource) {
      this.reservedResource.isReserved = false;
      this.reservedResource = undefined;
    }

    this.reservedAt = undefined;
  }

  private findNeededResource(module: Module): Resource | undefined {
    for (const resource of module.resourceStorage.resources) {
      if (resource.resourceType === this.resource && !resource.isReserved) {
        return resource;
      }
    }

    return undefined;
  }
}
