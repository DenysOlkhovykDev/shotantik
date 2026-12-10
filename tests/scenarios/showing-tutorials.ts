import { Scenario } from "@test-situations/test-situation";

import { hasPlacedFirstBlueprint } from "@utils/tutorial-conditions";
import { findFirstBlueprint } from "@utils/tutorial-positions";

export const showingTutorials: Scenario = {
  aircraft: {
    modules: [{ from: "", id: "p0", type: "Platform", x: 0, y: 0 }],
    constructionTasks: [
      {
        from: "p0",
        x: 0,
        y: -150,
        moduleType: "Platform",
      },
    ],
  },
  uiElements: {
    tutorials: [
      {
        text: `Hello world`,
        showCondition: () => hasPlacedFirstBlueprint(),
        hideCondition: () => false,
        needOkButton: true,
        target: { type: "finder", findTarget: () => findFirstBlueprint() },
      },
    ],

    compasses: [
      {
        condition: () => {
          return true;
        },
        x: 1500,
        y: 100,
      },
    ],
  },

  worldObjects: { researchPoints: [{ x: 1500, y: 100 }] },
};
