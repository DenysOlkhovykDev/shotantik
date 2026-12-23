import { aircraft } from "@aircraft/aircraft";

import { onGroundObjects } from "@objects/research-points/research-points";

import { constructionManager } from "@construction/manager";
import { joystick } from "@joystick/joystick";
import { researchManager } from "@research/manager";

import { moduleThemes } from "@themes/module-themes";
import { questList } from "@questlist/manager";

export function hasAtLeastOneBlueprint() {
  return aircraft.blueprints.length > 0;
}

export function hasClickedOnFirstBlueprint() {
  return (
    aircraft.blueprints.length > 0 &&
    aircraft.blueprints[0].recipeSign.children.length > 0
  );
}

export function hasClickedOnPlatform() {
  return constructionManager.isButtonVisible();
}

export function hasClickedOnConstructionMenuButton() {
  return constructionManager.isMenuVisible();
}

export function hasSelectedModuleFromConstructionMenu() {
  return constructionManager.getModuleType() !== undefined;
}

export function hasPlacedFirstBlueprint() {
  return aircraft.blueprints.length > 0;
}

export function hasPlacedSecondBlueprint() {
  return aircraft.blueprints.length > 1;
}

export function hasClickedOnPlatformAfterPlacingBlueprint() {
  return (
    constructionManager.isButtonVisible() && aircraft.blueprints.length > 1
  );
}

export function hasBuilt(name: string) {
  return aircraft.modules.some((b) => b.moduleType === name);
}

export function hasClickedOnEngine() {
  return joystick.isVisible();
}

let firstTargetReached = false;

export function hasFirstTargetReached() {
  return firstTargetReached;
}

export function checkFirstTargetReached() {
  if (firstTargetReached || !isCurrentTargetReached()) {
    return;
  }

  firstTargetReached = true;

  const researcher = moduleThemes.find(
    (item) => item.moduleType === "Researcher",
  );

  if (researcher) {
    constructionManager.addMenuElement(researcher);
  }
}

export function isCurrentTargetReached() {
  return onGroundObjects.objectsOnGround[0]?.isCollide ?? false;
}

export function hasClickedOnUpgradeEngineButton() {
  return researchManager.researchProgress.usedPoints > 0;
}

export function hasClickedOnResearcher() {
  return researchManager.isMenuVisible();
}

export function hasClosedResearchMenu() {
  return hasClickedOnUpgradeEngineButton() && !researchManager.isMenuVisible();
}

let hasClosedGameAboutTutorialFlag = false;
export function hasClosedGameAboutTutorial() {
  return hasClosedGameAboutTutorialFlag;
}
export function closeGameAboutTutorial() {
  hasClosedGameAboutTutorialFlag = true;
}

export function hasOpenedQuestListDisplay() {
  return questList.isDisplayVisible();
}

let hasClosedRecipeSignTutorialFlag = false;
export function hasClosedRecipeSignTutorial() {
  return hasClosedRecipeSignTutorialFlag;
}
export function closeRecipeSignTutorial() {
  hasClosedRecipeSignTutorialFlag = true;
}

let hasClosedNotEnoughResourcesTutorialFlag = false;
export function hasClosedNotEnoughResourcesTutorial() {
  return hasClosedNotEnoughResourcesTutorialFlag;
}
export function closeNotEnoughResourcesTutorial() {
  hasClosedNotEnoughResourcesTutorialFlag = true;
}

export function hasCheckedQuests() {
  return questList.isButtonIndicatorVisible() && hasOpenedQuestListDisplay();
}

export function hasClosedQuestDisplay() {
  return (
    !questList.isButtonIndicatorVisible() &&
    !hasOpenedQuestListDisplay() &&
    questList.getCurrentQuestsAmount() === 3
  );
}

export function isShownCraftSignOn(name: string) {
  if (aircraft.modules.length > 0) {
    const collectors = aircraft.modules.filter((b) => b.moduleType === name);

    if (collectors.length > 0) {
      return collectors[0].recipeSign.isShown();
    }
  }
  return false;
}

export function notEnoughResourcesToCompleteTutorial() {
  const resourcesOnModules = aircraft.modules.flatMap(
    (module) => module.resourceStorage.resources,
  );

  const resourcesOnWorkers = aircraft.workers.workers
    .flatMap((worker) => worker.inventory.storage)
    .filter((resource) => resource !== undefined);

  const resources = [...resourcesOnModules, ...resourcesOnWorkers];

  const hasOrganic = resources.some(
    (resource) => resource.resourceType === "Organic",
  );
  const hasMetal = resources.some(
    (resource) => resource.resourceType === "Metal",
  );

  if (!hasBuilt("Collector") && (!hasOrganic || !hasMetal)) {
    return true;
  }

  if (!hasBuilt("Farm") && !hasMetal) {
    return true;
  }

  return false;
}
