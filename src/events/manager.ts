import { questList } from "@questlist/manager";
import { tutorials } from "@tutorial/manager";

class EventManager {
  private updateTutorials() {
    tutorials.updateTutorials();
  }
  private updateQuests() {
    questList.updateQuests();
  }

  private updateAll() {
    this.updateTutorials();
    this.updateQuests();
  }

  public blueprintConstructed() {
    this.updateTutorials();
  }

  public blueprintClicked() {
    this.updateTutorials();
  }

  public questListOpened() {
    this.updateTutorials();
  }

  public questListClosed() {
    this.updateTutorials();
  }

  public moduleConstructed() {
    this.updateAll();
  }

  public showResearchMenu() {
    this.updateTutorials();
  }

  public hideResearchMenu() {
    this.updateAll();
  }

  public clickOnOkButton() {
    this.updateAll();
  }

  public afterClose() {
    this.updateAll();
  }

  public researchPointCollide() {
    this.updateAll();
  }

  public moduleClicked() {
    this.updateTutorials();
  }

  public platformClicked() {
    this.updateTutorials();
  }

  public showConstructionMenu() {
    this.updateTutorials();
  }

  public clickOnConstructionMenuItem() {
    this.updateTutorials();
  }

  public showJoyStick() {
    this.updateTutorials();
  }

  public spendResearchPoint() {
    this.updateTutorials();
  }

  public deleteModule() {
    this.updateTutorials();
  }
}

export const eventManager = new EventManager();
