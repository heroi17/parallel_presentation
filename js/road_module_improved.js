// Улучшенный модуль для симуляции дорожной сети

class ImprovedRoadModel {
    constructor(canvasElement, options = {}) {
        this.canvas = canvasElement;
        this.context = this.canvas.getContext('2d');
        
        // Параметры модели
        this.size = 80; // Фиксированный размер для лучшей производительности
        this.temp = options.temp || 50.0; // Высокая начальная температура
        this.stepsPerFrame = options.stepsPerFrame || 1000; // Очень быстро по умолчанию
        this.terrainType = options.terrainType || 'mixed';
        this.difficulty = options.difficulty || 0.5;
        this.autoAnneal = options.autoAnneal !== false;
        this.coolingRate = options.coolingRate || 0.98; // Быстрое охлаждение
        this.noiseSeed = Math.random() * 1000; // Случайный seed для шума
        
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
                        // Смешанная местность - здания только на равнинах
                        const mountainThreshold = 0.8 - this.difficulty * 0.2;
                        const swampThreshold = -0.7 + this.difficulty * 0.2;
                        const grassThreshold = 0.4 - this.difficulty * 0.2;
                        
                        if (noise > mountainThreshold) {
                            terrainValue = 2; // Горы
                        } else if (noise < swampThreshold) {
                            terrainValue = 3; // Болота
                        } else if (noise > grassThreshold && noise < 0.7) {
                            terrainValue = 1; // Трава
                        }
                        // Здания только на ровной местности (шум близкий к 0)
                        else if (Math.abs(noise) < 0.2 && Math.random() < 0.05 * this.difficulty) {
                            terrainValue = 4; // Здание на равнине
                        }
                        break;
                    
                    case 'urban':
                        // Городская застройка - много зданий
                        const buildingThreshold = 0.8 - this.difficulty * 0.3;
                        const parkThreshold = 0.6 - this.difficulty * 0.1;
                        
                        if (noise > buildingThreshold) {
                            terrainValue = 4; // Здание
                        } else if (noise > parkThreshold) {
                            terrainValue = 1; // Парк/трава
                        }
                        break;
                    
                    case 'mountain':
                        // Горная местность - здания ТОЛЬКО в глубоких долинах
                        const mountainBaseThreshold = 0.5 - this.difficulty * 0.3;
                        
                        if (noise > mountainBaseThreshold) {
                            terrainValue = 2; // Горы
                        }
                        // Здания только в самых глубоких долинах (низкий шум)
                        else if (noise < -0.6 && Math.random() < 0.03 * this.difficulty) {
                            terrainValue = 4; // Здание в долине
                        } else if (noise > 0.3 && noise < 0.6) {
                            terrainValue = 1; // Трава на склонах
                        }
                        break;
                    
                    case 'swamp':
                        // Болотистая местность - здания только на высоких холмах
                        const swampBaseThreshold = -0.3 + this.difficulty * 0.3;
                        
                        if (noise < swampBaseThreshold) {
                            terrainValue = 3; // Болота
                        }
                        // Здания только на высоких холмах
                        else if (noise > 0.7 && Math.random() < 0.04 * this.difficulty) {
                            terrainValue = 4; // Здание на холме
                        } else if (noise > 0.4) {
                            terrainValue = 1; // Трава на возвышенностях
                        }
                        break;
                    
                    case 'random':
                        // Случайная генерация - здания не в горах/болотах
                        const rand = Math.random();
                        if (rand < 0.15 * this.difficulty) {
                            terrainValue = 2; // Горы
                        } else if (rand < 0.3 * this.difficulty) {
                            terrainValue = 3; // Болота
                        } else if (rand < 0.2 + 0.25 * this.difficulty) {
                            terrainValue = 4; // Здание
                        } else if (rand < 0.6) {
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
        // Теперь для всех типов местности, где есть здания
        this.ensureBuildingSeparation();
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
        // Упрощенный шум для разнообразия местности со случайным seed
        const seed = this.noiseSeed;
        return Math.sin(x * 2.5 + seed) * Math.cos(y * 2.5 + seed) * 0.5 + 
               Math.sin(x * 1.2 + seed * 0.7) * Math.cos(y * 1.2 + seed * 0.7) * 0.3 + 
               Math.sin(x * 0.7 + seed * 0.3) * Math.cos(y * 0.7 + seed * 0.3) * 0.2;
    }
    
    // Вычисляет внешнее поле h на ячейке (x, y)
    // h < 0: не хочет дорог, h > 0: хочет дорог
    getExternalField(x, y) {
        const terrainType = this.terrain[y][x];
        
        // Внешнее поле: ОЧЕНЬ СИЛЬНО не хотим дорог везде
        let h = -15.0; // Крайне отрицательное - ОЧЕНЬ сильно не хотим дорог
        
        // Влияние типа местности
        switch(terrainType) {
            case 0: // Пусто
                h = -12.0; // Очень сильно не хотим дорог
                break;
            case 1: // Трава
                h = -14.0; // Очень сильно не хотим дорог
                break;
            case 2: // Горы
                h = -20.0; // КРАЙНЕ не хотим дорог
                break;
            case 3: // Болота
                h = -25.0; // АБСОЛЮТНО не хотим дорог
                break;
            case 4: // Здания - БЕСКОНЕЧНО хотим дороги!
                return 1000.0; // Практически бесконечное положительное поле
        }
        
        // Дополнительное влияние от близости к зданиям
        const buildingNeighbors = [
            [x-1, y], [x+1, y], [x, y-1], [x, y+1],
            [x-2, y], [x+2, y], [x, y-2], [x, y+2],
            [x-1, y-1], [x+1, y-1], [x-1, y+1], [x+1, y+1],
            [x-3, y], [x+3, y], [x, y-3], [x, y+3]
        ];
        
        let buildingInfluence = 0;
        
        buildingNeighbors.forEach(([nx, ny]) => {
            if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
                if (this.terrain[ny][nx] === 4) { // Здание
                    // Влияние уменьшается с расстоянием
                    const dx = Math.abs(x - nx);
                    const dy = Math.abs(y - ny);
                    const distance = Math.sqrt(dx*dx + dy*dy);
                    // ОЧЕНЬ сильное положительное влияние вблизи зданий
                    buildingInfluence += 50.0 / (0.3 + distance); // Экстремально сильное положительное влияние
                }
            }
        });
        
        // Добавляем влияние зданий (положительное)
        h += buildingInfluence;
        
        return h;
    }
    
    // Вычисляет ΔE при перевороте спина в ячейке (x, y)
    // ΔE = 2 * s * (h + J * ∑_{соседи} s_j) + штраф за нарушение связности
    calculateDeltaE(x, y) {
        if (this.grid[y][x] === 2) return Infinity; // Препятствие нельзя менять
        
        const currentState = this.grid[y][x];
        const s = currentState === 1 ? 1 : -1; // +1 для дороги, -1 для отсутствия
        
        // Внешнее поле (теперь очень отрицательное везде, кроме зданий)
        const h = this.getExternalField(x, y);
        
        // Сумма спинов ближайших соседей
        const neighbors = [
            [x-1, y], [x+1, y], [x, y-1], [x, y+1]
        ];
        
        let neighborSum = 0;
        let obstacleNeighbors = 0;
        let roadNeighbors = 0;
        let roadNeighborCoords = [];
        
        neighbors.forEach(([nx, ny]) => {
            if (nx >= 0 && nx < this.size && ny >= 0 && ny < this.size) {
                if (this.grid[ny][nx] === 1) {
                    neighborSum += 1; // s_j = +1 для дороги
                    roadNeighbors++;
                    roadNeighborCoords.push([nx, ny]);
                } else if (this.grid[ny][nx] === 0) {
                    neighborSum += -1; // s_j = -1 для отсутствия дороги
                } else if (this.grid[ny][nx] === 2) {
                    obstacleNeighbors++;
                }
            }
        });
        
        // Сила ферромагнитного взаимодействия - СИЛЬНАЯ, чтобы дороги цеплялись
        const J = 1.0;
        
        // Основная формула ΔE Изинга
        let deltaE = 2 * s * (h + J * neighborSum);
        
        // Небольшой штраф за соседство с препятствиями
        deltaE += obstacleNeighbors * 1.0;
        
        // ДОПОЛНИТЕЛЬНО: если пытаемся УДАЛИТЬ дорогу
        if (currentState === 1) {
            // Штраф за нарушение связности между соседями-дорогами
            if (roadNeighbors >= 2) {
                const connectivityPenalty = this.calculateConnectivityPenalty(x, y, roadNeighborCoords);
                deltaE += connectivityPenalty;
            }
        }
        
        return deltaE;
    }
    
    // Вычисляет штраф за нарушение связности при удалении дороги
    calculateConnectivityPenalty(x, y, neighborCoords) {
        if (neighborCoords.length < 2) return 0;
        
        let totalPenalty = 0;
        
        // Проверяем все пары соседей-дорог
        for (let i = 0; i < neighborCoords.length; i++) {
            for (let j = i + 1; j < neighborCoords.length; j++) {
                const [x1, y1] = neighborCoords[i];
                const [x2, y2] = neighborCoords[j];
                
                // Проверяем, соединены ли эти соседи другим путем
                const alternativePathLength = this.findAlternativePathLength(x1, y1, x2, y2, x, y);
                
                if (alternativePathLength === Infinity) {
                    // Нет другого пути - ПОЛНЫЙ ЗАПРЕТ на удаление
                    return Infinity;
                } else {
                    // Есть обходной путь - штраф пропорционален его длине
                    // Чем длиннее обход, тем дороже удалять эту дорогу
                    const penalty = alternativePathLength * 2.0;
                    totalPenalty += penalty;
                }
            }
        }
        
        return totalPenalty;
    }
    
    // Находит длину кратчайшего альтернативного пути между двумя точками (без учета указанной клетки)
    findAlternativePathLength(x1, y1, x2, y2, excludeX, excludeY) {
        // Если точки совпадают
        if (x1 === x2 && y1 === y2) return 0;
        
        // Массив посещенных клеток
        const visited = new Array(this.size);
        for (let i = 0; i < this.size; i++) {
            visited[i] = new Array(this.size).fill(false);
        }
        
        // Очередь для BFS: [x, y, distance]
        const queue = [[x1, y1, 0]];
        visited[y1][x1] = true;
        
        const directions = [
            [1, 0], [-1, 0], [0, 1], [0, -1]
        ];
        
        while (queue.length > 0) {
            const [cx, cy, dist] = queue.shift();
            
            // Проверяем соседей
            for (const [dx, dy] of directions) {
                const nx = cx + dx;
                const ny = cy + dy;
                
                // Проверяем границы
                if (nx < 0 || nx >= this.size || ny < 0 || ny >= this.size) continue;
                
                // Пропускаем исключенную клетку
                if (nx === excludeX && ny === excludeY) continue;
                
                // Проверяем, не посещали ли уже
                if (visited[ny][nx]) continue;
                
                // Проверяем, можно ли пройти (дорога)
                if (this.grid[ny][nx] === 1) {
                    // Достигли цели
                    if (nx === x2 && ny === y2) {
                        return dist + 1;
                    }
                    
                    // Добавляем в очередь
                    queue.push([nx, ny, dist + 1]);
                    visited[ny][nx] = true;
                }
            }
        }
        
        // Путь не найден
        return Infinity;
    }
    
    // Проверяет, не разорвется ли связность между зданиями при удалении дороги
    wouldBreakBuildingConnectivity(x, y) {
        // Временно удаляем дорогу
        const originalState = this.grid[y][x];
        this.grid[y][x] = 0;
        
        // Находим все здания
        const buildings = [];
        for (let y2 = 0; y2 < this.size; y2++) {
            for (let x2 = 0; x2 < this.size; x2++) {
                if (this.terrain[y2][x2] === 4) {
                    buildings.push([x2, y2]);
                }
            }
        }
        
        // Если зданий меньше 2, связность не важна
        if (buildings.length < 2) {
            this.grid[y][x] = originalState;
            return false;
        }
        
        // Проверяем, все ли здания остаются соединенными
        // Используем BFS от первого здания
        const visited = new Array(this.size);
        for (let i = 0; i < this.size; i++) {
            visited[i] = new Array(this.size).fill(false);
        }
        
        const [startX, startY] = buildings[0];
        const queue = [[startX, startY]];
        visited[startY][startX] = true;
        
        const directions = [
            [1, 0], [-1, 0], [0, 1], [0, -1]
        ];
        
        while (queue.length > 0) {
            const [cx, cy] = queue.shift();
            
            for (const [dx, dy] of directions) {
                const nx = cx + dx;
                const ny = cy + dy;
                
                if (nx < 0 || nx >= this.size || ny < 0 || ny >= this.size) continue;
                if (visited[ny][nx]) continue;
                
                // Можно пройти по дороге или через здание
                if (this.grid[ny][nx] === 1 || this.terrain[ny][nx] === 4) {
                    queue.push([nx, ny]);
                    visited[ny][nx] = true;
                }
            }
        }
        
        // Проверяем, все ли здания посещены
        let allConnected = true;
        for (const [bx, by] of buildings) {
            if (!visited[by][bx]) {
                allConnected = false;
                break;
            }
        }
        
        // Восстанавливаем состояние
        this.grid[y][x] = originalState;
        
        // Если не все здания соединены - запрещаем удаление
        return !allConnected;
    }
    
    simulateStep() {
        if (!this.running) return;
        
        let acceptedChanges = 0;
        let totalAttempts = 0;
        
        for (let i = 0; i < this.stepsPerFrame; i++) {
            this.step++;
            totalAttempts++;
            
            // Выбираем случайную клетку
            const x = Math.floor(Math.random() * this.size);
            const y = Math.floor(Math.random() * this.size);
            
            // Пропускаем препятствия
            if (this.grid[y][x] === 2) continue;
            
            // Текущее состояние
            const currentState = this.grid[y][x];
            
            // Вычисляем ΔE для переворота этого спина
            const deltaE = this.calculateDeltaE(x, y);
            
            // Метрополис-Хастингс: принимаем изменение если ΔE <= 0 или с вероятностью exp(-ΔE/T)
            if (deltaE <= 0 || Math.random() < Math.exp(-deltaE / this.temp)) {
                // Переворачиваем спин
                this.grid[y][x] = currentState === 0 ? 1 : 0;
                acceptedChanges++;
            }
            // Если изменение не принято, оставляем как есть
        }
        
        // Отладочная информация (только иногда)
        if (this.step % 100 === 0) {
            const acceptanceRate = totalAttempts > 0 ? (acceptedChanges / totalAttempts).toFixed(3) : 0;
            const roadDensity = this.calculateRoadDensity().toFixed(3);
            console.log(`Step ${this.step}: Acceptance = ${acceptanceRate}, T = ${this.temp.toFixed(3)}, Roads = ${roadDensity}`);
        }
        
        this.draw();
        
        if (this.onUpdate && this.step % 50 === 0) {
            this.onUpdate({
                step: this.step,
                temperature: this.temp,
                roadDensity: this.calculateRoadDensity(),
                connectivity: this.calculateConnectivity(),
                obstacles: this.countObstacles(),
                efficiency: this.calculateEfficiency(),
                coolingRate: this.coolingRate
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
    

    
    setTemperature(temp) {
        this.temp = temp;
    }
    
    setDifficulty(difficulty) {
        console.log(`Setting difficulty to: ${difficulty}`);
        
        // Сохраняем текущие дороги перед изменением местности
        const savedRoads = [];
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (this.grid[y][x] === 1) { // Дорога
                    savedRoads.push([x, y]);
                }
            }
        }
        
        this.difficulty = difficulty;
        // Сохраняем текущий seed, чтобы карта оставалась похожей
        const currentSeed = this.noiseSeed;
        this.running = false;
        this.step = 0;
        this.noiseSeed = currentSeed; // Сохраняем тот же seed
        
        // Генерируем новую местность
        this.initGrid();
        this.generateTerrain();
        
        // Восстанавливаем дороги на новой местности (где это возможно)
        let restoredRoads = 0;
        for (const [x, y] of savedRoads) {
            // Восстанавливаем дорогу только если это не препятствие на новой карте
            if (this.grid[y][x] !== 2) { // Не препятствие
                this.grid[y][x] = 1;
                restoredRoads++;
            }
        }
        
        // Отладочная информация
        const obstacles = this.countObstacles();
        const totalCells = this.size * this.size;
        console.log(`Difficulty ${difficulty}: ${obstacles} obstacles, restored ${restoredRoads}/${savedRoads.length} roads`);
        
        this.draw();
    }
    
    reset() {
        this.running = false;
        this.step = 0;
        this.noiseSeed = Math.random() * 1000; // Новый случайный seed при полном сбросе
        this.initGrid();
        this.generateTerrain();
        this.draw();
    }
    
    setTerrainType(type) {
        this.terrainType = type;
        this.reset();
    }
    
    setStepsPerFrame(steps) {
        this.stepsPerFrame = steps;
    }
    
    setCoolingRate(rate) {
        this.coolingRate = rate;
    }
}

// Экспорт для использования в браузере
if (typeof window !== 'undefined') {
    window.ImprovedRoadModel = ImprovedRoadModel;
}