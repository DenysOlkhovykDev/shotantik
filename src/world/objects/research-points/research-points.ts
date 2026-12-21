import { Container } from "pixi.js";

import { eventManager } from "@events/manager";

import { aircraft } from "@aircraft/aircraft";
import { Researcher } from "@aircraft/modules/researcher";

import { chunkManager } from "@world-context";

import { compasses } from "@compass/manager";
import { researchManager } from "@research/manager";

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
      const object = this.objectsOnGround[i];

      object.isCollide = aircraft.checkCollisionWithAircraft(
        object.container.x,
        object.container.y,
        object.boundsRadius,
      ).result;

      if (object.isCollide) {
        eventManager.researchPointCollide();
        break;
      }
    }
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
    const { x: newX, y: newY } = chunkManager.findChunkWithoutIsland(x, y);

    this.addResearcher(newX, newY);

    compasses.addCompass(newX, newY, () => {
      return !isCurrentTargetReached() && hasClosedResearchMenu();
    });
  }
}

export const onGroundObjects = new OnGroundObjects();
