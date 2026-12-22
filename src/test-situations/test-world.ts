import { Container } from "pixi.js";

import { onGroundObjects } from "@objects/research-points/research-points";
import { enemies } from "@objects/enemies/manager";
import { Enemy } from "@objects/enemies/enemy";

import { WorldObjects } from "@test-situations/test-situation";

export function createTestWorld(
  worldLayer: Container,
  worldObjects?: WorldObjects,
) {
  for (const object of worldObjects?.researchPoints || []) {
    onGroundObjects.addResearcher(object.x, object.y);
  }

  for (const enemy of worldObjects?.enemies || []) {
    enemies.summonEnemy(Enemy, enemy.x, enemy.y, enemy.aiEnabled);
  }

  worldLayer.addChild(onGroundObjects);
}
