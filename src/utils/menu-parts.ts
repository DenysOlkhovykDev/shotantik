import { Container, Graphics } from "pixi.js";

import { createModule } from "@aircraft/aircraft";

import { Road } from "@roads/road";

export function makeMenuBackground(
  menuBackground: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  borderRadius: number,
  color: string,
  container: Container,
) {
  menuBackground.roundRect(x, y, width, height, borderRadius).fill(color);

  menuBackground.eventMode = "static";
  menuBackground.on("pointerdown", (e) => {
    e.stopPropagation();
  });

  container.addChild(menuBackground);
}

export function makeMenuItems<T>(
  items: T[],
  containers: Container[],
  columns: number,
  columnWidth: number,
  rowHeight: number,
  gap: number,
  parent: Container,
  createItem: (item: T, container: Container) => void,
) {
  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);

    const container = new Container();

    container.position.set(
      column * (columnWidth + gap),
      row * (rowHeight + gap),
    );

    containers[index] = container;

    createItem(item, container);

    parent.addChild(container);
  });
}

export function createRoadImage(
  container: Container,
  x: number,
  y: number,
  scale: number,
) {
  const road = Road.crateRoadImage(x, y);

  road.scale = scale;
  road.eventMode = "none";

  container.addChild(road);
}

export function createModuleImage(
  moduleName: string,
  container: Container,
  x: number,
  y: number,
  scale: number,
) {
  const module = createModule(moduleName, x, y, true);

  module.scale = scale;
  module.eventMode = "none";
  module.contentContainer.filters = [];

  container.addChild(module);

  return module;
}
