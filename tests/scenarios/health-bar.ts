import { Scenario } from "@test-situations/test-situation";

export const healthBar: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: -500, health: 1 },
      { from: "p0", id: "c", type: "Collector", x: -100, y: -500, health: 1 },

      { from: "p0", id: "p1", type: "Platform", x: 0, y: -400, health: 2 },
      { from: "p1", id: "f", type: "Farm", x: 100, y: -400, health: 2 },

      { from: "p1", id: "p2", type: "Platform", x: 0, y: -300, health: 3 },
      { from: "p2", id: "e", type: "Extractor", x: -100, y: -300, health: 3 },

      { from: "p2", id: "p3", type: "Platform", x: 0, y: -200, health: 4 },
      { from: "p3", id: "h", type: "House", x: 100, y: -200, health: 4 },

      { from: "p3", id: "p4", type: "Platform", x: 0, y: -100, health: 5 },
      { from: "p4", id: "j", type: "Junkyard", x: -120, y: -100, health: 5 },

      { from: "p4", id: "p5", type: "Platform", x: 0, y: 0, health: 6 },
      { from: "p5", id: "a", type: "Assembler", x: 100, y: 0, health: 6 },

      { from: "p5", id: "p6", type: "Platform", x: 0, y: 100, health: 7 },
      { from: "p6", id: "e", type: "Engine", x: -100, y: 100, health: 7 },

      { from: "p6", id: "p7", type: "Platform", x: 0, y: 200, health: 8 },
      { from: "p7", id: "m", type: "Mixer", x: 100, y: 200, health: 8 },

      { from: "p7", id: "p8", type: "Platform", x: 0, y: 300, health: 9 },
      { from: "p8", id: "g", type: "Grinder", x: -100, y: 300, health: 9 },

      { from: "p8", id: "p9", type: "Platform", x: 0, y: 400, health: 10 },
      { from: "p9", id: "p", type: "Portal", x: 100, y: 400, health: 10 },
      { from: "p9", id: "canon", type: "Canon", x: -200, y: 400, health: 10 },

      { from: "p9", id: "p10", type: "Platform", x: 0, y: 500, health: 19 },
      { from: "p10", id: "r", type: "Researcher", x: -100, y: 500, health: 19 },
    ],
  },

  worldObjects: { researchPoints: [{ x: -300, y: -500 }] },
};
