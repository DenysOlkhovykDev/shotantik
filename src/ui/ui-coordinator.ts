import { aircraft } from "@aircraft/aircraft";
import { Module } from "@aircraft/module";

import { joystick } from "@joystick/joystick";
import { constructionManager } from "@construction/manager";
import { researchManager } from "@research/manager";
import { questList } from "@questlist/manager";
import { shootingManager } from "@shooting/manager";
import { header } from "@header/manager";

export function initializeGame() {
  hideConstructionUI();

  hideAircraftUI();

  header.updateHeader();
}

export function emptyClick() {
  hideAircraftUI();

  resetAircraftSelection();

  hideConstructionUI();

  constructionManager.updateDisplay();

  hideAdditionalUI();
}

export function onDeleteModule() {
  resetAircraftSelection();

  hideConstructionUI();

  hideAdditionalUI();
}

export function moduleOnCLick(
  needResetConstructionSettings: boolean,
  module: Module,
) {
  hideAircraftUI();

  aircraft.deSelectAllModules();

  hideConstructionUI();

  hideAdditionalUI();

  if (needResetConstructionSettings) {
    aircraft.resetConstructionSource();

    constructionManager.setModuleType(undefined);
    constructionManager.updateDisplay();
  }

  aircraft.selectModule(module);
}

export function platformOnCLick(module: Module) {
  constructionManager.showButton();
  aircraft.showRecipeSigns();

  const moduleType = constructionManager.getModuleType();

  if (moduleType === "Road") {
    const from =
      aircraft.modules.length > 0 && aircraft.constructionSource !== undefined
        ? aircraft.modules[aircraft.constructionSource]
        : undefined;

    if (from && from !== module) {
      const result = aircraft.addAlternativeBlueprintRoad(from, module);
      if (result) {
        constructionManager.setModuleType(undefined);

        resetAircraftSelection();
        constructionManager.updateDisplay();
      } else {
        aircraft.showRoadsTargets();
      }
      hideConstructionUI();
    }
  }

  aircraft.setConstructionSource(module);
}

export function cancelConstruction() {
  constructionManager.setModuleType(undefined);

  hideAircraftUI();

  resetAircraftSelection();

  hideConstructionUI();

  constructionManager.updateDisplay();
}

export function onShowQuests() {
  hideConstructionUI();

  hideAdditionalUI();
}

function hideConstructionUI() {
  constructionManager.hideButton();
  constructionManager.hideMenu();
}

function hideAircraftUI() {
  aircraft.hideRecipeSigns();
  aircraft.hideConstructionBorders();
  aircraft.hideRoadsTargets();
}

function hideAdditionalUI() {
  questList.hideDisplay();

  researchManager.hideMenu();

  shootingManager.hideModeButton();
  shootingManager.hideSettingsMenu();

  joystick.hide();
}

function resetAircraftSelection() {
  aircraft.resetConstructionSource();
  aircraft.deSelectAllModules();
  aircraft.hideRecipeSigns();
}
