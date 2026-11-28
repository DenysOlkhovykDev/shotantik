import { Scenario } from "@test-situations/test-situation";

export const questlistManagement: Scenario = {
  aircraft: {
    buildings: [{ from: "", id: "p0", type: "Platform", x: 0, y: 0 }],
  },

  uiElements: {
    quests: [
      {
        name: "build collector",
        text: "Build x1",
        building: "Collector",
        showCondition: () => true,
        hideCondition: () => false,
      },
      {
        name: "don`t show 1",
        text: "Don`t show 1",
        building: "Extractor",
        showCondition: () => false,
        hideCondition: () => true,
      },
      {
        name: "don`t show 2",
        text: "Don`t show 2",
        building: "Farm",
        showCondition: () => true,
        hideCondition: () => true,
      },
      {
        name: "don`t show 3",
        text: "Don`t show 3",
        building: "Mixer",
        showCondition: () => false,
        hideCondition: () => false,
      },
      {
        name: "follow the green arrow",
        text: "Follow the green arrow",
        showCondition: () => true,
        hideCondition: () => false,
      },
    ],
  },
};
