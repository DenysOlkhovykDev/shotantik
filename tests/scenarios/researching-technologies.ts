import { Scenario } from "@test-situations/test-situation";

export const researchingTechnologies: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: -100, y: 0 },
      { from: "p0", id: "researcher", type: "Researcher", x: 0, y: 100 },
    ],
    resources: [
      { moduleId: "p1", resourceName: "Water", amount: 2 },
      { moduleId: "p1", resourceName: "Organic", amount: 2 },
    ],
    workers: [{ moduleId: "p0", profession: "construction" }],
    constructionTasks: [
      {
        from: "p0",
        x: 100,
        y: 0,
        moduleType: "Platform",
      },
    ],
  },

  worldObjects: { researchPoints: [{ x: 100, y: -75 }] },
};
