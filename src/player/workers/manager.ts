import { Container } from "pixi.js";

import { Module } from "@aircraft/module";

import { Worker } from "@workers/worker";
import { JobType } from "@tasks/task";

export class Workers {
  public workers: Worker[] = [];

  public addWorker(
    x: number,
    y: number,
    container: Container,
    currentModule: Module,
    profession: JobType,
  ) {
    const worker = new Worker(x, y, currentModule, profession);
    this.workers.push(worker);
    container.addChild(worker);
  }

  public moveWorkers(delta: number) {
    for (const worker of this.workers) {
      worker.moveWorker(delta);
    }
  }
}
