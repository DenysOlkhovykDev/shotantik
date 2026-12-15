import { aircraft } from "@aircraft/aircraft";

import { JobType } from "@tasks/task";
import { createResource } from "@resources/create-resources";

import { AircraftScenario } from "@test-situations/test-situation";

export function createAirCraftByScenario(scenario: AircraftScenario) {
  const modules = new Map();

  for (const module of scenario.modules) {
    if (module.from === "") {
      const newModule = aircraft.addModule(
        module.x,
        module.y,
        module.type,
        module.health,
      );
      modules.set(module.id, newModule);
    } else {
      aircraft.setConstructionSource(modules.get(module.from));
      const newModule = aircraft.addModule(
        module.x,
        module.y,
        module.type,
        module.health,
      );
      modules.set(module.id, newModule);
    }
  }

  for (const resource of scenario.resources || []) {
    const newModule = modules.get(resource.moduleId);

    for (let i = 0; i < resource.amount; i++) {
      const newResource = createResource(resource.resourceName);
      newModule.tryToAddResource(newResource);
    }
  }

  for (const worker of scenario.workers || []) {
    const newModule = modules.get(worker.moduleId);
    const baseCenter = newModule.getBaseCenter();
    aircraft.workers.addWorker(
      baseCenter.x,
      baseCenter.y,
      aircraft.workersLayer,
      newModule,
      worker.profession,
    );
  }

  for (const task of scenario.deliveryTasks || []) {
    const newModule = modules.get(task.target);
    newModule.taskManager.addTasks(
      JobType.delivering,
      task.priority,
      task.resource,
      task.amount,
    );
  }

  for (const blueprint of scenario.constructionTasks || []) {
    aircraft.setConstructionSource(modules.get(blueprint.from));
    aircraft.addBlueprint(blueprint.x, blueprint.y, blueprint.moduleType);
  }

  for (const blueprintRoad of scenario.constructionAlternativeRoadsTasks ||
    []) {
    aircraft.addAlternativeBlueprintRoad(
      modules.get(blueprintRoad.from),
      modules.get(blueprintRoad.to),
    );
  }

  if (scenario.location !== undefined) {
    aircraft.x = scenario.location.x;
    aircraft.y = scenario.location.y;

    aircraft.rotation = scenario.location.rotation;
  }
}
