import { Blueprint } from "@aircraft/blueprint";
import { Module } from "@aircraft/module";

import { Resource } from "@resources/resource";
import { Task, TaskStatus } from "@tasks/task";

export class ResourceObserver {
  private constructionResources: string[] = [];
  private reservedConstructionResources: Resource[] = [];

  constructor(private readonly blueprint: Blueprint) {}

  public addConstructionResource(resourceName: string) {
    this.constructionResources.push(resourceName);
  }

  public reserveConstructionResource(resource: Resource) {
    resource.isReserved = true;
    this.reservedConstructionResources.push(resource);
  }

  public onBlueprintResourceAdded(task: Task, resource: Resource) {
    if (task.resource) {
      const index = this.blueprint.tasks.indexOf(task);
      if (index !== -1) {
        task.status = TaskStatus.completed;
        this.blueprint.tasks.splice(index, 1);
        this.reserveConstructionResource(resource);
      }
    }

    if (this.blueprint.recipeSign.isShown()) {
      this.blueprint.updateRecipeSign();
    }

    this.blueprint.blueprintToModule();
  }

  public reuseUselessResource(resource: Resource) {
    const taskWithNeededResource = this.blueprint.tasks.find(
      (task) => task.resource === resource.resourceType,
    );

    if (
      taskWithNeededResource &&
      !resource.isReserved &&
      taskWithNeededResource.target.resourceStorage.resources.includes(resource)
    ) {
      this.onBlueprintResourceAdded(taskWithNeededResource, resource);
    }
  }

  public hasAllReservedResources(source: Module) {
    return (
      this.reservedConstructionResources.length ===
        this.constructionResources.length &&
      this.reservedConstructionResources.every((resource) =>
        source.resourceStorage.resources.includes(resource),
      )
    );
  }

  public takeAllReservedResources(source: Module) {
    for (const resource of this.reservedConstructionResources) {
      source.takeResourceByTypeWithoutRefresh(resource);
    }
    this.reservedConstructionResources = [];
  }

  public deReserveAllResources() {
    for (const resource of this.reservedConstructionResources) {
      resource.isReserved = false;
    }
    this.reservedConstructionResources = [];
  }

  public getConstructionIngredients() {
    return this.constructionResources.map((resourceName) => ({
      resourceName,
      amount: 1,
    }));
  }

  public getAvailableConstructionResources() {
    return this.reservedConstructionResources.map(
      (resource) => resource.resourceType,
    );
  }

  public getAllConstructionIngredientsAmount() {
    return this.constructionResources.length;
  }
}
