import { Module } from "@aircraft/module";

import { aircraft } from "@aircraft/aircraft";

export function dijkstra(start: Module) {
  const distances = new Map<Module, number>();
  const previous = new Map<Module, Module>();
  const visited = new Set<Module>();

  for (const module of aircraft.modules) {
    distances.set(module, Infinity);
  }

  distances.set(start, 0);

  while (true) {
    let currentNode: Module | undefined;

    for (const [module, distance] of distances) {
      const currentDistance = currentNode
        ? distances.get(currentNode)
        : undefined;

      if (
        !visited.has(module) &&
        (currentNode === undefined ||
          (currentDistance !== undefined && distance < currentDistance))
      ) {
        currentNode = module;
      }
    }

    if (!currentNode) break;

    visited.add(currentNode);

    const currentDistance = distances.get(currentNode);

    if (currentDistance === undefined) continue;

    for (const road of currentNode.roads) {
      const neighbor = road.from === currentNode ? road.to : road.from;

      const neighborDistance = distances.get(neighbor);

      if (neighborDistance === undefined) continue;

      const newDistance =
        currentDistance + getDistanceBetweenModules(currentNode, neighbor);

      if (newDistance < neighborDistance) {
        distances.set(neighbor, newDistance);
        previous.set(neighbor, currentNode);
      }
    }
  }

  return { distances, previous };
}

export function aStar(start: Module, goal: Module) {
  const openSet: Module[] = [start];

  const cameFrom = new Map<Module, Module>();

  const costFromStart = new Map<Module, number>();
  const estimatedTotalCost = new Map<Module, number>();

  for (const module of aircraft.modules) {
    costFromStart.set(module, Infinity);
    estimatedTotalCost.set(module, Infinity);
  }

  costFromStart.set(start, 0);
  estimatedTotalCost.set(start, getDistanceBetweenModules(start, goal));

  while (openSet.length) {
    const currentNode = openSet.reduce((a, b) => {
      const aCost = estimatedTotalCost.get(a);
      const bCost = estimatedTotalCost.get(b);

      if (aCost === undefined) return b;
      if (bCost === undefined) return a;

      return aCost < bCost ? a : b;
    });

    if (currentNode === goal) {
      return buildPath(cameFrom, currentNode);
    }

    openSet.splice(openSet.indexOf(currentNode), 1);

    const currentCost = costFromStart.get(currentNode);

    if (currentCost === undefined) continue;

    for (const road of currentNode.roads) {
      const neighbor = road.from === currentNode ? road.to : road.from;
      const neighborCost = costFromStart.get(neighbor);

      if (neighborCost === undefined) continue;

      const newCost =
        currentCost + getDistanceBetweenModules(currentNode, neighbor);

      if (newCost < neighborCost) {
        cameFrom.set(neighbor, currentNode);
        costFromStart.set(neighbor, newCost);

        const priority = newCost + getDistanceBetweenModules(neighbor, goal);
        estimatedTotalCost.set(neighbor, priority);

        if (!openSet.includes(neighbor)) {
          openSet.push(neighbor);
        }
      }
    }
  }

  return [];
}

export function getDistanceBetweenModules(a: Module, b: Module): number {
  const aCenter = a.getBaseCenter();
  const bCenter = b.getBaseCenter();

  return Math.hypot(aCenter.x - bCenter.x, aCenter.y - bCenter.y);
}

export function buildPath(previous: Map<Module, Module>, target: Module) {
  const path: Module[] = [target];

  let current = target;

  while (previous.has(current)) {
    const previousModule = previous.get(current);

    if (previousModule === undefined) break;

    current = previousModule;
    path.push(current);
  }

  return path.reverse();
}
