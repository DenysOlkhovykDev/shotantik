import { Scenario } from "@test-situations/test-situation";

export const movingBlueprints: Scenario = {
  aircraft: {
    modules: [{ from: "", id: "p0", type: "Platform", x: 0, y: 0 }],
    constructionTasks: [
      {
        from: "p0",
        x: 5,
        y: -150,
        moduleType: "Platform",
      },
      {
        from: "p0",
        x: -5,
        y: -150,
        moduleType: "Platform",
      },
      {
        from: "p0",
        x: -5,
        y: -250,
        moduleType: "Platform",
      },
      {
        from: "p0",
        x: 400,
        y: 0,
        moduleType: "Platform",
      },
      {
        from: "p0",
        x: 0,
        y: 5,
        moduleType: "Platform",
      },
    ],
  },
};
