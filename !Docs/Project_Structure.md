# Структура проекта Rub-usdt (v3)

## Файловая структура

```
Rub-usdt/
├── main.py             # Основной сервер Flask (API + Static)
├── Dockerfile          # Конфигурация для Cloud Run
├── requirements.txt    # Зависимости Python
├── README.md           # Общее описание проекта
├── static/             # Скомпилированный фронтенд (раздается Flask)
│   ├── assets/         # JS и CSS бандлы
│   └── index.html
├── frontend/           # Исходный код React
│   ├── src/            # Компоненты и логика
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
└── !Docs/              # Техническая документация
```

## Ключевые компоненты

### 1. Бэкенд (`main.py`)
- **Flask App**: Настроен с `static_folder='static'`.
- **API**: Эндпоинт `/api/rates`.
- **Catch-all**: Все неизвестные роуты перенаправляются на `index.html` для поддержки React Router (SPA).

### 2. Фронтенд (`frontend/`)
- **Vite**: Используется для быстрой сборки.
- **Tailwind CSS v4**: Стили импортируются через `@import "tailwindcss"` в `style.css`.
- **Service Worker**: В версии v3 используется "kill-switch" для очистки старого кэша.

### 3. Документация (`!Docs/`)
- `Architecture.md`: Потоки данных и схема.
- `Data_Sources.md`: Описание внешних API и логика скрапера.
- `Deployment.md`: Команды для Cloud Run.
