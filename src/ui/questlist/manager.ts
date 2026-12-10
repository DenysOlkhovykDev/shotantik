import { Container } from "pixi.js";

import { eventManager } from "@events/manager";

import { constructionManager } from "@construction/manager";
import { researchManager } from "@research/manager";
import { joystick } from "@joystick/joystick";
import { QuestListDisplay, Quest } from "@questlist/display";
import { QuestListButton } from "@questlist/button";

import {
  getQuestListButtonPosition,
  getQuestListMenuPosition,
} from "@ui-config";

export class QuestListManager extends Container {
  private display: QuestListDisplay | undefined = undefined;
  private button: QuestListButton;

  public quests = new Map<string, Quest>();

  constructor() {
    super();

    this.button = new QuestListButton();

    this.button.eventMode = "static";

    this.button.on("pointerdown", (e) => {
      this.showDisplay();
      e.stopPropagation();
    });

    this.button.position.set(
      getQuestListButtonPosition().x,
      getQuestListButtonPosition().y,
    );

    this.addChild(this.button);
  }

  initialize() {
    this.display = new QuestListDisplay();

    this.display.createDisplay(
      getQuestListMenuPosition().x,
      getQuestListMenuPosition().y,
      new Map([...this.quests].filter(([, quest]) => quest.isActive)),
    );

    this.hideDisplay();

    this.addChild(this.display);
  }

  public showDisplay() {
    constructionManager.hideButton();
    constructionManager.hideMenu();

    researchManager.hideMenu();

    joystick.hide();

    const needEvent = !this.isDisplayVisible();

    if (this.display) {
      this.display.show();
    }
    this.button.hideIndicator();

    if (needEvent) {
      eventManager.questListOpened();
    }
  }

  public hideDisplay() {
    const needEvent = this.isDisplayVisible();

    if (this.display) {
      this.display.hide();
    }

    if (needEvent) {
      eventManager.questListClosed();
    }
  }

  public isDisplayVisible() {
    if (this.display) {
      return this.display.isVisible();
    }
    return false;
  }

  public isButtonIndicatorVisible() {
    return this.button.isIndicatorVisible();
  }

  public getCurrentQuestsAmount() {
    return new Map([...this.quests].filter(([, quest]) => quest.isActive)).size;
  }

  public updateQuests() {
    let needUpdate = false;
    this.quests.forEach((item) => {
      if (item.showCondition() && !item.hideCondition() && !item.isActive) {
        needUpdate = true;
        item.isActive = true;
      }

      if (item.hideCondition() && item.isActive) {
        needUpdate = true;
        item.isActive = false;
      }
    });

    if (this.display && needUpdate) {
      this.display.createDisplay(
        getQuestListMenuPosition().x,
        getQuestListMenuPosition().y,
        new Map([...this.quests].filter(([, quest]) => quest.isActive)),
      );

      if (!this.isDisplayVisible()) {
        this.button.showIndicator();
      }
    }
  }

  public addConstructionQuest(
    name: string,
    text: string,
    module: string,
    showCondition: () => boolean,
    hideCondition: () => boolean,
  ) {
    this.addQuest(name, {
      text,
      module: module,
      showCondition,
      hideCondition,
      isActive: false,
    });
  }

  public addCraftingQuest(
    name: string,
    text: string,
    resource: string,
    showCondition: () => boolean,
    hideCondition: () => boolean,
  ) {
    this.addQuest(name, {
      text,
      resource,
      showCondition,
      hideCondition,
      isActive: false,
    });
  }

  public addSimpleQuest(
    name: string,
    text: string,
    showCondition: () => boolean,
    hideCondition: () => boolean,
  ) {
    this.addQuest(name, {
      text,
      showCondition,
      hideCondition,
      isActive: false,
    });
  }

  private addQuest(name: string, quest: Quest) {
    if (this.display) {
      if (!this.quests.has(name)) {
        this.quests.set(name, quest);
      }
    }
  }
}

export const questList = new QuestListManager();
