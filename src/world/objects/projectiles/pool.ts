import { Container } from "pixi.js";

import { Projectile } from "./projectile";

import { Target } from "@objects/targets/target";
import { targetsManager } from "@objects/targets/manager";
import { enemies } from "@objects/enemies/manager";
import { aircraft } from "@aircraft/aircraft";

class activeProjectile {
  constructor(
    public projectile: Projectile,
    public toX: number,
    public toY: number,
    public owner: "player" | "enemy",
    public target?: Target,
  ) {}
}

class ProjectilePool extends Container {
  private pool: Projectile[] = [];

  private activeProjectiles: activeProjectile[] = [];

  public launchProjectile(
    projectileClass: new () => Projectile,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    owner: "player" | "enemy",
    target?: Target,
  ) {
    const projectile = this.get(projectileClass);

    projectile.position.set(fromX, fromY);

    this.activeProjectiles.push(
      new activeProjectile(projectile, toX, toY, owner, target),
    );
  }

  public moveActiveProjectiles(delta: number) {
    for (const projectile of [...this.activeProjectiles]) {
      let x = projectile.projectile.x;
      let y = projectile.projectile.y;

      const dx = projectile.toX - x;
      const dy = projectile.toY - y;

      const distance = Math.sqrt(dx * dx + dy * dy);

      let resultOfCollision = false;

      if (projectile.owner === "player") {
        resultOfCollision = enemies.isCollideWithProjectile(
          x,
          y,
          projectile.projectile.size,
        );
      } else if (projectile.owner === "enemy") {
        resultOfCollision = aircraft.isCollideWithProjectile(
          x,
          y,
          projectile.projectile.size,
        );
      }

      if (distance > 15 && !resultOfCollision) {
        const vx = dx / distance;
        const vy = dy / distance;

        x += vx * 8 * delta;
        y += vy * 8 * delta;
      } else {
        const result = projectile.projectile.afterStopActivity();
        if (!result) {
          this.release(projectile.projectile);

          if (projectile.target !== undefined) {
            targetsManager.removeTarget(projectile.target);
          }
        }
      }

      projectile.projectile.position.set(x, y);
    }
  }

  private get(projectileClass: new () => Projectile): Projectile {
    let projectile = this.pool.find((item) => item instanceof projectileClass);

    if (projectile) {
      this.pool.splice(this.pool.indexOf(projectile), 1);
    } else {
      projectile = new projectileClass();
      this.addChild(projectile);
    }

    projectile.reset();

    return projectile;
  }

  private release(projectile: Projectile) {
    projectile.visible = false;
    this.pool.push(projectile);

    const index = this.activeProjectiles.findIndex(
      (item) => item.projectile === projectile,
    );

    if (index > -1) {
      this.activeProjectiles.splice(index, 1);
    }
  }
}

export const projectilePool = new ProjectilePool();
