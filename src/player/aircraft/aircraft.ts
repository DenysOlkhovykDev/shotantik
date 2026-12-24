import { Container, Graphics, RenderLayer } from "pixi.js";

import { eventManager } from "@events/manager";

import { Module } from "@aircraft/module";
import { Platform } from "@aircraft/modules/platform";
import { Assembler } from "@aircraft/modules/assembler";
import { Canon } from "@aircraft/modules/canon";
import { Collector } from "@aircraft/modules/collector";
import { Farm } from "@aircraft/modules/farm";
import { Extractor } from "@aircraft/modules/extractor";
import { Junkyard } from "@aircraft/modules/junkyard";
import { House } from "@aircraft/modules/house";
import { Mixer } from "@aircraft/modules/mixer";
import { Grinder } from "@aircraft/modules/grinder";
import { Engine } from "@aircraft/modules/engine";
import { Blueprint } from "@aircraft/blueprint";
import { GlassMaker } from "@aircraft/modules/glassMaker";
import { Portal } from "@aircraft/modules/portal";
import { Researcher } from "@aircraft/modules/researcher";

import { Road } from "@roads/road";
import { BlueprintRoad } from "@roads/blueprint-road";

import { Workers } from "@workers/manager";
import { JobType, Task, TaskStatus } from "@tasks/task";
import { Resource } from "@resources/resource";

import { researchManager } from "@research/manager";
import { header } from "@header/manager";
import { onDeleteModule } from "@ui-coordinator";

import { onGroundObjects } from "@objects/research-points/research-points";

import {
  getDistance,
  isClose,
  rotatePointByCenter,
} from "@utils/basic-geometry";

export function getModuleClass(moduleType: string) {
  switch (moduleType) {
    case "Extractor":
      return Extractor;
    case "Platform":
      return Platform;
    case "Canon":
      return Canon;
    case "Farm":
      return Farm;
    case "Junkyard":
      return Junkyard;
    case "House":
      return House;
    case "Mixer":
      return Mixer;
    case "Grinder":
      return Grinder;
    case "Engine":
      return Engine;
    case "GlassMaker":
      return GlassMaker;
    case "Portal":
      return Portal;
    case "Researcher":
      return Researcher;
    case "Assembler":
      return Assembler;
    case "Collector":
      return Collector;
    default:
      throw new Error(`Unknown module: ${moduleType}`);
  }
}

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

type InWhichArray = "modules" | "blueprints";

interface SelectedModule {
  array?: InWhichArray;
  index?: number;
}

class Aircraft extends Container {
  public modules: Module[] = [];
  public blueprints: Blueprint[] = [];
  public workers: Workers = new Workers();
  public constructionSource?: number;
  public selectedModule: SelectedModule = {};

  private beforeAllRenderLayer = new RenderLayer();

  public airCraftLayer = new Container();
  public workersLayer = new Container();
  public roadsLayer = new Container();
  private DEBUGBoundsRadius = new Graphics();

  private afterAllRenderLayer = new RenderLayer();

  public boundsRadius = 0;

  public motionParameters = {
    thrustVelocity: 0,
    angularVelocity: 0,
  };

  public initializeAircraft(worldLayer: Container) {
    if (import.meta.env.VITE_IS_DEBUG_AIRCRAFT_BOUNDS === "true") {
      this.airCraftLayer.addChild(this.DEBUGBoundsRadius);
    }

    this.airCraftLayer.addChildAt(this.roadsLayer, 0);

    this.airCraftLayer.position.set(0, 0);
    this.workersLayer.position.set(0, 0);

    this.addChild(this.beforeAllRenderLayer);

    this.addChild(this.airCraftLayer);
    this.addChild(this.workersLayer);

    this.addChild(this.afterAllRenderLayer);

    worldLayer.addChild(this);
  }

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
        ? this.modules[this.constructionSource]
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
        ? this.modules[this.constructionSource]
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

  public setConstructionSource(node: Module) {
    this.constructionSource = this.modules.indexOf(node);
  }

  public resetConstructionSource() {
    this.constructionSource = undefined;
  }

  public selectModule(node: Module | Blueprint) {
    const moduleIndex = this.modules.indexOf(node as Module);

    if (moduleIndex >= 0) {
      this.selectedModule = {
        array: "modules",
        index: moduleIndex,
      };
      header.updateHeader();
      return;
    }

    const blueprintIndex = this.blueprints.indexOf(node as Blueprint);

    if (blueprintIndex >= 0) {
      this.selectedModule = {
        array: "blueprints",
        index: blueprintIndex,
      };
      header.updateHeader();
    }
  }

  public deSelectAllModules() {
    const index = this.selectedModule.index;

    if (index !== undefined) {
      if (this.selectedModule.array === "modules") {
        this.modules[index].shadowFilter.removeSelectShadow(
          this.modules[index].contentContainer,
        );
      } else {
        this.blueprints[index].shadowFilter.removeSelectShadow(
          this.blueprints[index].contentContainer,
        );
      }
    }

    this.selectedModule.index = undefined;

    header.updateHeader();
  }

  public getSelectedNodeType() {
    if (
      this.selectedModule.index !== undefined &&
      this.selectedModule.index >= 0
    ) {
      if (this.selectedModule.array === "modules") {
        return aircraft.modules[this.selectedModule.index].moduleType;
      } else {
        return aircraft.blueprints[this.selectedModule.index].targetModuleType;
      }
    }
  }

  public showConstructionBorders() {
    const index = this.selectedModule.index;

    if (index !== undefined) {
      if (this.selectedModule.array === "modules") {
        this.modules[index].shadowFilter.showConstructionBorder();
      } else {
        this.blueprints[index].shadowFilter.showConstructionBorder();
      }
    }
  }

  public hideConstructionBorders() {
    const index = this.selectedModule.index;

    if (index !== undefined) {
      if (this.selectedModule.array === "modules") {
        this.modules[index].shadowFilter.hideConstructionBorder();
      } else {
        this.blueprints[index].shadowFilter.hideConstructionBorder();
      }
    }
  }

  public showRoadsTargets() {
    const index = this.selectedModule.index;

    for (const module of this.modules) {
      if (
        module.moduleType === "Platform" &&
        index !== undefined &&
        this.modules[index] !== module
      ) {
        let flag = false;

        for (let i = 0; i < module.roads.length; i++) {
          if (
            module.roads[i].from === this.modules[index] ||
            module.roads[i].to === this.modules[index]
          ) {
            flag = true;
          }
        }

        if (!flag) {
          module.shadowFilter.createConstructionShadow(module.contentContainer);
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

  public showRecipeSigns() {
    this.hideRecipeSigns();
    for (const blueprint of this.blueprints) {
      blueprint.showRecipeState();
    }
  }

  public hideRecipeSigns() {
    for (const module of this.modules) {
      module.hideRecipeSign();
    }
    for (const blueprint of this.blueprints) {
      blueprint.hideRecipeSign();
    }
  }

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

  public findWhereToReuseUselessResource(resource: Resource) {
    for (const blueprint of [...this.blueprints]) {
      blueprint.reuseUselessResource(resource);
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

    if (
      this.selectedModule.array === "blueprints" &&
      this.selectedModule.index === index
    ) {
      this.selectedModule.index = undefined;
    } else if (
      this.selectedModule.array === "blueprints" &&
      this.selectedModule.index !== undefined &&
      this.selectedModule.index > index
    ) {
      this.selectedModule.index--;
    }

    header.updateHeader();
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

    if (this.constructionSource === index) {
      this.resetConstructionSource();
    } else if (
      this.constructionSource !== undefined &&
      this.constructionSource > index
    ) {
      this.constructionSource--;
    }

    if (
      this.selectedModule.array === "modules" &&
      this.selectedModule.index === index
    ) {
      this.selectedModule.index = undefined;
    } else if (
      this.selectedModule.array === "modules" &&
      this.selectedModule.index !== undefined &&
      this.selectedModule.index > index
    ) {
      this.selectedModule.index--;
    }

    header.updateHeader();

    eventManager.deleteModule();
  }

  public deleteSelectedNode() {
    if (
      this.selectedModule.index !== undefined &&
      this.selectedModule.index >= 0
    ) {
      if (this.selectedModule.array === "modules") {
        this.deleteModule(aircraft.modules[this.selectedModule.index]);
      } else {
        this.deleteBlueprint(aircraft.blueprints[this.selectedModule.index]);
      }
    }
  }

  public isCollideWithProjectile(x: number, y: number, radius: number) {
    const result = this.checkCollisionWithAircraft(x, y, radius);

    if (result.result && result.module !== undefined) {
      result.module.takeDamage(1);
    }

    return result.result;
  }

  public checkCollisionWithAircraft(x: number, y: number, radius: number) {
    if (this.overlapWithAircraftBounds(x, y, radius)) {
      for (const module of aircraft.modules) {
        const result = this.overlapWithModule(x, y, radius, module);

        if (result) {
          return { result: true, module: module };
        }
      }
    }
    return { result: false, module: undefined };
  }

  private overlapWithAircraftBounds(x: number, y: number, radius: number) {
    return isClose(this.x, this.y, aircraft.boundsRadius, x, y, radius);
  }

  private overlapWithModule(
    x: number,
    y: number,
    radius: number,
    module: Module,
  ) {
    const moduleCoordinate = rotatePointByCenter(
      aircraft.x + module.getBoundsCenter().x,
      aircraft.y + module.getBoundsCenter().y,
      aircraft.x,
      aircraft.y,
      aircraft.rotation,
    );

    return isClose(
      moduleCoordinate.x,
      moduleCoordinate.y,
      module.moduleConfig.boundsRadius,
      x,
      y,
      radius,
    );
  }
}

export const aircraft: Aircraft = new Aircraft();
