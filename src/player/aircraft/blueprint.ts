import { Graphics, Text } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";
import { aircraft } from "@aircraft/aircraft";
import { RecipeIngredient } from "@aircraft/module-parts/recipe-sign";

import { Resource } from "@resources/resource";
import { Task, TaskStatus } from "@tasks/task";

import { getDistance } from "@utils/basic-geometry";

type ModuleClass = {
  new (x: number, y: number, isDecorative?: boolean): Module;

  moduleConfig: ModuleConfig;
  constructionRecipe: RecipeIngredient[];
};

export class Blueprint extends Module {
  private static readonly blueprintConfig: ModuleConfig = {
    storageCenter: { x: 0, y: 0 },
    storageRadius: 0,

    inventorySize: 10,

    boundsCenter: { x: 0, y: 0 },
    boundsRadius: 0,

    minRoadLength: 120,
    maxRoadLength: 200,

    baseGraphicalSize: 0,
  };

  static constructionRecipe = [];

  private targetModule: ModuleClass;
  collisions = 0;

  tasks: Task[] = [];
  constructionResources: string[] = [];
  reservedConstructionResources: Resource[] = [];

  private DEBUGCollisionDisplay = new Text({
    text: "",
    style: {
      fill: "#000000",
      fontSize: 24,
    },
  });

  constructor(
    x: number,
    y: number,
    targetModule: ModuleClass,
    public targetModuleType: string,
  ) {
    super(x, y, "Blueprint", false);

    this.targetModule = targetModule;
    this.draw();

    this.addChild(this.DEBUGCollisionDisplay);
  }

  public get moduleConfig(): ModuleConfig {
    if (this.targetModule) {
      return this.targetModule.moduleConfig;
    } else {
      return Blueprint.blueprintConfig;
    }
  }

  public get constructionRecipe(): RecipeIngredient[] {
    if (this.targetModule) {
      return this.targetModule.constructionRecipe;
    } else {
      return Blueprint.constructionRecipe;
    }
  }

  draw() {
    this.shadowFilter.addBasicShadowFilter(this.contentContainer);

    this.createBaseTexture();
  }

  private createBaseTexture() {
    const baseGraphics = new Graphics();

    baseGraphics
      .circle(
        this.targetModule.moduleConfig.boundsCenter.x,
        this.targetModule.moduleConfig.boundsCenter.y,
        this.targetModule.moduleConfig.boundsRadius,
      )
      .fill({ alpha: 0 });

    this.drawDashedCircle(
      baseGraphics,
      this.targetModule.moduleConfig.boundsCenter.x,
      this.targetModule.moduleConfig.boundsCenter.y,
      this.targetModule.moduleConfig.boundsRadius,
    );

    this.contentContainer.addChild(baseGraphics);
  }

  animation() {}

  private drawDashedCircle(
    graphics: Graphics,
    centerX: number,
    centerY: number,
    radius: number,
    dash = 8,
    gap = 8,
  ) {
    const circumference = 2 * Math.PI * radius;
    const desiredStep = dash + gap;
    const dashRatio = dash / (dash + gap);

    const amount = Math.round(circumference / desiredStep);

    const step = circumference / amount;

    const dashLength = step * dashRatio;

    const stepAngle = step / radius;
    const dashAngle = dashLength / radius;

    for (let i = 0; i < amount; i++) {
      const startAngle = i * stepAngle;
      const endAngle = startAngle + dashAngle;

      const startX = centerX + Math.cos(startAngle) * radius;
      const startY = centerY + Math.sin(startAngle) * radius;

      graphics.moveTo(startX, startY);

      graphics.arc(centerX, centerY, radius, startAngle, endAngle);
    }

    graphics.stroke({ width: 4 });
  }

  private moveAwayFrom(
    x: number,
    y: number,
    delta: number,
    speed: number,
    center = this.getBaseCenter(),
  ) {
    const dx = center.x - x;
    const dy = center.y - y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;

    const nx = dx / len;
    const ny = dy / len;

    this.x += nx * speed * delta;
    this.y += ny * speed * delta;
    this.position.set(this.x, this.y);
    this.orientByConstructionDirection(this.roads[0].from);

    for (const road of this.roads) {
      road.draw(road.from, road.to);
    }
  }

  private moveTowards(x: number, y: number, delta: number, speed: number) {
    const center = this.getBaseCenter();
    const dx = x - center.x;
    const dy = y - center.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;

    const nx = dx / len;
    const ny = dy / len;

    this.x += nx * speed * delta;
    this.y += ny * speed * delta;
    this.position.set(this.x, this.y);
    this.orientByConstructionDirection(this.roads[0].from);

    for (const road of this.roads) {
      road.draw(road.from, road.to);
    }
  }

  public checkAndMove(module: Module, delta: number) {
    const prevPosition = this.getBoundsCenter();

    if (
      this.getDistanceToModule(module) <=
      this.targetModule.moduleConfig.boundsRadius +
        module.moduleConfig.boundsRadius +
        20
    ) {
      this.collisions += 5 * delta;
      this.moveAwayFrom(
        module.getBoundsCenter().x,
        module.getBoundsCenter().y,
        delta,
        2,
        this.getBoundsCenter(),
      );
    }

    if (
      this.getDistanceToSource() <= this.targetModule.moduleConfig.minRoadLength
    ) {
      this.collisions += 1 * delta;
      this.moveAwayFrom(
        this.roads[0].from.getBaseCenter().x,
        this.roads[0].from.getBaseCenter().y,
        delta,
        0.5,
      );
    }

    if (
      this.getDistanceToSource() >= this.targetModule.moduleConfig.maxRoadLength
    ) {
      this.collisions += 1 * delta;
      this.moveTowards(
        this.roads[0].from.getBaseCenter().x,
        this.roads[0].from.getBaseCenter().y,
        delta,
        0.5,
      );
    }

    this.checkRoadsCollision(module, delta);

    if (
      getDistance(
        prevPosition.x,
        prevPosition.y,
        this.getBoundsCenter().x,
        this.getBoundsCenter().y,
      ) === 0
    ) {
      if (this.collisions > 0) {
        this.collisions -= 2 * delta;
      }
      if (this.collisions < 1 && this.contentContainer.tint !== 0x000000) {
        this.contentContainer.tint = "#000000";
      }
    } else if (this.contentContainer.tint !== 0xff0000) {
      this.contentContainer.tint = "#ff0000";
    }

    if (import.meta.env.VITE_IS_DEBUG_BLUEPRINT_COLLISIONS === "true") {
      this.DEBUGCollisionDisplay.text = Math.trunc(this.collisions);
    }
  }

  private getDistanceToModule(module: Module) {
    return getDistance(
      module.getBoundsCenter().x,
      module.getBoundsCenter().y,
      this.getBoundsCenter().x,
      this.getBoundsCenter().y,
    );
  }

  private getDistanceToSource() {
    return this.getDistanceToModule(this.roads[0].from);
  }

  private checkRoadsCollision(module: Module, delta: number) {
    const minDist = this.targetModule.moduleConfig.boundsRadius + 25;
    for (const road of module.roads) {
      const fromCenter = road.from.getBaseCenter();
      const toCenter = road.to.getBaseCenter();

      const ax = fromCenter.x;
      const ay = fromCenter.y;
      const bx = toCenter.x;
      const by = toCenter.y;

      const boundsCenter = this.getBoundsCenter();
      const px = boundsCenter.x;
      const py = boundsCenter.y;

      const abx = bx - ax;
      const aby = by - ay;

      const apx = px - ax;
      const apy = py - ay;

      const abLenSq = abx * abx + aby * aby || 1;

      let t = (apx * abx + apy * aby) / abLenSq;
      t = Math.max(0, Math.min(1, t));

      const closestX = ax + abx * t;
      const closestY = ay + aby * t;

      const dx = px - closestX;
      const dy = py - closestY;

      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < minDist) {
        this.collisions += 5 * delta;
        this.moveAwayFrom(closestX, closestY, delta, 2, boundsCenter);
      }
    }
  }

  public reserveConstructionResource(resource: Resource) {
    resource.isReserved = true;
    this.reservedConstructionResources.push(resource);
  }

  public onBlueprintResourceAdded(task: Task, resource: Resource) {
    if (task.resource) {
      const index = this.tasks.indexOf(task);
      if (index !== -1) {
        task.status = TaskStatus.completed;
        this.tasks.splice(index, 1);
        this.reserveConstructionResource(resource);
      }
    }

    if (this.recipeSign.isShown()) {
      this.updateRecipeSign();
    }

    this.blueprintToModule();
  }

  public reuseUselessResource(resource: Resource) {
    const taskWithNeededResource = this.tasks.find(
      (task) => task.resource === resource.resourceType,
    );

    if (
      taskWithNeededResource &&
      !resource.isReserved &&
      taskWithNeededResource.target.resourceStorage.resources.includes(resource)
    ) {
      this.onBlueprintResourceAdded(taskWithNeededResource, resource);
    }
  }

  public blueprintToModule() {
    const source = this.roads[0]?.from;
    if (!source) return;

    const hasAllReservedResources =
      this.reservedConstructionResources.length ===
        this.constructionResources.length &&
      this.reservedConstructionResources.every((resource) =>
        source.resourceStorage.resources.includes(resource),
      );

    if (this.tasks.length === 0 && hasAllReservedResources) {
      for (const resource of this.reservedConstructionResources) {
        source.takeResourceByTypeWithoutRefresh(resource);
      }
      this.reservedConstructionResources = [];

      const oldConstructionSource = aircraft.constructionSource;

      aircraft.setConstructionSource(source);
      aircraft.addModule(this.x, this.y, this.targetModuleType);
      aircraft.deleteBlueprint(this);
      if (oldConstructionSource !== undefined) {
        aircraft.setConstructionSource(aircraft.modules[oldConstructionSource]);
      }
    }
  }

  public cleanup() {
    const source = this.roads[0]?.from;

    this.unsubscribe?.();
    this.unsubscribe = undefined;

    for (const resource of this.reservedConstructionResources) {
      resource.isReserved = false;
    }
    this.reservedConstructionResources = [];

    for (const task of this.tasks) {
      source?.taskManager.cancelTask(task);
    }
    this.tasks = [];
  }

  public unsubscribe?: () => void;

  showRecipeState() {
    this.recipeSign.show(
      {
        ingredients: this.constructionResources.map((resourceName) => ({
          resourceName,
          amount: 1,
        })),
      },
      {
        layout: "vertical",
        availableResources: this.reservedConstructionResources.map(
          (resource) => resource.resourceType,
        ),
      },
    );

    this.recipeSign.position.set(
      this.moduleConfig.boundsCenter.x + this.moduleConfig.boundsRadius + 6,
      this.moduleConfig.boundsCenter.y -
        (this.constructionResources.length * 15 - 7) / 2,
    );
  }

  updateRecipeSign() {
    this.showRecipeState();
  }
}
