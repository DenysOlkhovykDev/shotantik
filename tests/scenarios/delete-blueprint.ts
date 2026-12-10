import { Scenario } from "@test-situations/test-situation";

export const deleteBlueprint: Scenario = {
  aircraft: {
    modules: [{ from: "", id: "p0", type: "Platform", x: 0, y: 0 }],
    constructionTasks: [
      {
        from: "p0",
        x: 200,
        y: 0,
        moduleType: "Platform",
      },
    ],
  },
};
