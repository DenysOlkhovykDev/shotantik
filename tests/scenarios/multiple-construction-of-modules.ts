import { Scenario } from "@test-situations/test-situation";

export const multipleConstructionOfModules: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: 200, y: -100 },
      { from: "p0", id: "p2", type: "Platform", x: 200, y: 100 },
    ],
    resources: [
      { moduleId: "p1", resourceName: "Organic", amount: 5 },
      { moduleId: "p2", resourceName: "Water", amount: 5 },
    ],
    workers: [{ moduleId: "p0", profession: "construction" }],
    constructionTasks: [
      {
        from: "p0",
        x: 0,
        y: -150,
        moduleType: "Platform",
      },
      {
        from: "p0",
        x: 0,
        y: 150,
        moduleType: "Platform",
      },
    ],
  },
};
