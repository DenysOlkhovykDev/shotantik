import { Container } from "pixi.js";

import { eventManager } from "@events/manager";

import { aircraft } from "@aircraft/aircraft";
import { Module } from "@aircraft/module";
import { Researcher } from "@aircraft/modules/researcher";

import { Chunk } from "@chunks/chunk";
import { chunkManager } from "../../../main";

import { compasses } from "@compass/manager";
import { researchManager } from "@research/manager";

import { getDistance } from "@utils/basic-geometry";
import {
  hasClosedResearchMenu,
  isCurrentTargetReached,
} from "@utils/tutorial-conditions";

type GroundObject = {
  container: Container;
  boundsRadius: number;
  isCollide: boolean;
};

class OnGroundObjects extends Container {
  public objectsOnGround: GroundObject[] = [];

  public addResearcher(x: number, y: number) {
    const researcher = new Researcher(x, y);

    this.objectsOnGround.push({
      container: researcher,
      boundsRadius: researcher.moduleConfig.boundsRadius,
      isCollide: false,
    });
    researcher.eventMode = "none";

    this.addChild(researcher);
  }

  public checkCollision() {
    for (let i = 0; i < this.objectsOnGround.length; i++) {
      if (this.overlapWithAircraftBounds(this.objectsOnGround[i])) {
        const worldAngle = aircraft.rotation;
        const cos = Math.cos(worldAngle);
        const sin = Math.sin(worldAngle);

        for (const module of aircraft.modules) {
          this.objectsOnGround[i].isCollide = this.overlapWithModule(
            this.objectsOnGround[i],
            module,
            aircraft.x,
            aircraft.y,
            sin,
            cos,
          );

          if (this.objectsOnGround[i].isCollide) {
            eventManager.researchPointCollide();
            break;
          }
        }
      }
    }
  }

  private overlapWithAircraftBounds(object: GroundObject) {
    return (
      getDistance(
        aircraft.x,
        aircraft.y,
        object.container.x,
        object.container.y,
      ) <=
      aircraft.boundsRadius + object.boundsRadius
    );
  }

  private overlapWithModule(
    object: GroundObject,
    module: Module,
    worldX: number,
    worldY: number,
    sin: number,
    cos: number,
  ) {
    const localX = module.x + module.moduleConfig.boundsCenter.x;
    const localY = module.y + module.moduleConfig.boundsCenter.y;

    const moduleX = worldX + localX * cos - localY * sin;
    const moduleY = worldY + localX * sin + localY * cos;

    const distance = getDistance(
      moduleX,
      moduleY,
      object.container.x,
      object.container.y,
    );

    return (
      distance <
      module.moduleConfig.boundsRadius + Researcher.moduleConfig.boundsRadius
    );
  }

  public deleteOldAndCreateNewTarget() {
    this.deleteOldTarget();

    researchManager.researchProgress.unusedPoints++;

    const angle = Math.random() * Math.PI * 2;
    const radius =
      researchManager.researchProgress.minDistanceToNextResearcher +
      Math.random() * 1000;

    researchManager.researchProgress.minDistanceToNextResearcher *= 2;

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    this.createNewTarget(x, y);
  }

  private deleteOldTarget() {
    for (let i = 0; i < this.objectsOnGround.length; i++) {
      if (this.objectsOnGround[i].isCollide) {
        compasses.deleteCompass(
          this.objectsOnGround[i].container.x,
          this.objectsOnGround[i].container.y,
        );

        this.objectsOnGround[i].container.destroy();
        this.objectsOnGround.splice(i, 1);
        i--;
      }
    }
  }

  public createNewTarget(x: number, y: number) {
    let { x: chunkX, y: chunkY } = chunkManager.getChunkCoordinates(x, y);

    while (Chunk.isIslandInChunk(chunkX, chunkY)) {
      y += 100;
      ({ x: chunkX, y: chunkY } = chunkManager.getChunkCoordinates(x, y));
    }

    this.addResearcher(x, y);

    compasses.addCompass(x, y, () => {
      return !isCurrentTargetReached() && hasClosedResearchMenu();
    });
  }
}

export const onGroundObjects = new OnGroundObjects();
