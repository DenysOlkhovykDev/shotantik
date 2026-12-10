import { Scenario } from "@test-situations/test-situation";

export const autoConstructionOfModules: Scenario = {
  aircraft: {
    modules: [{ from: "", id: "p0", type: "Platform", x: 0, y: 0 }],
    resources: [
      { moduleId: "p0", resourceName: "Organic", amount: 2 },
      { moduleId: "p0", resourceName: "Water", amount: 2 },
    ],
    workers: [{ moduleId: "p0", profession: "construction" }],
    constructionTasks: [
      {
        from: "p0",
        x: 0,
        y: -150,
        moduleType: "Platform",
      },
    ],
  },
};
