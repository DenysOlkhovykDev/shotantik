import { Container, Graphics, Text } from "pixi.js";

import { eventManager } from "@events/manager";

import { getModuleClass } from "@aircraft/aircraft-parts/helpers";

import { Worker } from "@workers/worker";

import { moduleThemes, moduleTheme } from "@themes/module-themes";
import { getEngineClass } from "@aircraft/modules/engine";
import {
  createModuleImage,
  createRoadImage,
  makeMenuBackground,
  makeMenuItems,
} from "@utils/menu-parts";

interface ResearchMenuItem extends moduleTheme {
  level: number;
}

export class ResearchMenu extends Container {
  public menuItems: ResearchMenuItem[] = moduleThemes
    .filter((item) =>
      [
        "Collector",
        "Farm",
        "Extractor",
        "Assembler",
        "Mixer",
        "Grinder",
        "Engine",
        "Road",
      ].includes(item.moduleType),
    )
    .map((item) => ({
      ...item,
      level: 1,
    }));

  private menuBackground = new Graphics();
  private researchingProgressBar = new Graphics();
  private menuItemsContainers: Container[] = [];

  private valueTextElements: Text[] = [];
  private levelTextElements: Text[] = [];
  private upgradesInfoDisplay = new Text();

  private rows = this.menuItems.length + 2;
  private columns = 1;

  private static params = {
    columnWidth: 350,
    rowHeight: 60,
    gap: 10,
    borderRadius: 26,

    imageScale: 0.5,

    textColor: "#000000",

    backgroundColor: "#cfcbc8",
    valuePartColor: "#b2afad",
    levelPartColor: "#ece7e3",

    symbolBackgroundColor: "#d5d5d5",
    symbolStrokeColor: "#000000",

    upgradeButtonBackgroundColor: "#b0e9af",
    upgradeButtonMainColor: "#558754",
    upgradeButtonStrokeColor: "#2f4c2e",

    upgradesInfoBackground: "#ece7e3",

    progressBarBackgroundColor: "#b2afad",
    progressBarMainColor: "#35eb38",
    progressBarStrokeWidth: 2,
    progressBarStrokeColor: "#000000",
  };

  private menuWidth =
    ResearchMenu.params.columnWidth + 2 * ResearchMenu.params.gap;
  private menuHeight =
    this.rows * ResearchMenu.params.rowHeight +
    (this.rows - 1) * ResearchMenu.params.gap +
    2 * ResearchMenu.params.gap;

  constructor(
    private useOneUpgradePoint: () => boolean,
    x: number,
    y: number,
  ) {
    super();

    this.eventMode = "static";

    this.on("pointerdown", (e) => {
      e.stopPropagation();
    });

    this.draw();

    this.x = x - this.menuWidth / 2 + ResearchMenu.params.gap;
    this.y = y - this.menuHeight;
  }

  private draw() {
    this.makeMenuBackground();

    this.makeMenuItems();

    this.createUpgradesInfoDisplay();

    this.createProgressBar();
  }

  private makeMenuBackground() {
    makeMenuBackground(
      this.menuBackground,
      -ResearchMenu.params.gap,
      -ResearchMenu.params.gap,
      this.menuWidth,
      this.menuHeight,
      ResearchMenu.params.borderRadius,
      ResearchMenu.params.backgroundColor,
      this,
    );
  }

  private makeMenuItems() {
    makeMenuItems(
      this.menuItems,
      this.menuItemsContainers,
      this.columns,
      ResearchMenu.params.columnWidth,
      ResearchMenu.params.rowHeight,
      ResearchMenu.params.gap,
      this,
      (item, container) => this.createMenuItem(item, container),
    );
  }

  private createMenuItem(item: ResearchMenuItem, container: Container) {
    this.createInfoBlock(item, container);

    this.createUpgradeButton(item, container);
  }

  private createInfoBlock(item: ResearchMenuItem, container: Container) {
    this.createInfoBackground(item.color, container);

    if (item.moduleType === "Road") {
      this.createRoadImage(container);
    } else {
      this.createModuleImage(item.moduleType, container);
    }

    if (item.moduleType === "Road" || item.moduleType === "Engine") {
      this.createIncreaseSpeedSymbol(container);
    } else {
      this.createDecreaseTimeSymbol(container);
    }

    this.createInfoText(item, container);
  }

  private createInfoBackground(backgroundColor: string, container: Container) {
    const valuePartWidth = (ResearchMenu.params.columnWidth / 3) * 2;
    const levelPartX =
      valuePartWidth -
      ResearchMenu.params.borderRadius -
      ResearchMenu.params.gap;
    const levelPartWidth = ResearchMenu.params.columnWidth / 5;
    const moduleImagePartWidth = ResearchMenu.params.rowHeight;

    const background = new Graphics()
      .roundRect(
        0,
        0,
        valuePartWidth,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill(ResearchMenu.params.valuePartColor);

    background
      .roundRect(
        levelPartX,
        0,
        levelPartWidth +
          ResearchMenu.params.borderRadius -
          ResearchMenu.params.gap,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill(ResearchMenu.params.levelPartColor);

    background
      .rect(levelPartX, 0, levelPartWidth, ResearchMenu.params.rowHeight)
      .fill(ResearchMenu.params.levelPartColor);

    background
      .roundRect(
        0,
        0,
        moduleImagePartWidth,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill(backgroundColor);

    background.eventMode = "none";
    container.addChild(background);
  }

  private createRoadImage(container: Container) {
    createRoadImage(
      container,
      ResearchMenu.params.rowHeight,
      ResearchMenu.params.rowHeight,
      ResearchMenu.params.imageScale,
    );
  }

  private createModuleImage(moduleName: string, container: Container) {
    createModuleImage(
      moduleName,
      container,
      ResearchMenu.params.rowHeight / 2,
      ResearchMenu.params.rowHeight / 2,
      ResearchMenu.params.imageScale,
    );
  }

  private createIncreaseSpeedSymbol(container: Container) {
    const graphic = new Graphics();

    const x = ResearchMenu.params.rowHeight * 1.5;
    const y = ResearchMenu.params.rowHeight / 2;
    const size = 12;

    graphic
      .arc(x, y, size + 5, (2 * Math.PI) / 3, Math.PI / 3)
      .closePath()
      .fill(ResearchMenu.params.backgroundColor)
      .stroke({
        width: 3,
        color: ResearchMenu.params.symbolStrokeColor,
        join: "round",
      })
      .moveTo(x, y)
      .lineTo(x + size, y - size)
      .stroke({
        width: 4,
        color: ResearchMenu.params.symbolStrokeColor,
        join: "round",
      });

    container.addChild(graphic);
  }

  private createDecreaseTimeSymbol(container: Container) {
    const graphic = new Graphics();

    const x = ResearchMenu.params.rowHeight * 1.5;
    const y = ResearchMenu.params.rowHeight / 2;
    const size = 6;

    graphic
      .circle(x, y, size * 3.5)
      .fill(ResearchMenu.params.symbolStrokeColor)
      .circle(x, y, size * 3)
      .fill(ResearchMenu.params.backgroundColor)
      .moveTo(x, y - size * 2)
      .lineTo(x, y)
      .lineTo(x + size * 2, y + size * 2)
      .stroke({ width: 4, color: ResearchMenu.params.symbolStrokeColor });

    container.addChild(graphic);
  }

  private createInfoText(item: ResearchMenuItem, container: Container) {
    const textStyle = {
      fill: ResearchMenu.params.textColor,
      fontSize: 20,
    };

    const textGap = 5;
    const valueX = ResearchMenu.params.rowHeight * 2 + textGap;
    const levelX =
      (ResearchMenu.params.columnWidth / 3) * 2 -
      ResearchMenu.params.borderRadius -
      ResearchMenu.params.gap +
      textGap;
    const textY = (ResearchMenu.params.rowHeight / 10) * 3;

    const valueText = new Text({
      text: this.getItemValueChangeInPercent(
        this.getItemCurrentValue(item.moduleType),
        this.getItemValueForLevel(item.moduleType, item.level + 1),
      ),
      style: textStyle,
    });

    valueText.x = valueX;
    valueText.y = textY;

    valueText.eventMode = "none";

    this.valueTextElements.push(valueText);
    container.addChild(valueText);

    const levelText = new Text({
      text: "Lvl: " + item.level,
      style: textStyle,
    });

    levelText.x = levelX;
    levelText.y = textY;

    levelText.eventMode = "none";

    this.levelTextElements.push(levelText);
    container.addChild(levelText);
  }

  private createUpgradeButton(item: ResearchMenuItem, container: Container) {
    const buttonX = (ResearchMenu.params.columnWidth / 5) * 4;
    const buttonWidth = ResearchMenu.params.columnWidth / 5;

    const button = new Graphics()
      .roundRect(
        buttonX,
        0,
        buttonWidth,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill(ResearchMenu.params.upgradeButtonBackgroundColor);

    const centerX = buttonX + buttonWidth / 2;
    const centerY = ResearchMenu.params.rowHeight / 2;

    button
      .moveTo(centerX - 10, centerY + 15)
      .lineTo(centerX - 10, centerY - 5)
      .lineTo(centerX - 15, centerY - 5)
      .lineTo(centerX, centerY - 20)
      .lineTo(centerX + 15, centerY - 5)
      .lineTo(centerX + 10, centerY - 5)
      .lineTo(centerX + 10, centerY + 15)
      .closePath()
      .fill(ResearchMenu.params.upgradeButtonMainColor)
      .stroke({
        width: 4,
        color: ResearchMenu.params.upgradeButtonStrokeColor,
      });

    button.eventMode = "static";

    button.on("pointerdown", (e) => {
      e.stopPropagation();

      if (this.useOneUpgradePoint()) {
        item.level++;

        if (item.moduleType === "Road") {
          Worker.movingSpeed = this.getItemValueForLevel(
            item.moduleType,
            item.level,
          );
        } else if (item.moduleType === "Engine") {
          const EngineClass = getEngineClass();

          EngineClass.speedModifier = this.getItemValueForLevel(
            item.moduleType,
            item.level,
          );
        } else {
          const ModuleClass = getModuleClass(item.moduleType);

          if (
            ModuleClass.craftRecipe !== undefined &&
            ModuleClass.craftRecipe.duration !== undefined
          ) {
            ModuleClass.craftRecipe.duration = this.getItemValueForLevel(
              item.moduleType,
              item.level,
            );
          }
        }
      }

      eventManager.spendResearchPoint();
    });

    container.addChild(button);
  }

  private getItemCurrentValue(name: string) {
    if (name === "Road") {
      return Worker.movingSpeed;
    } else if (name === "Engine") {
      const EngineClass = getEngineClass();

      if (EngineClass.speedModifier !== undefined) {
        return EngineClass.speedModifier;
      }
    } else {
      const ModuleClass = getModuleClass(name);

      if (
        ModuleClass.craftRecipe !== undefined &&
        ModuleClass.craftRecipe.duration !== undefined
      ) {
        return ModuleClass.craftRecipe.duration;
      }
    }
    return 0;
  }

  private getItemValueForLevel(name: string, level: number) {
    const x = level;

    if (name === "Road") {
      return Math.pow(x - 1, 0.8) / 3 + 1;
    } else if (name === "Engine") {
      return Math.pow(x - 1, 0.8) / 3 + 1;
    } else if (
      name === "Collector" ||
      name === "Farm" ||
      name === "Extractor"
    ) {
      return 64 * Math.pow(x - 0.415, -0.415);
    } else if (name === "Mixer" || name === "Assembler" || name === "Grinder") {
      return 160 * Math.pow(x - 0.415, -0.415);
    }
    return 0;
  }

  private getItemValueChangeInPercent(current: number, next: number) {
    const percent = ((next - current) / current) * 100;

    const result = `${percent > 0 ? "+" : ""}${percent.toFixed(1)}%`;

    return result;
  }

  private createUpgradesInfoDisplay() {
    this.menuBackground
      .roundRect(
        0,
        this.menuItems.length *
          (ResearchMenu.params.rowHeight + ResearchMenu.params.gap),
        ResearchMenu.params.columnWidth,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill(ResearchMenu.params.upgradesInfoBackground);

    this.upgradesInfoDisplay = new Text({
      text: "",
      style: {
        fill: ResearchMenu.params.textColor,
        fontSize: 20,
      },
    });

    this.upgradesInfoDisplay.x = 8;
    this.upgradesInfoDisplay.y =
      this.menuItems.length *
        (ResearchMenu.params.rowHeight + ResearchMenu.params.gap) +
      ResearchMenu.params.rowHeight / 8;

    this.upgradesInfoDisplay.eventMode = "none";

    this.addChild(this.upgradesInfoDisplay);
  }

  private createProgressBar() {
    this.menuBackground
      .roundRect(
        0,
        (this.menuItems.length + 1) *
          (ResearchMenu.params.rowHeight + ResearchMenu.params.gap),
        ResearchMenu.params.columnWidth,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill(ResearchMenu.params.progressBarBackgroundColor);

    this.addChild(this.researchingProgressBar);
  }

  private updateResearchingMenu(
    goal: number,
    currentProgress: number,
    usedPoints: number,
    unusedPoints: number,
  ) {
    for (let i = 0; i < this.levelTextElements.length; i++) {
      this.levelTextElements[i].text = "Lvl: " + this.menuItems[i].level;
    }

    for (let i = 0; i < this.valueTextElements.length; i++) {
      this.valueTextElements[i].text = this.getItemValueChangeInPercent(
        this.getItemCurrentValue(this.menuItems[i].moduleType),
        this.getItemValueForLevel(
          this.menuItems[i].moduleType,
          this.menuItems[i].level + 1,
        ),
      );
    }

    this.researchingProgressBar.clear();

    const padding = 8;

    const progressBarWidth =
      (ResearchMenu.params.columnWidth / goal) * currentProgress;

    this.researchingProgressBar
      .roundRect(
        padding,
        (this.menuItems.length + 1) *
          (ResearchMenu.params.rowHeight + ResearchMenu.params.gap) +
          padding,
        progressBarWidth - padding * 2,
        ResearchMenu.params.rowHeight - padding * 2,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap - padding,
      )
      .fill(ResearchMenu.params.progressBarMainColor)
      .stroke({
        width: ResearchMenu.params.progressBarStrokeWidth,
        color: ResearchMenu.params.progressBarStrokeColor,
      });

    this.upgradesInfoDisplay.text =
      "Total upgrades: " +
      usedPoints +
      ".\nAvailable upgrades : " +
      unusedPoints;
  }

  show(
    goal: number,
    currentProgress: number,
    usedPoints: number,
    unusedPoints: number,
  ) {
    this.updateResearchingMenu(goal, currentProgress, usedPoints, unusedPoints);
    this.visible = true;
  }

  hide() {
    this.visible = false;
  }

  isVisible() {
    return this.visible;
  }
}
