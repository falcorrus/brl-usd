# Архитектура и Потоки Данных

## Схема взаимодействия

```mermaid
graph TD
    User[Пользователь] -->|Заходит на сайт| Frontend(React App / Cloud Run)
    
    Frontend -->|Запрос курса BRL, EUR, GBP| Frankfurter[API: frankfurter.app]
    Frontend -->|Запрос курса ARS| Criptoya[API: criptoya.com / bluelytics]
    Frontend -->|Запрос курса RUB| Backend(Cloud Function / Python)
    
    Backend -->|Скрейпинг| BestChange[Сайт: bestchange.com]
```

## Frontend (React)
*   **Расположение исходного кода**: Папка `frontend/` (в репозитории).
*   **Стек**: React, TypeScript, Vite, TailwindCSS.
*   **Сервер**: Node.js (Express) раздает статику.
*   **Основная логика**:
    *   `services/currencyService.ts`: Управляет получением данных от разных API.
    *   `App.tsx`: Основной компонент и стейт.
    *   `components/`: UI компоненты (конвертер, графики).

## Backend (Cloud Function)
*   **Расположение исходного кода**: Корневая папка (`main.py`, `requirements.txt`).
*   **Стек**: Python 3.9, Functions Framework.
*   **Логика**:
    1.  Получает запрос.
    2.  Идет на страницу BestChange (Tether TRC20 -> Tinkoff RUB).
    3.  Парсит HTML таблицу (5-я строка выдачи).
    4.  Возвращает JSON: `{"RUB": 81.50}`.
