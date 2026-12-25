import { Container, Graphics, RenderLayer } from "pixi.js";

import { eventManager } from "@events/manager";

import { Collider } from "@aircraft/aircraft-parts/collider";
import { getModuleClass } from "@aircraft/aircraft-parts/helpers";

import { Module } from "@aircraft/module";
import { Blueprint } from "@aircraft/blueprint";
import { Road } from "@roads/road";
import { BlueprintRoad } from "@roads/blueprint-road";

import { Workers } from "@workers/manager";
import { JobType, Task, TaskStatus } from "@tasks/task";
import { Resource } from "@resources/resource";

import { researchManager } from "@research/manager";
import { header } from "@header/manager";
import { onDeleteModule } from "@ui-coordinator";

import { onGroundObjects } from "@objects/research-points/research-points";

import { getDistance } from "@utils/basic-geometry";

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

    if (moduleType === "Researcher") {
      researchManager.researchProgress.amountOfResearchers++;
    }

    this.modules.push(module);

    this.beforeAllRenderLayer.attach(module.shadowFilter);
    this.airCraftLayer.addChild(module);
    this.afterAllRenderLayer.attach(module.recipeSign);

    const from =
      this.modules.length > 0 && this.constructionSource !== undefined
        ? this.constructionSource
        : undefined;

    if (from) {
      module.orientByConstructionDirection(from);
      this.addRoad(from, module);
    }

    for (let i = 0; i < this.modules.length; i++) {
      const distanceFromCenter =
        getDistance(0, 0, this.modules[i].x, this.modules[i].y) +
        this.modules[i].moduleConfig.boundsRadius;

      if (distanceFromCenter > this.boundsRadius) {
        this.boundsRadius = distanceFromCenter;
        if (import.meta.env.VITE_IS_DEBUG_AIRCRAFT_BOUNDS === "true") {
          this.DEBUGBoundsRadius.clear();

          this.DEBUGBoundsRadius.circle(0, 0, this.boundsRadius).stroke({
            width: 4,
            color: "#ff0000",
          });
        }
      }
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

    const from =
      this.modules.length > 0 && this.constructionSource !== undefined
        ? this.constructionSource
        : undefined;

    if (from) {
      blueprint.orientByConstructionDirection(from);
      this.addBlueprintRoad(from, blueprint);

      const constructionRecipe = ModuleClass.constructionRecipe;

      for (let i = 0; i < constructionRecipe.length; i++) {
        for (let j = 0; j < constructionRecipe[i].amount; j++) {
          const availableResource = from.resourceStorage.resources.find(
            (resource) =>
              resource.resourceType === constructionRecipe[i].resourceName &&
              !resource.isReserved,
          );

          if (availableResource) {
            blueprint.reserveConstructionResource(availableResource);
          } else {
            const [task] = from.taskManager.addTasks(
              JobType.construction,
              5,
              constructionRecipe[i].resourceName,
              1,
              blueprint,
            );
            from.refreshTasks();
            if (task) {
              blueprint.tasks.push(task);
            }
          }

          blueprint.addConstructionResource(constructionRecipe[i].resourceName);
        }
      }

      const unsubscribe = from.unsubscribeResourceListeners(
        (task: Task, resource: Resource) => {
          blueprint.onBlueprintResourceAdded(task, resource);
        },
      );

      blueprint.unsubscribe = unsubscribe;
      blueprint.blueprintToModule();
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

      const availableResource = from.resourceStorage.resources.find(
        (resource) => resource.resourceType === "Metal" && !resource.isReserved,
      );

      if (availableResource) {
        blueprintRoad.reserveConstructionResource(availableResource);
      } else {
        const [task] = from.taskManager.addTasks(
          JobType.construction,
          5,
          "Metal",
        );
        from.refreshTasks();
        if (task) {
          blueprintRoad.task = task;
        }
      }

      const unsubscribe = from.unsubscribeResourceListeners(
        (task: Task, resource: Resource) => {
          blueprintRoad.onBlueprintResourceAdded(task, resource);
        },
      );

      blueprintRoad.unsubscribe = unsubscribe;
      blueprintRoad.blueprintRoadToRoad();

      return true;
    } else {
      return false;
    }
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
          let flag = false;

          for (let i = 0; i < module.roads.length; i++) {
            if (
              module.roads[i].from === this.selectedNode ||
              module.roads[i].to === this.selectedNode
            ) {
              flag = true;
            }
          }

          if (!flag) {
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

    for (let i = 0; i < blueprint.tasks.length; i++) {
      const resource = blueprint.tasks[i].reservedResource;

      if (resource !== undefined) {
        resource.isReserved = false;
      }

      blueprint.tasks[i].status = TaskStatus.completed;
    }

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

    for (const road of blueprint.roads) {
      road.graphic.destroy();
    }
    blueprint.destroy();

    this.blueprints.splice(index, 1);

    if (this.selectedNode === blueprint) {
      this.selectedNode = undefined;
    }
  }

  public deleteModule(module: Module) {
    const index = this.modules.indexOf(module);

    if (index === -1) return;

    for (const blueprint of [...this.blueprints]) {
      if (blueprint.roads.some((road) => road.from === module)) {
        this.deleteBlueprint(blueprint);
      }
    }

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

    for (const road of module.roads) {
      road.graphic.destroy();

      const connectedModule = road.from === module ? road.to : road.from;
      connectedModule.roads = connectedModule.roads.filter(
        (connectedModuleRoad) => connectedModuleRoad !== road,
      );
    }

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
