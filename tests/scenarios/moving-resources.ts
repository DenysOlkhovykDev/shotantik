import { Scenario } from "@test-situations/test-situation";

export const movingResources: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: 200, y: -100 },
      { from: "p0", id: "p2", type: "Platform", x: 200, y: 100 },
    ],
    resources: [
      { moduleId: "p1", resourceName: "Organic", amount: 1 },
      { moduleId: "p2", resourceName: "Water", amount: 1 },
    ],
    workers: [{ moduleId: "p0", profession: "delivering" }],
    deliveryTasks: [
      {
        target: "p2",
        priority: 5,
        resource: "Organic",
        amount: 1,
      },
      {
        target: "p1",
        priority: 5,
        resource: "Water",
        amount: 1,
      },
    ],
  },
};
