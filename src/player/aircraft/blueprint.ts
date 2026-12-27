import { Graphics } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";
import { aircraft } from "@aircraft/aircraft";
import { RecipeIngredient } from "@aircraft/module-parts/recipe-sign";
import { Collider } from "@aircraft/blueprint-parts/collider";
import { ResourceObserver } from "@aircraft/blueprint-parts/resource-observer";

import { Resource } from "@resources/resource";
import { Task, TaskStatus } from "@tasks/task";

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

    maxHealth: 0,
  };

  static constructionRecipe = [];

  private targetModule: ModuleClass;

  private collider: Collider;
  private resourceObserver: ResourceObserver;

  tasks: Task[] = [];

  constructor(
    x: number,
    y: number,
    targetModule: ModuleClass,
    public targetModuleType: string,
  ) {
    super(x, y, "Blueprint", false);

    this.targetModule = targetModule;

    this.collider = new Collider(
      this.getBoundsCenter(),
      (newX: number, newY: number) => {
        this.position.set(newX, newY);

        this.orientByConstructionDirection(this.roads[0].from);

        for (const road of this.roads) {
          road.draw(road.from, road.to);
        }
      },
    );
    this.resourceObserver = new ResourceObserver(
      () => {
        this.updateRecipeSign();
      },
      () => {
        this.blueprintToModule();
      },
    );

    this.draw();

    this.addChild(this.collider);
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

  public getSelectedNodeType() {
    return this.targetModuleType;
  }

  public checkCollisionAndMove(module: Module, delta: number) {
    this.collider.checkCollisionAndMove(
      module,
      this.getBaseCenter(),
      this.targetModule.moduleConfig,
      this.roads,
      delta,
    );

    if (this.recipeSign.isShown()) {
      this.updateRecipeSign();
    }
  }

  public checkRoadLengthAndMove(delta: number) {
    this.collider.checkRoadLengthAndMove(
      this.roads[0].from.getBaseCenter(),
      this.getBaseCenter(),
      this.targetModule.moduleConfig,
      delta,
    );

    if (this.recipeSign.isShown()) {
      this.updateRecipeSign();
    }
  }

  public isTooMuchCollisions(delta: number) {
    return this.collider.isTooMuchCollisions(
      this.getBoundsCenter(),
      this.contentContainer,
      delta,
    );
  }

  public addConstructionResource(resourceName: string) {
    this.resourceObserver.addConstructionResource(resourceName);
  }

  public reserveConstructionResource(resource: Resource) {
    this.resourceObserver.reserveConstructionResource(resource);
  }

  public onBlueprintResourceAdded(task: Task, resource: Resource) {
    this.resourceObserver.onBlueprintResourceAdded(
      task,
      this.tasks,
      this.recipeSign.isShown(),
      resource,
    );
  }

  public reuseUselessResource(resource: Resource) {
    this.resourceObserver.reuseUselessResource(
      this.tasks,
      this.recipeSign.isShown(),
      resource,
    );
  }

  public blueprintToModule() {
    const source = this.roads[0]?.from;
    if (!source) return;

    if (
      this.tasks.length === 0 &&
      this.resourceObserver.hasAllReservedResources(source)
    ) {
      this.resourceObserver.takeAllReservedResources(source);

      const oldConstructionSource = aircraft.constructionSource;

      aircraft.setConstructionSource(source);
      aircraft.addModule(this.x, this.y, this.targetModuleType);
      aircraft.deleteBlueprint(this);
      if (oldConstructionSource !== undefined) {
        aircraft.setConstructionSource(oldConstructionSource);
      }
    }
  }

  public releaseResources() {
    for (const task of this.tasks) {
      if (task.reservedResource) {
        task.reservedResource.isReserved = false;
      }

      task.status = TaskStatus.completed;
    }
  }

  public cleanDataAfterDelete() {
    const source = this.roads[0]?.from;

    this.unsubscribe?.();
    this.unsubscribe = undefined;

    this.resourceObserver.deReserveAllResources();

    for (const task of this.tasks) {
      source?.taskManager.cancelTask(task);
    }
    this.tasks = [];
  }

  public removeRoads() {
    for (const road of this.roads) {
      road.graphic.destroy();
    }
  }

  public unsubscribe?: () => void;

  public showRecipeState() {
    this.recipeSign.show(
      {
        ingredients: this.resourceObserver.getConstructionIngredients(),
      },
      {
        layout: "vertical",
        availableResources:
          this.resourceObserver.getAvailableConstructionResources(),
      },
    );

    this.recipeSign.position.set(
      this.moduleConfig.boundsCenter.x + this.moduleConfig.boundsRadius + 6,
      this.moduleConfig.boundsCenter.y -
        (this.resourceObserver.getAllConstructionIngredientsAmount() * 15 - 7) /
          2,
    );
  }

  public updateRecipeSign() {
    this.showRecipeState();
  }
}
