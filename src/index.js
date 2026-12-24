"use strict";

const DEFAULT_SETTINGS = Object.freeze({
  rowsCount: 21,
  colsCount: 21,
  speed: 4,
  winFoodCount: 5,
});

const OPPOSITE_DIRECTIONS = Object.freeze({
  up: "down",
  down: "up",
  left: "right",
  right: "left",
});

const KEY_TO_DIRECTION = Object.freeze({
  KeyW: "up",
  ArrowUp: "up",
  KeyD: "right",
  ArrowRight: "right",
  KeyS: "down",
  ArrowDown: "down",
  KeyA: "left",
  ArrowLeft: "left",
});

const config = {
  settings: { ...DEFAULT_SETTINGS },

  init(userSettings = {}) {
    Object.assign(this.settings, userSettings);
  },

  getRowsCount() {
    return this.settings.rowsCount;
  },

  getColsCount() {
    return this.settings.colsCount;
  },

  getSpeed() {
    return this.settings.speed;
  },

  getWinFoodCount() {
    return this.settings.winFoodCount;
  },

  validate() {
    const errors = [];
    const { rowsCount, colsCount, speed, winFoodCount } = this.settings;

    if (rowsCount < 10 || rowsCount > 30) {
      errors.push("Неверные настройки: rowsCount должен быть в диапазоне [10, 30].");
    }
    if (colsCount < 10 || colsCount > 30) {
      errors.push("Неверные настройки: colsCount должен быть в диапазоне [10, 30].");
    }
    if (speed < 1 || speed > 10) {
      errors.push("Неверные настройки: speed должен быть в диапазоне [1, 10].");
    }
    if (winFoodCount < 5 || winFoodCount > 50) {
      errors.push("Неверные настройки: winFoodCount должен быть в диапазоне [5, 50].");
    }

    return { isValid: errors.length === 0, errors };
  },
};

const map = {
  cells: null,
  usedCells: null,

  cellKey(x, y) {
    return `x${x}_y${y}`;
  },

  init(rowsCount, colsCount) {
    const table = document.getElementById("game");
    if (!table) return;

    table.replaceChildren();
    this.cells = {};
    this.usedCells = [];

    const fragment = document.createDocumentFragment();

    for (let row = 0; row < rowsCount; row++) {
      const tr = document.createElement("tr");
      tr.className = "row";

      for (let col = 0; col < colsCount; col++) {
        const td = document.createElement("td");
        td.className = "cell";
        this.cells[this.cellKey(col, row)] = td;
        tr.appendChild(td);
      }

      fragment.appendChild(tr);
    }

    table.appendChild(fragment);
  },

  render(snakePointsArray, foodPoint, score) {
    for (const cell of this.usedCells) {
      cell.className = "cell";
    }
    this.usedCells = [];

    snakePointsArray.forEach((point, idx) => {
      const cell = this.cells[this.cellKey(point.x, point.y)];
      if (!cell) return;
      cell.classList.add(idx === 0 ? "snakeHead" : "snakeBody");
      this.usedCells.push(cell);
    });

    if (foodPoint) {
      const foodCell = this.cells[this.cellKey(foodPoint.x, foodPoint.y)];
      if (foodCell) {
        foodCell.classList.add("food");
        this.usedCells.push(foodCell);
      }
    }

    const scoreEl = document.getElementById("schet");
    if (scoreEl) {
      scoreEl.textContent = String(score);
    }
  },
};

const snake = {
  body: [],
  direction: "up",
  lastStepDirection: "up",
  eatenCount: 0,

  init(startBody, direction) {
    this.body = startBody.map((pt) => ({ ...pt }));
    this.direction = direction;
    this.lastStepDirection = direction;
    this.eatenCount = 0;
  },

  getBody() {
    return this.body;
  },

  getScore() {
    return this.eatenCount;
  },

  incrementScore() {
    this.eatenCount += 1;
  },

  getLastStepDirection() {
    return this.lastStepDirection;
  },

  isOnPoint(point, ignoreTail = false) {
    const limit = ignoreTail ? this.body.length - 1 : this.body.length;
    for (let i = 0; i < limit; i++) {
      if (this.body[i].x === point.x && this.body[i].y === point.y) {
        return true;
      }
    }
    return false;
  },

  getNextStepHeadPoint() {
    const head = this.body[0];
    const rows = config.getRowsCount();
    const cols = config.getColsCount();

    switch (this.direction) {
      case "up":
        return { x: head.x, y: head.y === 0 ? rows - 1 : head.y - 1 };
      case "down":
        return { x: head.x, y: head.y === rows - 1 ? 0 : head.y + 1 };
      case "left":
        return { x: head.x === 0 ? cols - 1 : head.x - 1, y: head.y };
      case "right":
      default:
        return { x: head.x === cols - 1 ? 0 : head.x + 1, y: head.y };
    }
  },

  makeStep() {
    const nextHead = this.getNextStepHeadPoint();
    this.body.unshift(nextHead);
    this.body.pop();
    this.lastStepDirection = this.direction;
  },

  growUp() {
    const tail = this.body[this.body.length - 1];
    this.body.push({ x: tail.x, y: tail.y });
  },

  setDirection(direction) {
    this.direction = direction;
  },
};

const food = {
  x: null,
  y: null,

  getCoordinates() {
    return { x: this.x, y: this.y };
  },

  setCoordinates(point) {
    this.x = point.x;
    this.y = point.y;
  },

  isOnPoint(point) {
    return this.x === point.x && this.y === point.y;
  },
};

const status = {
  condition: "stopped",

  setPlaying() {
    this.condition = "playing";
  },
  setStopped() {
    this.condition = "stopped";
  },
  setFinished() {
    this.condition = "finished";
  },
  isPlaying() {
    return this.condition === "playing";
  },
  isStopped() {
    return this.condition === "stopped";
  },
};

const game = {
  config,
  map,
  snake,
  food,
  status,
  tickInterval: null,
  handlersBound: false,

  init(userSettings = {}) {
    this.config.init(userSettings);
    const { isValid, errors } = this.config.validate();

    if (!isValid) {
      errors.forEach((err) => console.error(err));
      return;
    }

    this.map.init(this.config.getRowsCount(), this.config.getColsCount());
    this.bindEvents();
    this.reset();
  },

  reset() {
    this.stop();
    this.snake.init(this.getStartSnakeBody(), "up");
    this.food.setCoordinates(this.getRandomFreeCoordinates());
    this.render();
  },

  play() {
    if (this.status.isPlaying()) return;
    this.status.setPlaying();
    clearInterval(this.tickInterval);

    const delayMs = 1000 / this.config.getSpeed();
    this.tickInterval = setInterval(() => this.tickHandler(), delayMs);
    this.setPlayButton("Стоп");
  },

  stop() {
    this.status.setStopped();
    clearInterval(this.tickInterval);
    this.tickInterval = null;
    this.setPlayButton("Старт");
  },

  finish() {
    this.status.setFinished();
    clearInterval(this.tickInterval);
    this.tickInterval = null;
    this.setPlayButton("Игра закончена", true);
  },

  tickHandler() {
    const nextHead = this.snake.getNextStepHeadPoint();
    const willEatFood = this.food.isOnPoint(nextHead);

    if (!this.canMakeStep(nextHead, willEatFood)) {
      this.finish();
      return;
    }

    if (willEatFood) {
      this.snake.growUp();
      this.snake.incrementScore();

      if (this.isGameWon()) {
        this.snake.makeStep();
        this.render();
        this.finish();
        return;
      }

      this.food.setCoordinates(this.getRandomFreeCoordinates());
    }

    this.snake.makeStep();
    this.render();
  },

  setPlayButton(label, disabled = false) {
    const btn = document.getElementById("playButton");
    if (!btn) return;
    btn.textContent = label;
    btn.classList.toggle("disabled", disabled);
  },

  getStartSnakeBody() {
    return [
      {
        x: Math.floor(this.config.getColsCount() / 2),
        y: Math.floor(this.config.getRowsCount() / 2),
      },
    ];
  },

  bindEvents() {
    if (this.handlersBound) return;
    this.handlersBound = true;

    document
      .getElementById("playButton")
      ?.addEventListener("click", () => this.onPlayClick());

    document
      .getElementById("newGameButton")
      ?.addEventListener("click", () => this.reset());

    document.addEventListener("keydown", (event) => this.onKeyDown(event));
  },

  render() {
    this.map.render(
      this.snake.getBody(),
      this.food.getCoordinates(),
      this.snake.getScore()
    );
  },

  getRandomFreeCoordinates() {
    const cols = this.config.getColsCount();
    const rows = this.config.getRowsCount();
    const occupied = new Set(
      this.snake.getBody().map((pt) => `${pt.x},${pt.y}`)
    );

    const foodCoords = this.food.getCoordinates();
    if (foodCoords.x !== null && foodCoords.y !== null) {
      occupied.add(`${foodCoords.x},${foodCoords.y}`);
    }

    const freeCells = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (!occupied.has(`${x},${y}`)) {
          freeCells.push({ x, y });
        }
      }
    }

    if (freeCells.length === 0) {
      return { x: 0, y: 0 };
    }

    const randomIndex = Math.floor(Math.random() * freeCells.length);
    return freeCells[randomIndex];
  },

  onPlayClick() {
    if (this.status.isPlaying()) {
      this.stop();
    } else if (this.status.isStopped()) {
      this.play();
    }
  },

  onKeyDown(event) {
    if (!this.status.isPlaying()) return;

    const direction = KEY_TO_DIRECTION[event.code];
    if (direction && this.canSetDirection(direction)) {
      this.snake.setDirection(direction);
    }
  },

  canSetDirection(direction) {
    const lastDir = this.snake.getLastStepDirection();
    return OPPOSITE_DIRECTIONS[direction] !== lastDir;
  },

  isGameWon() {
    return this.snake.getScore() >= this.config.getWinFoodCount();
  },

  canMakeStep(nextHead, willEatFood) {
    return !this.snake.isOnPoint(nextHead, !willEatFood);
  },
};

const startGame = () => game.init();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startGame, { once: true });
} else {
  startGame();
}