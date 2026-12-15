import { getRadialLine } from "@utils/basic-geometry";
import { Container, Graphics } from "pixi.js";

export class HealthBar extends Container {
  private bar: Graphics;

  constructor(
    private maxHealth: number,
    private currentHealth: number,
    private radius: number,
  ) {
    super();

    this.bar = new Graphics();

    this.drawBar();

    this.addChild(this.bar);
  }

  private drawBar() {
    this.bar.clear();

    if (this.currentHealth < this.maxHealth) {
      for (let i = 0; i < this.currentHealth; i++) {
        const { startX, startY, endX, endY } = getRadialLine(
          i,
          this.maxHealth,
          this.radius + 1,
          this.radius + 8,
        );

        this.bar

          .moveTo(startX, startY)
          .lineTo(endX, endY)
          .stroke({ width: 6, color: "#ff0000" });
      }
    }
  }

  public setCurrentHealth(value: number) {
    this.currentHealth = value;

    this.drawBar();
  }

  public getCurrentHealth() {
    return this.currentHealth;
  }
}
