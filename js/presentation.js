// Основная логика презентации

class Presentation {
    constructor() {
        this.slides = [];
        this.currentSlideIndex = 0;
        this.totalSlides = 0;
        this.simulationStates = {
            ising: 'hidden', // hidden, side, fullscreen
            road: 'hidden'   // hidden, side, fullscreen
        };
        
        this.init();
    }
    
    init() {
        // Инициализация элементов DOM
        this.slidesContainer = document.querySelector('.slides-container');
        this.simulationsContainer = document.querySelector('.simulations-container');
        this.currentSlideEl = document.getElementById('current-slide');
        this.totalSlidesEl = document.getElementById('total-slides');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        
        // Инициализация симуляций
        this.isingFrame = document.getElementById('ising-simulation');
        this.roadFrame = document.getElementById('road-simulation');
        this.isingContainer = document.getElementById('ising-frame-container');
        this.roadContainer = document.getElementById('road-frame-container');
        
        // Создание слайдов
        this.createSlides();
        
        // Настройка обработчиков событий
        this.setupEventListeners();
        
        // Показать первый слайд
        this.showSlide(0);
        
        // Слушаем сообщения от симуляций
        window.addEventListener('message', this.handleSimulationMessage.bind(this));
    }
    
    createSlides() {
        // Используем данные из внешнего файла slides-data.js
        if (typeof SLIDES_DATA === 'undefined') {
            console.error('SLIDES_DATA не найден. Убедитесь, что slides-data.js подключен.');
            // Запасной вариант - старые слайды
            this.createFallbackSlides();
            return;
        }
        
        // Берем слайды из внешнего файла
        this.slides = SLIDES_DATA.slides;
        this.totalSlides = this.slides.length;
        this.totalSlidesEl.textContent = this.totalSlides;
        
        // Создаем DOM элементы для слайдов
        this.createSlideElements();
    }
    createFallbackSlides() {
        this.slides = [
            {
                title: 'Модель Изинга',
                content: 'Введение в статистическую физику и фазовые переходы',
                simulations: { ising: 'hidden', road: 'hidden' }
            },
            {
                title: 'Что такое модель Изинга?',
                content: 'Модель Изинга — математическая модель ферромагнетизма в статистической механике. Состоит из дискретных переменных, представляющих магнитные моменты атомных спинов.',
                simulations: { ising: 'hidden', road: 'hidden' }
            },
            {
                title: 'Основные параметры',
                content: '• Температура (T)<br>• Константа взаимодействия (J)<br>• Внешнее магнитное поле (H)',
                simulations: { ising: 'hidden', road: 'hidden' }
            },
            {
                title: 'Симуляция модели Изинга',
                content: 'Давайте посмотрим на базовую симуляцию...',
                simulations: { ising: 'side', road: 'hidden' }
            },
            {
                title: 'Влияние температуры',
                content: 'При высокой температуре - хаос, при низкой - порядок',
                simulations: { ising: 'side', road: 'hidden' }
            },
            {
                title: 'Фазовый переход',
                content: 'Критическая температура ≈ 2.269',
                simulations: { ising: 'side', road: 'hidden' }
            },
            {
                title: 'Модель Изинга на весь экран',
                content: 'Изучим поведение модели подробнее',
                simulations: { ising: 'fullscreen', road: 'hidden' }
            },
            {
                title: 'Применение модели Изинга',
                content: 'Модель можно использовать для процедурной генерации',
                simulations: { ising: 'hidden', road: 'hidden' }
            },
            {
                title: 'Генерация дорожных сетей',
                content: 'Использование модели для создания реалистичных дорожных сетей',
                simulations: { ising: 'hidden', road: 'side' }
            },
            {
                title: 'Симуляция дорожной сети',
                content: 'Адаптированная модель Изинга для генерации городов',
                simulations: { ising: 'hidden', road: 'side' }
            },
            {
                title: 'Параметры генерации',
                content: '• Здания как источники поля<br>• Предпочтительные зоны для дорог<br>• Температура как параметр случайности',
                simulations: { ising: 'hidden', road: 'side' }
            },
            {
                title: 'Дорожная сеть на весь экран',
                content: 'Поэкспериментируем с генерацией',
                simulations: { ising: 'hidden', road: 'fullscreen' }
            },
            {
                title: 'Заключение',
                content: 'Модель Изинга — мощный инструмент для моделирования сложных систем',
                simulations: { ising: 'hidden', road: 'hidden' }
            },
            {
                title: 'Спасибо за внимание!',
                content: 'Вопросы?',
                simulations: { ising: 'hidden', road: 'hidden' }
            }
        ];
        
        this.totalSlides = this.slides.length;
        this.totalSlidesEl.textContent = this.totalSlides;
        
        // Создаем DOM элементы для слайдов
        this.createSlideElements();
    }
    
    createSlideElements() {
        this.slides.forEach((slide, index) => {
            const slideEl = document.createElement('div');
            slideEl.className = 'slide';
            slideEl.id = `slide-${index}`;
            slideEl.innerHTML = `
                <div class="slide-content">
                    <h1>${slide.title}</h1>
                    <p>${slide.content}</p>
                </div>
            `;
            this.slidesContainer.appendChild(slideEl);
        });

        setTimeout(() => {
            this.renderMathJax(); // <-- ДОБАВЬТЕ ЗДЕСЬ
        }, 100);
    }
    
    setupEventListeners() {
        // Навигация по слайдам
        this.prevBtn.addEventListener('click', () => this.prevSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Навигация клавишами
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                case 'PageUp':
                    this.prevSlide();
                    break;
                case 'ArrowRight':
                case 'PageDown':
                case ' ':
                    if (!e.target.matches('input, textarea, select')) {
                        this.nextSlide();
                    }
                    break;
                case 'Home':
                    this.showSlide(0);
                    break;
                case 'End':
                    this.showSlide(this.totalSlides - 1);
                    break;
            }
        });
        
        // Обработка жестов (для touch устройств)
        let touchStartX = 0;
        let touchEndX = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            
            if (Math.abs(diff) > 50) { // Минимальное расстояние для свайпа
                if (diff > 0) {
                    this.nextSlide(); // Свайп влево
                } else {
                    this.prevSlide(); // Свайп вправо
                }
            }
        });
    }
    
    showSlide(index) {
        if (index < 0 || index >= this.totalSlides) return;
        
        // Скрываем текущий слайд
        const currentSlide = document.querySelector('.slide.active');
        if (currentSlide) {
            currentSlide.classList.remove('active');
        }
        
        // Показываем новый слайд
        this.currentSlideIndex = index;
        const newSlide = document.getElementById(`slide-${index}`);
        newSlide.classList.add('active');
        
        // Обновляем счетчик
        this.currentSlideEl.textContent = index + 1;
        
        // Обновляем состояние кнопок
        this.prevBtn.disabled = index === 0;
        this.nextBtn.disabled = index === this.totalSlides - 1;
        
        // Обновляем симуляции
        this.updateSimulations(this.slides[index].simulations);
        
        // Прокручиваем к началу слайда
        this.slidesContainer.scrollTop = 0;
        // ОЧЕНЬ ВАЖНО: Перерендериваем MathJax формулы
        setTimeout(() => {
            this.renderMathJax();
        }, 50);

        // Отправляем событие о смене слайда
        this.dispatchSlideChange();
    }
    
    updateSimulations(states) {
        // Обновляем состояние симуляций
        this.simulationStates = states;
        
        // Применяем классы к контейнерам симуляций
        this.updateSimulationContainer(this.isingContainer, states.ising);
        this.updateSimulationContainer(this.roadContainer, states.road);
        
        // Обновляем видимость контейнера симуляций
        this.updateSimulationsContainerVisibility();
        
        // Отправляем сообщения в iframe симуляций
        this.sendSimulationMessages();
    }
    
    updateSimulationContainer(container, state) {
        // Удаляем все классы состояний
        container.classList.remove(
            'simulation-hidden', 
            'simulation-side', 
            'simulation-fullscreen',
            'simulation-visible'
        );
        
        // Добавляем нужный класс
        switch(state) {
            case 'hidden':
                container.classList.add('simulation-hidden');
                break;
            case 'side':
                container.classList.add('simulation-side', 'simulation-visible');
                break;
            case 'fullscreen':
                container.classList.add('simulation-fullscreen', 'simulation-visible');
                break;
        }
    }
    
    updateSimulationsContainerVisibility() {
        const hasVisibleSimulations = 
            this.isingContainer.classList.contains('simulation-visible') || 
            this.roadContainer.classList.contains('simulation-visible');
        
        if (hasVisibleSimulations) {
            this.simulationsContainer.style.display = 'flex';
            this.slidesContainer.style.flex = '2';
            
            // Если есть fullscreen симуляция - скрываем слайды
            const hasFullscreen = 
                this.isingContainer.classList.contains('simulation-fullscreen') ||
                this.roadContainer.classList.contains('simulation-fullscreen');
            
            if (hasFullscreen) {
                this.slidesContainer.style.opacity = '0';
                this.slidesContainer.style.pointerEvents = 'none';
            } else {
                this.slidesContainer.style.opacity = '1';
                this.slidesContainer.style.pointerEvents = 'auto';
            }
        } else {
            this.simulationsContainer.style.display = 'none';
            this.slidesContainer.style.flex = '1';
            this.slidesContainer.style.opacity = '1';
            this.slidesContainer.style.pointerEvents = 'auto';
            this.slidesContainer.style.width = '100%';
            this.slidesContainer.style.maxWidth = '1200px';
            this.slidesContainer.style.margin = '0 auto';
        }
    }
    
    sendSimulationMessages() {
        // Отправляем сообщения в iframe симуляций
        const isingMessage = {
            type: 'presentationState',
            state: this.simulationStates.ising
        };
        
        const roadMessage = {
            type: 'presentationState',
            state: this.simulationStates.road
        };
        
        try {
            this.isingFrame.contentWindow.postMessage(isingMessage, '*');
            this.roadFrame.contentWindow.postMessage(roadMessage, '*');
        } catch (e) {
            // Игнорируем ошибки, если iframe еще не загружен
        }
    }
    
    handleSimulationMessage(event) {
        // Обрабатываем сообщения от симуляций
        if (event.data && event.data.type === 'simulationReady') {
            console.log(`Симуляция ${event.data.name} готова`);
            // Отправляем текущее состояние при готовности
            this.sendSimulationMessages();
        }
    }
    
    nextSlide() {
        this.showSlide(this.currentSlideIndex + 1);
    }
    
    prevSlide() {
        this.showSlide(this.currentSlideIndex - 1);
    }
    
    dispatchSlideChange() {
        // Создаем кастомное событие о смене слайда
        const event = new CustomEvent('slideChange', {
            detail: {
                index: this.currentSlideIndex,
                slide: this.slides[this.currentSlideIndex]
            }
        });
        document.dispatchEvent(event);
    }
    
    renderMathJax() {
        // Проверяем, загружен ли MathJax
        if (typeof MathJax !== 'undefined' && MathJax.typeset) {
            try {
                // ВАЖНО: передаем только активный слайд, а не всю страницу!
                const activeSlide = document.querySelector('.slide.active .slide-content');
                if (activeSlide) {
                    MathJax.typeset([activeSlide]);
                    console.log('MathJax перерендерен для активного слайда');
                }
            } catch (error) {
                console.error('Ошибка при рендеринге MathJax:', error);
            }
        } else {
            console.warn('MathJax не доступен для перерендера');
        }
    }
}

// Инициализация презентации при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.presentation = new Presentation();
});