import { Module } from "@aircraft/module";

import { createResource } from "@resources/create-resources";

export class CraftingProcessor {
  constructor(private readonly module: Module) {}

  public tryToDoProduction() {
    if (!this.canProduce()) {
      return false;
    }
    if (this.module.craftRecipe) {
      const craftRecipe = this.module.craftRecipe;

      for (const ingredient of craftRecipe.ingredients) {
        for (let i = 0; i < ingredient.amount; i++) {
          this.module.resourceStorage.takeReservedResourceByName(
            ingredient.resourceName,
          );
        }
      }

      const result = craftRecipe.result !== undefined ? craftRecipe.result : "";
      const newResource = createResource(result);
      const wasAdded = this.module.tryToAddResource(newResource, undefined);

      return wasAdded;
    }
  }

  public getRequiredResourceCounts() {
    const requiredResources = new Map<string, number>();

    if (!this.module.craftRecipe) return requiredResources;

    for (const ingredient of this.module.craftRecipe.ingredients) {
      requiredResources.set(
        ingredient.resourceName,
        (requiredResources.get(ingredient.resourceName) ?? 0) +
          ingredient.amount,
      );
    }

    return requiredResources;
  }

  public canProduce() {
    return (
      this.module.craftRecipe !== undefined &&
      this.module.priorityForTasks >= 0 &&
      this.checkIsEnoughResourcesForCraft() &&
      this.hasSpaceForProductionResult()
    );
  }

  private checkIsEnoughResourcesForCraft() {
    if (this.module.craftRecipe) {
      return [...this.getRequiredResourceCounts()].every(
        ([resourceName, requiredCount]) =>
          this.module.resourceStorage.getResourceCount(resourceName) >=
          requiredCount,
      );
    }

    return false;
  }

  private hasSpaceForProductionResult() {
    if (!this.module.craftRecipe) return false;

    const consumedResources = this.module.craftRecipe.ingredients.reduce(
      (total, ingredient) => total + ingredient.amount,
      0,
    );

    return (
      this.module.resourceStorage.resources.length - consumedResources + 1 <=
      this.module.moduleConfig.inventorySize
    );
  }
}
