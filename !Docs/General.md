# Общее описание проекта "Currency Converter"

## Описание
Веб-приложение для конвертации валют (USD, BRL, RUB, EUR, GBP, ARS) и просмотра исторических графиков курсов.

## Основные компоненты
1.  **Frontend**: Single Page Application (SPA) на React (TypeScript, Vite).
    *   Хостинг: Google Cloud Run.
    *   URL: https://brl-ars-880693825887.us-west1.run.app/
2.  **Backend**: Google Cloud Function (Python).
    *   Назначение: Скрейпинг курса RUB с BestChange.
    *   URL: https://us-central1-python-scripts-473019.cloudfunctions.net/getExchangeRubFunction

## Текущее состояние (на 05.01.2026)
*   Добавлена поддержка EUR и GBP.
*   Бэкенд возвращает данные в формате JSON `{"RUB": ...}`.
*   Фронтенд запрашивает EUR/GBP напрямую через Frankfurter API.
*   Фронтенд запрашивает RUB через наш Бэкенд.
*   Исправлены проблемы с кэшированием и подключением старых версий кода (volumes).
