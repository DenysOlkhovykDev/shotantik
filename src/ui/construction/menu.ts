import { Container, Graphics } from "pixi.js";

import { Module } from "@aircraft/module";
import {
  RecipeIngredient,
  RecipeSign,
} from "@aircraft/module-parts/recipe-sign";

import { moduleThemes, moduleTheme } from "@themes/module-themes";
import {
  createModuleImage,
  createRoadImage,
  makeMenuBackground,
  makeMenuItems,
} from "@utils/menu-parts";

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

    roadImageScale: 0.6,
    moduleImageScale: 0.75,
  };

  private rows!: number;
  private columns = 3;

  private menuWidth!: number;
  private menuHeight!: number;

  constructor(
    private hideMenu: () => void,
    private updateDisplay: () => void,
    private clickOnConstructionMenuItem: () => void,
    private setModuleType: (type: string | undefined) => void,
    x: number,
    y: number,
  ) {
    super();

    this.eventMode = "static";

    this.on("pointerdown", (e) => {
      e.stopPropagation();
    });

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
    makeMenuBackground(
      this.menuBackground,
      -ConstructionMenu.params.gap,
      -ConstructionMenu.params.gap,
      this.menuWidth,
      this.menuHeight,
      ConstructionMenu.params.borderRadius,
      ConstructionMenu.params.backgroundColor,
      this,
    );
  }

  private makeMenuItems() {
    makeMenuItems(
      this.menuItems,
      this.menuItemsContainers,
      this.columns,
      ConstructionMenu.params.columnWidth,
      ConstructionMenu.params.rowHeight,
      ConstructionMenu.params.gap,
      this,
      (item, container) => this.createMenuItem(item, container),
    );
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
      this.hideMenu();
      this.updateDisplay();
      this.clickOnConstructionMenuItem();
    });
    container.addChild(background);
  }

  private createRoadImage(container: Container) {
    createRoadImage(
      container,
      ConstructionMenu.params.columnWidth / 1.7,
      ConstructionMenu.params.rowHeight / 1.8,
      ConstructionMenu.params.roadImageScale,
    );

    const constructionRecipe = [{ resourceName: "Metal", amount: 1 }];

    this.createConstructionRecipe(constructionRecipe, container);
  }

  private createModuleImage(moduleName: string, container: Container) {
    const module = createModuleImage(
      moduleName,
      container,
      ConstructionMenu.params.columnWidth / 2.5,
      ConstructionMenu.params.rowHeight / 2.5,
      ConstructionMenu.params.moduleImageScale,
    );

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
