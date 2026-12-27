import { Module } from "@aircraft/module";
import { Blueprint } from "@aircraft/blueprint";

import { BlueprintRoad } from "@roads/blueprint-road";

import { Task, JobType, TaskStatus } from "@tasks/task";
import { dashboard } from "@tasks/dashboard";

export class TaskManager {
  readonly deliveringTasks: Task[] = [];
  readonly productionTasks: Task[] = [];
  readonly constructionTasks: Task[] = [];

  constructor(private readonly module: Module) {}

  public addTasks(
    jobType: JobType,
    priority: number,
    resource?: string,
    amount = 1,
    blueprint?: Blueprint | BlueprintRoad,
  ) {
    const taskCount = resource ? amount : 1;
    const tasks: Task[] = [];

    if (
      taskCount <= 0 ||
      (jobType === JobType.production && !this.module.craftRecipe)
    ) {
      return tasks;
    }

    const taskList = this.getTaskList(jobType);

    for (let i = 0; i < taskCount; i++) {
      const task = new Task(
        this.module,
        jobType,
        priority,
        resource,
        blueprint,
      );

      taskList.push(task);
      dashboard.push(task);
      tasks.push(task);
    }

    return tasks;
  }

  public cancelTask(task: Task) {
    if (task.status === TaskStatus.inProgress) return false;

    this.removeTask(task);
    return true;
  }

  public refreshTasks() {
    if (!this.module.isDecorative) {
      this.removeCompletedTasks();

      if (!this.module.craftRecipe || this.module.priorityForTasks < 0) {
        return;
      }

      this.syncDeliveryTasks();
      this.syncProductionTask();
    }
  }

  private removeCompletedTasks() {
    for (const taskList of this.getTaskLists()) {
      for (const task of [...taskList]) {
        if (task.status === TaskStatus.completed) {
          this.removeTask(task);
        }
      }
    }
  }

  private syncDeliveryTasks() {
    const requiredResources =
      this.module.craftingProcessor.getRequiredResourceCounts(
        this.module.craftRecipe,
      );
    const missingResources = [...requiredResources].map(
      ([resourceName, requiredCount]) => ({
        resourceName,
        amount: Math.max(
          0,
          requiredCount -
            this.module.resourceStorage.getResourceCount(resourceName),
        ),
      }),
    );
    const totalMissingResources = missingResources.reduce(
      (total, resource) => total + resource.amount,
      0,
    );
    const canFitMissingResources =
      totalMissingResources <=
      this.module.moduleConfig.inventorySize -
        this.module.resourceStorage.resources.length;

    for (const missingResource of missingResources) {
      const tasks = this.deliveringTasks.filter(
        (task) => task.resource === missingResource.resourceName,
      );
      const inProgressCount = tasks.filter(
        (task) => task.status === TaskStatus.inProgress,
      ).length;
      const desiredTaskCount = canFitMissingResources
        ? missingResource.amount
        : inProgressCount;
      const desiredAvailableCount = Math.max(
        0,
        desiredTaskCount - inProgressCount,
      );
      const availableTasks = tasks.filter(
        (task) => task.status === TaskStatus.available,
      );

      for (const task of availableTasks.slice(desiredAvailableCount)) {
        this.removeTask(task);
      }

      const tasksToCreate = desiredAvailableCount - availableTasks.length;

      if (tasksToCreate > 0) {
        this.addTasks(
          JobType.delivering,
          this.module.priorityForTasks,
          missingResource.resourceName,
          tasksToCreate,
        );
      }
    }
  }

  private syncProductionTask() {
    if (!this.module.craftingProcessor.canProduce(this.module.craftRecipe)) {
      for (const task of [...this.productionTasks]) {
        if (task.status === TaskStatus.available) {
          this.removeTask(task);
        }
      }

      return;
    }

    if (
      this.deliveringTasks.length === 0 &&
      this.productionTasks.length === 0
    ) {
      this.addTasks(JobType.production, this.module.priorityForTasks);
    }
  }

  private removeTask(task: Task) {
    const taskList = this.getTaskList(task.jobType);
    const localIndex = taskList.indexOf(task);
    if (localIndex !== -1) {
      taskList.splice(localIndex, 1);
    }

    const dashboardIndex = dashboard.indexOf(task);
    if (dashboardIndex !== -1) {
      dashboard.splice(dashboardIndex, 1);
    }
  }

  private getTaskList(jobType: JobType) {
    if (jobType === JobType.delivering) return this.deliveringTasks;
    if (jobType === JobType.production) return this.productionTasks;
    if (jobType === JobType.construction) return this.constructionTasks;

    return [];
  }

  private getTaskLists() {
    return [this.deliveringTasks, this.productionTasks, this.constructionTasks];
  }
}
