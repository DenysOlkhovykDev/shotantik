import { FederatedPointerEvent, Container, Texture, Graphics } from "pixi.js";

import { eventManager } from "@events/manager";

import {
  Recipe,
  RecipeIngredient,
  RecipeSign,
} from "@aircraft/module-parts/recipe-sign";
import { ResourceStorage } from "@aircraft/module-parts/resource-storage";
import { TaskManager } from "@aircraft/module-parts/task-manager";
import { CraftingProcessor } from "@aircraft/module-parts/crafting-processor";
import { GeometryCalculator } from "@aircraft/module-parts/geometry-calculator";
import { ShadowFilter } from "@aircraft/module-parts/shadow-filter";
import { HealthBar } from "@aircraft/module-parts/health-bar";

import { Road } from "@roads/road";
import { Task } from "@tasks/task";
import { Resource } from "@resources/resource";

import { cameraSettings } from "@camera/manager";
import { shootingManager } from "@shooting/manager";

import { getRadialPoint } from "@utils/basic-geometry";
import { moduleOnCLick } from "@ui-coordinator";

export interface ModuleConfig {
  storageCenter: {
    x: number;
    y: number;
  };

  storageRadius: number;

  inventorySize: number;

  boundsCenter: {
    x: number;
    y: number;
  };

  boundsRadius: number;

  baseGraphicalSize: number;

  minRoadLength: number;
  maxRoadLength: number;

  maxHealth: number;
}

export abstract class Module extends Container {
  // ├── recipeSign
  // ├── DEBUGTaskDisplay
  // └── baseContainer
  //     ├── contentContainer
  //     └── resourceStorage

  baseContainer: Container;

  shadowFilter: ShadowFilter;

  contentContainer: Container;
  static readonly moduleConfig: ModuleConfig;
  static baseTexture: Texture;
  geometry: GeometryCalculator;

  roads: Road[] = [];

  priorityForTasks = -1;
  taskManager: TaskManager;

  craftingProcessor: CraftingProcessor;

  resourceStorage: ResourceStorage;

  recipeSign = new RecipeSign();
  static craftRecipe: Recipe | undefined;
  static constructionRecipe: RecipeIngredient[];

  healthBar: HealthBar;

  private DEBUGTaskDisplay: Graphics = new Graphics();

  public get moduleConfig(): ModuleConfig {
    return (this.constructor as typeof Module).moduleConfig;
  }

  public get constructionRecipe(): RecipeIngredient[] {
    return (this.constructor as typeof Module).constructionRecipe;
  }

  public get craftRecipe(): Recipe | undefined {
    return (this.constructor as typeof Module).craftRecipe;
  }

  constructor(
    public positionX: number,
    public positionY: number,
    public moduleType: string,
    public isDecorative: boolean,
    health?: number,
  ) {
    super();

    this.initEvents();

    this.baseContainer = new Container();
    this.contentContainer = new Container();

    this.geometry = new GeometryCalculator();
    this.craftingProcessor = new CraftingProcessor(this);
    this.resourceStorage = new ResourceStorage(
      this.moduleConfig.inventorySize,
      this.moduleConfig.storageRadius,
    );
    this.taskManager = new TaskManager(this);
    this.shadowFilter = new ShadowFilter(
      this.moduleConfig.minRoadLength,
      this.moduleConfig.maxRoadLength,
      this.moduleConfig.boundsRadius,
    );

    this.healthBar = new HealthBar(
      this.moduleConfig.maxHealth,
      health === undefined ? this.moduleConfig.maxHealth : health,
      this.moduleConfig.boundsRadius,
    );

    this.x = this.positionX;
    this.y = this.positionY;

    this.addChild(this.DEBUGTaskDisplay);
    this.addChild(this.healthBar);
    this.baseContainer.addChild(this.shadowFilter);
    this.baseContainer.addChild(this.contentContainer);
    this.baseContainer.addChild(this.resourceStorage);
    this.addChild(this.baseContainer);
    this.addChild(this.recipeSign);

    this.geometry.applyGeometryTransform(
      this.moduleConfig.boundsCenter,
      this.moduleConfig.storageCenter,
      this.moduleConfig.boundsRadius,
      this.shadowFilter,
      this.resourceStorage,
      this.recipeSign,
      this.healthBar,
      this.baseContainer,
    );
  }

  protected abstract draw(): void;

  public abstract animation(delta: number, movingAngle?: number): void;

  protected initEvents() {
    this.eventMode = "static";
    this.on("pointerdown", (event: FederatedPointerEvent) => {
      cameraSettings.onPointerDown(event);

      event.stopPropagation();
    });
    this.on("pointertap", (event: FederatedPointerEvent) => {
      if (cameraSettings.isPointerGesture()) return;

      if (!shootingManager.getIsSelectingTarget()) {
        this.onClick(event);
      }
    });
  }

  protected onClick(
    event: FederatedPointerEvent,
    needResetConstructionSettings = true,
  ) {
    event.stopPropagation();

    moduleOnCLick(needResetConstructionSettings, this);

    this.shadowFilter.createSelectShadow(this.contentContainer);
    this.showRecipeState();

    eventManager.moduleClicked();
  }

  public getSelectedNodeType() {
    return this.moduleType;
  }

  public addRoad(road: Road) {
    this.roads.push(road);
  }

  // Geometry

  public orientByConstructionDirection(from: Module) {
    this.geometry.orientByConstructionDirection(
      from.getBaseCenter(),
      this.getBaseCenter(),
      this.moduleConfig.boundsCenter,
      this.moduleConfig.storageCenter,
      this.moduleConfig.boundsRadius,
      this.shadowFilter,
      this.resourceStorage,
      this.recipeSign,
      this.healthBar,
      this.baseContainer,
    );
  }

  public getBaseCenter() {
    return {
      x: this.x,
      y: this.y,
    };
  }

  public getBoundsCenter() {
    return {
      x: this.x + this.moduleConfig.boundsCenter.x,
      y: this.y + this.moduleConfig.boundsCenter.y,
    };
  }

  public overlapWithModuleBounds(x: number, y: number, radius: number) {
    return this.geometry.overlapWithModuleBounds(
      this.getBaseCenter(),
      this.moduleConfig.boundsRadius,
      x,
      y,
      radius,
    );
  }

  // HealthBar

  public takeDamage(damage: number) {
    this.healthBar.setCurrentHealth(this.healthBar.getCurrentHealth() - damage);
  }

  // TaskManager

  public refreshTasks() {
    if (!this.isDecorative) {
      this.taskManager.refreshTasks();

      if (import.meta.env.VITE_IS_DEBUG_MODULE_TASKS === "true") {
        this.updateTaskDisplay();
      }
    }
  }

  private updateTaskDisplay() {
    this.DEBUGTaskDisplay.clear();

    const taskList = [
      ...this.taskManager.deliveringTasks,
      ...this.taskManager.productionTasks,
      ...this.taskManager.constructionTasks,
    ];

    for (let i = 0; i < taskList.length; i++) {
      const { x, y } = getRadialPoint(
        i,
        16,
        this.moduleConfig.boundsRadius + 16,
      );

      if (taskList[i].jobType === "delivering") {
        this.DEBUGTaskDisplay.circle(x, y, 10).fill("#ffff00");
      } else if (taskList[i].jobType === "production") {
        this.DEBUGTaskDisplay.circle(x, y, 10).fill("#00ff00");
      } else if (taskList[i].jobType === "construction") {
        this.DEBUGTaskDisplay.circle(x, y, 10).fill("#0000ff");
      }

      if (taskList[i].status === "available") {
        this.DEBUGTaskDisplay.circle(x, y, 6).fill("#ffffff");
      } else if (taskList[i].status === "inProgress") {
        this.DEBUGTaskDisplay.circle(x, y, 6)
          .fill("#ffffff")
          .moveTo(x, y - 4)
          .lineTo(x, y)
          .lineTo(x + 4, y + 4)
          .stroke({ width: 2, color: "#000000" });
      } else if (taskList[i].status === "completed") {
        this.DEBUGTaskDisplay.circle(x, y, 6).fill("#000000");
      }
    }
  }

  // ResourceProduction

  public tryToDoProduction() {
    if (!this.isDecorative) {
      return this.craftingProcessor.tryToDoProduction(this.craftRecipe);
    }
  }

  // ResourceStorage

  public unsubscribeResourceListeners(
    fn: (task: Task, resource: Resource) => void,
  ) {
    return this.resourceStorage.unsubscribeResourceListeners(fn);
  }

  public tryToAddResource(resource: Resource, task?: Task) {
    const result = this.resourceStorage.tryToAddResource(resource, task);

    if (result) {
      this.onResourceStorageChanged();
    }

    return result;
  }

  public takeResourceByType(resource: Resource) {
    const result = this.resourceStorage.takeResourceByType(resource);

    this.onResourceStorageChanged();

    return result;
  }

  public takeResourceByTypeWithoutRefresh(resource: Resource) {
    return this.resourceStorage.takeResourceByType(resource);
  }

  private onResourceStorageChanged() {
    if (this.recipeSign.isShown()) {
      this.updateRecipeSign();
    }

    this.refreshTasks();
  }

  // RecipeSign

  public showRecipeState() {
    if (!this.craftRecipe) return;

    this.recipeSign.show(
      {
        ingredients: this.craftRecipe.ingredients,
        result: this.craftRecipe.result,
      },
      {
        availableResources: this.resourceStorage.resources.map(
          (resource) => resource.resourceType,
        ),
        isAvailableResult: false,
      },
    );
  }

  public showRecipeInfo() {
    if (!this.craftRecipe) return;

    this.recipeSign.show(
      {
        ingredients: this.craftRecipe.ingredients,
        result: this.craftRecipe.result,
      },
      {
        availableResources: undefined,
        isAvailableResult: true,
      },
    );
  }

  public hideRecipeSign() {
    this.recipeSign.hide();
  }

  public updateRecipeSign() {
    this.showRecipeState();
  }
}
