import { Scenario } from "@test-situations/test-situation";

export const deleteModule: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: 200, y: 0 },
    ],
    resources: [
      { moduleId: "p1", resourceName: "Organic", amount: 2 },
      { moduleId: "p1", resourceName: "Water", amount: 1 },
      { moduleId: "p1", resourceName: "Metal", amount: 1 },
    ],
    workers: [{ moduleId: "p1", profession: "delivering" }],
  },
};
