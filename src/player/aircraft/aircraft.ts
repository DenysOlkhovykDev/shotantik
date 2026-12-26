import { Container, Graphics, RenderLayer } from "pixi.js";

import { eventManager } from "@events/manager";

import { Collider } from "@aircraft/aircraft-parts/collider";
import { getModuleClass } from "@aircraft/aircraft-parts/helpers";

import { Module } from "@aircraft/module";
import { Blueprint } from "@aircraft/blueprint";
import { Road } from "@roads/road";
import { BlueprintRoad } from "@roads/blueprint-road";

import { Workers } from "@workers/manager";
import { JobType, Task } from "@tasks/task";
import { Resource } from "@resources/resource";

import { researchManager } from "@research/manager";
import { header } from "@header/manager";
import { onDeleteModule } from "@ui-coordinator";

import { onGroundObjects } from "@objects/research-points/research-points";

export function createModule(
  moduleType: string,
  x: number,
  y: number,
  isDecorative = false,
  health?: number,
) {
  const ModuleClass = getModuleClass(moduleType);

  return new ModuleClass(x, y, isDecorative, health);
}

class Aircraft extends Container {
  // ├── beforeAllRenderLayer
  //     ├── roadsLayer
  //     ├── airCraftLayer
  //         ├── DEBUGBoundsRadius
  //     ├── workersLayer
  // ├── afterAllRenderLayer

  private beforeAllRenderLayer = new RenderLayer();

  public roadsLayer = new Container();
  public airCraftLayer = new Container();
  private DEBUGBoundsRadius = new Graphics();
  public workersLayer = new Container();

  private afterAllRenderLayer = new RenderLayer();

  public modules: Module[] = [];
  public blueprints: Blueprint[] = [];
  public workers: Workers = new Workers();

  public constructionSource?: Module | Blueprint;
  public selectedNode?: Module | Blueprint;

  public collider = new Collider();

  public boundsRadius = 0;

  public motionParameters = {
    thrustVelocity: 0,
    angularVelocity: 0,
  };

  public initializeAircraft(worldLayer: Container) {
    if (import.meta.env.VITE_IS_DEBUG_AIRCRAFT_BOUNDS === "true") {
      this.airCraftLayer.addChild(this.DEBUGBoundsRadius);
    }

    this.airCraftLayer.position.set(0, 0);
    this.workersLayer.position.set(0, 0);

    this.addChild(this.beforeAllRenderLayer);

    this.addChild(this.roadsLayer);
    this.addChild(this.airCraftLayer);
    this.addChild(this.workersLayer);

    this.addChild(this.afterAllRenderLayer);

    worldLayer.addChild(this);
  }

  // Addition

  public addModule(x: number, y: number, moduleType: string, health?: number) {
    const module = createModule(moduleType, x, y, false, health);

    this.modules.push(module);

    this.beforeAllRenderLayer.attach(module.shadowFilter);
    this.airCraftLayer.addChild(module);
    this.afterAllRenderLayer.attach(module.recipeSign);

    if (this.constructionSource) {
      module.orientByConstructionDirection(this.constructionSource);
      this.addRoad(this.constructionSource, module);
    }

    this.boundsRadius = this.collider.setBoundsRadius(
      this.boundsRadius,
      this.modules,
      this.DEBUGBoundsRadius,
    );

    if (moduleType === "Researcher") {
      researchManager.researchProgress.amountOfResearchers++;
    }

    onGroundObjects.checkCollision();

    eventManager.moduleConstructed();

    return module;
  }

  public addBlueprint(x: number, y: number, moduleType: string) {
    const ModuleClass = getModuleClass(moduleType);
    const blueprint = new Blueprint(x, y, ModuleClass, moduleType);

    this.blueprints.push(blueprint);

    this.beforeAllRenderLayer.attach(blueprint.shadowFilter);
    this.airCraftLayer.addChild(blueprint);
    this.afterAllRenderLayer.attach(blueprint.recipeSign);

    if (this.constructionSource) {
      blueprint.orientByConstructionDirection(this.constructionSource);
      this.addBlueprintRoad(this.constructionSource, blueprint);

      const constructionRecipe = ModuleClass.constructionRecipe;

      for (let i = 0; i < constructionRecipe.length; i++) {
        for (let j = 0; j < constructionRecipe[i].amount; j++) {
          this.reserveResourceOrMakeTaskForResource(
            this.constructionSource,
            constructionRecipe[i].resourceName,
            blueprint,
          );

          blueprint.addConstructionResource(constructionRecipe[i].resourceName);
        }
      }

      this.initializeBlueprintSubscribers(
        this.constructionSource,
        blueprint,
        () => blueprint.blueprintToModule(),
      );
    }

    eventManager.blueprintConstructed();

    return blueprint;
  }

  public addRoad(from: Module, to: Module) {
    const road = new Road(from, to);

    from.addRoad(road);
    to.addRoad(road);

    this.roadsLayer.addChildAt(road.graphic, 0);
  }

  public addBlueprintRoad(from: Module, to: Module) {
    const blueprintRoad = new BlueprintRoad(from, to);

    to.addRoad(blueprintRoad);

    this.roadsLayer.addChildAt(blueprintRoad.graphic, 0);

    return blueprintRoad;
  }

  public addAlternativeBlueprintRoad(from: Module, to: Module) {
    const alreadyHaveRoad = from.roads.filter(
      (road) =>
        (road.from === from && road.to === to) ||
        (road.to === from && road.from === to),
    );

    if (alreadyHaveRoad.length === 0) {
      const blueprintRoad = this.addBlueprintRoad(from, to);

      this.reserveResourceOrMakeTaskForResource(from, "Metal", blueprintRoad);

      this.initializeBlueprintSubscribers(from, blueprintRoad, () =>
        blueprintRoad.blueprintRoadToRoad(),
      );

      return true;
    } else {
      return false;
    }
  }

  private reserveResourceOrMakeTaskForResource(
    from: Module,
    resourceName: string,
    blueprint: Blueprint | BlueprintRoad,
  ) {
    const availableResource = from.resourceStorage.resources.find(
      (resource) =>
        resource.resourceType === resourceName && !resource.isReserved,
    );

    if (availableResource) {
      blueprint.reserveConstructionResource(availableResource);
    } else {
      const [task] = from.taskManager.addTasks(
        JobType.construction,
        5,
        resourceName,
        1,
        blueprint,
      );

      from.refreshTasks();

      if (task) {
        blueprint.tasks.push(task);
      }
    }
  }

  private initializeBlueprintSubscribers(
    from: Module,
    blueprint: Blueprint | BlueprintRoad,
    onInitialized: () => void,
  ) {
    const unsubscribe = from.unsubscribeResourceListeners(
      (task: Task, resource: Resource) => {
        blueprint.onBlueprintResourceAdded(task, resource);
      },
    );

    blueprint.unsubscribe = unsubscribe;
    onInitialized();
  }

  // Selectors

  public setConstructionSource(node: Module) {
    this.constructionSource = node;
  }

  public resetConstructionSource() {
    this.constructionSource = undefined;
  }

  public selectModule(node: Module | Blueprint) {
    this.selectedNode = node;
    header.updateHeader();
  }

  public deSelectAllModules() {
    if (this.selectedNode !== undefined) {
      this.selectedNode.shadowFilter.removeSelectShadow(
        this.selectedNode.contentContainer,
      );

      this.selectedNode = undefined;
    }

    header.updateHeader();
  }

  public getSelectedNodeType() {
    if (this.selectedNode !== undefined) {
      return this.selectedNode.getSelectedNodeType();
    }
  }

  // Ui

  public showConstructionBorders() {
    if (this.selectedNode !== undefined) {
      this.selectedNode.shadowFilter.showConstructionBorder();
    }
  }

  public hideConstructionBorders() {
    if (this.selectedNode !== undefined) {
      this.selectedNode.shadowFilter.hideConstructionBorder();
    }
  }

  public showRoadsTargets() {
    if (this.selectedNode !== undefined) {
      for (const module of this.modules) {
        if (module.moduleType === "Platform" && this.selectedNode !== module) {
          const hasRoad = module.roads.some(
            (road) =>
              road.from === this.selectedNode || road.to === this.selectedNode,
          );

          if (!hasRoad) {
            module.shadowFilter.createConstructionShadow(
              module.contentContainer,
            );
          }
        }
      }
    }
  }

  public hideRoadsTargets() {
    for (const module of this.modules) {
      if (module.moduleType === "Platform") {
        module.shadowFilter.removeConstructionShadow(module.contentContainer);
      }
    }
  }

  public showBlueprintsRecipeSigns() {
    this.hideAllRecipeSigns();
    for (const blueprint of this.blueprints) {
      blueprint.showRecipeState();
    }
  }

  public hideAllRecipeSigns() {
    for (const module of this.modules) {
      module.hideRecipeSign();
    }
    for (const blueprint of this.blueprints) {
      blueprint.hideRecipeSign();
    }
  }

  // Every tick activity

  public moduleAnimations(delta: number, movingAngle?: number) {
    for (const module of this.modules) {
      module.animation(delta, movingAngle);
    }
  }

  public movingBlueprints(delta: number) {
    const modules = this.modules.map((module) => {
      const center = module.getBoundsCenter();

      return {
        module,
        x: center.x,
        y: center.y,
        r: module.moduleConfig.boundsRadius,
      };
    });

    const blueprints = this.blueprints.map((blueprint) => {
      const center = blueprint.getBoundsCenter();

      return {
        blueprint,
        x: center.x,
        y: center.y,
        r: blueprint.moduleConfig.boundsRadius,
      };
    });

    for (const blueprint of blueprints) {
      for (const module of modules) {
        blueprint.blueprint.checkCollisionAndMove(module.module, delta);
      }
    }

    for (const blueprint of blueprints) {
      for (const blueprintForCheck of blueprints) {
        if (blueprint !== blueprintForCheck) {
          blueprint.blueprint.checkCollisionAndMove(
            blueprintForCheck.blueprint,
            delta,
          );
        }
      }
    }

    for (const blueprint of blueprints) {
      blueprint.blueprint.checkRoadLengthAndMove(delta);
    }

    for (let i = this.blueprints.length - 1; i >= 0; i--) {
      if (this.blueprints[i].isTooMuchCollisions(delta)) {
        this.deleteBlueprint(this.blueprints[i]);
      }
    }
  }

  // Resources

  public findWhereToReuseUselessResource(resource: Resource) {
    for (const blueprint of [...this.blueprints]) {
      blueprint.reuseUselessResource(resource);
    }
  }

  // Deletion

  public deleteSelectedNode() {
    if (this.selectedNode !== undefined) {
      if (this.selectedNode instanceof Blueprint) {
        this.deleteBlueprint(this.selectedNode);
      } else {
        this.deleteModule(this.selectedNode);
      }

      header.updateHeader();
    }
  }

  public deleteBlueprint(blueprint: Blueprint) {
    const index = this.blueprints.indexOf(blueprint);

    if (index === -1) return;

    blueprint.releaseResources();

    const sourceModule =
      blueprint.roads[0].from === blueprint
        ? blueprint.roads[0].to
        : blueprint.roads[0].from;

    sourceModule.refreshTasks();

    blueprint.cleanDataAfterDelete();

    for (let i = 0; i < sourceModule.resourceStorage.resources.length; i++) {
      const resource = sourceModule.resourceStorage.resources[i];
      if (!resource.isReserved) {
        this.findWhereToReuseUselessResource(resource);
      }
    }

    blueprint.removeRoads();

    blueprint.destroy();
    this.blueprints.splice(index, 1);

    if (this.selectedNode === blueprint) {
      this.selectedNode = undefined;
    }
  }

  public deleteModule(module: Module) {
    const index = this.modules.indexOf(module);

    if (index === -1) return;

    this.deleteConnectedBlueprints(module);

    this.relocateOrDeleteWorkers(module);

    this.removeModuleRoads(module);

    onDeleteModule();

    module.destroy();
    this.modules.splice(index, 1);

    if (this.constructionSource === module) {
      this.resetConstructionSource();
    }

    if (this.selectedNode === module) {
      this.selectedNode = undefined;
    }

    eventManager.deleteModule();
  }

  private deleteConnectedBlueprints(module: Module) {
    for (const blueprint of [...this.blueprints]) {
      if (blueprint.roads.some((road) => road.from === module)) {
        this.deleteBlueprint(blueprint);
      }
    }
  }

  private relocateOrDeleteWorkers(module: Module) {
    for (let i = this.workers.workers.length - 1; i >= 0; i--) {
      const worker = this.workers.workers[i];

      if (worker.navigator.currentPlatform === module) {
        if (module.roads.length) {
          const newModule =
            module.roads[0].from === module
              ? module.roads[0].to
              : module.roads[0].from;

          worker.navigator.currentPlatform = newModule;
          worker.teleportTo(newModule.x, newModule.y);
        } else {
          worker.destroy();
          this.workers.workers.splice(i, 1);
        }
      }
    }
  }

  private removeModuleRoads(module: Module) {
    for (const road of module.roads) {
      road.graphic.destroy();

      const connectedModule = road.from === module ? road.to : road.from;
      connectedModule.roads = connectedModule.roads.filter(
        (connectedModuleRoad) => connectedModuleRoad !== road,
      );
    }
  }

  // Collider

  public isCollideWithProjectile(x: number, y: number, radius: number) {
    return this.collider.isCollideWithProjectile(
      x,
      y,
      radius,
      this.x,
      this.y,
      this.boundsRadius,
      this.modules,
    );
  }

  public checkCollisionWithAircraft(x: number, y: number, radius: number) {
    return this.collider.checkCollisionWithAircraft(
      x,
      y,
      radius,
      this.x,
      this.y,
      this.boundsRadius,
      this.modules,
    );
  }
}

export const aircraft: Aircraft = new Aircraft();
