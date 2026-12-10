import { Scenario } from "@test-situations/test-situation";

export const tooMuchBlueprints: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: -100, y: -40 },
      { from: "p0", id: "p2", type: "Platform", x: 100, y: -40 },
      { from: "p0", id: "p3", type: "Platform", x: 0, y: -100 },
      { from: "p3", id: "p4", type: "Platform", x: 0, y: -200 },
    ],
    resources: [
      { moduleId: "p1", resourceName: "Truss", amount: 3 },
      { moduleId: "p4", resourceName: "Gear", amount: 3 },
      { moduleId: "p2", resourceName: "Water", amount: 9 },
    ],
    workers: [{ moduleId: "p0", profession: "construction" }],
    constructionTasks: [
      {
        from: "p0",
        x: -100,
        y: 100,
        moduleType: "Researcher",
      },
      {
        from: "p0",
        x: 0,
        y: 100,
        moduleType: "Researcher",
      },
      {
        from: "p0",
        x: 100,
        y: 100,
        moduleType: "Researcher",
      },
    ],
  },
};
