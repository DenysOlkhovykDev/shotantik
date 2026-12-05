import { aircraft } from "@aircraft/aircraft";

import { JobType } from "@tasks/task";
import { createResource } from "@resources/create-resources";

import { AircraftScenario } from "@test-situations/test-situation";

export function createAirCraftByScenario(scenario: AircraftScenario) {
  const buildingsMap = new Map();

  for (const building of scenario.buildings) {
    if (building.from === "") {
      const newBuilding = aircraft.addBuilding(
        building.x,
        building.y,
        building.type,
      );
      buildingsMap.set(building.id, newBuilding);
    } else {
      aircraft.setConstructionSource(buildingsMap.get(building.from));
      const newBuilding = aircraft.addBuilding(
        building.x,
        building.y,
        building.type,
      );
      buildingsMap.set(building.id, newBuilding);
    }
  }

  for (const resource of scenario.resources || []) {
    const newBuilding = buildingsMap.get(resource.buildingId);

    for (let i = 0; i < resource.amount; i++) {
      const newResource = createResource(resource.resourceName);
      newBuilding.tryToAddResource(newResource);
    }
  }

  for (const worker of scenario.workers || []) {
    const newBuilding = buildingsMap.get(worker.buildingId);
    const baseCenter = newBuilding.getBaseCenter();
    aircraft.workers.addWorker(
      baseCenter.x,
      baseCenter.y,
      aircraft.workersLayer,
      newBuilding,
      worker.profession,
    );
  }

  for (const task of scenario.deliveryTasks || []) {
    const newBuilding = buildingsMap.get(task.target);
    newBuilding.taskManager.addTasks(
      JobType.delivering,
      task.priority,
      task.resource,
      task.amount,
    );
  }

  for (const blueprint of scenario.buildingTasks || []) {
    aircraft.setConstructionSource(buildingsMap.get(blueprint.from));
    aircraft.addBlueprint(blueprint.x, blueprint.y, blueprint.buildingType);
  }

  for (const blueprintRoad of scenario.buildingAlternativeRoadsTasks || []) {
    aircraft.addAlternativeBlueprintRoad(
      buildingsMap.get(blueprintRoad.from),
      buildingsMap.get(blueprintRoad.to),
    );
  }

  if (scenario.location !== undefined) {
    aircraft.x = scenario.location.x;
    aircraft.y = scenario.location.y;

    aircraft.rotation = scenario.location.rotation;
  }
}
