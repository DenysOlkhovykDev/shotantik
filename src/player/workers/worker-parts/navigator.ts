import { Module } from "@aircraft/module";

import { aircraft } from "@aircraft/aircraft";

import { Task } from "@tasks/task";
import { Worker } from "@workers/worker";

import { getRandomPointInRadius } from "@utils/basic-geometry";

const isTest = import.meta.env.MODE === "test";

const NavigationState = {
  stay: "stay",
  move: "move",
} as const;

type NavigationState = (typeof NavigationState)[keyof typeof NavigationState];

export class Navigator {
  private path: Module[] = [];
  state: NavigationState;

  private isInBetterPlace = false;
  private betterPlaceX: number | undefined;
  private betterPlaceY: number | undefined;

  constructor(public currentPlatform: Module) {
    this.state = "stay";
  }

  public moveToTargetModule(
    worker: Worker,
    movingSpeed: number,
    delta: number,
  ) {
    if (this.path.length > 0) {
      const isExist = aircraft.modules.indexOf(this.path[0]);

      if (isExist === -1) {
        worker.stopDoingTask();
        this.path = [];

        return;
      }

      const targetCenter = this.path[0].getBaseCenter();

      const result = worker.legs.moveCharacter(
        worker.body,
        targetCenter.x,
        targetCenter.y,
        movingSpeed,
        delta,
      );

      if (result) {
        this.onReachTargetModule();
      }
    } else {
      this.state = "stay";
    }
  }

  public moveToBetterPlace(worker: Worker, movingSpeed: number, delta: number) {
    if (!this.isInBetterPlace && !isTest) {
      if (this.betterPlaceX === undefined || this.betterPlaceY === undefined) {
        const targetCenter = this.currentPlatform.getBaseCenter();

        const { x, y } = getRandomPointInRadius(
          this.currentPlatform.moduleConfig.storageRadius,
        );

        this.betterPlaceX = targetCenter.x + x;
        this.betterPlaceY = targetCenter.y + y;
      } else {
        const result = worker.legs.moveCharacter(
          worker.body,
          this.betterPlaceX,
          this.betterPlaceY,
          movingSpeed,
          delta,
        );

        if (result) {
          this.isInBetterPlace = true;
        }
      }
    }
  }

  private onReachTargetModule() {
    this.currentPlatform = this.path[0];

    this.path.shift();

    if (this.path.length === 0) {
      this.state = "stay";
    }
  }

  public pickPathToModule(task: Task) {
    this.path = task.getRouteForTarget(this.currentPlatform);

    this.pathMovingPreparing();
  }

  public pickPathToResource(task: Task) {
    const [path, resource] = task.getRouteForResource(
      this.currentPlatform,
      true,
    );

    this.path = path;

    this.pathMovingPreparing();

    return resource;
  }

  private pathMovingPreparing() {
    this.path.shift();

    this.state = "move";
    this.isInBetterPlace = false;
    this.betterPlaceX = undefined;
    this.betterPlaceY = undefined;
  }
}
