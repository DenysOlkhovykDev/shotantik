import { Container } from "pixi.js";

import { eventManager } from "@events/manager";

import { ResearchMenu } from "@research/menu";

import { getResearchMenuPosition } from "@ui-config";

export class ResearchManager extends Container {
  private menu: ResearchMenu | undefined = undefined;

  private defaultTimer = 1000;

  researchProgress = {
    goal: this.defaultTimer,
    minDistanceToNextResearcher: 700,
    amountOfResearchers: 0,
    current: 0,
    usedPoints: 0,
    unusedPoints: 0,
  };

  public initialize() {
    this.menu = new ResearchMenu(
      () => this.useOneUpgradePoint(),
      getResearchMenuPosition().x,
      getResearchMenuPosition().y,
    );

    this.menu.eventMode = "static";

    this.menu.on("pointerdown", () => {});

    this.hideMenu();

    this.addChild(this.menu);
  }

  public useOneUpgradePoint() {
    if (this.researchProgress.unusedPoints > 0) {
      this.researchProgress.usedPoints++;
      this.researchProgress.unusedPoints--;

      if (this.isMenuVisible()) {
        this.showMenu();
      }
      return true;
    } else {
      return false;
    }
  }

  public updateResearchProgress(delta: number) {
    this.researchProgress.current +=
      delta * this.researchProgress.amountOfResearchers;
    if (this.researchProgress.current >= this.researchProgress.goal) {
      this.researchProgress.current = 0;
      this.researchProgress.unusedPoints++;

      this.researchProgress.goal += this.researchProgress.goal / 2;
    }

    if (this.isMenuVisible()) {
      this.updateMenu();
    }
  }

  public showMenu() {
    const needEvent = !this.isMenuVisible();

    if (this.menu) {
      this.menu.show(
        this.researchProgress.goal,
        this.researchProgress.current,
        this.researchProgress.usedPoints,
        this.researchProgress.unusedPoints,
      );
    }

    if (needEvent) {
      eventManager.showResearchMenu();
    }
  }

  public hideMenu() {
    const needEvent = this.isMenuVisible();

    if (this.menu) {
      this.menu.hide();
    }

    if (needEvent) {
      eventManager.hideResearchMenu();
    }
  }

  public isMenuVisible() {
    if (this.menu) {
      return this.menu.visible;
    }
    return false;
  }

  private updateMenu() {
    if (this.menu) {
      this.menu.show(
        this.researchProgress.goal,
        this.researchProgress.current,
        this.researchProgress.usedPoints,
        this.researchProgress.unusedPoints,
      );
    }
  }
}

export const researchManager = new ResearchManager();
