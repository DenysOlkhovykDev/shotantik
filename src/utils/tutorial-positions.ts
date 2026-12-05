import { aircraft } from "@aircraft/aircraft";

export function getCollectorPositionInConstructionMenu() {
  return {
    x: 218,
    y: 902,
  };
}

export function getPositionWhereToPlaceCollector() {
  return {
    x: 275,
    y: 575,
  };
}

export function getPositionOfEngineUpgradeButton() {
  return {
    x: 500,
    y: 995,
  };
}

export function findFirstBlueprint() {
  if (aircraft.blueprints.length > 0) {
    const blueprint = aircraft.blueprints[0];
    return {
      x: blueprint.x,
      y: blueprint.y,
    };
  } else {
    return {
      x: 0,
      y: 0,
    };
  }
}

export function findFirstBuilding() {
  if (aircraft.buildings.length > 0) {
    const building = aircraft.buildings[0];
    return {
      x: building.x,
      y: building.y,
    };
  } else {
    return {
      x: 0,
      y: 0,
    };
  }
}

export function findFirstBuildingByName(name: string) {
  if (aircraft.buildings.length > 0) {
    const buildings = aircraft.buildings.filter((b) => b.buildingType === name);

    if (buildings.length > 0) {
      return {
        x: buildings[0].x,
        y: buildings[0].y,
      };
    } else {
      return {
        x: 0,
        y: 0,
      };
    }
  } else {
    return {
      x: 0,
      y: 0,
    };
  }
}
