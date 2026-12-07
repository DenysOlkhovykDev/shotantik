import { Container } from "pixi.js";
import { aircraft } from "@aircraft/aircraft";

import { constructionManager } from "@construction/manager";
import { header } from "@header/manager";
import { TargetType } from "@tutorial/tutorial";

import { createAirCraftByScenario } from "@test-situations/test-aircraft";
import { createTestWorld } from "@test-situations/test-world";
import { createUiElementsByScenario } from "@test-situations/test-ui-elements";

import { defaultScenario } from "@test-scenarios/_default";
import { defaultPlusStageTwo } from "@test-scenarios/_default+stage-2";
import { defaultPlusStageThree } from "@test-scenarios/_default+stage-3";

import { autoConstructionOfBuildings } from "@test-scenarios/auto-construction-of-buildings";
import { cameraMoving } from "@test-scenarios/camera-moving";
import { collisionBlueprints } from "@test-scenarios/collision-blueprints";
import { constructionMenu } from "@test-scenarios/construction-menu";
import { constructionOfBuildings } from "@test-scenarios/construction-of-buildings";
import { constructionRoads } from "@test-scenarios/construction-roads";
import { craftingResourcesForConstruction } from "@test-scenarios/crafting-resources-for-construction";
import { craftingResources } from "@test-scenarios/crafting-resources";
import { deleteBlueprint } from "@test-scenarios/delete-blueprint";
import { deleteBuilding } from "@test-scenarios/delete-building";
import { deliveringPriorities } from "@test-scenarios/delivering-priorities";
import { differentAngles } from "@test-scenarios/different-angles";
import { engineGases } from "@test-scenarios/engine-gases";
import { interfacePause } from "@test-scenarios/interface-pause";
import { interfaceSpeed } from "@test-scenarios/interface-speed";
import { manyBuildersOnDifferentTasks } from "@test-scenarios/many-builders-on-different-tasks";
import { manyBuildersOnSameTask } from "@test-scenarios/many-builders-on-same-task";
import { manyDeliverersOnDifferentTasks } from "@test-scenarios/many-deliverers-on-different-tasks";
import { manyDeliverersOnSameTask } from "@test-scenarios/many-deliverers-on-same-task";
import { manyProducersOnDifferentTasks } from "@test-scenarios/many-producers-on-different-tasks";
import { movingBlueprints } from "@test-scenarios/moving-blueprints";
import { movingResources } from "@test-scenarios/moving-resources";
import { multipleConstructionOfBuildings } from "@test-scenarios/multiple-construction-of-buildings";
import { multipleConstructionOfDifferentBuildings } from "@test-scenarios/multiple-construction-of-different-buildings";
import { multipleDelivering } from "@test-scenarios/multiple-delivering";
import { productionPriorities } from "@test-scenarios/production-priorities";
import { questlistManagement } from "@test-scenarios/questlist-management";
import { researchingTechnologies } from "@test-scenarios/researching-technologies";
import { reuseResources } from "@test-scenarios/reuse-resources";
import { sceneRender } from "@test-scenarios/scene-render";
import { showingTutorials } from "@test-scenarios/showing-tutorials";
import { tooMuchBlueprints } from "@test-scenarios/too-much-blueprints";

function getScenarioName() {
  const params = new URLSearchParams(window.location.search);
  return params.get("scenario") || "default";
}

export interface AircraftScenario {
  buildings: {
    from: string;
    id: string;
    type: string;
    x: number;
    y: number;
  }[];

  resources?: {
    buildingId: string;
    resourceName: string;
    amount: number;
  }[];

  workers?: {
    buildingId: string;
    profession: string;
  }[];

  deliveryTasks?: {
    target: string;
    priority: number;
    resource: string;
    amount: number;
  }[];

  buildingTasks?: {
    from: string;
    x: number;
    y: number;
    buildingType: string;
  }[];

  buildingAlternativeRoadsTasks?: {
    from: string;
    to: string;
  }[];

  location?: {
    x: number;
    y: number;
    rotation: number;
  };
}

export interface UiElementsScenario {
  tutorials?: {
    text: string;
    showCondition: () => boolean;
    hideCondition: () => boolean;
    needOkButton: boolean;
    target: TargetType;
    afterClose?: () => void;
  }[];

  quests?: {
    name: string;
    text: string;
    showCondition: () => boolean;
    hideCondition: () => boolean;
    building?: string;
    resource?: string;
  }[];

  compasses?: {
    condition: () => boolean;
    x: number;
    y: number;
  }[];
}

export interface WorldObjects {
  researchPoints: {
    x: number;
    y: number;
  }[];
}

export interface Scenario {
  aircraft: AircraftScenario;

  uiElements?: UiElementsScenario;

  worldObjects?: WorldObjects;
}

const scenarios: Record<string, Scenario> = {
  default: defaultScenario,
  "default stage-2": defaultPlusStageTwo,
  "default stage-3": defaultPlusStageThree,
  // tests
  "auto-construction-of-buildings": autoConstructionOfBuildings,
  "camera-moving": cameraMoving,
  "collision-blueprints": collisionBlueprints,
  "construction-menu": constructionMenu,
  "construction-of-buildings": constructionOfBuildings,
  "construction-roads": constructionRoads,
  "crafting-resources-for-construction": craftingResourcesForConstruction,
  "crafting-resources": craftingResources,
  "delete-blueprint": deleteBlueprint,
  "delete-building": deleteBuilding,
  "delivering-priorities": deliveringPriorities,
  "different-angles": differentAngles,
  "engine-gases": engineGases,
  "interface-pause": interfacePause,
  "interface-speed": interfaceSpeed,
  "many-builders-on-different-tasks": manyBuildersOnDifferentTasks,
  "many-builders-on-same-task": manyBuildersOnSameTask,
  "many-deliverers-on-different-tasks": manyDeliverersOnDifferentTasks,
  "many-deliverers-on-same-task": manyDeliverersOnSameTask,
  "many-producers-on-different-tasks": manyProducersOnDifferentTasks,
  "moving-blueprints": movingBlueprints,
  "moving-resources": movingResources,
  "multiple-construction-of-buildings": multipleConstructionOfBuildings,
  "multiple-construction-of-different-buildings":
    multipleConstructionOfDifferentBuildings,
  "multiple-delivering": multipleDelivering,
  "production-priorities": productionPriorities,
  "questlist-management": questlistManagement,
  "researching-technologies": researchingTechnologies,
  "reuse-resources": reuseResources,
  "scene-render": sceneRender,
  "showing-tutorials": showingTutorials,
  "too-much-blueprints": tooMuchBlueprints,
};

export function createTestSituation(worldLayer: Container) {
  const scenarioName = getScenarioName();
  const scenario = scenarios[scenarioName];

  if (!scenario) {
    throw new Error("Scenario not found: " + scenarioName);
  }

  if (scenario.uiElements) {
    createUiElementsByScenario(scenario.uiElements);
  }

  createAirCraftByScenario(scenario.aircraft);
  createTestWorld(worldLayer, scenario.worldObjects);

  aircraft.hideCraftSigns();
  aircraft.resetConstructionSource();
  constructionManager.hideButton();

  header.updateHeader();
}
