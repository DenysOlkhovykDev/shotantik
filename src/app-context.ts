import { Application } from "pixi.js";

import { gameScreen } from "@ui-config";

export const app = new Application();

await app.init({
  width: gameScreen.width,
  height: gameScreen.height,
  background: "#e5ecea",
  resolution: 2,
  antialias: false,
});
