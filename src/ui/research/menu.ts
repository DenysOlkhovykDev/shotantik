import { Container, Graphics, Text } from "pixi.js";

import { eventManager } from "@events/manager";

import { buildingMap } from "@aircraft/aircraft";
import { Platform } from "@aircraft/modules/platform";

import { Road } from "@roads/road";
import { Worker } from "@workers/worker";

import { buildingThemes, buildingTheme } from "@themes/building-themes";

interface ResearchMenuItem extends buildingTheme {
  level: number;
}

export class ResearchMenu extends Container {
  public menuItems: ResearchMenuItem[] = buildingThemes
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
      ].includes(item.buildingType),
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

  private static params = {
    columnWidth: 350,
    rowHeight: 60,
    gap: 10,
    borderRadius: 26,

    backgroundColor: "#cfcbc8",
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

    this.draw();

    this.eventMode = "static";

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
    this.menuBackground
      .roundRect(
        -ResearchMenu.params.gap,
        -ResearchMenu.params.gap,
        this.menuWidth,
        this.menuHeight,
        ResearchMenu.params.borderRadius,
      )
      .fill("#cfcbc8");

    this.menuBackground.eventMode = "static";
    this.menuBackground.on("pointerdown", (e) => {
      e.stopPropagation();
    });

    this.addChild(this.menuBackground);
  }

  private makeMenuItems() {
    this.menuItems.forEach((item, index) => {
      const row = index;

      const x = 0;
      const y = row * (ResearchMenu.params.rowHeight + ResearchMenu.params.gap);

      this.menuItemsContainers[index] = new Container();

      this.menuItemsContainers[index].position.set(x, y);

      this.createMenuItem(item, this.menuItemsContainers[index]);

      this.addChild(this.menuItemsContainers[index]);
    });
  }

  private createMenuItem(item: ResearchMenuItem, container: Container) {
    this.createInfoBlock(item, container);

    this.createUpgradeButton(item, container);
  }

  private createInfoBlock(item: ResearchMenuItem, container: Container) {
    this.createInfoBackground(item.color, container);

    if (item.buildingType === "Road") {
      this.createRoadImage(container);
    } else {
      this.createBuildingImage(item.buildingType, container);
    }

    if (item.buildingType === "Road" || item.buildingType === "Engine") {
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
    const buildingImagePartWidth = ResearchMenu.params.rowHeight;

    const background = new Graphics()
      .roundRect(
        0,
        0,
        valuePartWidth,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill("#b2afad");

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
      .fill("#ece7e3");

    background
      .rect(levelPartX, 0, levelPartWidth, ResearchMenu.params.rowHeight)
      .fill("#ece7e3");

    background
      .roundRect(
        0,
        0,
        buildingImagePartWidth,
        ResearchMenu.params.rowHeight,
        ResearchMenu.params.borderRadius - ResearchMenu.params.gap,
      )
      .fill(backgroundColor);

    background.eventMode = "none";
    container.addChild(background);
  }

  private createRoadImage(container: Container) {
    const road = Road.crateRoadImage(
      ResearchMenu.params.rowHeight,
      ResearchMenu.params.rowHeight,
    );

    road.scale = 0.5;
    road.eventMode = "none";

    container.addChild(road);
  }

  private createBuildingImage(buildingName: string, container: Container) {
    const BuildingClass = buildingMap[buildingName] || Platform;

    const building = new BuildingClass(
      ResearchMenu.params.rowHeight / 2,
      ResearchMenu.params.rowHeight / 2,
      true,
    );

    building.scale = 0.5;
    building.eventMode = "none";
    building.contentContainer.filters = [];

    container.addChild(building);
  }

  private createIncreaseSpeedSymbol(container: Container) {
    const graphic = new Graphics();

    const x = ResearchMenu.params.rowHeight * 1.5;
    const y = ResearchMenu.params.rowHeight / 2;
    const size = 12;

    graphic
      .arc(x, y, size + 5, (2 * Math.PI) / 3, Math.PI / 3)
      .closePath()
      .fill("#d5d5d5")
      .stroke({ width: 3, color: "#000000", join: "round" })
      .moveTo(x, y)
      .lineTo(x + size, y - size)
      .stroke({ width: 4, color: "#000000", join: "round" });

    container.addChild(graphic);
  }

  private createDecreaseTimeSymbol(container: Container) {
    const graphic = new Graphics();

    const x = ResearchMenu.params.rowHeight * 1.5;
    const y = ResearchMenu.params.rowHeight / 2;
    const size = 6;

    graphic
      .circle(x, y, size * 3.5)
      .fill("#000000")
      .circle(x, y, size * 3)
      .fill("#d5d5d5")
      .moveTo(x, y - size * 2)
      .lineTo(x, y)
      .lineTo(x + size * 2, y + size * 2)
      .stroke({ width: 4, color: "#000000" });

    container.addChild(graphic);
  }

  private createInfoText(item: ResearchMenuItem, container: Container) {
    const textStyle = {
      fill: "#000000",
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
        this.getItemCurrentValue(item.buildingType),
        this.getItemValueForLevel(item.buildingType, item.level + 1),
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
      .fill("#b0e9af");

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
      .fill("#558754")
      .stroke({ width: 4, color: "#2f4c2e" });

    button.eventMode = "static";

    button.on("pointerdown", (e) => {
      e.stopPropagation();

      if (this.useOneUpgradePoint()) {
        item.level++;

        if (item.buildingType === "Road") {
          Worker.movingSpeed = this.getItemValueForLevel(
            item.buildingType,
            item.level,
          );
        } else if (item.buildingType === "Engine") {
          const EngineClass = buildingMap["Engine"];

          EngineClass.speedModifier = this.getItemValueForLevel(
            item.buildingType,
            item.level,
          );
        } else {
          const BuildingClass = buildingMap[item.buildingType] || Platform;

          if (
            BuildingClass.craftRecipe !== undefined &&
            BuildingClass.craftRecipe.duration !== undefined
          ) {
            BuildingClass.craftRecipe.duration = this.getItemValueForLevel(
              item.buildingType,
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
      const EngineClass = buildingMap["Engine"];

      if (EngineClass.speedModifier !== undefined) {
        return EngineClass.speedModifier;
      }
    } else {
      const BuildingClass = buildingMap[name] || Platform;

      if (
        BuildingClass.craftRecipe !== undefined &&
        BuildingClass.craftRecipe.duration !== undefined
      ) {
        return BuildingClass.craftRecipe.duration;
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
      .fill("#ece7e3");

    this.upgradesInfoDisplay = new Text({
      text: "a",
      style: {
        fill: "#000000",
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
      .fill("#b2afad");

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
        this.getItemCurrentValue(this.menuItems[i].buildingType),
        this.getItemValueForLevel(
          this.menuItems[i].buildingType,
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
      .fill("#35eb38")
      .stroke({
        width: 2,
        color: "#000000",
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
