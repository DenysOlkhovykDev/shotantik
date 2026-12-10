import { Scenario } from "@test-situations/test-situation";

export const reuseResources: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: 140, y: -50 },
      { from: "p0", id: "p2", type: "Platform", x: 140, y: 50 },
    ],
    resources: [
      { moduleId: "p0", resourceName: "Water", amount: 1 },
      { moduleId: "p0", resourceName: "Water", amount: 1 },
      { moduleId: "p0", resourceName: "Organic", amount: 1 },
    ],
    constructionTasks: [
      {
        from: "p0",
        x: 300,
        y: 0,
        moduleType: "Grinder",
      },

      {
        from: "p0",
        x: -100,
        y: -100,
        moduleType: "Platform",
      },
      {
        from: "p0",
        x: -100,
        y: 0,
        moduleType: "Platform",
      },
      {
        from: "p0",
        x: -100,
        y: 100,
        moduleType: "Platform",
      },
    ],
  },
};
