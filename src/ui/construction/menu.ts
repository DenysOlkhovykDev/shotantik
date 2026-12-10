import { Container, Graphics } from "pixi.js";

import { moduleMap } from "@aircraft/aircraft";
import { Platform } from "@aircraft/modules/platform";
import { Module } from "@aircraft/module";
import {
  RecipeIngredient,
  RecipeSign,
} from "@aircraft/module-parts/recipe-sign";

import { Road } from "@roads/road";

import { moduleThemes, moduleTheme } from "@themes/module-themes";

export class ConstructionMenu extends Container {
  public menuItems: moduleTheme[] = moduleThemes.filter((item) =>
    [
      "Collector",
      "Farm",
      "Extractor",
      "Assembler",
      "Mixer",
      "Grinder",
      "Platform",
      "Engine",
      "Road",
    ].includes(item.moduleType),
  );

  private menuBackground = new Graphics();
  private menuItemsContainers: Container[] = [];

  private static params = {
    columnWidth: 120,
    rowHeight: 120,
    gap: 10,
    borderRadius: 26,

    backgroundColor: "#cfcbc8",
  };

  private rows!: number;
  private columns = 3;

  private menuWidth!: number;
  private menuHeight!: number;

  constructor(
    private setModuleType: (type: string | undefined) => void,
    x: number,
    y: number,
  ) {
    super();

    this.createMenu(x, y);
  }

  public createMenu(x: number, y: number) {
    this.rows = Math.ceil(this.menuItems.length / this.columns);

    this.menuWidth =
      this.columns * ConstructionMenu.params.columnWidth +
      (this.columns - 1) * ConstructionMenu.params.gap +
      2 * ConstructionMenu.params.gap;

    this.menuHeight =
      this.rows * ConstructionMenu.params.rowHeight +
      (this.rows - 1) * ConstructionMenu.params.gap +
      2 * ConstructionMenu.params.gap;

    this.draw();

    this.x = x - this.menuWidth / 2 + ConstructionMenu.params.gap;
    this.y = y - this.menuHeight;
  }

  private draw() {
    this.makeMenuBackground();

    this.makeMenuItems();
  }

  private makeMenuBackground() {
    this.menuBackground
      .roundRect(
        -ConstructionMenu.params.gap,
        -ConstructionMenu.params.gap,
        this.menuWidth,
        this.menuHeight,
        ConstructionMenu.params.borderRadius,
      )
      .fill(ConstructionMenu.params.backgroundColor);

    this.addChild(this.menuBackground);
  }

  private makeMenuItems() {
    this.menuItems.forEach((item, index) => {
      const column = index % this.columns;
      const row = Math.floor(index / this.columns);

      const x =
        column *
        (ConstructionMenu.params.columnWidth + ConstructionMenu.params.gap);
      const y =
        row * (ConstructionMenu.params.rowHeight + ConstructionMenu.params.gap);

      this.menuItemsContainers[index] = new Container();

      this.menuItemsContainers[index].position.set(x, y);

      this.createMenuItem(item, this.menuItemsContainers[index]);

      this.addChild(this.menuItemsContainers[index]);
    });
  }

  private createMenuItem(item: moduleTheme, container: Container) {
    this.createMenuItemBackground(item.color, container, item.moduleType);

    if (item.moduleType === "Road") {
      this.createRoadImage(container);
    } else {
      this.createModuleImage(item.moduleType, container);
    }
  }

  private createMenuItemBackground(
    backgroundColor: string,
    container: Container,
    moduleType: string,
  ) {
    const background = new Graphics()
      .roundRect(
        0,
        0,
        ConstructionMenu.params.columnWidth,
        ConstructionMenu.params.rowHeight,
        ConstructionMenu.params.borderRadius - ConstructionMenu.params.gap,
      )
      .fill(backgroundColor);

    background.eventMode = "static";
    background.cursor = "pointer";

    background.on("pointerdown", () => {
      this.setModuleType(moduleType);
    });
    container.addChild(background);
  }

  private createRoadImage(container: Container) {
    const road = Road.crateRoadImage(
      ConstructionMenu.params.columnWidth / 1.7,
      ConstructionMenu.params.rowHeight / 1.8,
    );

    road.scale = 0.6;
    road.eventMode = "none";

    container.addChild(road);

    const constructionRecipe = [{ resourceName: "Metal", amount: 1 }];

    this.createConstructionRecipe(constructionRecipe, container);
  }

  private createModuleImage(moduleName: string, container: Container) {
    const ModuleClass = moduleMap[moduleName] || Platform;

    const module = new ModuleClass(
      ConstructionMenu.params.columnWidth / 2.5,
      ConstructionMenu.params.rowHeight / 2.5,
      true,
    );

    module.scale = 0.75;
    module.eventMode = "none";
    module.contentContainer.filters = [];

    container.addChild(module);

    this.createConstructionRecipe(module.constructionRecipe, container);
    this.createCraftRecipe(module, container);
  }

  private createCraftRecipe(module: Module, container: Container) {
    if (module.craftRecipe) {
      module.showRecipeInfo();

      module.recipeSign.position.set(
        ConstructionMenu.params.columnWidth / 2,
        ConstructionMenu.params.rowHeight - 18,
      );

      container.addChild(module.recipeSign);
    }
  }

  private createConstructionRecipe(
    constructionRecipe: RecipeIngredient[],
    container: Container,
  ) {
    const recipeSign = new RecipeSign();
    recipeSign.show(
      {
        ingredients: constructionRecipe.map((ingredient) => ({
          resourceName: ingredient.resourceName,
          amount: ingredient.amount,
        })),
      },
      { layout: "vertical" },
    );

    recipeSign.position.set(
      ConstructionMenu.params.columnWidth - 25,
      ConstructionMenu.params.rowHeight - 100,
    );

    container.addChild(recipeSign);
  }

  public show() {
    this.visible = true;
  }

  public hide() {
    this.visible = false;
  }

  public isVisible() {
    return this.visible;
  }
}
