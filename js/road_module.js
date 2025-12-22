// Модуль для симуляции дорожной сети на основе модели Изинга

class RoadNetworkModel {
    constructor(canvasElement, options = {}) {
        this.canvas = canvasElement;
        this.context = this.canvas.getContext('2d');
        
        // Параметры модели
        this.size = options.size || 100;
        this.temp = options.temp || 2.0;
        this.stepsPerFrame = options.stepsPerFrame || 100;
        
        // Параметры генерации города
        this.buildingDensity = options.buildingDensity || 0.1;
        this.roadPreference = options.roadPreference || 0.3;
        this.fieldStrength = options.fieldStrength || 1.0;
        
        // Состояние модели
        this.grid = [];
        this.buildings = [];
        this.roadField = [];
        this.running = false;
        this.step = 0;
        
        this.onUpdate = options.onUpdate || null;
        
        // Инициализация
        this.initGrid();
        this.generateBuildings();
        this.calculateRoadField();
        this.draw();
    }
    
    initGrid() {
        // Инициализация сетки (0 - пусто, 1 - дорога, -1 - препятствие)
        this.grid = new Array(this.size);
        for (let y = 0; y < this.size; y++) {
            this.grid[y] = new Array(this.size);
            for (let x = 0; x < this.size; x++) {
                this.grid[y][x] = 0; // Начинаем с пустой сетки
            }
        }
    }
    
    generateBuildings() {
        this.buildings = [];
        const numBuildings = Math.floor(this.size * this.size * this.buildingDensity);
        
        for (let i = 0; i < numBuildings; i++) {
            const x = Math.floor(Math.random() * this.size);
            const y = Math.floor(Math.random() * this.size);
            const size = Math.floor(Math.random() * 3) + 1; // 1-3 клетки
            
            this.buildings.push({ x, y, size });
            
            // Помечаем клетки зданий как препятствия
            for (let dy = 0; dy < size; dy++) {
                for (let dx = 0; dx < size; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;
                    if (nx < this.size && ny < this.size) {
                        this.grid[ny][nx] = -1; // Препятствие
                    }
                }
            }
        }
    }
    
    calculateRoadField() {
        // Расчет поля предпочтения для дорог
        this.roadField = new Array(this.size);
        for (let y = 0; y < this.size; y++) {
            this.roadField[y] = new Array(this.size);
            for (let x = 0; x < this.size; x++) {
                this.roadField[y][x] = 0;
            }
        }
        
        // Влияние зданий на поле дорог
        this.buildings.forEach(building => {
            const influenceRadius = building.size * 3;
            
            for (let dy = -influenceRadius; dy <= influenceRadius; dy++) {
                for (let dx = -influenceRadius; dx <= influenceRadius; dx++) {
                    const x = building.x + dx;
                    const y = building.y + dy;
                    
                    if (x >= 0 && x < this.size && y >= 0 && y < this.size) {
                        const distance = Math.sqrt(dx*dx + dy*dy);
                        if (distance <= influenceRadius) {
                            // Чем ближе к зданию, тем выше предпочтение для дороги
                            const influence = this.fieldStrength * (1 - distance / influenceRadius);
                            this.roadField[y][x] += influence;
                        }
                    }
                }
            }
        });
        
        // Нормализация поля
        let maxField = 0;
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.roadField[y][x] > maxField) {
                    maxField = this.roadField[y][x];
                }
            }
        }
        
        if (maxField > 0) {
            for (let y = 0; y < this.size; y++) {
                for (let x = 0; x < this.size; x++) {
                    this.roadField[y][x] /= maxField;
                }
            }
        }
    }
    
    energy(x, y) {
        if (this.grid[y][x] === -1) return Infinity; // Препятствие
        
        let interaction = 0;
        const neighbors = [
            [x-1, y], [x+1, y], [x, y-1], [x, y+1]
        ];
        
        // Взаимодействие с соседями (дороги предпочитают соединяться)
        neighbors.forEach(([nx, ny]) => {
            if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
                if (this.grid[ny][nx] === 1) { // Соседняя дорога
                    interaction -= 1;
                } else if (this.grid[ny][nx] === -1) { // Соседнее препятствие
                    interaction += 2;
                }
            }
        });
        
        // Влияние поля предпочтения дорог
        const fieldEnergy = -this.roadField[y][x] * this.grid[y][x];
        
        return interaction + fieldEnergy;
    }
    
    simulateStep() {
        if (!this.running) return;
        
        for (let i = 0; i < this.stepsPerFrame; i++) {
            this.step++;
            
            // Выбираем случайную клетку
            const x = Math.floor(Math.random() * this.size);
            const y = Math.floor(Math.random() * this.size);
            
            // Пропускаем препятствия
            if (this.grid[y][x] === -1) continue;
            
            // Текущее состояние
            const currentState = this.grid[y][x];
            
            // Пробуем изменить состояние (0 -> 1 или 1 -> 0)
            const newState = currentState === 0 ? 1 : 0;
            const oldEnergy = this.energy(x, y);
            
            // Временно меняем состояние для расчета новой энергии
            this.grid[y][x] = newState;
            const newEnergy = this.energy(x, y);
            
            const deltaE = newEnergy - oldEnergy;
            
            // Метрополис-Хастингс
            if (deltaE <= 0 || Math.random() < Math.exp(-deltaE / this.temp)) {
                // Изменение принято
                this.grid[y][x] = newState;
            } else {
                // Возвращаем старое состояние
                this.grid[y][x] = currentState;
            }
        }
        
        this.draw();
        
        if (this.onUpdate && this.step % 100 === 0) {
            this.onUpdate({
                step: this.step,
                temperature: this.temp,
                roadDensity: this.calculateRoadDensity(),
                connectivity: this.calculateConnectivity()
            });
        }
        
        if (this.running) {
            requestAnimationFrame(() => this.simulateStep());
        }
    }
    
    calculateRoadDensity() {
        let roadCells = 0;
        let totalCells = 0;
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.grid[y][x] !== -1) {
                    totalCells++;
                    if (this.grid[y][x] === 1) {
                        roadCells++;
                    }
                }
            }
        }
        
        return totalCells > 0 ? roadCells / totalCells : 0;
    }
    
    calculateConnectivity() {
        // Упрощенный расчет связности дорожной сети
        let connectedPairs = 0;
        let totalPairs = 0;
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.grid[y][x] === 1) {
                    // Проверяем соседей
                    const neighbors = [
                        [x-1, y], [x+1, y], [x, y-1], [x, y+1]
                    ];
                    
                    neighbors.forEach(([nx, ny]) => {
                        if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
                            totalPairs++;
                            if (this.grid[ny][nx] === 1) {
                                connectedPairs++;
                            }
                        }
                    });
                }
            }
        }
        
        return totalPairs > 0 ? connectedPairs / totalPairs : 0;
    }
    
    draw() {
        // Очищаем canvas
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const cellSize = this.canvas.width / this.size;
        
        // Рисуем сетку
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const value = this.grid[y][x];
                
                if (value === -1) {
                    // Здание
                    this.context.fillStyle = '#8B4513';
                    this.context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                } else if (value === 1) {
                    // Дорога
                    this.context.fillStyle = '#333333';
                    this.context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                } else {
                    // Пусто
                    this.context.fillStyle = '#F5F5F5';
                    this.context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                }
                
                // Границы клеток
                this.context.strokeStyle = '#DDDDDD';
                this.context.strokeRect(x * cellSize, y * cellSize, cellSize, cellSize);
            }
        }
        
        // Рисуем здания с контуром
        this.buildings.forEach(building => {
            this.context.strokeStyle = '#654321';
            this.context.lineWidth = 2;
            this.context.strokeRect(
                building.x * cellSize,
                building.y * cellSize,
                building.size * cellSize,
                building.size * cellSize
            );
        });
    }
    
    start() {
        this.running = true;
        this.simulateStep();
    }
    
    stop() {
        this.running = false;
    }
    
    reset() {
        this.running = false;
        this.step = 0;
        this.initGrid();
        this.generateBuildings();
        this.calculateRoadField();
        this.draw();
    }
    
    setTemperature(temp) {
        this.temp = temp;
    }
    
    setBuildingDensity(density) {
        this.buildingDensity = density;
        this.reset();
    }
    
    setRoadPreference(preference) {
        this.roadPreference = preference;
        this.calculateRoadField();
    }
    
    setFieldStrength(strength) {
        this.fieldStrength = strength;
        this.calculateRoadField();
    }
}

// Экспорт для использования в браузере
if (typeof window !== 'undefined') {
    window.RoadNetworkModel = RoadNetworkModel;
}