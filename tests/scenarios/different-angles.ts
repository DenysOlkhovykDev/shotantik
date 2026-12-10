import { Scenario } from "@test-situations/test-situation";

export const differentAngles: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },

      { from: "p0", id: "glassMaker1", type: "GlassMaker", x: 100, y: 0 },
      { from: "p0", id: "glassMaker2", type: "GlassMaker", x: -100, y: 0 },
      { from: "p0", id: "glassMaker3", type: "GlassMaker", x: 0, y: -100 },
      { from: "p0", id: "glassMaker4", type: "GlassMaker", x: 0, y: 100 },
    ],
    resources: [
      { moduleId: "p0", resourceName: "Water", amount: 2 },
      { moduleId: "p0", resourceName: "Organic", amount: 1 },
      { moduleId: "p0", resourceName: "Metal", amount: 3 },
      { moduleId: "glassMaker1", resourceName: "Water", amount: 2 },
      { moduleId: "glassMaker2", resourceName: "Organic", amount: 1 },
      { moduleId: "glassMaker3", resourceName: "Metal", amount: 2 },
    ],
    constructionTasks: [
      {
        from: "p0",
        x: 100,
        y: 100,
        moduleType: "GlassMaker",
      },
      {
        from: "p0",
        x: 100,
        y: -100,
        moduleType: "GlassMaker",
      },
    ],
  },
};
