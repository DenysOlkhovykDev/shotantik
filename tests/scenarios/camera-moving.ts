import { Scenario } from "@test-situations/test-situation";

export const cameraMoving: Scenario = {
  aircraft: {
    modules: [
      { from: "", id: "p0", type: "Platform", x: 0, y: 0 },
      { from: "p0", id: "p1", type: "Platform", x: 700, y: 0 },
    ],
  },
};
