// Данные слайдов презентации
// Отдельный файл для чистоты и удобства редактирования

const SLIDES_DATA = {
    // Структура презентации
    title: "Модель Изинга: вероятностный подход",
    author: "Твое Имя",
    department: "Кафедра вероятности и статистики",
    
    // Массив слайдов
    slides: [
        {
            id: "title",
            title: "Модель Изинга",
            content: `
                <div class="title-slide">
                    <h1 class="main-title">Модель Изинга:<br>вероятностный подход</h1>
                    <div class="author-info">
                        <p class="author-name">Твое Имя</p>
                        <p class="department">Кафедра вероятности и статистики</p>
                    </div>
                </div>
            `,
            simulations: { ising: "hidden", road: "hidden" }
        },
        {
            id: "relevance",
            title: "Актуальность",
            content: `
                <h1>Актуальность модели</h1>
                <div class="content-grid">
                    <div class="card">
                        <h3>Где применяется?</h3>
                        <ul>
                            <li>Статистическая физика</li>
                            <li>Теория фазовых переходов</li>
                            <li>Моделирование социальных систем</li>
                            <li>Биология (распространение эпидемий)</li>
                        </ul>
                    </div>
                    <div class="card">
                        <h3>Почему вероятностный подход?</h3>
                        <p>Модель Изинга — идеальный пример для изучения:</p>
                        <ul>
                            <li>Марковских цепей</li>
                            <li>Распределения Больцмана</li>
                            <li>Метода Монте-Карло</li>
                        </ul>
                    </div>
                </div>
            `,
            simulations: { ising: "hidden", road: "hidden" }
        },
        {
            id: "idea",
            title: "Общая идея метода",
            content: `
                <h1>Общая идея метода</h1>
                <div class="idea-visual">
                    <div class="spin-grid">
                        <div class="spin up">↑</div>
                        <div class="spin down">↓</div>
                        <div class="spin up">↑</div>
                        <div class="spin down">↓</div>
                        <div class="spin up">↑</div>
                        <div class="spin down">↓</div>
                        <div class="spin up">↑</div>
                        <div class="spin down">↓</div>
                        <div class="spin up">↑</div>
                    </div>
                    <div class="explanation">
                        <p>Решетка спинов: $s_i = \\pm 1$</p>
                        <p>Взаимодействие только с ближайшими соседями</p>
                    </div>
                </div>
                <div class="formula-card">
                    <h3>Гамильтониан модели</h3>
                    <div class="formula">
                        $$H = -J \\sum_{\\langle i,j \\rangle} s_i s_j$$
                    </div>
                    <p class="formula-note">
                        где $J$ — константа взаимодействия,<br>
                        $\\langle i,j \\rangle$ — сумма по ближайшим соседям
                    </p>
                </div>
            `,
            simulations: { ising: "hidden", road: "hidden" }
        },
        {
            id: "probability",
            title: "Вероятностная основа",
            content: `
                <h1>Вероятностная основа</h1>
                
                <div class="probability-grid">
                    <div class="probability-card">
                        <h3>Распределение Больцмана</h3>
                        <div class="formula-large">
                            $$P(\\text{состояние}) \\propto e^{-E/kT}$$
                        </div>
                        <p class="card-text">
                            Вероятность состояния экспоненциально убывает 
                            с ростом его энергии
                        </p>
                    </div>
                    
                    <div class="probability-card">
                        <h3>Температура $T$</h3>
                        <div class="temperature-scale">
                            <div class="scale-item cold">
                                <span class="label">$T \\to 0$</span>
                                <span class="desc">Только уменьшение энергии</span>
                            </div>
                            <div class="scale-item critical">
                                <span class="label">$T_c \\approx 2.269$</span>
                                <span class="desc">Фазовый переход</span>
                            </div>
                            <div class="scale-item hot">
                                <span class="label">$T \\to \\infty$</span>
                                <span class="desc">Полностью случайные флипы</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="key-formula">
                    <h3>Вероятность изменения состояния</h3>
                    <div class="formula">
                        $$P_{\\text{флип}} = \\min\\left(1, e^{-\\beta \\Delta E}\\right)$$
                    </div>
                    <p>где $\\beta = 1/kT$, $\\Delta E$ — изменение энергии при флипе спина</p>
                </div>
            `,
            simulations: { ising: "hidden", road: "hidden" }
        },
        {
            id: "metropolis",
            title: "Алгоритм Метрополиса",
            content: `
                <h1>Алгоритм Метрополиса</h1>
                
                <div class="algorithm-flow">
                    <div class="step">
                        <div class="step-number">1</div>
                        <div class="step-content">
                            <h4>Выбрать случайный спин</h4>
                            <p>Равномерно по всей решетке</p>
                        </div>
                    </div>
                    
                    <div class="step">
                        <div class="step-number">2</div>
                        <div class="step-content">
                            <h4>Вычислить $\\Delta E$</h4>
                            <p>Изменение энергии при флипе</p>
                            <div class="formula-small">
                                $$\\Delta E = 2J \\sum_{\\text{соседи}} s_i s_j$$
                            </div>
                        </div>
                    </div>
                    
                    <div class="step">
                        <div class="step-number">3</div>
                        <div class="step-content">
                            <h4>Принять решение</h4>
                            <div class="decision-tree">
                                <p>Если $\\Delta E \\leq 0$: <span class="accept">принять флип</span></p>
                                <p>Иначе: принять с вероятностью $e^{-\\beta \\Delta E}$</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="step">
                        <div class="step-number">4</div>
                        <div class="step-content">
                            <h4>Повторить</h4>
                            <p>Много раз для достижения равновесия</p>
                        </div>
                    </div>
                </div>
                
                <div class="note">
                    <p>Это марковская цепь с переходными вероятностями, 
                    удовлетворяющими условию детального баланса</p>
                </div>
            `,
            simulations: { ising: "side", road: "hidden" }
        },
        {
            id: "simulation-ising",
            title: "Симуляция модели Изинга",
            content: `
                <h1>Симуляция модели Изинга</h1>
                <div class="simulation-guide">
                    <p>Давайте посмотрим на работу алгоритма в действии:</p>
                    <ul>
                        <li>Низкая температура → упорядоченное состояние</li>
                        <li>Высокая температура → хаотическое состояние</li>
                        <li>Критическая температура → фазовый переход</li>
                    </ul>
                </div>
                <div class="simulation-controls-note">
                    <p>Можно управлять температурой в симуляции справа</p>
                </div>
            `,
            simulations: { ising: "side", road: "hidden" }
        },
        {
            id: "fullscreen-ising",
            title: "Модель Изинга на весь экран",
            content: `
                <h1>Изучение поведения модели</h1>
                <div class="fullscreen-instruction">
                    <p>Сейчас симуляция перейдет в полноэкранный режим</p>
                    <p>Можно поэкспериментировать с параметрами:</p>
                    <ul>
                        <li>Температура</li>
                        <li>Размер решетки</li>
                        <li>Внешнее магнитное поле</li>
                    </ul>
                    <p class="tip">Нажмите ESC или стрелку влево, чтобы вернуться</p>
                </div>
            `,
            simulations: { ising: "fullscreen", road: "hidden" }
        },
        {
            id: "applications",
            title: "Примеры использования",
            content: `
                <h1>Примеры использования</h1>
                
                <div class="applications-grid">
                    <div class="app-card">
                        <h3>Традиционные применения</h3>
                        <ul>
                            <li>Ферромагнетизм</li>
                            <li>Бинарные сплавы</li>
                            <li>Распространение мнений</li>
                            <li>Сегментация изображений</li>
                        </ul>
                    </div>
                    
                    <div class="app-card">
                        <h3>Наше применение</h3>
                        <p>Адаптация модели для:</p>
                        <ul>
                            <li>Генерации дорожных сетей</li>
                            <li>Планирования городской застройки</li>
                            <li>Оптимизации транспортных потоков</li>
                        </ul>
                    </div>
                </div>
                
                <div class="transition-note">
                    <p>Давайте посмотрим на адаптированную версию модели...</p>
                </div>
            `,
            simulations: { ising: "hidden", road: "side" }
        },
        {
            id: "road-simulation",
            title: "Генерация дорожных сетей",
            content: `
                <h1>Генерация дорожных сетей</h1>
                
                <div class="road-explanation">
                    <div class="concept">
                        <h3>Адаптация модели</h3>
                        <p>Заменили спины на:</p>
                        <ul>
                            <li>Ячейки с дорогой / без дороги</li>
                            <li>Здания как источники "магнитного поля"</li>
                            <li>Энергия связности вместо магнитной</li>
                        </ul>
                    </div>
                    
                    <div class="concept">
                        <h3>Модифицированный гамильтониан</h3>
                        <div class="formula">
                            $$H = -J \\sum_{\\langle i,j \\rangle} s_i s_j - \\lambda C(S)$$
                        </div>
                        <p>где $C(S)$ — мера связности сети,<br>
                        $\\lambda$ — штраф за разрыв связности</p>
                    </div>
                </div>
                
                <div class="simulation-note">
                    <p>Справа — симуляция генерации дорожной сети</p>
                </div>
            `,
            simulations: { ising: "hidden", road: "side" }
        },
        {
            id: "fullscreen-road",
            title: "Дорожная сеть на весь экран",
            content: `
                <h1>Эксперименты с генерацией</h1>
                <div class="experiment-guide">
                    <p>Попробуйте разные параметры:</p>
                    <ul>
                        <li>Плотность зданий</li>
                        <li>Силу взаимодействия $J$</li>
                        <li>Штраф за разрыв связности $\\lambda$</li>
                        <li>"Температуру" случайности</li>
                    </ul>
                    <p class="tip">Наблюдайте, как меняется структура дорожной сети</p>
                </div>
            `,
            simulations: { ising: "hidden", road: "fullscreen" }
        },
        {
            id: "conclusion",
            title: "Выводы",
            content: `
                <h1>Выводы</h1>
                
                <div class="conclusions-grid">
                    <div class="conclusion-card">
                        <h3>Ключевые идеи</h3>
                        <ul>
                            <li>Модель Изинга — мощный вероятностный инструмент</li>
                            <li>Алгоритм Метрополиса обеспечивает сходимость к равновесию</li>
                            <li>Температура контролирует баланс порядка и хаоса</li>
                        </ul>
                    </div>
                    
                    <div class="conclusion-card">
                        <h3>Перспективы</h3>
                        <ul>
                            <li>Применение в машинном обучении</li>
                            <li>Оптимизация сложных систем</li>
                            <li>Генеративный дизайн</li>
                        </ul>
                    </div>
                </div>
                
                <div class="final-thought">
                    <p>Вероятностные модели позволяют описывать сложное поведение 
                    простыми правилами</p>
                </div>
            `,
            simulations: { ising: "hidden", road: "hidden" }
        },
        {
            id: "thank-you",
            title: "Спасибо за внимание!",
            content: `
                <div class="thank-you-slide">
                    <h1 class="main-title">Модель Изинга:<br>вероятностный подход</h1>
                    <div class="author-info">
                        <p class="author-name">Твое Имя</p>
                        <p class="department">Кафедра вероятности и статистики</p>
                    </div>
                    <div class="qna">
                        <h2>Вопросы?</h2>
                        <p class="contact">tg: @username • email: name@university.edu</p>
                    </div>
                </div>
            `,
            simulations: { ising: "hidden", road: "hidden" }
        }
    ]
};

// Экспорт данных
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SLIDES_DATA;
}