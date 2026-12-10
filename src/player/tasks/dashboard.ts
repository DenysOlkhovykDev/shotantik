import { Module } from "@aircraft/module";

import { Task, JobType } from "@tasks/task";

import { dijkstra } from "@utils/algorithms";

export const dashboard: Task[] = [];

export function getAvailableTaskWithHighestPriority(
  currentModule: Module,
  jobType: JobType,
) {
  if (dashboard.length > 0) {
    const { distances } = dijkstra(currentModule);

    let bestTask: Task | undefined;
    let bestPriority = -Infinity;
    let bestScore = Infinity;

    for (const task of dashboard) {
      if (task.jobType !== jobType || task.status !== "available") continue;

      let totalDistance: number;

      if (jobType === JobType.construction || jobType === JobType.delivering) {
        const [path, resource, distance] = task.getRouteForResource(
          currentModule,
          false,
        );

        const freeSpace =
          task.target.moduleConfig.inventorySize -
          task.target.resourceStorage.resources.length;
        const notCompletedTasks = task.blueprint?.tasks.length ?? 0;

        if (
          path.length === 0 ||
          resource === undefined ||
          distance === undefined ||
          freeSpace < notCompletedTasks
        ) {
          continue;
        }

        totalDistance = distance;
      } else {
        const distanceToTask = distances.get(task.target);
        if (distanceToTask === undefined || !Number.isFinite(distanceToTask)) {
          continue;
        }

        totalDistance = distanceToTask;
      }

      const priority = task.priority;
      const storage = task.target.resourceStorage.resources.length;

      const score = totalDistance + storage * 300;

      if (
        priority > bestPriority ||
        (priority === bestPriority && score < bestScore)
      ) {
        bestPriority = priority;
        bestScore = score;
        bestTask = task;
      }
    }

    return bestTask;
  }
}
