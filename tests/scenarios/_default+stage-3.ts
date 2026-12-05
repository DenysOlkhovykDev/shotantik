import { Scenario } from "@test-situations/test-situation";

import { defaultPlusStageTwo } from "@test-scenarios/_default+stage-2";

export const defaultPlusStageThree: Scenario = {
  aircraft: {
    buildings: [
      ...defaultPlusStageTwo.aircraft.buildings,
      { from: "p1", id: "researcher", type: "Researcher", x: -110, y: 175 },
    ],
    resources: [...(defaultPlusStageTwo.aircraft.resources ?? [])],
    workers: [...(defaultPlusStageTwo.aircraft.workers ?? [])],
    location: { x: 1400, y: 100, rotation: Math.PI / 2 },
  },
  uiElements: {
    tutorials: [...(defaultPlusStageTwo.uiElements?.tutorials ?? [])],
    quests: [...(defaultPlusStageTwo.uiElements?.quests ?? [])],
    compasses: [...(defaultPlusStageTwo.uiElements?.compasses ?? [])],
  },

  worldObjects: {
    researchPoints: [
      ...(defaultPlusStageTwo.worldObjects?.researchPoints ?? []),
    ],
  },
};
