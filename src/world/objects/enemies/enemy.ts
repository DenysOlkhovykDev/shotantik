import { aircraft } from "@aircraft/aircraft";

import { Container, Graphics } from "pixi.js";
import { chunkManager } from "../../../main";
import { enemies } from "./manager";

export class Enemy extends Container {
  private body: Graphics;

  public size = 40;

  private targetPositionX: number | undefined;
  private targetPositionY: number | undefined;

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
    if (
      this.targetPositionX === undefined &&
      this.targetPositionY === undefined
    ) {
      this.findNewTargetPosition();
    } else {
      this.step(delta);
    }
  }

  private findNewTargetPosition() {
    const minDistance = 300;
    const maxDistance = 700;

    const dx = this.x - aircraft.x;
    const dy = this.y - aircraft.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    const angle = Math.atan2(dy, dx);

    let targetAngle = angle;
    let targetDistance = (maxDistance + minDistance) / 2;

    if (distance > maxDistance) {
      targetAngle = angle;
    } else if (distance < minDistance) {
      targetDistance = maxDistance;
    } else {
      const direction = Math.random() < 0.5 ? -1 : 1;
      targetAngle += direction * 0.3;
      targetDistance =
        Math.random() * (maxDistance - minDistance) + minDistance;
    }

    this.targetPositionX = aircraft.x + Math.cos(targetAngle) * targetDistance;
    this.targetPositionY = aircraft.y + Math.sin(targetAngle) * targetDistance;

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

      const isCollideWithIsland = chunkManager.checkEnemyCollision(
        x + vx,
        y + vy,
        this.size,
      );

      const isCollideWithEnemy = enemies.isCollideWithEnemy(
        x + vx,
        y + vy,
        this,
      );

      if (distance > 15 && !isCollideWithIsland && !isCollideWithEnemy) {
        x += vx;
        y += vy;
      } else {
        this.targetPositionX = undefined;
        this.targetPositionY = undefined;
      }

      this.position.set(x, y);
    }
  }
}
