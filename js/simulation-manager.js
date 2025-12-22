// Менеджер для управления симуляциями

class SimulationManager {
    constructor() {
        this.simulations = {
            ising: {
                iframe: document.getElementById('ising-simulation'),
                container: document.getElementById('ising-frame-container'),
                state: 'hidden',
                ready: false
            },
            road: {
                iframe: document.getElementById('road-simulation'),
                container: document.getElementById('road-frame-container'),
                state: 'hidden',
                ready: false
            }
        };
        
        this.init();
    }
    
    init() {
        // Настройка обработчиков сообщений
        window.addEventListener('message', this.handleMessage.bind(this));
        
        // Настройка обработчиков событий iframe
        this.setupFrameEventListeners();
        
        // Мониторинг состояния симуляций
        this.startMonitoring();
    }
    
    setupFrameEventListeners() {
        // Обработка загрузки iframe
        Object.values(this.simulations).forEach(sim => {
            sim.iframe.addEventListener('load', () => {
                console.log(`Симуляция ${sim.iframe.id} загружена`);
                this.notifySimulationReady(sim.iframe.id.replace('-simulation', ''));
            });
            
            sim.iframe.addEventListener('error', (e) => {
                console.error(`Ошибка загрузки симуляции ${sim.iframe.id}:`, e);
            });
        });
    }
    
    handleMessage(event) {
        // Обработка сообщений от симуляций
        if (!event.data || !event.data.type) return;
        
        const simName = this.getSimulationNameFromEvent(event);
        if (!simName) return;
        
        const sim = this.simulations[simName];
        
        switch(event.data.type) {
            case 'simulationReady':
                sim.ready = true;
                console.log(`Симуляция ${simName} готова к работе`);
                this.sendStateToSimulation(simName);
                break;
                
            case 'simulationError':
                console.error(`Ошибка в симуляции ${simName}:`, event.data.error);
                break;
                
            case 'simulationStats':
                this.updateSimulationStats(simName, event.data.stats);
                break;
        }
    }
    
    getSimulationNameFromEvent(event) {
        // Определяем, от какой симуляции пришло сообщение
        const iframe = event.source.frameElement;
        if (!iframe) return null;
        
        if (iframe.id === 'ising-simulation') return 'ising';
        if (iframe.id === 'road-simulation') return 'road';
        
        return null;
    }
    
    notifySimulationReady(simName) {
        // Уведомляем презентацию о готовности симуляции
        if (window.presentation) {
            window.presentation.sendSimulationMessages();
        }
    }
    
    updateSimulationState(simName, state) {
        // Обновление состояния симуляции
        const sim = this.simulations[simName];
        if (!sim) return;
        
        sim.state = state;
        
        // Обновляем CSS классы
        this.updateSimulationClasses(simName);
        
        // Отправляем состояние в симуляцию
        this.sendStateToSimulation(simName);
        
        // Логируем изменение состояния
        console.log(`Симуляция ${simName} перешла в состояние: ${state}`);
    }
    
    updateSimulationClasses(simName) {
        const sim = this.simulations[simName];
        if (!sim) return;
        
        // Удаляем все классы состояний
        sim.container.classList.remove(
            'simulation-hidden', 
            'simulation-side', 
            'simulation-fullscreen',
            'simulation-visible'
        );
        
        // Добавляем нужные классы
        switch(sim.state) {
            case 'hidden':
                sim.container.classList.add('simulation-hidden');
                break;
            case 'side':
                sim.container.classList.add('simulation-side', 'simulation-visible');
                break;
            case 'fullscreen':
                sim.container.classList.add('simulation-fullscreen', 'simulation-visible');
                break;
        }
    }
    
    sendStateToSimulation(simName) {
        const sim = this.simulations[simName];
        if (!sim || !sim.ready) return;
        
        try {
            const message = {
                type: 'presentationState',
                state: sim.state,
                timestamp: Date.now()
            };
            
            sim.iframe.contentWindow.postMessage(message, '*');
        } catch (error) {
            console.error(`Не удалось отправить сообщение симуляции ${simName}:`, error);
        }
    }
    
    updateSimulationStats(simName, stats) {
        // Обновление статистики симуляции (можно использовать для отображения в UI)
        console.log(`Статистика ${simName}:`, stats);
        
        // Здесь можно обновлять UI с статистикой
        // Например, отображать статистику рядом с iframe
    }
    
    startMonitoring() {
        // Мониторинг состояния симуляций
        setInterval(() => {
            this.checkSimulationStates();
        }, 1000);
    }
    
    checkSimulationStates() {
        // Проверка состояния симуляций
        Object.entries(this.simulations).forEach(([name, sim]) => {
            if (sim.state !== 'hidden' && !sim.ready) {
                console.warn(`Симуляция ${name} не готова, но должна быть видима`);
            }
        });
    }
    
    // Публичные методы для управления симуляциями
    showSimulation(simName, mode = 'side') {
        this.updateSimulationState(simName, mode);
    }
    
    hideSimulation(simName) {
        this.updateSimulationState(simName, 'hidden');
    }
    
    toggleFullscreen(simName) {
        const sim = this.simulations[simName];
        if (!sim) return;
        
        const newState = sim.state === 'fullscreen' ? 'side' : 'fullscreen';
        this.updateSimulationState(simName, newState);
    }
    
    getSimulationState(simName) {
        const sim = this.simulations[simName];
        return sim ? sim.state : null;
    }
    
    isSimulationReady(simName) {
        const sim = this.simulations[simName];
        return sim ? sim.ready : false;
    }
}

// Глобальный экспорт
if (typeof window !== 'undefined') {
    window.SimulationManager = SimulationManager;
    
    // Автоматическая инициализация при загрузке
    document.addEventListener('DOMContentLoaded', () => {
        window.simulationManager = new SimulationManager();
    });
}