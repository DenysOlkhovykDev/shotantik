import { Application, Container, FederatedPointerEvent } from "pixi.js";

import { aircraft } from "@aircraft/aircraft";

import { onGroundObjects } from "@objects/research-points/research-points";
import { createTestSituation } from "@test-situations/test-situation";
import { moveWorld } from "@moving/moving";
import { ChunkManager } from "@chunks/manager";

import { joystick } from "@joystick/joystick";
import { pauseButton } from "@pause/button";
import { speedButton } from "@speed/button";
import { constructionManager } from "@construction/manager";
import { cameraSettings } from "@camera/manager";
import { shootingManager } from "@shooting/manager";
import { targetsManager } from "@objects/targets/manager";
import { projectilePool } from "@objects/projectiles/pool";
import { gameScreen, getGameScreenCenter } from "@ui-config";
import { userInterface } from "./ui/ui-manager/manager";

import { getIsGameReady, setIsGameReady } from "@test-infra/game-ready";
import {
  isCurrentTargetReached,
  checkFirstTargetReached,
} from "@utils/tutorial-conditions";
import { setTestRandom } from "@utils/random";
import { rotatePointByCenter } from "@utils/basic-geometry";

export const app = new Application();

await app.init({
  width: gameScreen.width,
  height: gameScreen.height,
  background: "#e5ecea",
  resolution: 2,
  antialias: false,
});

window.app = app;
app.canvas.setAttribute("aria-label", "Shotantik game world");
app.canvas.setAttribute("role", "img");

document.body.appendChild(app.canvas);
app.stage.eventMode = "static";
app.stage.hitArea = app.screen;

const isTest = import.meta.env.MODE === "test";

if (isTest) {
  setTestRandom();
  window.setIsGameReady = setIsGameReady;
}

userInterface.initialize(app);

const worldLayer = new Container();
worldLayer.position.set(getGameScreenCenter().x, getGameScreenCenter().y);

export const chunkManager = new ChunkManager();
worldLayer.addChild(chunkManager);

createTestSituation(worldLayer);
aircraft.initializeAircraft(worldLayer);

worldLayer.addChild(targetsManager);
worldLayer.addChild(projectilePool);

app.stage.addChild(worldLayer);

app.stage.addChild(userInterface);

app.stage.on(
  "wheel",
  (event) => {
    event.preventDefault();

    cameraSettings.changeZoomByScrolling(-event.deltaY);
  },
  { passive: false },
);

app.stage.on("pointerdown", (event) => {
  cameraSettings.onPointerDown(event);

  onPointerDown(event);
});

app.stage.on("pointermove", (event) => {
  if (event.pointerType === "touch") {
    cameraSettings.continueChangingZoomByTouch(
      event.pointerId,
      event.clientX,
      event.clientY,
    );
  }

  cameraSettings.continuePanning(event.pointerId, event.clientX, event.clientY);
});

app.stage.on("pointerup", (event) => {
  cameraSettings.stopChangingZoomByTouch(event.pointerId);
  cameraSettings.stopPanning(event.pointerId);
});

app.stage.on("pointerupoutside", (event) => {
  cameraSettings.stopChangingZoomByTouch(event.pointerId);
  cameraSettings.stopPanning(event.pointerId);
});

function onPointerDown(event: FederatedPointerEvent) {
  if (shootingManager.getIsSelectingTarget()) {
    const position = targetsManager.toLocal(event.global);
    shootingManager.selectTarget(position.x, position.y);
  } else {
    clickToConstruct(event);
  }
}

function clickToConstruct(event: FederatedPointerEvent) {
  const moduleType = constructionManager.getModuleType();

  if (moduleType !== "Road") {
    if (moduleType !== undefined) {
      const local = aircraft.toLocal(event.global);
      aircraft.addBlueprint(local.x, local.y, moduleType);
      constructionManager.setModuleType(undefined);
    }

    aircraft.resetConstructionSource();
    aircraft.deSelectAllModules();
    aircraft.hideCraftSigns();

    userInterface.resetElements();
  }
}

app.ticker.add((delta) => {
  if (!isTest || getIsGameReady()) {
    const speedModifier =
      speedButton.getSpeedModifier() *
      (shootingManager.getIsSelectingTarget() ? 0.2 : 1);

    const deltaTime = isTest
      ? 1 * speedModifier
      : delta.deltaTime * speedModifier;

    updateAlways();

    if (!pauseButton.isPaused()) {
      updateGame(deltaTime, delta.FPS, delta.deltaMS);
    }
  }
});

function updateAlways() {
  chunkManager.createNextChunk();
}

function updateGame(deltaTime: number, deltaFPS: number, deltaDeltaMS: number) {
  const angle = moveWorld(
    deltaTime,
    worldLayer,
    joystick.inputX,
    joystick.inputY,
    cameraSettings.offsetX,
    cameraSettings.offsetY,
    cameraSettings.getZoom(),
  );

  const { x: cameraX, y: cameraY } = rotatePointByCenter(
    cameraSettings.offsetX,
    cameraSettings.offsetY,
    0,
    0,
    aircraft.rotation,
  );

  chunkManager.update(aircraft.x + cameraX, aircraft.y + cameraY);
  onGroundObjects.checkCollision();

  aircraft.workers.moveWorkers(deltaTime);

  aircraft.moduleAnimations(deltaTime, angle);

  aircraft.movingBlueprints(deltaTime);

  if (isCurrentTargetReached()) {
    checkFirstTargetReached();

    onGroundObjects.deleteOldAndCreateNewTarget();
  }

  projectilePool.moveActiveProjectiles(deltaTime);

  userInterface.update(deltaTime, deltaFPS, deltaDeltaMS);
}

export function getGlobalWorldCoordinates(x: number, y: number) {
  const global = worldLayer.toGlobal({
    x: x,
    y: y,
  });

  return { x: global.x, y: global.y };
}
