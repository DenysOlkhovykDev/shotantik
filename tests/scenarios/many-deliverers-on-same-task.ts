import { Scenario } from "@test-situations/test-situation";

export const manyDeliverersOnSameTask: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p1", type: "Platform", x: 0, y: 9 },
      { from: "p1", id: "p2", type: "Platform", x: -100, y: 0 },
      { from: "p1", id: "p3", type: "Platform", x: -90, y: -90 },
      { from: "p1", id: "p4", type: "Platform", x: 0, y: -130 },
      { from: "p1", id: "p5", type: "Platform", x: 90, y: -90 },
      { from: "p1", id: "p6", type: "Platform", x: 100, y: 0 },
    ],
    resources: [
      { moduleId: "p2", resourceName: "Water", amount: 1 },
      { moduleId: "p3", resourceName: "Water", amount: 1 },
      { moduleId: "p4", resourceName: "Water", amount: 1 },
      { moduleId: "p5", resourceName: "Water", amount: 1 },
      { moduleId: "p6", resourceName: "Water", amount: 1 },
    ],
    workers: [
      { moduleId: "p1", profession: "delivering" },
      { moduleId: "p1", profession: "delivering" },
      { moduleId: "p1", profession: "delivering" },
      { moduleId: "p1", profession: "delivering" },
      { moduleId: "p1", profession: "delivering" },
    ],
    deliveryTasks: [
      { target: "p1", priority: 5, resource: "Water", amount: 5 },
    ],
  },
};
