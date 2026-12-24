import { Container } from "pixi.js";

import { chunkManager } from "@world-context";

import { Enemy } from "@objects/enemies/enemy";

import { isClose } from "@utils/basic-geometry";
import { aircraft } from "@aircraft/aircraft";

class activeEnemy {
  constructor(public enemy: Enemy) {}
}

class EnemiesPool extends Container {
  private pool: Enemy[] = [];

  private activeEnemies: activeEnemy[] = [];

  public summonEnemy(
    enemyClass: new () => Enemy,
    x: number,
    y: number,
    aiEnabled: boolean,
  ) {
    const enemy = this.get(enemyClass);

    enemy.setIsAIEnabled(aiEnabled);

    const { x: newX, y: newY } = chunkManager.findChunkWithoutIsland(x, y);

    enemy.position.set(newX, newY);

    this.activeEnemies.push(new activeEnemy(enemy));
  }

  public isCollideWithProjectile(x: number, y: number, radius: number) {
    for (const enemy of [...this.activeEnemies]) {
      if (
        isClose(enemy.enemy.x, enemy.enemy.y, enemy.enemy.size, x, y, radius)
      ) {
        this.killEnemy(enemy.enemy);

        return true;
      }
    }
    return false;
  }

  public isCollideWithEnemy(x: number, y: number, enemyForCheck: Enemy) {
    for (const enemy of [...this.activeEnemies]) {
      if (enemyForCheck !== enemy.enemy) {
        if (
          isClose(
            enemy.enemy.x,
            enemy.enemy.y,
            enemy.enemy.size,
            x,
            y,
            enemyForCheck.size,
          )
        ) {
          return true;
        }
      }
    }
    return false;
  }

  public isCollideWithAircraft() {
    for (const enemy of [...this.activeEnemies]) {
      if (
        aircraft.checkCollisionWithAircraft(
          enemy.enemy.x,
          enemy.enemy.y,
          enemy.enemy.size,
        ).result
      ) {
        this.killEnemy(enemy.enemy);
      }
    }
  }

  public moveActiveEnemies(delta: number) {
    for (const enemy of [...this.activeEnemies]) {
      enemy.enemy.move(delta);
    }
  }

  private get(enemyClass: new () => Enemy): Enemy {
    let enemy = this.pool.find((item) => item instanceof enemyClass);

    if (enemy) {
      this.pool.splice(this.pool.indexOf(enemy), 1);
    } else {
      enemy = new enemyClass();

      this.addChild(enemy);
    }

    enemy.reset();

    return enemy;
  }

  private killEnemy(enemy: Enemy) {
    enemy.visible = false;
    this.pool.push(enemy);

    const index = this.activeEnemies.findIndex((item) => item.enemy === enemy);

    if (index > -1) {
      this.activeEnemies.splice(index, 1);
    }
  }
}

export const enemies = new EnemiesPool();
