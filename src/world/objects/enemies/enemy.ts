import { Container, Graphics } from "pixi.js";

import { chunkManager } from "@world-context";

import { aircraft } from "@aircraft/aircraft";

import { enemies } from "@objects/enemies/manager";
import { projectilePool } from "@objects/projectiles/pool";
import { Bullet } from "@objects/projectiles/bullet";

import { getRandomPointInRadius } from "@utils/basic-geometry";

export class Enemy extends Container {
  private body: Graphics;

  public size = 40;

  private targetPositionX: number | undefined;
  private targetPositionY: number | undefined;

  private minDistance = 300;
  private maxDistance = 700;
  private ignoreDistance = 1500;

  private shootingCooldown = 0;

  private isAIEnabled: boolean | undefined;

  constructor() {
    super();

    this.body = new Graphics();

    this.draw();
  }

  private draw() {
    this.body.clear();

    this.body
      .circle(0, 0, this.size)
      .fill("#50dace")
      .stroke({ width: 4, color: "#1e59a7" });

    this.body
      .circle(-this.size, 0, 12)
      .fill("#5093da")
      .stroke({ width: 4, color: "#1e59a7" });
    this.body
      .circle(33, -25, 12)
      .fill("#5093da")
      .stroke({ width: 4, color: "#1e59a7" });
    this.body
      .circle(33, 25, 12)
      .fill("#5093da")
      .stroke({ width: 4, color: "#1e59a7" });

    this.body.circle(this.size / 2, -8, 4).fill("#ffffff");
    this.body.circle(this.size / 2, 8, 4).fill("#ffffff");

    this.addChild(this.body);
  }

  public reset() {
    this.removeChildren();

    this.draw();

    this.visible = true;
    this.alpha = 1;
    this.rotation = 0;
  }

  public move(delta: number) {
    if (this.isAIEnabled) {
      if (
        this.targetPositionX === undefined &&
        this.targetPositionY === undefined
      ) {
        this.findNewTargetPosition();
      } else {
        this.step(delta);
      }

      this.tryToShoot(delta);
    }
  }

  private findNewTargetPosition() {
    const dx = this.x - aircraft.x;
    const dy = this.y - aircraft.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    const angle = Math.atan2(dy, dx);

    let targetAngle = angle;
    let targetDistance = (this.maxDistance + this.minDistance) / 2;

    if (distance <= this.ignoreDistance) {
      if (distance > this.maxDistance) {
        targetAngle = angle;
      } else if (distance < this.minDistance) {
        targetDistance = this.maxDistance;
      } else {
        const direction = Math.random() < 0.5 ? -1 : 1;
        targetAngle += direction * 0.3;
        targetDistance =
          Math.random() * (this.maxDistance - this.minDistance) +
          this.minDistance;
      }

      this.targetPositionX =
        aircraft.x + Math.cos(targetAngle) * targetDistance;
      this.targetPositionY =
        aircraft.y + Math.sin(targetAngle) * targetDistance;
    } else {
      const { x, y } = getRandomPointInRadius(150);

      this.targetPositionX = this.x + x;
      this.targetPositionY = this.y + y;
    }

    this.rotation = Math.atan2(
      this.targetPositionY - this.y,
      this.targetPositionX - this.x,
    );
  }

  private step(delta: number) {
    if (
      this.targetPositionX !== undefined &&
      this.targetPositionY !== undefined
    ) {
      let x = this.x;
      let y = this.y;

      const dx = this.targetPositionX - x;
      const dy = this.targetPositionY - y;

      const distance = Math.sqrt(dx * dx + dy * dy);

      const speed = 3;
      const vx = (dx / distance) * speed * delta;
      const vy = (dy / distance) * speed * delta;

      const newX = x + vx;
      const newY = y + vy;

      const isCollideWithIsland = chunkManager.checkEnemyCollision(
        newX,
        newY,
        this.size,
      );

      const isCollideWithEnemy = enemies.isCollideWithEnemy(newX, newY, this);

      if (distance > 15 && !isCollideWithIsland && !isCollideWithEnemy) {
        x = newX;
        y = newY;
      } else {
        this.targetPositionX = undefined;
        this.targetPositionY = undefined;
      }

      this.position.set(x, y);
    }
  }

  private tryToShoot(delta: number) {
    this.shootingCooldown -= 1 * delta;

    const dx = this.x - aircraft.x;
    const dy = this.y - aircraft.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (
      distance > this.minDistance &&
      distance < this.maxDistance &&
      this.shootingCooldown <= 0
    ) {
      this.shootingCooldown = 300;
      projectilePool.launchProjectile(
        Bullet,
        this.x,
        this.y,
        aircraft.x,
        aircraft.y,
        "enemy",
      );
    }
  }

  public setIsAIEnabled(value: boolean) {
    this.isAIEnabled = value;
  }
}
