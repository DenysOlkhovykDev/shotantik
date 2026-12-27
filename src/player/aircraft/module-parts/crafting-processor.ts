import { Module } from "@aircraft/module";
import { Recipe } from "./recipe-sign";

import { createResource } from "@resources/create-resources";

export class CraftingProcessor {
  constructor(private readonly module: Module) {}

  public tryToDoProduction(craftRecipe: Recipe | undefined) {
    if (!craftRecipe || !this.canProduce(craftRecipe)) {
      return false;
    }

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

  public getRequiredResourceCounts(craftRecipe: Recipe | undefined) {
    const requiredResources = new Map<string, number>();

    if (!craftRecipe) return requiredResources;

    for (const ingredient of craftRecipe.ingredients) {
      requiredResources.set(
        ingredient.resourceName,
        (requiredResources.get(ingredient.resourceName) ?? 0) +
          ingredient.amount,
      );
    }

    return requiredResources;
  }

  public canProduce(craftRecipe: Recipe | undefined) {
    return (
      craftRecipe !== undefined &&
      this.module.priorityForTasks >= 0 &&
      this.checkIsEnoughResourcesForCraft(craftRecipe) &&
      this.hasSpaceForProductionResult(craftRecipe)
    );
  }

  private checkIsEnoughResourcesForCraft(craftRecipe: Recipe) {
    return [...this.getRequiredResourceCounts(craftRecipe)].every(
      ([resourceName, requiredCount]) =>
        this.module.resourceStorage.getResourceCount(resourceName) >=
        requiredCount,
    );
  }

  private hasSpaceForProductionResult(craftRecipe: Recipe) {
    const consumedResources = craftRecipe.ingredients.reduce(
      (total, ingredient) => total + ingredient.amount,
      0,
    );

    return (
      this.module.resourceStorage.resources.length - consumedResources + 1 <=
      this.module.moduleConfig.inventorySize
    );
  }
}
