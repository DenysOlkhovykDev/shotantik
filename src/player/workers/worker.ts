import { Graphics, Container } from "pixi.js";

import { Module } from "@aircraft/module";

import { Inventory } from "@workers/worker-parts/inventory";
import { TaskManager } from "@workers/worker-parts/task-manager";
import { Navigator } from "@workers/worker-parts/navigator";
import { Legs } from "@workers/worker-parts/legs";
import { JobType } from "@tasks/task";

export class Worker extends Container {
  public body = new Container();
  public head: Graphics = new Graphics();
  private inventory: Inventory = new Inventory();

  public legs: Legs = new Legs();

  private tasks: TaskManager;
  navigator: Navigator;

  private colors = {
    main: "#000000",
    eyes: "#ffffff",
    jobless: "#000000",
    construction: "#127ce1",
    delivering: "#bdb434",
    production: "#2ccb1a",
  };

  static movingSpeed = 1;

  constructor(
    x: number,
    y: number,
    currentPlatform: Module,
    profession: JobType,
  ) {
    super();

    this.navigator = new Navigator(currentPlatform);
    this.tasks = new TaskManager(profession);

    this.draw();
    this.initEvents();

    this.addChild(this.legs);
    this.addChild(this.body);
    this.body.addChild(this.head);
    this.body.addChild(this.inventory);

    this.position.set(0, 0);
    this.teleportTo(x, y);
  }

  private draw() {
    this.head
      .circle(0, 0, 8)
      .stroke({ width: 3, color: this.colors.main })
      .fill(this.colors.main);

    this.head.circle(-5, -4, 2).fill(this.colors.eyes);
    this.head.circle(5, -4, 2).fill(this.colors.eyes);

    let jobColor = this.colors.jobless;
    if (this.tasks.profession === "construction") {
      jobColor = this.colors.construction;
    } else if (this.tasks.profession === "delivering") {
      jobColor = this.colors.delivering;
    } else if (this.tasks.profession === "production") {
      jobColor = this.colors.production;
    }

    this.head.circle(0, 3, 4).fill(jobColor);
  }

  private initEvents() {
    this.eventMode = "none";
  }

  public teleportTo(x: number, y: number) {
    this.body.position.set(x, y);
    this.body.rotation = 0;
    this.legs.setWorkerPosition(x, y);
  }

  public moveWorker(delta: number) {
    if (!this.tasks.task) {
      this.pickTaskAndPath();
      if (this.tasks.task === undefined) {
        this.navigator.moveToBetterPlace(this, Worker.movingSpeed, delta);
      }
    } else if (this.navigator.state === "move") {
      this.handleMoving(delta);
    } else if (this.navigator.state === "stay") {
      this.handleStaying(delta);
    }
  }

  public stopDoingTask() {
    if (this.inventory.storage) {
      this.navigator.currentPlatform.tryToAddResource(this.inventory.storage);
      this.inventory.storage.isReserved = false;
      this.inventory.storage = undefined;
    }
    if (this.tasks.task) {
      this.tasks.task.status = "available";
      this.tasks.task.releaseResourceReservation();
      this.tasks.task = undefined;
    }
  }

  private pickTaskAndPath() {
    this.tasks.pickTask(this.navigator.currentPlatform);
    if (this.tasks.task) {
      if (this.tasks.profession === "production") {
        this.navigator.pickPathToModule(this.tasks.task);
      } else {
        this.navigator.pickPathToResource(this.tasks.task);
      }
    }
  }

  private handleMoving(delta: number) {
    this.navigator.moveToTargetModule(this, Worker.movingSpeed, delta);
  }

  private handleStaying(delta: number) {
    if (this.tasks.profession === "production") {
      this.tasks.handleProductionLogic(delta);
      this.legs.productionAnimation(delta);
    } else {
      this.handleStoreOrGiveResource();

      if (this.tasks.task && this.inventory.storage) {
        this.navigator.pickPathToModule(this.tasks.task);
      }
    }
  }

  private handleStoreOrGiveResource() {
    if (this.inventory.storage) {
      if (this.tasks.giveResource(this.inventory.storage)) {
        this.inventory.removeResource();
      }
    } else {
      const result = this.tasks.takeResource(this.navigator.currentPlatform);

      if (result) {
        this.inventory.storeResource(result);
      }
    }
  }
}
