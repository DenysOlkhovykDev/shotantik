import { Container } from "pixi.js";

import { ChunkManager } from "@chunks/manager";
import { getGameScreenCenter } from "@ui-config";

export const chunkManager = new ChunkManager();

export const worldLayer = new Container();
worldLayer.position.set(getGameScreenCenter().x, getGameScreenCenter().y);
worldLayer.addChild(chunkManager);

export function getGlobalWorldCoordinates(x: number, y: number) {
  const global = worldLayer.toGlobal({ x, y });

  return { x: global.x, y: global.y };
}
