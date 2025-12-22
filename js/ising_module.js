// Модуль модели Изинга для встраивания в презентацию
class IsingModel {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.context = this.canvas.getContext('2d');
    
    // Цвета по умолчанию
    this.upRGB = options.upRGB || {r: 170, g: 204, b: 170};
    this.downRGB = options.downRGB || {r: 255, g: 255, b: 255};
    
    this.size = options.size || 100;
    this.step = 0;
    this.xMax = this.size;
    this.yMax = this.size;

    this.j = options.j || 1;
    this.k = options.k || 1;
    this.temp = options.temp || 2.269;
    this.stepsPerFrame = options.stepsPerFrame || 100;
    this.H = options.H || 0; // Внешнее поле

    this.running = false;
    this.onUpdate = options.onUpdate || null;
    
    // Инициализация
    this.initImageData();
    this.initDipoles();
    this.initImage();
  }

  initImageData() {
    // Создаем новый ImageData с текущими размерами canvas
    this.image = this.context.createImageData(this.canvas.width, this.canvas.height);
    this.makeOpaque();
  }

  makeOpaque() {
    for (let i = 0; i < this.image.data.length; i += 4) {
      this.image.data[i + 3] = 255;
    }
    this.context.putImageData(this.image, 0, 0);
  }

  initDipoles() {
    this.dipoles = new Array(this.size);
    for (let y = 0; y < this.size; y++) {
      this.dipoles[y] = new Array(this.size);
      for (let x = 0; x < this.size; x++) {
        this.dipoles[y][x] = Math.random() < 0.5 ? 1 : -1;
      }
    }
  }

  initImage() {
    // Очищаем canvas
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Вычисляем размер квадрата
    const cellSize = Math.min(this.canvas.width / this.size, this.canvas.height / this.size);
    this.cellSize = cellSize;
    
    // Смещение для центрирования
    this.offsetX = (this.canvas.width - this.size * cellSize) / 2;
    this.offsetY = (this.canvas.height - this.size * cellSize) / 2;
    
    // Рисуем все квадраты
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        this.paintSquare([x, y]);
      }
    }
    this.context.putImageData(this.image, 0, 0);
  }

  randomSite() {
    const x = Math.floor(Math.random() * this.xMax);
    const y = Math.floor(Math.random() * this.yMax);
    return [x, y];
  }

  energy(site) {
    const x = site[0];
    const y = site[1];
    
    // Periodic Boundary Conditions
    const leftS = y === 0 ? this.dipoles[this.yMax - 1][x] : this.dipoles[y - 1][x];
    const rightS = y === this.yMax - 1 ? this.dipoles[0][x] : this.dipoles[y + 1][x];
    const topS = x === 0 ? this.dipoles[y][this.xMax - 1] : this.dipoles[y][x - 1];
    const bottomS = x === this.xMax - 1 ? this.dipoles[y][0] : this.dipoles[y][x + 1];

    const interactionEnergy = -this.j * this.dipoles[y][x] * (leftS + rightS + topS + bottomS);
    const fieldEnergy = -this.H * this.dipoles[y][x];
    return interactionEnergy + fieldEnergy;
  }

  paintSquare(site) {
    const x = site[0];
    const y = site[1];
    const colors = this.dipoles[y][x] === 1 ? this.upRGB : this.downRGB;

    const startX = Math.floor(this.offsetX + x * this.cellSize);
    const startY = Math.floor(this.offsetY + y * this.cellSize);
    const endX = Math.floor(this.offsetX + (x + 1) * this.cellSize);
    const endY = Math.floor(this.offsetY + (y + 1) * this.cellSize);

    for (let px = startX; px < endX; px++) {
      for (let py = startY; py < endY; py++) {
        if (px >= 0 && px < this.canvas.width && py >= 0 && py < this.canvas.height) {
          const index = (py * this.canvas.width + px) * 4;
          this.image.data[index] = colors.r;
          this.image.data[index + 1] = colors.g;
          this.image.data[index + 2] = colors.b;
        }
      }
    }
  }

  calcCv() {
    const t = this.temp;
    const k = this.k;
    let eTotal = 0;
    let e2Total = 0;

    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        const energy = this.energy([x, y]);
        eTotal += energy;
        e2Total += energy * energy;
      }
    }

    const e2Avg = e2Total / (this.size * this.size);
    const aveE2 = Math.pow(eTotal / (this.size * this.size), 2);
    const Cv = (1 / (k * t * t)) * (e2Avg - aveE2);
    return Cv.toFixed(3);
  }

  simulate() {
    if (!this.running) return;

    for (let step = 0; step < this.stepsPerFrame; step++) {
      this.step++;
      const site = this.randomSite();
      const deltaE = -2 * this.energy(site);

      if ((deltaE <= 0) || (Math.random() < Math.exp(-deltaE / this.temp))) {
        this.dipoles[site[1]][site[0]] *= -1;
        this.paintSquare(site);
      }

      if (this.step % (this.stepsPerFrame * 10) === 0 && this.onUpdate) {
        this.onUpdate({
          specificHeat: this.calcCv(),
          step: this.step,
          temperature: this.temp,
          field: this.H
        });
      }
    }
    
    this.context.putImageData(this.image, 0, 0);
    requestAnimationFrame(() => this.simulate());
  }

  start() {
    this.running = true;
    this.simulate();
  }

  stop() {
    this.running = false;
  }

  reset() {
    this.running = false;
    this.step = 0;
    this.initDipoles();
    this.initImage();
  }

  setTemperature(temp) {
    this.temp = temp;
  }

  setField(field) {
    this.H = field;
  }

  setJ(j) {
    this.j = j;
  }

  setSize(size) {
    this.size = size;
    this.xMax = size;
    this.yMax = size;
    
    // Пересоздаем ImageData с новыми размерами
    this.initImageData();
    this.initDipoles();
    this.initImage();
  }

  setStepsPerFrame(steps) {
    this.stepsPerFrame = steps;
  }
}

// Экспорт для использования в браузере
if (typeof window !== 'undefined') {
  window.IsingModel = IsingModel;
}