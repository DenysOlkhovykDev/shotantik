import { Scenario } from "@test-situations/test-situation";

export const constructionMenu: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: 0, y: 200 },
    ],
    resources: [
      { moduleId: "p0", resourceName: "Organic", amount: 2 },
      { moduleId: "p0", resourceName: "Water", amount: 1 },
      { moduleId: "p0", resourceName: "Metal", amount: 1 },
    ],
  },
};
