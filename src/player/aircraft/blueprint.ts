import { Sprite } from "pixi.js";

import { Module, ModuleConfig } from "@aircraft/module";
import { aircraft, createModule } from "@aircraft/aircraft";
import { RecipeIngredient } from "@aircraft/module-parts/recipe-sign";
import { Collider } from "@aircraft/blueprint-parts/collider";
import { ResourceObserver } from "@aircraft/blueprint-parts/resource-observer";

import { Resource } from "@resources/resource";
import { Task } from "@tasks/task";
import { extractObjectOutline } from "@utils/basic-graphic";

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

    this.collider = new Collider(this, this.targetModule.moduleConfig);
    this.resourceObserver = new ResourceObserver(this);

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
    const a = createModule(this.targetModuleType, 0, 0, true);

    a.shadowFilter.removeAllShadows(a.contentContainer);

    const b = extractObjectOutline(a.contentContainer);

    const c = new Sprite(b);

    this.contentContainer.addChild(c);
  }

  animation() {}

  public checkCollisionAndMove(module: Module, delta: number) {
    this.collider.checkCollisionAndMove(module, delta);

    if (this.recipeSign.isShown()) {
      this.updateRecipeSign();
    }
  }

  public checkRoadLengthAndMove(delta: number) {
    this.collider.checkRoadLengthAndMove(delta);

    if (this.recipeSign.isShown()) {
      this.updateRecipeSign();
    }
  }

  public isTooMuchCollisions(delta: number) {
    return this.collider.isTooMuchCollisions(delta);
  }

  public addConstructionResource(resourceName: string) {
    this.resourceObserver.addConstructionResource(resourceName);
  }

  public reserveConstructionResource(resource: Resource) {
    this.resourceObserver.reserveConstructionResource(resource);
  }

  public onBlueprintResourceAdded(task: Task, resource: Resource) {
    this.resourceObserver.onBlueprintResourceAdded(task, resource);
  }

  public reuseUselessResource(resource: Resource) {
    this.resourceObserver.reuseUselessResource(resource);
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
        aircraft.setConstructionSource(aircraft.modules[oldConstructionSource]);
      }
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
