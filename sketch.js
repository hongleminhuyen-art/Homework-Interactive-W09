
const CELL_TARGET = 70;
let cols, rows, cellW, cellH;

let grid = [];
let bursts = [];

let shapeType = 0; // 0 = circle, 1 = square, 2 = triangle
let baseHue = 200;

function setup() {
  const cnv = createCanvas(windowWidth, windowHeight);
  cnv.parent('canvas-holder');
  colorMode(HSB, 360, 100, 100, 100);
  angleMode(DEGREES);
  computeGridSize();
  buildGrid();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  computeGridSize();
  buildGrid();
}

function computeGridSize() {
  cols = max(2, floor(width / CELL_TARGET));
  rows = max(2, floor(height / CELL_TARGET));
  cellW = width / cols;
  cellH = height / rows;
}

function buildGrid() {
  grid = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      grid.push({
        x: i * cellW + cellW / 2,
        y: j * cellH + cellH / 2,
        hueOffset: random(-40, 40),
        rotOffset: random(360),
        spinDir: random() < 0.5 ? -1 : 1,
        sizeJitter: random(0.6, 1.1),
        shape: shapeType
      });
    }
  }
}

function draw() {
  background(230, 20, 8);


  const rotSpeed = map(mouseX, 0, width, -4, 4);
  const sizeScale = map(mouseY, 0, height, 0.4, 1.6);

  noStroke();
  for (const cell of grid) {
    push();
    translate(cell.x, cell.y);
    rotate(frameCount * rotSpeed * 0.5 * cell.spinDir + cell.rotOffset);

    const hue = (baseHue + cell.hueOffset + 360) % 360;
    fill(hue, 70, 90, 85);

    const s = min(cellW, cellH) * 0.55 * cell.sizeJitter * sizeScale;
    drawShape(cell.shape, s);
    pop();
  }


  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.update();
    b.display();
    if (b.isDead()) bursts.splice(i, 1);
  }
}

function drawShape(type, s) {
  if (type === 0) {
    ellipse(0, 0, s, s);
  } else if (type === 1) {
    rectMode(CENTER);
    rect(0, 0, s, s, s * 0.15);
  } else {
    triangle(0, -s / 2, s / 2, s / 2, -s / 2, s / 2);
  }
}

function mousePressed() {
  const n = floor(random(8, 14));
  for (let i = 0; i < n; i++) {
    bursts.push(new Burst(mouseX, mouseY));
  }
}

function keyPressed() {
  if (key === '1') { shapeType = 0; applyShapeToGrid(); }
  if (key === '2') { shapeType = 1; applyShapeToGrid(); }
  if (key === '3') { shapeType = 2; applyShapeToGrid(); }
  if (key === 'r' || key === 'R') { baseHue = random(360); }
  if (key === ' ') { buildGrid(); }
}

function applyShapeToGrid() {
  for (const cell of grid) cell.shape = shapeType;
}

class Burst {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.angle = random(360);
    this.dist = 0;
    this.speed = random(1.5, 5);
    this.size = random(6, 22);
    this.hue = (baseHue + random(-60, 60) + 360) % 360;
    this.life = 255;
    this.shape = floor(random(3));
  }

  update() {
    this.dist += this.speed;
    this.life -= 4.5;
  }

  isDead() {
    return this.life <= 0;
  }

  display() {
    push();
    const px = this.x + cos(this.angle) * this.dist;
    const py = this.y + sin(this.angle) * this.dist;
    translate(px, py);
    rotate(this.angle);
    noStroke();
    fill(this.hue, 80, 95, max(this.life / 255 * 100, 0));
    drawShape(this.shape, this.size);
    pop();
  }
}
