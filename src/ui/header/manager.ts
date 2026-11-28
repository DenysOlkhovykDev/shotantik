import { Container } from "pixi.js";

import { aircraft } from "@aircraft/aircraft";

import { constructionManager } from "@construction/manager";
import { InfoButton } from "@header/info-button";
import { InfoBoard } from "@header/info-board";
import { DeleteButton } from "@header/delete-button";

import { getHeaderPosition } from "@utils/ui-config";

class Header extends Container {
  private infoButton: InfoButton;
  private deleteButton: DeleteButton;
  private infoBoard: InfoBoard;

  constructor() {
    super();

    this.infoBoard = new InfoBoard();
    this.infoButton = new InfoButton(
      () => this.infoBoard.show(),
      () => this.infoBoard.hide(),
    );
    this.deleteButton = new DeleteButton();

    this.infoBoard.position.set(0, 60);
    this.infoButton.position.set(-50, 0);
    this.deleteButton.position.set(10, 0);

    this.addChild(this.infoBoard);
    this.addChild(this.infoButton);
    this.addChild(this.deleteButton);

    this.position.set(getHeaderPosition().x, getHeaderPosition().y);
  }

  updateHeader() {
    if (
      aircraft.selectedBuilding.index !== undefined &&
      aircraft.selectedBuilding.index >= 0 &&
      !constructionManager.getBuildingType()
    ) {
      const buildingType = aircraft.getSelectedNodeType();

      if (buildingType !== undefined) {
        this.infoButton.show();
        this.deleteButton.show();
      } else {
        this.infoButton.hide();
        this.deleteButton.hide();
      }
    } else {
      this.infoButton.hide();
      this.deleteButton.hide();
    }
  }
}

export const header = new Header();
