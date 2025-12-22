// Улучшенный модуль для симуляции дорожной сети

class ImprovedRoadModel {
    constructor(canvasElement, options = {}) {
        this.canvas = canvasElement;
        this.context = this.canvas.getContext('2d');
        
        // Параметры модели
        this.size = 80; // Фиксированный размер для лучшей производительности
        this.temp = options.temp || 1.5;
        this.stepsPerFrame = options.stepsPerFrame || 50;
        this.terrainType = options.terrainType || 'mixed';
        this.difficulty = options.difficulty || 0.5;
        this.autoAnneal = options.autoAnneal !== false;
        
        // Состояние модели
        this.grid = [];
        this.terrain = [];
        this.running = false;
        this.step = 0;
        this.onUpdate = options.onUpdate || null;
        
        // Инициализация
        this.initGrid();
        this.generateTerrain();
        this.draw();
    }
    
    initGrid() {
        // Инициализация сетки (0 - пусто, 1 - дорога, 2 - препятствие, 3 - здание)
        this.grid = new Array(this.size);
        this.terrain = new Array(this.size);
        
        for (let y = 0; y < this.size; y++) {
            this.grid[y] = new Array(this.size);
            this.terrain[y] = new Array(this.size);
            for (let x = 0; x < this.size; x++) {
                this.grid[y][x] = 0; // Начинаем с пустой сетки
                this.terrain[y][x] = 0; // Тип местности
            }
        }
    }
    
    generateTerrain() {
        // Генерация разных типов местности
        const noiseScale = 0.1;
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                let terrainValue = 0;
                
                // Базовый шум
                const nx = x * noiseScale;
                const ny = y * noiseScale;
                const noise = this.simplexNoise(nx, ny);
                
                switch(this.terrainType) {
                    case 'mixed':
                        // Смешанная местность
                        if (noise > 0.7) {
                            terrainValue = 2; // Горы
                        } else if (noise < -0.6) {
                            terrainValue = 3; // Болота
                        } else if (noise > 0.3) {
                            terrainValue = 1; // Трава
                        }
                        break;
                    
                    case 'urban':
                        // Городская застройка
                        if (noise > 0.8 - this.difficulty * 0.3) {
                            terrainValue = 4; // Здание
                        } else if (noise > 0.5) {
                            terrainValue = 1; // Парк/трава
                        }
                        break;
                    
                    case 'mountain':
                        // Горная местность
                        if (noise > 0.5 - this.difficulty * 0.3) {
                            terrainValue = 2; // Горы
                        }
                        break;
                    
                    case 'swamp':
                        // Болотистая местность
                        if (noise < -0.3 + this.difficulty * 0.3) {
                            terrainValue = 3; // Болота
                        }
                        break;
                    
                    case 'random':
                        // Случайная генерация
                        const rand = Math.random();
                        if (rand < 0.1 * this.difficulty) {
                            terrainValue = 2; // Горы
                        } else if (rand < 0.2 * this.difficulty) {
                            terrainValue = 3; // Болота
                        } else if (rand < 0.3 * this.difficulty) {
                            terrainValue = 4; // Здание
                        } else if (rand < 0.4) {
                            terrainValue = 1; // Трава
                        }
                        break;
                }
                
                this.terrain[y][x] = terrainValue;
                
                // Препятствия нельзя изменить
                if (terrainValue >= 2 && terrainValue <= 4) {
                    this.grid[y][x] = 2; // Препятствие
                }
            }
        }
        
        // Убедимся, что здания не накладываются друг на друга
        if (this.terrainType === 'urban') {
            this.ensureBuildingSeparation();
        }
    }
    
    ensureBuildingSeparation() {
        // Гарантируем минимальное расстояние между зданиями
        const minDistance = 3;
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.terrain[y][x] === 4) { // Здание
                    // Проверяем соседей
                    for (let dy = -minDistance; dy <= minDistance; dy++) {
                        for (let dx = -minDistance; dx <= minDistance; dx++) {
                            const nx = x + dx;
                            const ny = y + dy;
                            
                            if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size && 
                                !(dx === 0 && dy === 0) && this.terrain[ny][nx] === 4) {
                                // Убираем слишком близкое здание
                                this.terrain[ny][nx] = 0;
                                this.grid[ny][nx] = 0;
                            }
                        }
                    }
                }
            }
        }
    }
    
    simplexNoise(x, y) {
        // Упрощенный шум для разнообразия местности
        return Math.sin(x * 2.5) * Math.cos(y * 2.5) * 0.5 + 
               Math.sin(x * 1.2) * Math.cos(y * 1.2) * 0.3 + 
               Math.sin(x * 0.7) * Math.cos(y * 0.7) * 0.2;
    }
    
    energy(x, y) {
        if (this.grid[y][x] === 2) return Infinity; // Препятствие
        
        let energy = 0;
        const currentState = this.grid[y][x];
        const terrainType = this.terrain[y][x];
        
        // Энергия от местности
        switch(terrainType) {
            case 1: // Трава - предпочтительна для дорог
                energy -= currentState === 1 ? 2 : -2;
                break;
            case 2: // Горы - нежелательны для дорог
                energy += currentState === 1 ? 3 : -1;
                break;
            case 3: // Болота - очень нежелательны
                energy += currentState === 1 ? 5 : -2;
                break;
            case 4: // Здания - должны быть соединены дорогами
                energy -= currentState === 1 ? 4 : 2;
                break;
        }
        
        // Взаимодействие с соседями
        const neighbors = [
            [x-1, y], [x+1, y], [x, y-1], [x, y+1]
        ];
        
        let roadNeighbors = 0;
        let obstacleNeighbors = 0;
        
        neighbors.forEach(([nx, ny]) => {
            if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
                if (this.grid[ny][nx] === 1) {
                    roadNeighbors++;
                } else if (this.grid[ny][nx] === 2) {
                    obstacleNeighbors++;
                }
            }
        });
        
        // Дороги предпочитают соединяться
        if (currentState === 1) {
            energy -= roadNeighbors * 1.5;
            energy += obstacleNeighbors * 2;
        } else {
            energy += roadNeighbors * 0.5;
        }
        
        return energy;
    }
    
    simulateStep() {
        if (!this.running) return;
        
        for (let i = 0; i < this.stepsPerFrame; i++) {
            this.step++;
            
            // Выбираем случайную клетку
            const x = Math.floor(Math.random() * this.size);
            const y = Math.floor(Math.random() * this.size);
            
            // Пропускаем препятствия
            if (this.grid[y][x] === 2) continue;
            
            // Текущее состояние
            const currentState = this.grid[y][x];
            
            // Пробуем изменить состояние
            const newState = currentState === 0 ? 1 : 0;
            const oldEnergy = this.energy(x, y);
            
            // Временно меняем состояние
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
        
        if (this.onUpdate && this.step % 50 === 0) {
            this.onUpdate({
                step: this.step,
                temperature: this.temp,
                roadDensity: this.calculateRoadDensity(),
                connectivity: this.calculateConnectivity(),
                obstacles: this.countObstacles(),
                efficiency: this.calculateEfficiency()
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
                if (this.grid[y][x] !== 2) {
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
        let connectedPairs = 0;
        let totalPairs = 0;
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.grid[y][x] === 1) {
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
    
    countObstacles() {
        let obstacles = 0;
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.grid[y][x] === 2) {
                    obstacles++;
                }
            }
        }
        
        return obstacles;
    }
    
    calculateEfficiency() {
        // Простая метрика эффективности дорожной сети
        const density = this.calculateRoadDensity();
        const connectivity = this.calculateConnectivity();
        
        if (density === 0) return 0;
        
        // Эффективность = связность / плотность (чем выше, тем лучше)
        return connectivity / density;
    }
    
    draw() {
        // Очищаем canvas
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const cellSize = this.canvas.width / this.size;
        
        // Рисуем фон и местность
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const terrainType = this.terrain[y][x];
                const gridValue = this.grid[y][x];
                
                // Цвет фона в зависимости от местности
                let fillColor = '#F5F5F5'; // Пусто
                
                switch(terrainType) {
                    case 1: // Трава
                        fillColor = '#90EE90';
                        break;
                    case 2: // Горы
                        fillColor = '#808080';
                        break;
                    case 3: // Болота
                        fillColor = '#228B22';
                        break;
                    case 4: // Здания
                        fillColor = '#8B4513';
                        break;
                }
                
                // Рисуем фон
                this.context.fillStyle = fillColor;
                this.context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                
                // Рисуем дороги поверх
                if (gridValue === 1) {
                    this.context.fillStyle = '#333333';
                    this.context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                }
                
                // Контур для зданий
                if (terrainType === 4) {
                    this.context.strokeStyle = '#654321';
                    this.context.lineWidth = 1;
                    this.context.strokeRect(
                        x * cellSize,
                        y * cellSize,
                        cellSize,
                        cellSize
                    );
                }
                
                // Легкие границы клеток
                this.context.strokeStyle = '#E0E0E0';
                this.context.lineWidth = 0.5;
                this.context.strokeRect(x * cellSize, y * cellSize, cellSize, cellSize);
            }
        }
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
        this.generateTerrain();
        this.draw();
    }
    
    setTemperature(temp) {
        this.temp = temp;
    }
    
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        this.reset();
    }
    
    setTerrainType(type) {
        this.terrainType = type;
        this.reset();
    }
    
    setStepsPerFrame(steps) {
        this.stepsPerFrame = steps;
    }
}

// Экспорт для использования в браузере
if (typeof window !== 'undefined') {
    window.ImprovedRoadModel = ImprovedRoadModel;
}