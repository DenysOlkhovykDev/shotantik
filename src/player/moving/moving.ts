import { Container } from "pixi.js";

import { aircraft } from "@aircraft/aircraft";

import { Engine } from "@aircraft/modules/engine";

import { chunkManager } from "../../main";

import { getGameScreenCenter } from "@ui-config";
import { rotatePointByCenter } from "@utils/basic-geometry";
import { enemies } from "@objects/enemies/manager";

const isTest = import.meta.env.MODE === "test";

export function moveCamera(
  cameraLayer: Container,
  offsetX: number,
  offsetY: number,
  zoom: number,
) {
  const { x, y } = rotatePointByCenter(
    offsetX,
    offsetY,
    0,
    0,
    aircraft.rotation,
  );

  cameraLayer.pivot.set(aircraft.x + x, aircraft.y + y);
  cameraLayer.position.set(getGameScreenCenter().x, getGameScreenCenter().y);

  cameraLayer.rotation = -aircraft.rotation;
  cameraLayer.scale.set(zoom);
}

export function moveShip(
  delta: number,
  turnInput: number,
  thrustInput: number,
) {
  const absTurn = Math.abs(turnInput);
  const absThrust = Math.abs(thrustInput);

  if (absTurn > absThrust * 4) {
    thrustInput = 0;
  }

  if (absThrust > absTurn * 4) {
    turnInput = 0;
  }

  thrustShip(delta, thrustInput);
  turnShip(delta, turnInput);

  enemies.isCollideWithAircraft();

  return thrustInput === 0 ? undefined : Math.atan2(thrustInput, 0);
}

function thrustShip(delta: number, thrustInput: number) {
  const thrust = Math.max(-1, Math.min(1, thrustInput));
  const engines = aircraft.modules.filter((b) => b.moduleType === "Engine");
  const targetVelocity =
    thrust *
    ((30 * (engines.length * Engine.speedModifier)) / aircraft.modules.length);
  const thrustResponse = 1 - Math.exp(-0.02 * delta);

  aircraft.motionParameters.thrustVelocity = zeroIfTiny(
    approach(
      aircraft.motionParameters.thrustVelocity,
      targetVelocity,
      thrustResponse,
    ),
    1e-2,
  );

  const newX =
    aircraft.x -
    aircraft.motionParameters.thrustVelocity *
      Math.sin(aircraft.rotation) *
      delta;

  const newY =
    aircraft.y +
    aircraft.motionParameters.thrustVelocity *
      Math.cos(aircraft.rotation) *
      delta;

  if (!isTest) {
    const isCollide = chunkManager.checkAircraftCollision(
      aircraft.rotation,
      newX,
      newY,
    );

    if (!isCollide) {
      aircraft.x = newX;
      aircraft.y = newY;
    }
  } else {
    aircraft.x = newX;
    aircraft.y = newY;
  }
}

function turnShip(delta: number, turnInput: number) {
  const turn = Math.max(-1, Math.min(1, turnInput));
  const engines = aircraft.modules.filter((b) => b.moduleType === "Engine");
  const targetTurn =
    turn *
    ((0.1 * (engines.length * Engine.speedModifier)) / aircraft.modules.length);
  const turnResponse = 1 - Math.exp(-0.08 * delta);

  aircraft.motionParameters.angularVelocity = zeroIfTiny(
    approach(
      aircraft.motionParameters.angularVelocity,
      targetTurn,
      turnResponse,
    ),
    1e-6,
  );

  const newRotation =
    aircraft.rotation + aircraft.motionParameters.angularVelocity * delta;

  if (!isTest) {
    const isCollide = chunkManager.checkAircraftCollision(
      newRotation,
      aircraft.x,
      aircraft.y,
    );

    if (!isCollide) {
      aircraft.rotation = newRotation;
    }
  } else {
    aircraft.rotation = newRotation;
  }
}

function approach(current: number, target: number, response: number) {
  return current + (target - current) * response;
}

function zeroIfTiny(value: number, threshold = 1e-8) {
  return Math.abs(value) < threshold ? 0 : value;
}
