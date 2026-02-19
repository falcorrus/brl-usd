# Архитектура и Потоки Данных (v3)

## Схема взаимодействия

```mermaid
graph TD
    User[Пользователь] -->|Заходит на сайт| UnifiedService(Unified Flask Service / Cloud Run)
    
    UnifiedService -->|Раздает статику| Frontend(React App / Tailwind v4)
    UnifiedService -->|API: /api/rates| BackendLogic(Python / Scraper)
    
    Frontend -->|Запрос BRL, EUR, GBP| Frankfurter[API: frankfurter.app]
    Frontend -->|Запрос ARS| Criptoya[API: criptoya.com / bluelytics]
    Frontend -->|Запрос RUB| UnifiedService
    
    BackendLogic -->|Скрейпинг| BestChange[Сайт: bestchange.com]
```

## Единый Сервис (Cloud Run)
В версии v3 мы перешли на «монолитную» архитектуру в одном контейнере. Это решило проблемы с CORS и рассинхронизацией версий фронтенда и бэкенда.

### Backend (Python / Flask)
*   **Расположение**: Корень проекта (`main.py`).
*   **Роли**:
    1.  **API Server**: Обрабатывает запросы к `/api/rates`.
    2.  **Static Server**: Раздает скомпилированные файлы React из папки `static/`.
    3.  **Scraper**: Выполняет парсинг BestChange для получения курса USDT/RUB.

### Frontend (React)
*   **Расположение**: Папка `frontend/`.
*   **Сборка**: Vite компилирует всё в `static/` перед деплоем.
*   **Стиль**: Tailwind CSS v4 (скомпилирован в бандл, Play CDN удален).
*   **API**: Обращается к бэкенду по относительному пути `/api/rates`.

## Преимущества текущей архитектуры
1.  **No CORS**: Поскольку фронт и API на одном домене, браузер не блокирует запросы.
2.  **Синхронность**: При обновлении образа обновляются и логика скрапера, и интерфейс одновременно.
3.  **Простота отладки**: Локально запускается одной командой `python3 main.py`.
