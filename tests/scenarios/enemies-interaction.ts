import { Scenario } from "@test-situations/test-situation";

export const enemiesInteraction: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: -100, y: -50 },
      { from: "p0", id: "p2", type: "Platform", x: -100, y: 50 },
      { from: "p0", id: "p3", type: "Platform", x: 100, y: -50 },
      { from: "p0", id: "p4", type: "Platform", x: 100, y: 50 },
      { from: "p0", id: "canon", type: "Canon", x: 0, y: -100 },
      { from: "p0", id: "engine", type: "Engine", x: 0, y: 100 },
    ],

    workers: [{ moduleId: "p0", profession: "construction" }],
  },

  worldObjects: {
    enemies: [
      { x: 100, y: -500, aiEnabled: true },
      { x: -100, y: -500, aiEnabled: true },
    ],
  },
};
