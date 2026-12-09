import { FederatedPointerEvent, Container, Texture, Graphics } from "pixi.js";

import { eventManager } from "@events/manager";

import { aircraft } from "@aircraft/aircraft";
import {
  Recipe,
  RecipeIngredient,
  RecipeSign,
} from "@aircraft/building-parts/recipe-sign";
import { ResourceStorage } from "@aircraft/building-parts/resource-storage";
import { TaskManager } from "@aircraft/building-parts/task-manager";
import { CraftingProcessor } from "@aircraft/building-parts/crafting-processor";
import { GeometryCalculator } from "@aircraft/building-parts/geometry-calculator";
import { shadowFilter } from "@aircraft/building-parts/shadow-filter";

import { Road } from "@roads/road";
import { Task } from "@tasks/task";
import { Resource } from "@resources/resource";

import { constructionManager } from "@construction/manager";
import { joystick } from "@joystick/joystick";
import { researchManager } from "@research/manager";
import { cameraSettings } from "@camera/manager";
import { questList } from "@questlist/manager";
import { shootingManager } from "@shooting/manager";

import { getRadialPoint } from "@utils/basic-geometry";

export interface BuildingConfig {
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
}

export abstract class Building extends Container {
  // ├── recipeSign
  // ├── DEBUGTaskDisplay
  // └── buildingContainer
  //     ├── contentContainer
  //     └── resourceStorage

  buildingContainer: Container;

  shadowFilter = new shadowFilter();

  contentContainer: Container;
  static readonly buildingConfig: BuildingConfig;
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

  private DEBUGTaskDisplay: Graphics = new Graphics();

  public get buildingConfig(): BuildingConfig {
    return (this.constructor as typeof Building).buildingConfig;
  }

  public get constructionRecipe(): RecipeIngredient[] {
    return (this.constructor as typeof Building).constructionRecipe;
  }

  public get craftRecipe(): Recipe | undefined {
    return (this.constructor as typeof Building).craftRecipe;
  }

  constructor(
    public positionX: number,
    public positionY: number,
    public buildingType: string,
    public isDecorative: boolean,
  ) {
    super();

    this.initEvents();

    this.buildingContainer = new Container();
    this.contentContainer = new Container();

    this.geometry = new GeometryCalculator(this);
    this.craftingProcessor = new CraftingProcessor(this);
    this.resourceStorage = new ResourceStorage(
      this.buildingConfig.inventorySize,
      this.buildingConfig.storageRadius,
    );
    this.taskManager = new TaskManager(this);

    this.x = this.positionX;
    this.y = this.positionY;

    this.addChild(this.DEBUGTaskDisplay);
    this.buildingContainer.addChild(this.shadowFilter);
    this.buildingContainer.addChild(this.contentContainer);
    this.buildingContainer.addChild(this.resourceStorage);
    this.addChild(this.buildingContainer);
    this.addChild(this.recipeSign);

    this.geometry.applyGeometryTransform();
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

    joystick.hide();

    aircraft.hideCraftSigns();
    aircraft.deSelectAllBuildings();

    constructionManager.hideButton();
    constructionManager.hideMenu();

    questList.hideDisplay();

    researchManager.hideMenu();

    shootingManager.hideModeButton();
    shootingManager.hideSettingsMenu();

    if (needResetConstructionSettings) {
      aircraft.resetConstructionSource();

      constructionManager.setBuildingType(undefined);
      constructionManager.updateDisplay();
    }

    aircraft.selectBuilding(this);
    this.shadowFilter.createSelectShadow(this.contentContainer);
    this.showRecipeState();

    eventManager.buildingClicked();
  }

  // Geometry

  public orientByBuildDirection(from: Building) {
    this.geometry.orientByBuildDirection(from);
  }

  public getBaseCenter() {
    return this.geometry.getBaseCenter();
  }

  public getBoundsCenter() {
    return this.geometry.getBoundsCenter();
  }

  addRoad(road: Road) {
    this.roads.push(road);
  }

  // TaskManager

  public refreshTasks() {
    if (!this.isDecorative) {
      this.taskManager.refreshTasks();

      if (import.meta.env.VITE_IS_DEBUG_BUILDING_TASKS === "true") {
        this.updateTaskDisplay();
      }
    }
  }

  private updateTaskDisplay() {
    this.DEBUGTaskDisplay.clear();

    const buildingTaskList = [
      ...this.taskManager.deliveringTasks,
      ...this.taskManager.productionTasks,
      ...this.taskManager.buildingTasks,
    ];

    for (let i = 0; i < buildingTaskList.length; i++) {
      const { x, y } = getRadialPoint(
        i,
        16,
        this.buildingConfig.boundsRadius + 16,
      );

      if (buildingTaskList[i].jobType === "delivering") {
        this.DEBUGTaskDisplay.circle(x, y, 10).fill("#ffff00");
      } else if (buildingTaskList[i].jobType === "production") {
        this.DEBUGTaskDisplay.circle(x, y, 10).fill("#00ff00");
      } else if (buildingTaskList[i].jobType === "building") {
        this.DEBUGTaskDisplay.circle(x, y, 10).fill("#0000ff");
      }

      if (buildingTaskList[i].status === "available") {
        this.DEBUGTaskDisplay.circle(x, y, 6).fill("#ffffff");
      } else if (buildingTaskList[i].status === "inProgress") {
        this.DEBUGTaskDisplay.circle(x, y, 6)
          .fill("#ffffff")
          .moveTo(x, y - 4)
          .lineTo(x, y)
          .lineTo(x + 4, y + 4)
          .stroke({ width: 2, color: "#000000" });
      } else if (buildingTaskList[i].status === "completed") {
        this.DEBUGTaskDisplay.circle(x, y, 6).fill("#000000");
      }
    }
  }

  // ResourceProduction

  public tryToDoProduction() {
    if (!this.isDecorative) {
      return this.craftingProcessor.tryToDoProduction();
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
