import { Scenario } from "@test-situations/test-situation";

export const producingResourcesForConstruction: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "collector", type: "Collector", x: -100, y: 0 },
      { from: "p0", id: "extractor", type: "Extractor", x: 100, y: 0 },
      { from: "p0", id: "farm", type: "Farm", x: 0, y: -100 },
    ],
    workers: [
      { moduleId: "p0", profession: "production" },
      { moduleId: "p0", profession: "construction" },
    ],
    constructionTasks: [
      {
        from: "p0",
        x: 0,
        y: 200,
        moduleType: "Platform",
      },
    ],
  },
};
