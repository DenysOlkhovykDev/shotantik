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

export function findFirstModule() {
  if (aircraft.modules.length > 0) {
    const module = aircraft.modules[0];
    return {
      x: module.x,
      y: module.y,
    };
  } else {
    return {
      x: 0,
      y: 0,
    };
  }
}

export function findFirstModuleByName(name: string) {
  if (aircraft.modules.length > 0) {
    const modules = aircraft.modules.filter((b) => b.moduleType === name);

    if (modules.length > 0) {
      return {
        x: modules[0].x,
        y: modules[0].y,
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
