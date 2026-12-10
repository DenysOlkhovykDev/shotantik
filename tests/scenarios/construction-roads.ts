import { Scenario } from "@test-situations/test-situation";

export const constructionRoads: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 100, y: 0 },
      { from: "", id: "ps", type: "Platform", x: -200, y: -40 },
      { from: "p0", id: "p1", type: "Platform", x: 0, y: 0 },
      { from: "p1", id: "p2", type: "Platform", x: -100, y: 100 },
      { from: "p2", id: "p3", type: "Platform", x: 0, y: 200 },
      { from: "p3", id: "p4", type: "Platform", x: 100, y: 200 },
    ],
    workers: [{ moduleId: "p0", profession: "construction" }],
    resources: [
      { moduleId: "p1", resourceName: "Metal", amount: 2 },
      { moduleId: "p1", resourceName: "Water", amount: 1 },
      { moduleId: "p4", resourceName: "Organic", amount: 1 },
    ],
    constructionTasks: [
      {
        from: "p4",
        x: 200,
        y: 200,
        moduleType: "Platform",
      },
    ],
    constructionAlternativeRoadsTasks: [
      {
        from: "p1",
        to: "ps",
      },
      {
        from: "p0",
        to: "p4",
      },
    ],
  },
};
