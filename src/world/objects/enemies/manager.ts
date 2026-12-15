import { Container } from "pixi.js";
import { Enemy } from "./enemy";
import { getDistance, rotatePointByCenter } from "@utils/basic-geometry";
import { aircraft } from "@aircraft/aircraft";
import { Module } from "@aircraft/module";

class activeEnemy {
  constructor(public enemy: Enemy) {}
}

class EnemiesPool extends Container {
  private pool: Enemy[] = [];

  private activeEnemies: activeEnemy[] = [];

  public summonEnemy(enemyClass: new () => Enemy, x: number, y: number) {
    const enemy = this.get(enemyClass);

    enemy.position.set(x, y);

    this.activeEnemies.push(new activeEnemy(enemy));
  }

  public isCollideWithProjectile(x: number, y: number, radius: number) {
    for (const enemy of [...this.activeEnemies]) {
      const distance = getDistance(enemy.enemy.x, enemy.enemy.y, x, y);

      if (distance < enemy.enemy.size + radius) {
        this.killEnemy(enemy.enemy);

        return true;
      }
    }
    return false;
  }

  public isCollideWithEnemy(x: number, y: number, enemyForCheck: Enemy) {
    for (const enemy of [...this.activeEnemies]) {
      if (enemyForCheck !== enemy.enemy) {
        const distance = getDistance(enemy.enemy.x, enemy.enemy.y, x, y);

        if (distance < enemy.enemy.size + enemyForCheck.size) {
          return true;
        }
      }
    }
    return false;
  }

  public isCollideWithAircraft() {
    for (const enemy of [...this.activeEnemies]) {
      if (this.overlapWithAircraftBounds(enemy.enemy)) {
        for (const module of aircraft.modules) {
          const result = this.overlapWithModule(enemy.enemy, module);

          if (result) {
            this.killEnemy(enemy.enemy);
          }
        }
      }
    }
  }

  private overlapWithAircraftBounds(enemy: Enemy) {
    return (
      getDistance(aircraft.x, aircraft.y, enemy.x, enemy.y) <=
      aircraft.boundsRadius + enemy.size
    );
  }

  private overlapWithModule(enemy: Enemy, module: Module) {
    const moduleCoordinate = rotatePointByCenter(
      aircraft.x + module.getBoundsCenter().x,
      aircraft.y + module.getBoundsCenter().y,
      aircraft.x,
      aircraft.y,
      aircraft.rotation,
    );

    return (
      getDistance(moduleCoordinate.x, moduleCoordinate.y, enemy.x, enemy.y) <=
      module.moduleConfig.boundsRadius + enemy.size
    );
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
  }
}

export const enemies = new EnemiesPool();
