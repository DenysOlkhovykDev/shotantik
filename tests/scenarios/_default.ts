import { Scenario } from "@test-situations/test-situation";

import {
  getConstructionButtonPosition,
  getPositionOfResearchingProgressBar,
  getQuestListButtonPosition,
} from "@ui-config";
import {
  getCollectorPositionInConstructionMenu,
  getPositionOfEngineUpgradeButton,
  getPositionWhereToPlaceCollector,
  findFirstBlueprint,
  findFirstModule,
  findFirstModuleByName,
} from "@utils/tutorial-positions";
import {
  closeGameAboutTutorial,
  closeNotEnoughResourcesTutorial,
  hasAtLeastOneBlueprint,
  hasCheckedQuests,
  hasBuilt,
  hasClickedOnConstructionMenuButton,
  hasClickedOnEngine,
  hasClickedOnFirstBlueprint,
  hasClickedOnPlatform,
  hasClickedOnResearcher,
  hasClickedOnUpgradeEngineButton,
  hasClosedGameAboutTutorial,
  hasClosedNotEnoughResourcesTutorial,
  hasClosedQuestDisplay,
  hasClosedResearchMenu,
  hasOpenedQuestListDisplay,
  hasPlacedSecondBlueprint,
  hasSelectedModuleFromConstructionMenu,
  hasFirstTargetReached,
  isShownCraftSignOn,
  hasClosedRecipeSignTutorial,
  closeRecipeSignTutorial,
  isCurrentTargetReached,
  notEnoughResourcesToCompleteTutorial,
} from "@utils/tutorial-conditions";

export const defaultScenario: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: 0, y: 100 },
      { from: "p1", id: "p2", type: "Platform", x: 0, y: 200 },
    ],
    resources: [
      { moduleId: "p1", resourceName: "Organic", amount: 1 },
      { moduleId: "p1", resourceName: "Metal", amount: 2 },
    ],
    workers: [
      { moduleId: "p2", profession: "construction" },
      { moduleId: "p1", profession: "production" },
      { moduleId: "p0", profession: "delivering" },
    ],
    constructionTasks: [
      {
        from: "p2",
        x: 0,
        y: 300,
        moduleType: "Engine",
      },
    ],
  },
  uiElements: {
    tutorials: [
      {
        text: `Hi! Shotantik is
a simple resource
management game.
Let's take a look at it`,
        showCondition: () => hasAtLeastOneBlueprint() && !hasBuilt("Engine"),
        hideCondition: () => false,
        needOkButton: true,
        target: { type: "none" },
        afterClose: () => closeGameAboutTutorial(),
      },
      {
        text: `Here's the 
module we're 
going to build`,
        showCondition: () =>
          hasAtLeastOneBlueprint() &&
          hasClosedGameAboutTutorial() &&
          !hasBuilt("Engine"),
        hideCondition: () => hasClickedOnFirstBlueprint(),
        needOkButton: false,
        target: { type: "finder", findTarget: () => findFirstBlueprint() },
      },
      {
        text: `Check the sign 
next to the 
module to see 
what it need`,
        showCondition: () =>
          hasClickedOnFirstBlueprint() && !hasBuilt("Engine"),
        hideCondition: () => false,
        needOkButton: true,
        target: { type: "finder", findTarget: () => findFirstBlueprint() },
        afterClose: () => closeRecipeSignTutorial(),
      },
      {
        text: `We don't have 
the materials 
to build this yet.
First, we need 
a few other modules
to make basic 
resources`,
        showCondition: () =>
          hasClosedRecipeSignTutorial() && !hasBuilt("Engine"),
        hideCondition: () => false,
        needOkButton: true,
        target: { type: "none" },
        afterClose: () => closeNotEnoughResourcesTutorial(),
      },
      {
        text: `Open the quest 
list to see what 
to build first`,
        showCondition: () =>
          hasClosedNotEnoughResourcesTutorial() && !hasBuilt("Engine"),
        hideCondition: () => hasOpenedQuestListDisplay(),
        needOkButton: false,
        target: {
          type: "coordinates",
          x: getQuestListButtonPosition().x,
          y: getQuestListButtonPosition().y,
        },
      },
      {
        text: `Let's build
the first module`,
        showCondition: () => hasOpenedQuestListDisplay() && !hasBuilt("Engine"),
        hideCondition: () => hasCheckedQuests(),
        needOkButton: false,
        target: {
          type: "coordinates",
          x: 157,
          y: 1085,
        },
      },
      {
        text: `This is a
Platform.
Other modules
can be built 
from it`,
        showCondition: () => hasClosedQuestDisplay() && !hasBuilt("Engine"),
        hideCondition: () => hasClickedOnPlatform(),
        needOkButton: false,
        target: { type: "finder", findTarget: () => findFirstModule() },
      },
      {
        text: `Click to open
construction menu`,
        showCondition: () => hasClickedOnPlatform() && !hasBuilt("Engine"),
        hideCondition: () => hasClickedOnConstructionMenuButton(),
        needOkButton: false,
        target: {
          type: "coordinates",
          x: getConstructionButtonPosition().x,
          y: getConstructionButtonPosition().y,
        },
      },
      {
        text: `Select 
this module`,
        showCondition: () =>
          hasClickedOnConstructionMenuButton() && !hasBuilt("Engine"),
        hideCondition: () => hasSelectedModuleFromConstructionMenu(),
        needOkButton: false,
        target: {
          type: "coordinates",
          x: getCollectorPositionInConstructionMenu().x,
          y: getCollectorPositionInConstructionMenu().y,
        },
      },
      {
        text: `Place it
here`,
        showCondition: () =>
          hasSelectedModuleFromConstructionMenu() && !hasBuilt("Engine"),
        hideCondition: () => hasPlacedSecondBlueprint(),
        needOkButton: false,
        target: {
          type: "coordinates",
          x: getPositionWhereToPlaceCollector().x,
          y: getPositionWhereToPlaceCollector().y,
        },
      },
      {
        text: `Let's take
a look at 
this module`,
        showCondition: () => hasBuilt("Collector") && !hasBuilt("Engine"),
        hideCondition: () => isShownCraftSignOn("Collector"),
        needOkButton: false,
        target: {
          type: "finder",
          findTarget: () => findFirstModuleByName("Collector"),
        },
      },
      {
        text: `The sign above it 
shows what it produces. 
It won't produce
anything until someone 
is working here`,
        showCondition: () =>
          isShownCraftSignOn("Collector") && !hasBuilt("Engine"),
        hideCondition: () => false,
        needOkButton: true,
        target: {
          type: "finder",
          findTarget: () => findFirstModuleByName("Collector"),
        },
      },
      {
        text: `Now let's 
build modules 
that produce 
more advanced 
resources`,
        showCondition: () =>
          hasBuilt("Collector") &&
          hasBuilt("Farm") &&
          hasBuilt("Extractor") &&
          !hasBuilt("Engine"),
        hideCondition: () =>
          hasBuilt("Grinder") || hasBuilt("Assembler") || hasBuilt("Mixer"),
        needOkButton: true,
        target: { type: "none" },
      },
      {
        text: `Let's take 
a look at 
this module`,
        showCondition: () => hasBuilt("Mixer") && !hasBuilt("Engine"),
        hideCondition: () => isShownCraftSignOn("Mixer"),
        needOkButton: false,
        target: {
          type: "finder",
          findTarget: () => findFirstModuleByName("Mixer"),
        },
      },
      {
        text: `The sign shows 
craft recipe.
The icons before 
the arrow show 
what it need. 
The icon after it 
shows what it make.`,
        showCondition: () => isShownCraftSignOn("Mixer") && !hasBuilt("Engine"),
        hideCondition: () => false,
        needOkButton: true,
        target: {
          type: "finder",
          findTarget: () => findFirstModuleByName("Mixer"),
        },
      },
      {
        text: `Click this 
module, then 
follow the 
green compass 
arrow`,
        showCondition: () => !hasBuilt("Researcher") && hasBuilt("Engine"),
        hideCondition: () => hasClickedOnEngine() || hasFirstTargetReached(),
        needOkButton: false,
        target: {
          type: "finder",
          findTarget: () => findFirstModuleByName("Engine"),
        },
      },
      {
        text: `You found a
new module.
Build it to unlock
upgrades`,
        showCondition: () => isCurrentTargetReached(),
        hideCondition: () => hasBuilt("Researcher"),
        needOkButton: true,
        target: { type: "none" },
      },
      {
        text: `Click
to open the
research
menu`,
        showCondition: () => hasBuilt("Researcher"),
        hideCondition: () => hasClickedOnResearcher(),
        needOkButton: false,
        target: {
          type: "finder",
          findTarget: () => findFirstModuleByName("Researcher"),
        },
      },
      {
        text: `Spend points
to upgrade
modules`,
        showCondition: () => hasClickedOnResearcher(),
        hideCondition: () => hasClickedOnUpgradeEngineButton(),
        needOkButton: false,
        target: {
          type: "coordinates",
          x: getPositionOfEngineUpgradeButton().x,
          y: getPositionOfEngineUpgradeButton().y,
        },
      },
      {
        text: `This bar
shows progress 
toward the 
next point`,
        showCondition: () => hasClickedOnUpgradeEngineButton(),
        hideCondition: () => hasClosedResearchMenu(),
        needOkButton: true,
        target: {
          type: "coordinates",
          x: getPositionOfResearchingProgressBar().x,
          y: getPositionOfResearchingProgressBar().y,
        },
      },
      {
        text: `That's it for now! 
Explore the world 
to find more research 
points and upgrade 
your modules`,
        showCondition: () => hasClosedResearchMenu(),
        hideCondition: () => false,
        needOkButton: true,
        target: { type: "none" },
      },
      {
        text: `Game over!
You can't 
complete
the tutorial.
Try again`,
        showCondition: () =>
          notEnoughResourcesToCompleteTutorial() &&
          hasClosedGameAboutTutorial(),
        hideCondition: () => false,
        needOkButton: true,
        target: { type: "none" },
      },
    ],

    quests: [
      {
        name: "build collector",
        text: "Build x1",
        module: "Collector",
        showCondition: () =>
          hasClosedNotEnoughResourcesTutorial() && !hasBuilt("Engine"),
        hideCondition: () => hasBuilt("Collector"),
      },
      {
        name: "build farm",
        text: "Build x1",
        module: "Farm",
        showCondition: () =>
          hasClosedNotEnoughResourcesTutorial() && !hasBuilt("Engine"),
        hideCondition: () => hasBuilt("Farm"),
      },
      {
        name: "build extractor",
        text: "Build x1",
        module: "Extractor",
        showCondition: () =>
          hasClosedNotEnoughResourcesTutorial() && !hasBuilt("Engine"),
        hideCondition: () => hasBuilt("Extractor"),
      },
      {
        name: "build mixer",
        text: "Build x1",
        module: "Mixer",
        showCondition: () =>
          hasBuilt("Collector") &&
          hasBuilt("Farm") &&
          hasBuilt("Extractor") &&
          !hasBuilt("Engine"),
        hideCondition: () => hasBuilt("Mixer"),
      },
      {
        name: "build assembler",
        text: "Build x1",
        module: "Assembler",
        showCondition: () =>
          hasBuilt("Collector") &&
          hasBuilt("Farm") &&
          hasBuilt("Extractor") &&
          !hasBuilt("Engine"),
        hideCondition: () => hasBuilt("Assembler"),
      },
      {
        name: "build grinder",
        text: "Build x1",
        module: "Grinder",
        showCondition: () =>
          hasBuilt("Collector") &&
          hasBuilt("Farm") &&
          hasBuilt("Extractor") &&
          !hasBuilt("Engine"),
        hideCondition: () => hasBuilt("Grinder"),
      },
      {
        name: "wait for engine",
        text: "Wait until it is built",
        module: "Engine",
        showCondition: () =>
          hasBuilt("Collector") &&
          hasBuilt("Farm") &&
          hasBuilt("Extractor") &&
          hasBuilt("Grinder") &&
          hasBuilt("Assembler") &&
          hasBuilt("Mixer") &&
          !hasBuilt("Engine"),
        hideCondition: () => hasBuilt("Engine"),
      },
      {
        name: "follow the green arrow",
        text: "Follow the green arrow",
        showCondition: () => hasBuilt("Engine"),
        hideCondition: () => hasFirstTargetReached(),
      },
      {
        name: "build researcher",
        text: "Build x1",
        module: "Researcher",
        showCondition: () => hasFirstTargetReached(),
        hideCondition: () => hasBuilt("Researcher"),
      },
      {
        name: "explore the world",
        text: "Explore the world",
        showCondition: () => hasClosedResearchMenu(),
        hideCondition: () => false,
      },
    ],

    compasses: [
      {
        condition: () => hasBuilt("Engine") && !hasFirstTargetReached(),
        x: 1500,
        y: 100,
      },
    ],
  },

  worldObjects: { researchPoints: [{ x: 1500, y: 100 }] },
};
